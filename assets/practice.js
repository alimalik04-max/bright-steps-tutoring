/* Practice sheet maker (practice.html). Makes a new sheet every time, with an answer page, ready to print.
   The questions come from practice-data.js (math), games-words.js and climb-words.js (reading and writing).
   A sheet's address holds its settings and number, so a copied link always opens the same sheet. Nothing typed here is sent. */
{
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const GRADES = ["K", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String);
const name = g => (g === "K" ? "Kindergarten" : "Grade " + g);
const BAND = { K: "K1", 1: "K1", 2: "g23", 3: "g23", 4: "g45", 5: "g45", 6: "g68", 7: "g68", 8: "g68", 9: "g910", 10: "g910" };
const esc = BSQ.esc, rows = t => t.trim().split("\n");
const MAX_TOPICS = 3, MAX_WORDS = 16;
const HINT = { // one short direction at the top of a section
  compare: "Write >, < or = on each line.", compfrac: "Write >, < or = on each line.", bigger10: "Circle the bigger number in each pair.", remain: "Write the remainder like this: 5 R 2.", round: "", order: "Do the steps in the right order."
};

/* ---------- reading and writing topics ---------- */
const spelt = (g, r) => r.mix(SPELLING[g]).slice(0, 8);
const ENGLISH = {
  fill: { name: "Fill in the word", need: () => true, make: (g, r) => { const w = spelt(g, r); return { hint: "Pick a word from the box for each sentence.", box: r.mix(w.map(x => x[0])), items: w.map(([a, s]) => ({ q: s, a })), wide: true }; } },
  right: { name: "Pick the right spelling", need: g => BAND[g] !== "K1", make: (g, r) => ({ hint: "Circle the right spelling in each row.", items: r.mix(rows(CLIMB.SPELLINGS[BAND[g]])).slice(0, 10).map(l => { const w = l.split(" "); return { q: r.mix(w).join("      "), a: w[0] }; }) }) },
  fix: { name: "Fix the sentence", need: () => true, make: (g, r) => ({ hint: "One word in each sentence is wrong. Cross it out and write the right one on the line.", items: r.mix(FIXES[g]).slice(0, 6).map(([s, a, why]) => ({ q: s.replace(/\*/g, "") + " ___", a: `${a}. ${why}` })), wide: true }) },
  match: { name: "Match the meanings", need: () => true, make: (g, r) => { const p = r.mix(rows(CLIMB.MEANINGS[BAND[g]])).slice(0, 8).map(l => l.split(": ")), m = r.mix(p.map((_, i) => i)); return { hint: "Write the letter of the meaning beside each word.", match: { words: p.map(x => x[0]), means: m.map(i => p[i][1]) }, items: p.map((x, i) => ({ q: x[0], a: "ABCDEFGH"[m.indexOf(i)] })) }; } },
  story: { name: "Read and answer", need: () => true, make: (g, r) => { const s = r.pick(STORIES[g]); return { hint: "", story: s, items: s.q.map(([q, a, why]) => ({ q: /[?.]$/.test(q) ? q : q + " …", a: `${a[0]}. ${why}` })), lines: true, wide: true }; } }
};

/* ---------- what's on the page now ---------- */
const S = { g: null, mode: "math", t: [], n: 0, words: "" };
const newNumber = () => 1000 + Math.floor(Math.random() * 9000);
const topicsFor = g => (S.mode === "math" ? BSQ.GRADES[g].map(id => [id, BSQ.T[id].name]) : Object.entries(ENGLISH).filter(([, t]) => t.need(g)).map(([id, t]) => [id, t.name]));
function readAddress() {
  const p = new URLSearchParams(window.PREVIEW_Q ?? location.search), g = p.get("g") || p.get("grade");
  if (GRADES.includes(g)) S.g = g;
  const m = p.get("m"); if (["math", "english", "list"].includes(m)) S.mode = m;
  const t = (p.get("t") || "").split(",");
  if (S.g && !m && t.some(id => Object.hasOwn(ENGLISH, id))) S.mode = "english";
  if (S.g && S.mode !== "list") S.t = topicsFor(S.g).map(x => x[0]).filter(id => t.includes(id)).slice(0, MAX_TOPICS);
  S.words = cleanWords(p.get("w") || "").join(", ");
  const n = +p.get("n"); S.n = Number.isInteger(n) && n >= 1000 && n <= 9999 ? n : newNumber();
}
function address() {
  const q = S.mode === "list" ? { m: "list", w: cleanWords(S.words).join(","), n: S.n } : { g: S.g, m: S.mode, t: S.t.join(","), n: S.n };
  return "?" + new URLSearchParams(q).toString();
}
const remember = () => { try { history.replaceState(null, "", location.pathname + address()); } catch (_) { /* the sheet still works */ } };

/* ---------- the school's spelling words ---------- */
function cleanWords(text) {
  const out = [];
  for (const w of String(text).slice(0, 600).split(/[\s,;]+/)) {
    const c = w.replace(/[’`]/g, "'").replace(/[^\p{L}'-]/gu, "").replace(/^['-]+|['-]+$/g, "").slice(0, 14);
    if (c.length > 1 && !out.some(x => x.toLowerCase() === c.toLowerCase())) out.push(c);
  }
  return out.slice(0, MAX_WORDS);
}
const plainLetters = w => w.normalize("NFD").replace(/[^a-zA-Z]/g, "").toUpperCase();
const RUDE = "NFF|GVG|SHPX|FUVG|PHAG|PBPX|QVPX|CVFF|FRK|JNAX|SNT|AVTTRE|FYHG|GVGF|CBEA|PENC|UBZB|ANMV|XVXR|CNXV|FCVP|JUBER|OVGPU|QNZA|URYY|CRAVF|PHZ|ENCR".replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 52) % 26 + 65)).split("|"); // kept out of the random letters
const DIRS = [[0, 1], [1, 0], [1, 1], [-1, 1]]; // across, down, and two slants. No backwards words
function wordSearch(words, r) {
  const list = [...new Set(words.map(plainLetters).filter(w => w.length > 2))].sort((a, b) => b.length - a.length);
  if (!list.length) return null;
  const size = Math.max(10, Math.min(15, Math.max(list[0].length + 1, Math.ceil(Math.sqrt(list.join("").length * 2.1)))));
  for (let round = 0; round < 60; round++) {
    const grid = Array.from({ length: size }, () => Array(size).fill("")), spots = []; let ok = true;
    for (const w of list) {
      let placed = false;
      for (let k = 0; k < 200 && !placed; k++) {
        const [dy, dx] = r.pick(DIRS), y = r(dy < 0 ? w.length - 1 : 0, size - 1 - (dy > 0 ? w.length - 1 : 0)), x = r(0, size - 1 - (dx ? w.length - 1 : 0));
        if ([...w].every((c, i) => !grid[y + dy * i][x + dx * i] || grid[y + dy * i][x + dx * i] === c)) { [...w].forEach((c, i) => (grid[y + dy * i][x + dx * i] = c)); spots.push([w, y, x, dy, dx]); placed = true; }
      }
      if (!placed) { ok = false; break; }
    }
    if (!ok) continue;
    const holes = grid.map(row => row.map(c => !c)), pool = "AAEEIOUBCDFGHJKLMNPRSTVWY";
    for (let k = 0; k < 40; k++) {
      holes.forEach((row, y) => row.forEach((h, x) => { if (h) grid[y][x] = r.pick([...pool]); }));
      if (clean(grid, list)) return { grid, spots, list };
    }
  }
  return null;
}
/* no rude word, and each word hidden once only, in any direction */
function clean(grid, list) {
  const n = grid.length, lines = [];
  for (let i = 0; i < n; i++) { lines.push(grid[i].join(""), grid.map(row => row[i]).join("")); }
  for (let d = -n + 1; d < n; d++) { let a = "", b = ""; for (let y = 0; y < n; y++) { const x = y + d; if (x >= 0 && x < n) { a += grid[y][x]; b += grid[n - 1 - y][x]; } } lines.push(a, b); }
  const all = lines.map(l => l + " " + [...l].reverse().join("")).join(" ");
  const inside = list.map(w => w + " " + [...w].reverse().join("")).join(" "); // "necessary" backwards can't be helped
  if (RUDE.some(w => all.includes(w) && !inside.includes(w))) return false;
  return list.every(w => all.split(w).length - 1 <= 1 + list.filter(o => o !== w && o.includes(w)).length + ([...w].reverse().join("") === w ? 1 : 0));
}
function scramble(word, r) {
  const w = word.toLowerCase(), c = [...w];
  if (new Set(c).size < 2) return w;
  for (let i = 0; i < 60; i++) { const s = r.mix(c).join(""); if (s !== w && !RUDE.some(x => plainLetters(s).includes(x))) return s; }
  return [...c].reverse().join("");
}

/* ---------- drawing the sheet ---------- */
const LOGO = '<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M2 30h10v-8h10v-8h10V4h6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="35" cy="4" r="3.2" fill="#e8772e"/></svg>';
const head = (title, key) => `<header class="ps-head"><div class="ps-brand">${LOGO}<span>BrightSteps Tutoring</span></div>${key ? '<p class="ps-line">For the grown-up</p>' : '<p class="ps-line">Name <i></i> Date <i class="s"></i></p>'}<h3>${title}</h3></header>`;
const foot = () => `<footer class="ps-foot"><span class="ps-qr"><img src="assets/sheet-qr.svg" width="74" height="74" alt="Code that opens the practice sheet page"></span><p><b>Make another one, free, for any grade</b><br>tutoring.alimalikbusiness.ca/practice.html</p><p class="ps-no">Sheet ${S.n}</p></footer>`;
const long = x => !!x.pic || BSQ.plain(x.q).length > 34;
function section(title, body, hint) { return `<section class="ps-sec">${title ? `<h4>${title}</h4>` : ""}${hint ? `<p class="ps-hint">${hint}</p>` : ""}${body}</section>`; }
function build() {
  const r = BSQ.dice(BSQ.hash(`sheet ${S.mode} ${S.mode === "list" ? cleanWords(S.words).join() : S.g + S.t.join()} ${S.n}`));
  if (S.mode === "list") return buildList(r);
  const parts = S.t.map(id => {
    if (S.mode === "math") {
      const probe = BSQ.set(id, 6, BSQ.dice(S.n)), wide = probe.some(long), pic = probe.some(x => x.pic);
      const count = [[20, 10, 8], [10, 6, 6], [6, 4, 4]][S.t.length - 1][wide ? (pic ? 2 : 1) : 0];
      return { name: BSQ.T[id].name, hint: HINT[id], items: BSQ.set(id, count, r).map(x => (HINT[id] ? { ...x, q: x.q.replace(/^Write >, < or =\.\s+|^Circle the bigger number:\s+/, "") } : x)), wide };
    }
    return { name: ENGLISH[id].name, ...ENGLISH[id].make(S.g, r) };
  });
  const title = `${name(S.g)}: ${parts.map(p => p.name.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " and $1")}`;
  let no = 0;
  const work = parts.map(p => {
    const start = no; no += p.items.length;
    let b = "";
    if (p.story) b += `<div class="ps-story"><h5>${esc(p.story.t)}</h5>${p.story.p.map(t => `<p>${esc(t)}</p>`).join("")}</div>`;
    if (p.box) b += `<p class="ps-words">${p.box.map(w => `<span>${esc(w)}</span>`).join("")}</p>`;
    if (p.match) b += `<div class="ps-match"><ol start="${start + 1}">${p.match.words.map(w => `<li><span class="gap"></span> <b>${esc(w)}</b></li>`).join("")}</ol><ol type="A">${p.match.means.map(m => `<li>${esc(m)}</li>`).join("")}</ol></div>`;
    else b += `<ol class="ps-q ${p.lines ? "lines" : p.wide ? "wide" : "short"}${S.mode === "english" && p.wide ? " one" : ""}" start="${start + 1}">${p.items.map(x => `<li><div>${x.pic ? `<div class="ps-pic">${x.pic}</div>` : ""}${BSQ.html(x.q)}</div></li>`).join("")}</ol>`;
    return section(parts.length > 1 ? p.name : "", b, p.hint);
  }).join("");
  no = 0;
  const key = parts.map(p => { const start = no; no += p.items.length; return section(parts.length > 1 ? p.name : "", `<ol class="ps-key${p.items.some(x => BSQ.plain(x.a).length > 22) ? " one" : ""}" start="${start + 1}">${p.items.map(x => `<li><span><b>${BSQ.html(x.a)}</b>${x.why && S.mode === "math" ? ` <small>${BSQ.html(x.why)}</small>` : ""}</span></li>`).join("")}</ol>`); }).join("");
  return { title, pages: [head(title) + work + foot()], key: head("Answers", true) + `<p class="ps-hint">${title}</p>` + key + foot(), count: no };
}
function buildList(r) {
  const w = cleanWords(S.words), title = "This week's spelling words";
  const table = `<table class="ps-table"><thead><tr><th>Look and say it</th><th>Copy it</th><th>Cover it and write it</th><th>Once more</th></tr></thead><tbody>${w.map(x => `<tr><th scope="row">${esc(x)}</th><td></td><td></td><td></td></tr>`).join("")}</tbody></table>`;
  const mixed = r.mix(w.filter(x => x.length > 2)).slice(0, 10).map(x => [scramble(x, r), x]), ws = wordSearch(w, r);
  const grid = found => `<div class="ps-grid" style="--n:${ws.grid.length}" ${found ? "" : 'role="img" aria-label="Word search letters"'}>${ws.grid.map((row, y) => row.map((c, x) => `<span${found && found.has(y + "," + x) ? ' class="hit"' : ""}>${c}</span>`).join("")).join("")}</div>`;
  const hits = new Set(); if (ws) ws.spots.forEach(([t, y, x, dy, dx]) => [...t].forEach((_, i) => hits.add(`${y + dy * i},${x + dx * i}`)));
  const p2 = (mixed.length ? section("Unscramble the words", `<ol class="ps-q short">${mixed.map(([s]) => `<li><div><span class="ps-mix">${esc(s)}</span> <span class="gap w"></span></div></li>`).join("")}</ol>`) : "")
    + (ws ? section("Find the words", grid() + `<p class="ps-words">${ws.list.map(x => `<span>${x.toLowerCase()}</span>`).join("")}</p>`, "Words go across, down and on a slant.") : "");
  const key = section("Unscramble the words", `<ol class="ps-key">${mixed.map(([, a]) => `<li><b>${esc(a)}</b></li>`).join("")}</ol>`) + (ws ? section("Find the words", grid(hits)) : "");
  return { title, pages: [head(title) + `<p class="ps-hint">Look at the word and say it. Copy it. Then cover it and write it on your own.</p>` + table + foot(), head("Play with your words") + p2 + foot()], key: head("Answers", true) + key + foot(), count: w.length };
}

/* ---------- the controls ---------- */
const picks = $("#psGrades"), topicBox = $("#psTopics"), out = $("#psOut"), bar = $("#psBar");
function drawGrades() {
  picks.innerHTML = "";
  GRADES.forEach(g => {
    const b = el("button", "level", `<b>${g}</b>`); b.type = "button"; b.setAttribute("aria-label", name(g)); b.setAttribute("aria-pressed", g === S.g);
    b.addEventListener("click", () => { if (g === S.g) return; S.g = g; const have = topicsFor(g).map(x => x[0]); S.t = S.t.filter(id => have.includes(id)); if (!S.t.length) S.t = [have[0]]; S.n = newNumber(); draw(); });
    picks.append(b);
  });
}
function drawTopics() {
  $$("[data-mode]").forEach(b => { const on = b.dataset.mode === S.mode; b.setAttribute("aria-pressed", on); });
  const list = S.mode === "list";
  $("#psList").hidden = !list; $("#psPick").hidden = list || !S.g; $("#psGradeRow").hidden = list;
  if (list || !S.g) return;
  topicBox.innerHTML = "";
  topicsFor(S.g).forEach(([id, label]) => {
    const on = S.t.includes(id), b = el("button", "ps-chip", esc(label)); b.type = "button"; b.setAttribute("aria-pressed", on);
    b.addEventListener("click", () => {
      if (S.mode === "english") S.t = [id]; // one kind of reading or writing fills a page
      else if (on) { if (S.t.length === 1) return; S.t = S.t.filter(x => x !== id); }
      else S.t = [...S.t, id].slice(-MAX_TOPICS);
      draw(); const again = $$(".ps-chip", topicBox).find(x => x.textContent === label); if (again) again.focus({ preventScroll: true });
    });
    topicBox.append(b);
  });
  $("#psHow").textContent = S.mode === "math" ? "Pick up to three. Mixing topics makes good review." : "Pick one.";
}
let answersOpen = false;
function draw() {
  drawGrades(); drawTopics();
  const ready = S.mode === "list" ? cleanWords(S.words).length >= 3 : S.g && S.t.length;
  bar.hidden = !ready; out.hidden = !ready;
  if (!ready) { out.innerHTML = ""; return; }
  const s = build(); remember();
  const size = S.mode === "list" ? (s.count > 12 ? " full" : "") : S.t.length > 2 ? " three" : "";
  out.innerHTML = s.pages.map(p => `<article class="ps${size}">${p}</article>`).join("") + `<article class="ps key${answersOpen ? "" : " shut"}" id="psKey">${s.key}</article>`;
  $("#psAnswers").textContent = answersOpen ? "Hide the answers" : "Show the answers";
  const n = $(".share-note"); if (n) n.remove();
}
$$("[data-mode]").forEach(b => b.addEventListener("click", () => {
  if (b.dataset.mode === S.mode) return;
  S.mode = b.dataset.mode; answersOpen = false;
  if (S.mode !== "list" && S.g) S.t = [topicsFor(S.g)[0][0]]; else if (S.mode !== "list") S.t = [];
  draw(); if (S.mode === "list") $("#psWords").focus({ preventScroll: true });
}));
const words = $("#psWords");
words.addEventListener("input", () => { S.words = words.value; const n = cleanWords(words.value).length; $("#psCount").textContent = n >= MAX_WORDS ? `${MAX_WORDS} words, which is a full page.` : n >= 3 ? `${n} words. Add more, or print this one.` : "Type at least three words."; draw(); });
$("#psSample").addEventListener("click", () => { words.value = "friend, because, thought, laugh, enough, people, caught, school, answer, island"; words.dispatchEvent(new Event("input")); });
$("#psNew").addEventListener("click", () => { S.n = newNumber(); draw(); });
$("#psAnswers").addEventListener("click", () => { answersOpen = !answersOpen; $("#psKey").classList.toggle("shut", !answersOpen); $("#psAnswers").textContent = answersOpen ? "Hide the answers" : "Show the answers"; if (answersOpen) $("#psKey").scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }); });
$("#psPrint").addEventListener("click", e => {
  const b = e.currentTarget;
  if (window.PREVIEW_ONLY) return Share.note(b, "Printing is switched off in this preview. On the live website, this button opens your phone's print screen.");
  window.print();
  setTimeout(() => Share.note(b, "Nothing happened? Apps like Facebook can block printing. Send yourself the link and open it in Safari or Chrome."), 1500);
});
$("#psSend").addEventListener("click", e => {
  const q = Object.fromEntries(new URLSearchParams(address())), what = S.mode === "list" ? "A practice page for this week's spelling words" : `A free ${name(S.g)} practice sheet: ${S.t.map(id => (S.mode === "math" ? BSQ.T[id] : ENGLISH[id]).name.toLowerCase()).join(", ")}`;
  Share.send(e.currentTarget, `${what}, with answers:\n${Share.link("practice.html", { ...q, via: "sheetlink" })}`, "Link copied. It opens this exact sheet.");
});
$("#psForm").addEventListener("submit", e => e.preventDefault());
readAddress(); words.value = S.words;
if (S.g && S.mode !== "list" && !S.t.length) S.t = [topicsFor(S.g)[0][0]];
draw();
}
