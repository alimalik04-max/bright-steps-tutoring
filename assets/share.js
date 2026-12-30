/* Two small helpers used across the site.
   Share: opens the phone's share menu, or copies the text on a computer.
   CameFrom: remembers, for this visit only, how someone reached the site, and adds one line to a booking request
   so Ali can see what brings families in. It holds page names and the name of the site they came from, nothing about the person. */
const Share = (() => {
  const SITE = "https://tutoring.alimalikbusiness.ca/";
  const link = (page, extra = {}) => { const q = new URLSearchParams(extra).toString(); return SITE + page + (q ? "?" + q : ""); };
  function note(btn, text) {
    let n = btn.parentElement.nextElementSibling;
    if (!n || !n.classList.contains("share-note")) { n = document.createElement("p"); n.className = "share-note"; n.setAttribute("role", "status"); btn.parentElement.after(n); }
    n.textContent = ""; n.textContent = text;
    return n;
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (_) { return false; }
  }
  /* text already includes the link, so it arrives in one piece in every app */
  async function send(btn, text, done = "Copied. Paste it into a message.") {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text }); return "shared"; } catch (e) { if (e && e.name === "AbortError") return "closed"; }
    }
    if (await copy(text)) { note(btn, done); return "copied"; }
    const n = note(btn, "Copy this and paste it into a message:"), box = document.createElement("textarea");
    box.className = "share-box"; box.readOnly = true; box.rows = Math.min(8, text.split("\n").length + 1); box.value = text; box.setAttribute("aria-label", "Text to copy");
    n.append(box); box.focus({ preventScroll: true }); box.select();
    return "shown";
  }
  return { SITE, link, send, copy, note };
})();

const CameFrom = (() => {
  const VIA = { climb: "a shared Daily Climb result", check: "a shared level check", sheet: "the code on a printed practice sheet", sheetlink: "a shared practice sheet", report: "a shared report card guide", friend: "a friend's link" };
  const HOST = [[/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/duckduckgo/, "DuckDuckGo"], [/facebook\.com$|(^|\.)fb\.|messenger\.com$/, "Facebook"], [/instagram\.com$/, "Instagram"], [/(^|\.)linkedin\.com$|^lnkd\.in$/, "LinkedIn"], [/nextdoor/, "Nextdoor"], [/kijiji/, "Kijiji"], [/chatgpt|openai|perplexity|claude\.ai|gemini/, "an AI assistant"], [/whatsapp/, "WhatsApp"]];
  const KEY = "bs-visit";
  let v = null;
  try { v = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) { /* fine without it */ }
  const page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "").replace(/[^\w-]/g, "").slice(0, 30) || "index";
  if (!v || !Array.isArray(v.pages)) {
    let from = "";
    const via = new URLSearchParams(location.search).get("via");
    if (Object.hasOwn(VIA, via || "")) from = VIA[via];
    else try { const h = new URL(document.referrer).hostname; if (h && h !== location.hostname) from = (HOST.find(([r]) => r.test(h)) || [0, h.slice(0, 60)])[1]; } catch (_) { /* typed the address, or the app hides it */ }
    v = { from, pages: [] };
  }
  if (v.pages[v.pages.length - 1] !== page && v.pages.length < 12) v.pages.push(page);
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (_) { /* fine without it */ }
  const line = () => `Website note: came from ${v.from || "a typed address or an app that doesn't say"}. Pages opened: ${v.pages.join(", ")}.`;
  return { line };
})();
