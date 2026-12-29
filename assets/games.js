/* BrightSteps games page. The words, stories and sentences are in games-words.js.
   Nothing a child types leaves the page. Stars and the chosen grade are kept only in this browser. */
/* BrightSteps games: typing and spelling.
   Nothing a child types leaves the page. Stars are kept only in this browser.

   EDIT THESE to change the words.
   TYPING: each level has a name, a short goal and its words. "pick" is how many come up in one round.
   SPELLING: one list for each grade, as [word, sentence]. Put ___ where the word goes. */
const PER_ROUND = 8; // spelling words in one round

{
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5"/></svg>';
const gradeWord = g => (g === "K" ? "Kindergarten" : "Grade " + g);
const GRADES = ["K", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String);
const gradeFile = g => (g === "K" ? "kindergarten.html" : `grade-${g}.html`);
const stage = $("#stage");
let grade = null;

/* ---------- stars, kept in this browser only ---------- */
let saved = { t: {}, s: {}, r: {}, f: {}, m: {} }; // stars for typing levels, then spelling, reading, sentences and math by grade
try { const j = JSON.parse(localStorage.getItem("bs-games")); if (j && j.t) saved = { ...saved, ...j }; } catch (_) { /* private browsing: stars last until the page closes */ }
const save = () => { try { localStorage.setItem("bs-games", JSON.stringify(saved)); } catch (_) { /* same */ } };
const star = (on, i = 0) => `<svg class="star${on ? " on" : ""}" style="--i:${i}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"/></svg>`;
const stars = n => [0, 1, 2].map(i => star(i < n, i)).join("");
const best = (kind, n) => { saved[kind][grade] = Math.max(saved[kind][grade] || 0, n); save(); };
const starWord = n => (n ? `${n} of 3 stars` : "no stars yet");

/* ---------- the climb ---------- */
function climb(steps) {
  const W = 560, H = 104, x0 = 12, top = 34, dx = (W - 60) / steps, dy = (H - top - 8) / steps;
  const spot = i => [x0 + 14 + dx * i, H - 8 - dy * i];
  let d = `M${x0} ${H - 8}`;
  for (let i = 0; i <= steps; i++) d += `H${(x0 + 28 + dx * i).toFixed(1)}` + (i < steps ? `V${spot(i + 1)[1].toFixed(1)}` : "");
  const box = el("div", "", `<svg class="climb" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="way0" d="${d}"/><path class="way1" d="${d}" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/><g><circle class="halo" r="20"/><circle class="sun" r="12"/></g></svg>`);
  const g = box.querySelector("g"), way = box.querySelector(".way1");
  box.go = i => { const [x, y] = spot(i); g.style.transform = `translate(${x}px,${y - 18}px)`; way.style.strokeDashoffset = i ? 1 - i / steps : 1.02; };
  box.go(0);
  return box;
}

/* ---------- keyboard on the screen ---------- */
const ROWS = ["qwertyuiop", "asdfghjkl;", "zxcvbnm,."];
const FINGER = {}; // 0 to 3 left little finger to pointer, 4 and 5 thumbs, 6 to 9 right pointer to little finger
["qaz", "wsx", "edc", "rfvtgb", "", " ", "yhnujm", "ik,", "ol.", "p;"].forEach((s, i) => [...s].forEach(c => FINGER[c] = i));
const FNAME = ["left little finger", "left ring finger", "left middle finger", "left pointer finger", "thumb", "thumb", "right pointer finger", "right middle finger", "right ring finger", "right little finger"];
const tone = f => (f === 5 ? "" : "f" + (f < 4 ? f : 9 - f));

/* act when the finger lands, so quick two-thumb typing isn't lost; a click with no finger or mouse (detail 0) comes from a screen reader */
function tap(b, go) {
  b.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); go(); });
  b.addEventListener("click", e => { if (!e.detail) go(); });
}
function keyboard(press, spelling) {
  const kb = el("div", "kb" + (spelling ? " kb-touch" : ""));
  const add = (row, k, label, cls, aria) => {
    const b = el("button", "key " + cls, label);
    b.type = "button"; b.tabIndex = -1; b.dataset.k = k; b.setAttribute("aria-label", aria || label);
    tap(b, () => press(k));
    row.append(b);
  };
  ROWS.forEach((r, i) => {
    const row = el("div", "kb-row");
    if (i === 2 && !spelling) add(row, "Shift", "Shift", "shift", "Shift");
    let letters = [...r];
    if (spelling) letters = letters.filter(c => /[a-z]/.test(c));
    letters.forEach(c => add(row, c, c, (spelling ? "" : tone(FINGER[c])) + (!spelling && (c === "f" || c === "j") ? " bump-key" : ""), c === ";" ? "semicolon" : c === "," ? "comma" : c === "." ? "period" : c.toUpperCase()));
    if (spelling && i === 1) row.firstChild.style.gridColumn = "2 / span 2";
    if (spelling && i === 2) add(row, "Backspace", "Delete", "back", "Delete the last letter");
    kb.append(row);
  });
  if (!spelling) { const row = el("div", "kb-row"); add(row, " ", "Space", "space", "Space"); kb.append(row); }
  kb.key = k => kb.querySelector(`[data-k="${k === "\\" ? "" : k}"]`);
  kb.addEventListener("contextmenu", e => e.preventDefault());
  return kb;
}
function hands() {
  const tall = [44, 62, 70, 60], svg = [];
  tall.forEach((h, i) => svg.push(`<rect class="f${i}" data-f="${i}" x="${20 + i * 27}" y="${78 - h}" width="22" height="${h + 14}" rx="11"/>`));
  svg.push('<rect data-f="4" x="126" y="72" width="40" height="20" rx="10"/><rect x="20" y="80" width="103" height="30" rx="14"/>');
  svg.push('<rect data-f="5" x="194" y="72" width="40" height="20" rx="10"/><rect x="237" y="80" width="103" height="30" rx="14"/>');
  [...tall].reverse().forEach((h, i) => svg.push(`<rect class="f${3 - i}" data-f="${6 + i}" x="${237 + i * 27}" y="${78 - h}" width="22" height="${h + 14}" rx="11"/>`));
  const box = el("div", "", `<svg class="hands" viewBox="0 0 360 112" aria-hidden="true">${svg.join("")}</svg>`);
  box.light = (...f) => box.querySelectorAll("[data-f]").forEach(r => r.classList.toggle("lit", f.includes(+r.dataset.f)));
  return box;
}

