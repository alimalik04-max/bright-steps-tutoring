/* Live settings from the owner's hub.
   The hub keeps prices, offers, open times and days off in one public sheet that holds nothing private.
   Each value is checked here. If the sheet is slow, missing or holds something odd, the site keeps the values in site.js. */
const SiteSettings = (() => {
  const SHEET_ID = "1nWFaObk3ihrk7AB843yY8vn2HumaGp8v06HNLEH0MnY"; // the settings sheet. Empty means the site uses only the values in site.js
  const DATE = /^20\d\d-\d\d-\d\d$/, TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
  const whole = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi;
  const list = test => v => Array.isArray(v) && v.length <= 400 && v.every(x => typeof x === "string" && test(x));
  const yes = v => typeof v === "boolean", day = v => typeof v === "string" && DATE.test(v);
  const RULES = {
    brightsteps: { rate: whole(20, 200), offerOn: yes, offerPercent: whole(5, 50), offerEnds: day, closed: list(x => DATE.test(x)),
      taken: list(x => DATE.test(x.slice(0, 10)) && x[10] === " " && TIME.test(x.slice(11))),
      slots: v => v && typeof v === "object" && [0, 1, 2, 3, 4, 5, 6].every(n => list(x => TIME.test(x))(v[n] || [])) },
    a1: { quick: whole(20, 500), starter: whole(20, 500), brand: whole(20, 900), signature: whole(20, 900), janOn: yes, janEnds: day, brandJan: whole(20, 900), teamRate: whole(20, 300), extraPhoto: whole(5, 100) }
  };
  const check = (site, v) => Object.fromEntries(Object.entries(RULES[site]).filter(([k, ok]) => v && ok(v[k])).map(([k]) => [k, v[k]]));
  function csv(text) { // rows of cells, with "" inside quotes read as one quote
    const rows = [[""]]; let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], row = rows[rows.length - 1];
      if (q) { if (c === '"' && text[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else if (c === '"') q = false; else row[row.length - 1] += c; }
      else if (c === '"') q = true; else if (c === ",") row.push(""); else if (c === "\n") rows.push([""]); else if (c !== "\r") row[row.length - 1] += c;
    }
    return rows;
  }
  /* apply(values) runs with the last known values straight away, then again if the sheet has newer ones. */
  return { start(site, apply) {
    if (!SHEET_ID) return;
    const key = "site-settings-" + site; let used = "";
    const use = v => { const good = check(site, v), s = JSON.stringify(good); if (s !== used && s !== "{}") { used = s; apply(good); } return s; };
    try { const kept = JSON.parse(localStorage.getItem(key)); if (kept && Date.now() - kept.at < 864e5) use(kept.v); } catch (_) {}
    /* Add ?check=settings to a page's address to see at the bottom whether the hub is being read. */
    const note = t => { const foot = document.querySelector(".foot-copy"); if (!foot || !/[?&]check=settings\b/.test(location.search)) return;
      let n = foot.querySelector(".hub-note"); if (!n) { n = document.createElement("span"); n.className = "hub-note"; foot.append(n); } n.textContent = " · Hub settings: " + t; };
    const load = () => {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 6000);
      fetch(`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=Live`, { signal: stop.signal, cache: "no-store", credentials: "omit" })
        .then(r => r.ok ? r.text() : "").then(text => {
          const row = csv(text).find(r => r[0] === site); if (!row) return note("not found");
          const s = use(JSON.parse(row[1])); note("connected");
          try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), v: JSON.parse(s) })); } catch (_) {}
        }).catch(() => note("can't be reached, using the saved ones")).finally(() => clearTimeout(t));
    };
    load();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); }); // a tab left open catches up
  } };
})();
