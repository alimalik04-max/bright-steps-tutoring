/* The Daily Climb: five questions a day, the same five for everyone in a grade.
   The questions come from the date, so nothing needs to be updated by hand. Math and puzzles are made in practice-data.js,
   words are in climb-words.js. No names, and nothing is sent: results stay in this browser. */
{
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5"/></svg>';
const GRADES = ["K", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String);
const name = g => (g === "K" ? "Kindergarten" : "Grade " + g);
const BAND = { K: "K1", 1: "K1", 2: "g23", 3: "g23", 4: "g45", 5: "g45", 6: "g68", 7: "g68", 8: "g68", 9: "g910", 10: "g910" };
const day = iso(today), dayNo = Math.round(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 864e5);
const niceDay = today.toLocaleDateString("en-CA", { month: "short", day: "numeric" }).replace(".", "");
const box = $("#climb"), picks = $("#climbGrades");
const params = new URLSearchParams(location.search);

/* ---------- results kept in this browser ---------- */
let saved = { g: null, d: {} }; // d: { "2027-01-05": { "4": "11011" } }
try { const j = JSON.parse(localStorage.getItem("bs-climb")); if (j && j.d) saved = j; } catch (_) { /* private browsing: kept until the page closes */ }
const keep = () => { const days = Object.keys(saved.d).sort(); while (days.length > 90) delete saved.d[days.shift()]; try { localStorage.setItem("bs-climb", JSON.stringify(saved)); } catch (_) { /* same */ } };

/* ---------- today's five ---------- */
const rows = text => text.trim().split("\n");
function pickRow(list, label, g, shift = 0) { // goes through the whole list before a word comes back
  const order = BSQ.dice(BSQ.hash("order" + label)).mix(list.map((_, i) => i)), at = order[(dayNo + GRADES.indexOf(g) * 13 + shift) % list.length];
  return [list[at], at];
}
function five(g) {
  const band = BAND[g], r = BSQ.dice(BSQ.hash(`climb ${day} ${g}`)), topics = BSQ.GRADES[g], k = topics.length;
  const math = i => ({ kind: "Math", ...BSQ.choice(topics[(dayNo * 2 + i) % k], r) });
  const list = rows(CLIMB.MEANINGS[band]).map(l => l.split(": "));
  const [[word, means], at] = pickRow(list, band + "m", g);
  const others = r.mix(list.filter((_, i) => i !== at)).slice(0, 2).map(x => x[1]);
  const meaning = { kind: "Words", q: `What does “${word}” mean?`, a: means, options: r.mix([means, ...others]), why: `${word[0].toUpperCase() + word.slice(1)} means ${means}.`, say: `What does ${word} mean?` };
  let last;
  if (band === "K1") { const [t] = pickRow(rows(CLIMB.SOUNDS), "sounds", g), [q, a, ...no] = t.split(" | "); last = { kind: "Letters and sounds", q, a, options: r.mix([a, ...no]) }; }
  else { const [t] = pickRow(rows(CLIMB.SPELLINGS[band]), band + "s", g), w = t.split(" "); last = { kind: "Spelling", q: "Which spelling is right?", a: w[0], options: r.mix(w), why: `It's spelled ${w[0]}.` }; }
  return [math(0), meaning, math(1), last, { kind: "Puzzle", ...BSQ.choice(BSQ.PUZZLE[g], r) }];
}

/* ---------- the stairs ---------- */
function stairs(marks, at) {
  const X = i => 46 + i * 92, Y = i => 214 - i * 34, W = 560, H = 262;
  let s = "";
  for (let i = 0; i < 5; i++) s += `<rect x="${X(i)}" y="${Y(i)}" width="${W - X(i)}" height="${H - Y(i)}" class="st ${marks[i] === "1" ? "got" : marks[i] === "0" ? "try" : ""}"/>`;
  for (let i = 0; i < 5; i++) s += `<text x="${X(i) + 46}" y="${Y(i) + 26}" class="num">${i + 1}</text>`;
  const up = at === 0 ? [22, 236] : at === 5 && marks.length === 5 ? [X(4) + 48, Y(4) - 34] : [X(at - 1) + 46, Y(at - 1) - 17];
  const top = marks.length === 5;
  return `<svg class="scene${top ? " top-of" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${top ? "At the top of the stairs" : `On step ${at} of 5`}"><g class="cloud"><ellipse cx="110" cy="62" rx="38" ry="13"/><ellipse cx="138" cy="54" rx="26" ry="15"/></g><g class="cloud two"><ellipse cx="300" cy="34" rx="30" ry="10"/><ellipse cx="322" cy="28" rx="20" ry="11"/></g>${s}<g class="walker" style="transform:translate(${up[0]}px,${up[1]}px)"><g class="rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0-26V-34" transform="rotate(${i * 30})"/>`).join("")}</g><circle class="halo" r="24"/><circle class="sun" r="15"/><path class="face" d="M-5-2v.5M5-2v.5M-5 4q5 4 10 0"/></g></svg>`;
}

/* ---------- read a question aloud, for children who can't read it yet ---------- */
const synth = window.speechSynthesis;
const speak = text => { if (!synth) return; synth.cancel(); const u = new SpeechSynthesisUtterance(text.replace(/___/g, "blank").replace(/−/g, "minus").replace(/×/g, "times").replace(/÷/g, "divided by").replace(/[“”]/g, "")); u.lang = "en-CA"; u.rate = .85; synth.speak(u); };

let grade = null, qs = [], at = 0, marks = "";
const show = () => { const y = box.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .5) box.scrollIntoView({ block: "start", behavior: "auto" }); };
function drawGrades() {
  picks.innerHTML = "";
  GRADES.forEach(g => {
    const done = (saved.d[day] || {})[g], b = el("button", "level" + (done ? " done" : ""), `<b>${g}</b>`); b.type = "button";
    b.setAttribute("aria-label", name(g) + (done ? ", done today" : "")); b.setAttribute("aria-pressed", g === grade);
    b.addEventListener("click", () => open(g));
    picks.append(b);
  });
}
function open(g) {
  if (synth) synth.cancel();
  grade = saved.g = g; keep(); drawGrades(); document.body.classList.remove("playing");
  const got = (saved.d[day] || {})[g];
  if (got) { qs = five(g); marks = got; return finish(false); }
  const d = el("div", "g-ready"), sent = theirs(g);
  d.innerHTML = stairs("", 0) + `<h3>${name(g)}, ${niceDay}</h3><p>${sent || "Five steps to the top: math, words and one puzzle. One try for each."}</p>`;
  const row = el("div", "g-actions"), go = el("button", "btn lg", `Start the climb ${ARROW}`); go.type = "button";
  go.addEventListener("click", () => { qs = five(g); at = 0; marks = ""; ask(); });
  row.append(go); d.append(row); box.innerHTML = ""; box.append(d);
}
/* a link someone shared: climb.html?grade=4&d=2027-01-05&s=4 */
function theirs(g) {
  const s = params.get("s"), d = params.get("d");
  if (params.get("grade") !== g || !/^[0-5]$/.test(s || "")) return "";
  return d === day ? `Someone climbed this today and got <b>${s} of 5</b>. Now it's your turn.` : "The climb you were sent has changed, because there's a new one every day. Here's today's.";
}
function ask() {
  const x = qs[at], d = el("div", "quiz climb-q");
  document.body.classList.add("playing");
  d.innerHTML = stairs(marks, at) + `<div class="g-top"><span>Step ${at + 1} of 5 · ${x.kind}</span></div>`;
  const h = el("h3", "quiz-q", BSQ.html(x.q)); h.tabIndex = -1; d.append(h);
  if (x.pic) d.append(el("div", "climb-pic", x.pic));
  if (GRADES.indexOf(grade) < 3 && synth) { const b = el("button", "link hear", "Read it to me"); b.type = "button"; b.addEventListener("click", () => speak(`${x.say || BSQ.plain(x.q)} ... ${x.options.map(BSQ.plain).join(", or ")}?`)); d.append(b); }
  const list = el("div", "choices" + (x.options.every(o => BSQ.plain(o).length < 9) ? " three" : ""));
  x.options.forEach(o => { const b = el("button", "choice", BSQ.html(o)); b.type = "button"; b.addEventListener("click", () => answer(o, b, list, d)); b.dataset.a = o; list.append(b); });
  d.append(list); box.innerHTML = ""; box.append(d);
  h.focus({ preventScroll: true }); show();
}
function answer(o, b, list, d) {
  if (synth) synth.cancel();
  const x = qs[at], ok = o === x.a;
  marks += ok ? "1" : "0"; at++;
  $$("button", list).forEach(c => { c.disabled = true; if (c.dataset.a === x.a) c.classList.add("yes"); else if (c === b) c.classList.add("no"); });
  $(".scene", d).outerHTML = stairs(marks, at === 5 ? 5 : at);
  const why = x.why && BSQ.html(x.why), m = el("p", "g-msg" + (ok ? " good" : ""), ok ? ["Yes!", "That's it!", "Right!", "Got it!", "Nice!"][at - 1] + (why && x.kind !== "Spelling" ? ` ${why}` : "") : `The answer is ${BSQ.html(x.a)}. ${x.kind === "Spelling" || x.kind === "Words" ? "" : why || ""}`);
  m.setAttribute("role", "status");
  const n = el("button", "btn", at < 5 ? `Next step ${ARROW}` : `See how you did ${ARROW}`); n.type = "button";
  n.addEventListener("click", () => (at < 5 ? ask() : (((saved.d[day] = saved.d[day] || {})[grade] = marks), keep(), drawGrades(), finish(true))));
  d.append(m, n); n.focus({ preventScroll: true });
  const r = n.getBoundingClientRect(); if (r.bottom > innerHeight) n.scrollIntoView({ block: "nearest", behavior: "auto" });
}
const squares = m => [...m].map(c => (c === "1" ? "🟧" : "⬜")).join("");
function finish(fresh) {
  document.body.classList.remove("playing");
  const n = [...marks].filter(c => c === "1").length, d = el("div", "g-done"), missed = qs.filter((_, i) => marks[i] === "0");
  const title = n === 5 ? "Every step!" : n >= 3 ? "Great climb!" : "You made it up!";
  d.innerHTML = stairs(marks, 5) + `<h3 tabindex="-1">${title}</h3><p>${n} of 5 for ${name(grade)} on ${niceDay}. ${n === 5 ? "Tomorrow there's a new one." : "The pale steps are the ones to practise. There's a new climb tomorrow."}</p>`;
  /* this week, Monday to Sunday */
  const mon = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (today.getDay() + 6) % 7), total = Object.keys(saved.d).length;
  d.append(el("ol", "week", ["M", "T", "W", "T", "F", "S", "S"].map((w, i) => { const x = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i), on = saved.d[iso(x)]; return `<li class="${on ? "on" : ""}${iso(x) === day ? " now" : ""}"><span aria-hidden="true">${w}</span><span class="sr">${DAYFULL[x.getDay()]}, ${on ? "climbed" : "not climbed"}</span></li>`; }).join("")));
  d.append(el("p", "small muted", total === 1 ? "That's your first climb on this device." : `${total} days climbed on this device.`));
  const row = el("div", "g-actions"), share = el("button", "btn lg", `Share this climb ${ARROW}`); share.type = "button";
  share.addEventListener("click", () => Share.send(share, `BrightSteps Daily Climb, ${name(grade)}, ${niceDay}\n${squares(marks)} ${n} of 5\nEveryone in ${name(grade)} gets the same five today. Your turn:\n${Share.link("daily.html", { grade, d: day, s: n, via: "climb" })}`, "Copied. Paste it into a family chat."));
  row.append(share); d.append(row);
  if (missed.length) {
    d.append(el("h4", "", "Worth another look"));
    d.append(el("ul", "review", missed.map(x => `<li><b>${x.kind}</b><span>${BSQ.html(x.q)}</span><span class="fix">Answer: ${BSQ.html(x.a)}</span></li>`).join("")));
  }
  const topic = missed.find(x => x.topic && !BSQ.T[x.topic].puzzle), more = el("div", "g-more"), acts = el("div", "g-actions");
  const a = (label, href) => { const l = el("a", "btn ghost", label); l.href = href; acts.append(l); };
  a(topic ? `Practise: ${BSQ.T[topic.topic].name.toLowerCase()}` : `${name(grade)} practice sheets`, `practice.html?g=${grade}${topic ? "&t=" + topic.topic : ""}`);
  a(`${name(grade)} games`, `games.html?grade=${grade}`);
  more.append(acts); d.append(more);
  box.innerHTML = ""; box.append(d);
  if (fresh) { $("h3", d).focus({ preventScroll: true }); show(); }
}
$("#climbDate").textContent = today.toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric" });
const asked = params.get("grade"), first = GRADES.includes(asked) ? asked : GRADES.includes(saved.g) ? saved.g : null;
drawGrades();
if (first) open(first); else box.innerHTML = `<div class="g-ready">${stairs("", 0)}<h3>Which grade are you in?</h3><p>Pick it above to see today's five.</p></div>`;
}