/* ---------- one game at a time gets the keys ---------- */
let active = null;
function play(game) {
  active = game;
  document.body.classList.toggle("playing", !!game);
  if (!game) return;
  game.box.classList.remove("finished");
  game.box.focus({ preventScroll: true });
  const r = game.box.getBoundingClientRect(), head = document.querySelector(".top");
  const under = head && getComputedStyle(head).position === "sticky" ? head.offsetHeight : 0;
  if (r.top < under || r.bottom > innerHeight) game.box.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
}
addEventListener("keydown", e => {
  if (!active || e.ctrlKey || e.metaKey || e.altKey) return;
  const on = e.target.closest && e.target.closest("a, button, input, select, textarea, summary");
  if (on && (e.key === "Enter" || e.key === " ")) return; // the button they're on should still work
  let k = e.key;
  if (k === "Process" || k === "Unidentified") k = /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : k; // some language keyboards hide the letter
  if (k === "Escape") return void active.stop();
  if (!active.key) return; // tapping games leave the keyboard alone
  if (k.length !== 1 && !["Shift", "Backspace", "Enter"].includes(k)) return;
  e.preventDefault();
  if (!e.repeat || k === "Backspace") active.key(k);
});
addEventListener("keyup", e => { if (e.key === "Shift" && active && active.shiftUp) active.shiftUp(); });
/* a click on a button inside a game hands the keys straight back to the game */
const button = (label, cls, go) => {
  const b = el("button", "btn " + cls, label); b.type = "button";
  b.addEventListener("click", e => { go(); if (e.detail && active) active.box.focus({ preventScroll: true }); });
  return b;
};
const topRow = (stop) => {
  const t = el("div", "g-top", "<span></span>"), b = el("button", "link", "Stop");
  b.type = "button"; b.addEventListener("click", stop); t.append(b);
  t.say = s => t.firstChild.textContent = s;
  return t;
};
function picker(wrap, items, chosen, choose) {
  wrap.innerHTML = "";
  items.forEach(([id, big, small, n, aria]) => {
    const b = el("button", "level", `<b>${big}</b>${small ? `<span>${small}</span>` : ""}<span class="mini">${stars(n)}</span>`);
    b.type = "button"; b.setAttribute("aria-pressed", id === chosen); b.setAttribute("aria-label", `${aria}, ${starWord(n)}`);
    b.addEventListener("click", () => choose(id));
    wrap.append(b);
  });
  const now = wrap.querySelector('[aria-pressed="true"]');
  if (now && wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = now.offsetLeft - wrap.offsetLeft - wrap.clientWidth / 2 + now.offsetWidth / 2;
}
function finish(box, n, title, text) {
  play(null);
  box.innerHTML = ""; box.classList.add("finished");
  const d = el("div", "g-done"), c = climb(8);
  d.append(c, el("div", "big-stars", stars(n)));
  const h = el("h3", "", title); h.tabIndex = -1;
  d.append(h, el("p", "", `<span class="sr">${starWord(n)}. </span>${text}`));
  box.append(d);
  // under the game's own buttons: where to go next
  const more = el("div", "g-more", `<div class="g-actions"><a class="btn ghost" href="#games">Pick another game</a><a class="btn ghost" href="${gradeFile(grade)}">${gradeWord(grade)} books and practice</a></div>`);
  queueMicrotask(() => d.append(more));
  requestAnimationFrame(() => requestAnimationFrame(() => c.go(8)));
  h.focus({ preventScroll: true });
  const r = box.getBoundingClientRect();
  if (r.top < 0 || r.top > innerHeight * .6) box.scrollIntoView({ block: "start", behavior: "auto" });
  return d;
}

/* ---------- typing ---------- */
const typing = { box: stage, level: 0 };
{
  const g = typing;
  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
  const drawLevels = () => picker($("#levels"), TYPING.map((l, i) => [i, i + 1, l.name, saved.t[i] || 0, `Level ${i + 1}, ${l.name}`]), g.level, i => { if (active === g) play(null); g.level = i; g.ready(); });
  g.ready = () => {
    drawLevels();
    const l = TYPING[g.level], d = el("div", "g-ready");
    g.box.classList.remove("finished");
    d.append(el("h3", "", `Level ${g.level + 1}: ${l.name}`), el("p", "", l.goal + (touch ? " Tap the letters on the keyboard you'll see here." : "")), button(`Start ${ARROW}`, "lg", g.start));
    g.box.innerHTML = ""; g.box.append(d);
  };
  g.stop = () => { play(null); g.ready(); };
  g.start = () => {
    const l = TYPING[g.level];
    // letter levels: every key comes up at least once, in groups of four
    if (l.keys) {
      let pool = [];
      while (pool.length < l.pick * 4) { const more = shuffle([...l.keys]); if (l.keys.length > 2 && more[0] === pool[pool.length - 1]) more.reverse(); pool.push(...more); }
      g.items = Array.from({ length: l.pick }, (_, i) => pool.slice(i * 4, i * 4 + 4).join(""));
    } else g.items = shuffle(l.words).slice(0, l.pick);
    Object.assign(g, { at: 0, pos: 0, hits: 0, misses: 0, slipped: false, shift: false, t0: 0 });
    g.top = topRow(g.stop); g.way = climb(g.items.length);
    g.word = el("div", "g-word"); g.tip = el("p", "g-tip"); g.tip.setAttribute("aria-live", "polite");
    g.hands = hands(); g.kb = keyboard(k => active === g && g.key(k, true));
    g.box.innerHTML = ""; g.box.append(g.top, g.way, g.word, g.tip, g.hands, g.kb);
    g.show(); play(g);
  };
  g.need = () => g.items[g.at][g.pos];
  g.show = () => {
    const w = g.items[g.at]; let n = 0;
    g.top.say(`Level ${g.level + 1}, ${g.at + 1} of ${g.items.length}`);
    g.word.className = "g-word" + (w.length > 14 ? " long" : "");
    g.word.innerHTML = w.split(/(?<= )/).map(p => `<span class="w">${[...p].map(c => { const i = n++; return `<i class="${i < g.pos ? "ok" : i === g.pos ? "now" : ""}">${c === " " ? "&nbsp;" : c}</i>`; }).join("")}</span>`).join("");
    g.word.setAttribute("aria-label", w); g.word.setAttribute("role", "img");
    g.hint();
  };
  g.hint = (oops) => {
    const c = g.need(), low = c.toLowerCase(), cap = c !== low, f = FINGER[low];
    g.kb.querySelectorAll(".want, .stuck").forEach(k => k.classList.remove("want", "stuck"));
    const shiftFirst = cap && !g.shift;
    if (cap) g.kb.key("Shift").classList.add(g.shift ? "stuck" : "want");
    if (!shiftFirst) g.kb.key(low).classList.add("want");
    g.hands.light(...(cap ? [f, f < 5 ? 9 : 0] : [f]));
    const name = c === " " ? "Space" : c === "," ? "the comma" : c === "." ? "the period" : low.toUpperCase();
    const word = touch ? "Tap" : "Press";
    g.tip.textContent = (oops ? "Not that one. " : "") + (cap ? (touch ? (g.shift ? `Now tap ${name}` : `Tap Shift, then ${name}`) : `Hold Shift and press ${name}`) : `${word} ${name}`) + (touch ? "." : cap ? "." : ` with your ${FNAME[f]}.`);
  };
  g.shiftUp = () => { if (g.shift && !g.sticky) { g.shift = false; g.hint(); } };
  g.key = (k, tapped) => {
    if (k === "Shift") { g.shift = tapped ? !g.shift : true; g.sticky = !!tapped; return g.hint(); }
    if (k.length !== 1) return;
    if (tapped && g.shift) k = k.toUpperCase();
    const c = g.need();
    if (!g.t0) g.t0 = Date.now();
    const kb = g.kb.key(k.toLowerCase().replace(/["\\\]]/g, ""));
    if (kb) { kb.classList.add("down"); setTimeout(() => kb.classList.remove("down"), 110); }
    if (tapped && g.shift) { g.shift = false; }
    if (k !== c) {
      if (!g.slipped) g.misses++; // one slip for each letter, however many wrong keys
      g.slipped = true;
      g.word.classList.remove("oops"); void g.word.offsetWidth; g.word.classList.add("oops");
      return g.hint(true);
    }
    g.hits++; g.slipped = false; g.pos++;
    if (g.pos === g.items[g.at].length) {
      g.at++; g.pos = 0; g.way.go(g.at);
      if (g.at === g.items.length) return g.end();
    }
    g.show();
  };
  g.end = () => {
    const right = Math.round((g.hits - g.misses) / g.hits * 100), n = right >= 95 ? 3 : right >= 85 ? 2 : 1;
    const wpm = Math.round(g.hits / 5 / ((Date.now() - g.t0) / 60000));
    saved.t[g.level] = Math.max(saved.t[g.level] || 0, n); save(); drawLevels();
    const l = TYPING[g.level], last = g.level === TYPING.length - 1;
    const d = finish(g.box, n, ["Good try!", "Nice typing!", "Wow, brilliant!"][n - 1],
      `You got <b>${right}%</b> of the keys on the first try${l.words ? `, at about <b>${wpm} word${wpm === 1 ? "" : "s"} a minute</b>` : ""}. ${n === 3 ? (last ? "That was the last level!" : "You're ready for the next level.") : "Go slowly. Speed comes later."}`);
    const row = el("div", "g-actions");
    const again = button("Play again", n > 1 && !last ? "ghost" : "", g.start);
    const next = !last && button(`Next level ${ARROW}`, n > 1 ? "" : "ghost", () => { g.level++; drawLevels(); g.start(); });
    row.append(...(next ? (n > 1 ? [next, again] : [again, next]) : [again]));
    d.append(row);
  };
  g.open = () => { const i = TYPING.findIndex((_, n) => !saved.t[n]); g.level = i < 0 ? 0 : i; g.ready(); };
}

const HEAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8v4h3l4 3.5v-11L6 8zM13 7.5a3.5 3.5 0 0 1 0 5M15.3 5a7 7 0 0 1 0 10"/></svg>';
const EYE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.4"/></svg>';

/* ---------- the voice ---------- */
const voice = { said: 0 };
{
  const synth = window.speechSynthesis;
  const pick = () => { const all = synth ? synth.getVoices() : []; return ["en-CA", "en-US", "en-GB", "en"].map(l => all.find(v => v.lang.replace("_", "-").startsWith(l))).find(Boolean); };
  if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", () => {}); // asks some browsers to load their voices early
  if (synth) synth.getVoices();
  /* says the lines in order; calls silent() if this device can't talk */
  voice.say = (lines, silent) => {
    const turn = ++voice.said;
    if (!synth || (synth.getVoices().length && !pick())) return silent();
    const busy = synth.speaking || synth.pending;
    if (busy) synth.cancel();
    let started = false;
    const go = () => {
      if (turn !== voice.said) return;
      voice.keep = lines.map(t => { // kept, because some browsers drop a voice nothing points to
        const u = new SpeechSynthesisUtterance(t), v = pick();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
        u.rate = .85; u.onstart = () => started = true;
        synth.speak(u); return u;
      });
    };
    busy ? setTimeout(go, 80) : go();
    setTimeout(() => { if (!started && turn === voice.said) { synth.cancel(); silent(); } }, 3500);
  };
  voice.hush = () => { voice.said++; if (synth) synth.cancel(); };
}

/* ---------- spelling ---------- */
/* marks each letter of a try as fine, wrong, or a gap where one is missing */
function mark(tried, word) {
  const n = tried.length, m = word.length, t = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++)
    t[i][j] = !i ? j : !j ? i : Math.min(t[i - 1][j - 1] + (tried[i - 1] !== word[j - 1]), t[i - 1][j] + 1, t[i][j - 1] + 1);
  const out = []; let i = n, j = m;
  while (i || j) {
    if (i && j && tried[i - 1] === word[j - 1] && t[i][j] === t[i - 1][j - 1]) { out.unshift(["", tried[--i]]); j--; }
    else if (i && j && t[i][j] === t[i - 1][j - 1] + 1) { out.unshift(["bad", tried[--i]]); j--; }
    else if (j && t[i][j] === t[i][j - 1] + 1) { out.unshift(["gap", ""]); j--; }
    else out.unshift(["bad", tried[--i]]);
  }
  return out;
}
const spelling = { box: stage };
{
  const g = spelling;
  g.ready = () => {
    const d = el("div", "g-ready");
    g.box.classList.remove("finished");
    d.append(el("h3", "", `${gradeWord(grade)} words`), el("p", "", `Listen to each word, then spell it. There are ${PER_ROUND} words in a round.`), button(`Start ${ARROW}`, "lg", () => g.start()));
    g.box.innerHTML = ""; g.box.append(d);
  };
  g.quit = () => { voice.hush(); clearTimeout(g.timer); play(null); };
  g.stop = () => { g.quit(); g.ready(); };
  g.start = list => {
    g.items = list || shuffle(SPELLING[grade]).slice(0, PER_ROUND);
    g.again = !!list;
    Object.assign(g, { at: 0, good: 0, missed: [] });
    g.top = topRow(g.stop); g.way = climb(g.items.length);
    g.line = el("p", "g-say"); g.last = el("div", "g-last"); g.entry = el("div", "g-entry");
    g.msg = el("p", "g-msg"); g.msg.setAttribute("aria-live", "polite");
    g.btns = el("div", "g-btns");
    g.hear = button(`${HEAR}Hear it`, "ghost", g.speak);
    g.look = button(`${EYE}Show me`, "ghost", () => g.peek(false));
    g.go = button("Check", "", () => g.key("Enter"));
    g.btns.append(g.hear, g.look, g.go);
    g.kb = keyboard(k => active === g && g.key(k), true);
    g.box.innerHTML = ""; g.box.append(g.top, g.way, g.line, g.last, g.entry, g.msg, g.btns, g.kb);
    play(g); g.next();
  };
  const word = () => g.items[g.at][0];
  g.next = () => {
    Object.assign(g, { typed: "", tries: 0, state: "spell", helped: false });
    g.top.say(`${g.again ? "Practice" : gradeWord(grade)}, word ${g.at + 1} of ${g.items.length}`);
    g.line.innerHTML = g.items[g.at][1].replace(/___([.,!?;]*)/, '<span class="nb"><span class="blank"><span class="sr">blank</span></span>$1</span>');
    g.last.innerHTML = ""; g.go.textContent = "Check"; g.look.disabled = false;
    g.tell("Listen, then type the word."); g.draw(); g.speak();
  };
  g.tell = (s, good) => { g.msg.textContent = s; g.msg.classList.toggle("good", !!good); };
  g.speak = () => voice.say([word(), g.items[g.at][1].replace("___", word()), word()], () => { if (active === g && g.state === "spell") g.peek(true); });
  g.draw = () => {
    const w = word(), boxes = ["K", "1", "2"].includes(grade) && g.state !== "good";
    g.entry.className = "g-entry" + (w.length > 10 || g.typed.length > 10 ? " long" : "") + (g.state === "good" ? " right" : "");
    g.entry.setAttribute("role", "img"); g.entry.setAttribute("aria-label", g.typed ? "You typed " + [...g.typed].join(" ") : "Nothing typed yet");
    g.entry.innerHTML = boxes
      ? Array.from({ length: Math.max(w.length, g.typed.length) }, (_, i) => `<i class="box${i === g.typed.length ? " now" : ""}">${g.typed[i] || ""}</i>`).join("")
      : [...g.typed].map(c => `<i>${c}</i>`).join("") + (g.state === "good" ? "" : '<span class="caret"></span>');
  };
  /* shows the word for a moment, then hides it so it still has to be remembered */
  g.peek = (noSound) => {
    if (g.state !== "spell") return;
    g.helped = true; clearTimeout(g.timer);
    g.state = "peek"; g.typed = "";
    g.entry.className = "g-entry peek" + (word().length > 10 ? " long" : "");
    g.entry.setAttribute("aria-label", [...word()].join(" "));
    g.entry.innerHTML = [...word()].map(c => `<i>${c}</i>`).join("");
    g.tell(noSound ? "This device has no English voice, so look closely instead." : "Look closely. It hides in a moment.");
    g.timer = setTimeout(() => g.hide(), 2500 + word().length * 200);
  };
  g.hide = () => { clearTimeout(g.timer); if (g.state !== "peek") return; g.state = "spell"; g.tell("Now type it."); g.draw(); };
  g.key = k => {
    if (k === "Shift") return;
    if (g.state === "good") { if (k === "Enter") g.advance(); return; }
    if (k === "Backspace") { g.hide(); g.typed = g.typed.slice(0, -1); return g.draw(); }
    if (k === "Enter") return g.check();
    k = k.toLowerCase();
    if (!/^[a-z]$/.test(k) || g.typed.length >= 18) return;
    g.hide();
    g.typed += k; g.draw();
  };
  g.check = () => {
    if (g.state === "peek") return;
    if (!g.typed) return g.tell("Type the word first.");
    const w = word(), t = g.typed;
    if (t === w) {
      const first = !g.tries && !g.helped;
      if (first) g.good++; else g.missed.push(g.items[g.at]);
      g.state = "good"; g.way.go(g.at + 1); g.last.innerHTML = "";
      g.line.innerHTML = g.items[g.at][1].replace("___", `<b>${w}</b>`);
      g.look.disabled = true;
      g.go.textContent = g.at + 1 === g.items.length ? "See my stars" : "Next word";
      g.tell(first ? ["You got it!", "Yes, that's right!", "Perfect!", "Great spelling!"][g.at % 4] : "That's it now!", true);
      return g.draw();
    }
    g.tries++;
    g.last.innerHTML = `<small>You typed</small>` + mark(t, w).map(([c, l]) => `<i class="${c}">${l}</i>`).join("");
    g.typed = "";
    if (g.tries === 1) { g.tell("Almost! Fix the marked spots and try again."); return g.draw(); }
    g.last.innerHTML = `<small>It's spelled</small>${[...w].map(c => `<i>${c}</i>`).join("")}`;
    g.tell("Copy it once to help you remember."); g.draw();
  };
  g.advance = () => { if (++g.at < g.items.length) return g.next(); g.end(); };
  g.end = () => {
    voice.hush();
    const total = g.items.length, part = g.good / total, n = part >= .85 ? 3 : part >= .6 ? 2 : 1, missed = g.missed;
    if (!g.again) best("s", n);
    const d = finish(g.box, n, ["Good try!", "Nice spelling!", "Wow, brilliant!"][n - 1],
      `You spelled <b>${g.good} of ${total}</b> right on the first try.${missed.length ? " Here's what to practise:" : ""}`);
    if (missed.length) d.append(el("ul", "g-missed", missed.map(m => `<li>${m[0]}</li>`).join("")));
    const row = el("div", "g-actions");
    if (missed.length) row.append(button(`Practise ${missed.length === 1 ? "that word" : "those words"} ${ARROW}`, "", () => g.start(shuffle(missed))));
    row.append(button("New words", missed.length ? "ghost" : "", () => g.start()));
    d.append(row);
  };
  g.open = g.ready;
}

/* ---------- read and answer ---------- */
const reading = { box: stage };
{
  const g = reading;
  let turn = 0;
  const tale = (s, small) => el("div", "story" + (small ? " beside" : ""), `<h3>${s.t}</h3>` + s.p.map(p => `<p>${p.replace(/\*(.+?)\*/g, "<em>$1</em>")}</p>`).join(""));
  const read = s => voice.say([s.t, ...s.p].map(x => x.replace(/\*/g, "")), () => { if (g.note) g.note.textContent = "This device has no English voice to read with."; });
  g.open = () => { g.turn = turn++; g.ready(); };
  g.ready = () => {
    const list = STORIES[grade], s = g.story = list[g.turn % list.length];
    stage.innerHTML = ""; stage.classList.remove("finished");
    const d = tale(s), row = el("div", "g-actions");
    row.append(button(`${HEAR}Read it to me`, "ghost", () => read(s)), button(`I've read it ${ARROW}`, "", g.start));
    g.note = el("p", "g-msg"); g.note.setAttribute("aria-live", "polite");
    stage.append(d, row, g.note);
  };
  g.stop = () => { voice.hush(); play(null); g.ready(); };
  g.start = () => { voice.hush(); Object.assign(g, { at: 0, good: 0 }); play(g); g.ask(); };
  g.ask = () => {
    const s = g.story, [q, choices, why] = s.q[g.at]; let tries = 0;
    const top = topRow(g.stop); top.say(`Question ${g.at + 1} of ${s.q.length}`);
    const side = el("div", "read-in"), quiz = el("div", "quiz"), h = el("h4", "quiz-q", q), msg = el("p", "g-msg"), old = stage.querySelector(".beside");
    h.tabIndex = -1; msg.setAttribute("aria-live", "polite");
    const story = tale(s, true); story.tabIndex = 0; story.setAttribute("role", "region"); story.setAttribute("aria-label", "The story");
    const list = el("div", "choices");
    shuffle(choices).forEach(c => {
      const b = el("button", "choice", c); b.type = "button";
      b.addEventListener("click", () => {
        if (b.disabled) return;
        if (c !== choices[0]) { tries++; b.disabled = true; b.classList.add("no"); msg.className = "g-msg"; msg.textContent = "Not quite. Look back at the story and try again."; return; }
        if (!tries) g.good++;
        list.querySelectorAll("button").forEach(x => x.disabled = true); b.classList.add("yes");
        msg.className = "g-msg good"; msg.textContent = `Yes! ${why}`;
        const next = button(g.at + 1 === s.q.length ? "See my stars" : `Next question ${ARROW}`, "", () => { if (++g.at < s.q.length) g.ask(); else g.end(); });
        quiz.append(next); next.focus({ preventScroll: true }); next.scrollIntoView({ block: "nearest" });
      });
      list.append(b);
    });
    quiz.append(h, list, msg); side.append(story, quiz);
    const y = old ? old.scrollTop : 0;
    stage.innerHTML = ""; stage.append(top, side); story.scrollTop = y;
    h.focus({ preventScroll: true });
  };
  g.end = () => {
    const total = g.story.q.length, n = g.good === total ? 3 : g.good >= total / 2 ? 2 : 1; best("r", n);
    const d = finish(stage, n, ["Good try!", "Nice reading!", "Wow, brilliant!"][n - 1], `You got <b>${g.good} of ${total}</b> right on the first try.`);
    const row = el("div", "g-actions");
    row.append(button(`Another story ${ARROW}`, "", () => { g.turn++; turn = g.turn + 1; g.ready(); stage.scrollIntoView({ block: "start", behavior: "auto" }); }), button("Read it again", "ghost", g.ready));
    d.append(row);
  };
}

/* ---------- fix the sentence ---------- */
const sentences = { box: stage };
{
  const g = sentences, ROUND = 6;
  g.open = g.ready = () => {
    stage.innerHTML = ""; stage.classList.remove("finished");
    const d = el("div", "g-ready");
    d.append(el("h3", "", "Find the mistake"), el("p", "", "One word in each sentence is wrong. Tap it to fix it."), button(`Start ${ARROW}`, "lg", g.start));
    stage.append(d);
  };
  g.stop = () => { voice.hush(); play(null); g.ready(); };
  g.start = () => { Object.assign(g, { items: shuffle(FIXES[grade]).slice(0, ROUND), at: 0, good: 0 }); g.top = topRow(g.stop); g.way = climb(ROUND); g.area = el("div"); stage.innerHTML = ""; stage.append(g.top, g.way, g.area); play(g); g.ask(); };
  g.ask = () => {
    const [text, right, why] = g.items[g.at]; let tries = 0;
    g.top.say(`Sentence ${g.at + 1} of ${ROUND}`);
    const line = el("div", "tap-line"), msg = el("p", "g-msg", "Tap the word that's wrong."), row = el("div", "g-actions");
    msg.setAttribute("aria-live", "polite");
    const solve = () => {
      if (!tries) g.good++;
      const [before, , after] = text.split("*");
      line.className = "tap-line solved";
      line.innerHTML = `<p>${before}${right ? `<b>${right}</b>` : "<s></s>"}${(right ? after : after.replace(/^ /, ""))}</p>`;
      msg.className = "g-msg good"; msg.textContent = (tries >= 2 ? "Here it is. " : "Yes! ") + why;
      g.way.go(g.at + 1);
      const next = button(g.at + 1 === ROUND ? "See my stars" : `Next sentence ${ARROW}`, "", () => { if (++g.at < ROUND) g.ask(); else g.end(); });
      row.innerHTML = ""; row.append(next); next.focus({ preventScroll: true });
    };
    // each word is a button; punctuation next to a word stays beside it
    text.split(" ").forEach(w => {
      const bad = w.includes("*"), m = w.replace(/\*/g, "").match(/^(.*?)([.,?!]*)$/);
      const b = el("button", "tap", m[1]); b.type = "button";
      b.addEventListener("click", () => {
        if (bad) return solve();
        tries++; b.disabled = true;
        if (tries >= 2) return solve();
        msg.textContent = `“${m[1]}” is fine. Try another word.`;
      });
      const span = el("span", "tap-word"); span.append(b, m[2]); line.append(span);
    });
    row.append(button(`${HEAR}Hear it`, "ghost", () => voice.say([text.replace(/\*/g, "")], () => { msg.textContent = "This device has no English voice to read with."; })));
    g.area.innerHTML = ""; g.area.append(line, msg, row);
  };
  g.end = () => {
    voice.hush();
    const n = g.good >= 5 ? 3 : g.good >= 3 ? 2 : 1; best("f", n);
    const d = finish(stage, n, ["Good try!", "Nice work!", "Wow, brilliant!"][n - 1], `You found <b>${g.good} of ${ROUND}</b> mistakes on the first tap.`);
    const row = el("div", "g-actions"); row.append(button(`Play again ${ARROW}`, "", g.start)); d.append(row);
  };
}

/* ---------- math facts race ---------- */
const math = { box: stage };
{
  const g = math, SECONDS = 60, r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), any = a => a[r(0, a.length - 1)];
  const neg = n => (n < 0 ? `(−${-n})` : n), minus = n => String(n).replace("-", "−");
  const add = m => { const s = r(1, m), a = r(0, s); return [`${a} + ${s - a}`, s]; };
  const sub = m => { const a = r(1, m), b = r(0, a); return [`${a} − ${b}`, a - b]; };
  const times = (tables, top) => { const a = any(tables), b = r(1, top); return [Math.random() < .5 ? `${a} × ${b}` : `${b} × ${a}`, a * b]; };
  const over = (tables, top) => { const a = any(tables), b = r(1, top); return [`${a * b} ÷ ${a}`, b]; };
  const upTo = n => Array.from({ length: n - 1 }, (_, i) => i + 2);
  const square = () => { const a = r(2, 12); return Math.random() < .6 ? [`${a}²`, a * a] : [`√${a * a}`, a]; };
  const intAdd = () => { const a = r(-12, 12), b = r(-12, 12) || -5; return Math.random() < .5 ? [`${minus(a)} + ${neg(b)}`, a + b] : [`${minus(a)} − ${neg(b)}`, a - b]; };
  const intTimes = () => { const a = r(2, 12) * any([1, -1]), b = r(2, 9) * any([1, -1]); return Math.random() < .5 ? [`${minus(a)} × ${neg(b)}`, a * b] : [`${minus(a * b)} ÷ ${neg(b)}`, a]; };
  /* what each grade gets: [a short description, how to make a question, how many right for 2 and 3 stars] */
  const SETS = {
    K: ["Adding up to 5", () => add(5), 5, 10], 1: ["Adding and taking away up to 10", () => any([add, sub])(10), 6, 12], 2: ["Adding and taking away up to 20", () => any([add, sub])(20), 8, 15],
    3: ["2, 5 and 10 times tables", () => (Math.random() < .7 ? times([2, 5, 10], 10) : over([2, 5, 10], 10)), 8, 16], 4: ["Times tables up to 10", () => (Math.random() < .7 ? times(upTo(10), 10) : over(upTo(10), 10)), 9, 18],
    5: ["Times tables up to 12", () => (Math.random() < .6 ? times(upTo(12), 12) : over(upTo(12), 12)), 9, 18], 6: ["Times tables, division and squares", () => any([() => times(upTo(12), 12), () => over(upTo(12), 12), square])(), 10, 20],
    7: ["Adding and subtracting integers", intAdd, 9, 18], 8: ["All four operations with integers", () => any([intAdd, intTimes])(), 9, 18],
    9: ["Integers, squares and roots", () => any([intAdd, intTimes, square])(), 10, 20], 10: ["Integers, squares and roots", () => any([intAdd, intTimes, intTimes, square])(), 12, 22]
  };
  g.open = g.ready = () => {
    stage.innerHTML = ""; stage.classList.remove("finished");
    const d = el("div", "g-ready"), top = saved.top && saved.top[grade];
    d.append(el("h3", "", SETS[grade][0]), el("p", "", `How many can you get in ${SECONDS} seconds?${top ? ` Your best so far is <b>${top}</b>.` : ""}`), button(`Start ${ARROW}`, "lg", g.start));
    stage.append(d);
  };
  g.stop = () => { clearInterval(g.clock); play(null); g.ready(); };
  g.start = () => {
    clearInterval(g.clock);
    Object.assign(g, { right: 0, typed: "", missed: [], end: Date.now() + SECONDS * 1000, last: "" });
    g.top = topRow(g.stop); g.bar = el("div", "bar", '<i style="width:100%"></i>');
    g.sum = el("div", "sum"); g.msg = el("p", "g-msg"); g.msg.setAttribute("aria-live", "polite");
    const pad = el("div", "pad"), keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", +grade >= 7 ? "-" : "Skip", "0", "Backspace"];
    keys.forEach(k => {
      const b = el("button", "key" + (k.length > 1 ? " word-key" : ""), { "-": "−", Backspace: "Delete" }[k] || k);
      b.type = "button"; b.tabIndex = -1; b.setAttribute("aria-label", { "-": "minus", Backspace: "Delete" }[k] || k); tap(b, () => active === g && g.key(k)); pad.append(b);
    });
    stage.innerHTML = ""; stage.append(g.top, g.bar, g.sum, g.msg, pad);
    if (+grade >= 7) { const row = el("div", "g-actions"); row.append(button("Skip", "ghost sm", () => g.key("Skip"))); stage.append(row); }
    play(g); g.next(); g.tick(); g.clock = setInterval(g.tick, 200);
  };
  g.tick = () => {
    const left = Math.max(0, g.end - Date.now());
    g.bar.firstChild.style.width = left / SECONDS / 10 + "%";
    g.top.say(`${Math.ceil(left / 1000)} seconds, ${g.right} right`);
    if (!left) g.done();
  };
  g.next = () => { let q; do q = SETS[grade][1](); while (q[0] === g.last); [g.q, g.a] = q; g.last = g.q; g.typed = ""; g.slip = false; g.draw(); };
  g.draw = () => { g.sum.innerHTML = `<span>${g.q} =</span> <b>${minus(g.typed) || "&nbsp;"}</b>`; g.sum.classList.remove("oops"); };
  const miss = () => { if (!g.slip) g.missed.push([g.q, g.a]); g.slip = true; };
  g.key = k => {
    if (k === "Skip" || k === "Enter") { if (k === "Enter" && g.typed) return; miss(); g.msg.className = "g-msg"; g.msg.textContent = `${g.q} = ${minus(g.a)}`; return g.next(); }
    if (k === "Backspace") { g.typed = g.typed.slice(0, -1); return g.draw(); }
    if (k === "-" ? g.typed : !/^\d$/.test(k)) return;
    g.typed += k; g.draw();
    const want = String(g.a);
    if (g.typed === want) { if (!g.slip) g.right++; else g.msg.textContent = ""; g.msg.className = "g-msg good"; g.msg.textContent = "Right!"; g.next(); return; }
    if (g.typed.replace("-", "").length >= want.replace("-", "").length) { miss(); g.typed = ""; g.msg.className = "g-msg"; g.msg.textContent = "Not quite. Try again."; g.sum.querySelector("b").innerHTML = "&nbsp;"; void g.sum.offsetWidth; g.sum.classList.add("oops"); }
  };
  g.done = () => {
    clearInterval(g.clock);
    const [, , two, three] = SETS[grade], n = g.right >= three ? 3 : g.right >= two ? 2 : 1;
    saved.top = saved.top || {}; const record = g.right > (saved.top[grade] || 0); if (record) saved.top[grade] = g.right; best("m", n);
    const d = finish(stage, n, ["Good try!", "Nice work!", "Wow, brilliant!"][n - 1], `You got <b>${g.right} right</b> in ${SECONDS} seconds.${record && g.right ? " That's your best yet!" : ""}`);
    if (g.missed.length) { d.append(el("h4", "", "Ones to practise")); d.append(el("ul", "g-missed", g.missed.slice(0, 8).map(([q, a]) => `<li>${q} = ${minus(a)}</li>`).join(""))); }
    const row = el("div", "g-actions"); row.append(button(`Race again ${ARROW}`, "", g.start)); d.append(row);
  };
}

/* ---------- word of the day ---------- */
function daily() {
  const band = Object.keys(DAILY).find(k => k.split(",").includes(grade)), d = new Date();
  const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), [w, means, line] = DAILY[band][day % DAILY[band].length];
  $("#dayWord").textContent = w; $("#dayMeans").textContent = means + "."; $("#dayLine").textContent = line;
  $("#dayHear").onclick = () => voice.say([w, means, line], () => { $("#dayHear").textContent = "No English voice on this device"; });
}

/* ---------- getting around: pick a grade, then a game ---------- */
const GAMES = {
  typing: ["Typing", typing, () => { const v = Object.values(saved.t); return v.length ? `${v.length} of ${TYPING.length} levels` : ""; }],
  spelling: ["Spelling", spelling, "s"], reading: ["Read and answer", reading, "r"], sentences: ["Fix the sentence", sentences, "f"], math: ["Math facts race", math, "m"]
};
let now = null;
function hub() {
  $("#gradePick").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.g === grade));
  $("#afterGrade").hidden = !grade;
  if (!grade) return;
  document.querySelectorAll(".tile").forEach(t => {
    const kind = GAMES[t.hash.slice(1)][2], n = typeof kind === "string" ? saved[kind][grade] || 0 : 0;
    t.querySelector(".tile-stars").innerHTML = typeof kind === "string" ? (n ? stars(n) + `<span class="sr">${starWord(n)}</span>` : "") : kind();
  });
  $("#toGrade").textContent = `${gradeWord(grade)} resources`; $("#toGrade").href = gradeFile(grade); $("#toCheck").href = `level-check.html?grade=${grade}`;
  daily();
}
function route(first) {
  const id = location.hash.slice(1), game = grade && GAMES[id];
  voice.hush(); if (active) { active.stop(); }
  now = game ? id : null;
  $("#hub").hidden = !!game; $("#room").hidden = !game; $("#levels").hidden = id !== "typing";
  if (!game) { hub(); if (!first) scrollTo({ top: 0, behavior: "instant" }); return; }
  stage.innerHTML = "";
  $("#roomName").textContent = game[0]; $("#roomGrade").textContent = gradeWord(grade); $("#roomGrade").hidden = id === "typing";
  stage.setAttribute("aria-label", game[0]);
  game[1].open();
  scrollTo({ top: 0, behavior: "instant" });
  if (!first) $("#roomName").focus({ preventScroll: true });
}
function setGrade(g) { grade = g; saved.g = g; save(); if (GAMES[location.hash.slice(1)]) route(); else hub(); }
GRADES.forEach(g => {
  const b = el("button", "level", `<b>${g}</b>`); b.type = "button"; b.dataset.g = g; b.setAttribute("aria-label", gradeWord(g));
  b.addEventListener("click", () => setGrade(g)); $("#gradePick").append(b);
});
const asked = new URLSearchParams(location.search).get("grade"); // games.html?grade=5 comes from a grade's page
if (GRADES.includes(asked)) { grade = asked; saved.g = asked; save(); } else if (GRADES.includes(saved.g)) grade = saved.g;
addEventListener("hashchange", () => route());
addEventListener("pagehide", () => voice.hush());
route(true);
$("#gClear").addEventListener("click", () => {
  saved = { t: {}, s: {}, r: {}, f: {}, m: {}, g: grade }; save(); hub();
  $("#gClear").textContent = "Stars cleared"; setTimeout(() => $("#gClear").textContent = "Clear the stars", 2500);
});
}
