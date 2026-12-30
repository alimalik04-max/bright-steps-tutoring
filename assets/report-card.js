/* Report card helper (report-card.html). A parent picks the marks and can paste the teacher's comment.
   Everything happens on the page: nothing is sent or saved.
   The levels and their meaning follow Ontario's achievement levels: 80 to 100 is Level 4, 70 to 79 is Level 3 (the provincial standard),
   60 to 69 is Level 2, 50 to 59 is Level 1. Check them each August. */
{
const LEVELS = {
  4: { name: "Level 4", line: "above the provincial standard", means: "Your child knows this grade's work very well.", tutor: "On this mark alone, you don't need a tutor. More interesting problems and good books will do more." },
  3: { name: "Level 3", line: "at the provincial standard", means: "This is the level Ontario aims for. Your child is ready for next year's work.", tutor: "This is a good mark. Extra help makes sense only if your child wants to push higher or is losing confidence." },
  2: { name: "Level 2", line: "close to the provincial standard", means: "Your child understands some of this grade's work, with gaps in other parts. It isn't a fail.", tutor: "This is a good time to help, while the gaps are still small. Start at home, and get a tutor if two months of practice don't move it." },
  1: { name: "Level 1", line: "well below the provincial standard", means: "Your child has the basics of some topics and needs steady help with the rest.", tutor: "Talk to the teacher soon and ask what the school can offer. Regular one-on-one time, at school, at home or with a tutor, helps most here." },
  0: { name: "R, or below 50", line: "not there yet", means: "The work for this grade hasn't been shown yet, and the school should be planning extra support.", tutor: "Ask for a meeting with the teacher this week. Ask what support the school will give, and what you can do alongside it." }
};
const MARKS = {
  letters: [["4", "A+, A or A−"], ["3", "B+, B or B−"], ["2", "C+, C or C−"], ["1", "D+, D or D−"], ["0", "R"], ["i", "I"]],
  percents: [["4", "80 to 100"], ["3", "70 to 79"], ["2", "60 to 69"], ["1", "50 to 59"], ["0", "Below 50, or R"], ["i", "I"]]
};
const band = g => (g <= 3 ? "a" : g <= 6 ? "b" : g <= 8 ? "c" : "d");
/* three things to do at home, by subject, age group and need (up = Level 3 or 4, help = Level 2 or lower) */
const HOME = {
  Language: {
    a: { up: ["Read together most days, and let your child pick the book.", "Ask “what do you think will happen next?” before you turn the page.", "Write real things: a card, a shopping list, a note for the fridge."], help: ["Ten minutes of reading out loud every day. When a word is hard, help after three seconds.", "Practise five spelling words a week, not twenty.", "Read the same short book again. The second time is where it gets smooth."] },
    b: { up: ["Try a book one step harder and talk about it.", "Ask for reasons: “What in the story makes you think so?”", "Have your child write a review of a game, a show or a meal."], help: ["Fifteen minutes of reading a day, with a stop every page to say what happened.", "Write three good sentences a day before trying a whole page.", "Fix one kind of mistake at a time, like capitals this week and commas next week."] },
    c: { up: ["Read news articles together and look for what's missing.", "Have your child argue the side they don't agree with, on paper.", "Cut a finished piece of writing by a third. It teaches more than adding."], help: ["Before writing, make a three-line plan: point, proof, why it matters.", "Read the question twice and underline what it asks for.", "Read finished work out loud. Ears catch what eyes miss."] },
    d: { up: ["Practise timed paragraphs with one clear point and one quotation.", "Read an opinion piece a week and sum it up in two sentences.", "Ask the teacher what separates an 80 from a 90 in this class."], help: ["Ask for the rubric and mark one old assignment with it.", "Practise the paragraph shape: point, quotation, explanation.", "Start essays with the thesis sentence. If it won't come, the idea isn't ready."] }
  },
  Math: {
    a: { up: ["Play games with dice, cards and money.", "Ask “how do you know?” even when the answer is right.", "Let your child count the change at the store."], help: ["Five minutes of number facts a day beats an hour on Sunday.", "Use real things to count and share: coins, beads, grapes.", "Go back one step. If adding to 100 is hard, make adding to 20 easy first."] },
    b: { up: ["Give puzzles with more than one answer.", "Cook together and double the recipe.", "Ask your child to teach you today's lesson."], help: ["Five minutes of times tables a day. They make long division and fractions much easier.", "Draw every word problem before solving it.", "Do three problems well, then stop. Look at the mistakes together."] },
    c: { up: ["Try contest-style problems, where the method isn't obvious.", "Work out discounts, tax and tips when you're out.", "Ask for a second way to solve the same problem."], help: ["Check fractions first. They sit under most Grade 7 and 8 math.", "Write every step on its own line. It shows where things go wrong.", "Redo old test questions from a blank page, not by reading the answers."] },
    d: { up: ["Do mixed review, not one topic at a time, before tests.", "Explain a solution out loud with no notes.", "Ask the teacher which topics matter most for next year's course."], help: ["Make a list of topics and mark each one green, yellow or red. Start with one red.", "Redo every test question that lost marks, a week after the test.", "Check integers, fractions and solving for x. They hold up everything else."] }
  }
};
const ASK = {
  up: ["What would the next level look like in this class?", "Is there anything my child avoids or rushes?"],
  help: ["Which one or two skills would make the biggest difference right now?", "Is it that my child doesn't understand, or doesn't finish?", "What will the class cover next, so we can get ready at home?"],
  i: ["What work is missing, and can it still be handed in?", "What would you need to see to give a mark?"]
};
const SKILL = { E: "Excellent. This is a strength you can lean on.", G: "Good. No worry here.", S: "Satisfactory. It's fine, with room to grow. Pick one habit and work on it for a month.", N: "Needs improvement. Ask the teacher what it looks like in class and which one habit to start with." };

const form = $("#rcForm"), out = $("#rcOut");
const val = n => form.elements[n].value;
const letters = () => +val("grade") <= 6;
function fillMarks() {
  const list = letters() ? MARKS.letters : MARKS.percents;
  for (const n of ["language", "math"]) {
    const was = val(n);
    form.elements[n].innerHTML = `<option value="">Choose</option>` + list.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
    form.elements[n].value = was;
  }
  $("#rcLang").textContent = +val("grade") >= 9 ? "English mark" : "Language mark";
}
const scale = l => `<div class="rc-scale" role="img" aria-label="${LEVELS[l].name} of 4">${[1, 2, 3, 4].map(i => `<i class="${i <= l ? "on" : ""}${i === 3 ? " std" : ""}"></i>`).join("")}<span>${l >= 3 ? "At or above" : "Below"} the standard</span></div>`;
function subject(label, v, g) {
  const title = label === "Language" && g >= 9 ? "English" : label;
  if (v === "i") return `<article class="rc-card"><h3>${title}: I</h3><p class="rc-main">There wasn't enough work for the teacher to give a mark.</p><p>That can happen after a move, a long absence or missing assignments. It doesn't say how well your child can do.</p><h4>Ask the teacher</h4><ul>${ASK.i.map(q => `<li>${q}</li>`).join("")}</ul></article>`;
  const L = LEVELS[v], need = v >= 3 ? "up" : "help";
  return `<article class="rc-card l${v}"><h3>${title}: ${L.name}</h3>${scale(+v)}<p class="rc-main">${L.line[0].toUpperCase() + L.line.slice(1)}. ${L.means}</p>
    <h4>At home this month</h4><ul>${HOME[label][band(g)][need].map(t => `<li>${t}</li>`).join("")}</ul>
    <h4>Do you need a tutor for this?</h4><p>${L.tutor}</p></article>`;
}
function email(g, lang, math, skill) {
  const low = [], name = g >= 9 ? "English" : "language";
  if (lang !== "" && lang !== "i" && lang < 3) low.push(name);
  if (math !== "" && math !== "i" && math < 3) low.push("math");
  const ask = low.length ? [`Which one or two ${low.join(" and ")} skills would make the biggest difference right now?`, "What will the class cover next, so we can get ready at home?"] : ["What would help my child reach the next level?", "Is there anything my child avoids or rushes?"];
  if (lang === "i" || math === "i") ask.push("What work is missing, and can it still be handed in?");
  if (skill === "N" || skill === "S") ask.push("Which work habit should we practise first, and what does it look like in class?");
  return `Hello,\n\nThank you for the report card. I'd like to help at home, and I have ${ask.length === 2 ? "two" : ask.length === 3 ? "three" : "four"} short questions:\n\n${ask.map((q, i) => `${i + 1}. ${q}`).join("\n")}\n\nA quick note back is fine, or I can come in or call at a time that suits you.\n\nThank you,\n[your name]\n[your child's name and class]`;
}
function show() {
  const g = +val("grade"), lang = val("language"), math = val("math"), skill = val("skills");
  $("#rcEmpty").hidden = !!(lang || math || skill); out.hidden = !(lang || math || skill);
  if (out.hidden) return;
  const cards = [lang && subject("Language", lang, g), math && subject("Math", math, g)].filter(Boolean);
  if (skill) cards.push(`<article class="rc-card"><h3>Learning skills: ${skill}</h3><p class="rc-main">${SKILL[skill]}</p><p>Learning skills are marked apart from subjects. There are six: responsibility, organization, independent work, collaboration, initiative and self-regulation.</p></article>`);
  const low = [["Language", lang], ["Math", math]].filter(([, v]) => v !== "" && v !== "i" && v < 3), sheet = math !== "" && math !== "i" && math < 3 ? "math" : "english";
  const note = email(g, lang, math, skill);
  out.innerHTML = `<div class="rc-cards n${cards.length}">${cards.join("")}</div>
    <div class="rc-next"><div><h3>A note to the teacher, ready to copy</h3><p>Change anything you like before you send it.</p><textarea id="rcMail" rows="12" aria-label="Note to the teacher">${BSQ.esc(note)}</textarea><div class="g-actions left"><button type="button" class="btn ghost" id="rcCopy">Copy the note</button></div></div>
    <div class="rc-side"><h3>${low.length ? "Start this week" : "Keep it going"}</h3><p>${low.length ? "Print a Grade " + g + " practice sheet, or do one a day on the screen. Each has an answer page." : "Five new questions every day, the same for everyone in Grade " + g + "."}</p>
      <div class="g-actions left"><a class="btn ghost" href="${low.length ? `practice.html?g=${g}&m=${sheet}` : `daily.html?grade=${g}`}">${low.length ? `Grade ${g} practice sheets` : "Today's Daily Climb"}</a></div>
      ${low.length ? `<h3>Want someone to look closer?</h3><p>Our free 30-minute online assessment finds which skills are behind a mark like this. You'll get a plan either way.</p><div class="g-actions left"><a class="btn" href="book.html?grade=${g}">Book a free assessment</a></div>` : ""}</div></div>`;
  $("#rcCopy").addEventListener("click", async e => { const b = e.currentTarget, box = $("#rcMail"); if (await Share.copy(box.value)) Share.note(b, "Copied. Paste it into an email or your school's app."); else { box.focus(); box.select(); Share.note(b, "The note is selected. Copy it from the menu."); } });
}
["grade", "language", "math", "skills"].forEach(n => form.elements[n].addEventListener("change", () => { if (n === "grade") fillMarks(); show(); }));
form.addEventListener("submit", e => e.preventDefault());

/* ---------- the comment reader ----------
   Ontario's achievement levels use four set words: limited, some, considerable, and a high degree (or thorough).
   Teachers use the same words in comments. "h" is for phrases about needing help or reminders. */
const WORDS = [
  ["4", /\b(?:(?:with )?(?:an? )?(?:very )?high degree(?: of \w+)?|thorough(?:ly)?(?: understanding| knowledge)?)\b/gi],
  ["3", /\b(?:with considerable \w+|considerable \w+|considerably)\b/gi],
  ["2", /\b(?:with some (?!of\b|more\b|new\b|other\b)\w+|some (?:understanding|knowledge|effectiveness|success|accuracy|clarity|skill|ability|insight))\b/gi],
  ["1", /\b(?:with limited \w+|limited \w+)\b/gi],
  ["h", /\b(?:with (?:\w+ )?(?:support|assistance|prompting|prompts|reminders|help|guidance)|has difficulty|with difficulty|struggles?|rarely|sometimes|at times|occasionally)\b/gi]
];
const NEXT = /\b(?:next steps?|(?:is|are) encouraged to|needs? to|should|would benefit from|(?:is|are) advised to|(?:must|could) (?:work|practi[sc]e|continue)|continue[sd]? to (?:work|practi[sc]e|develop|focus|improve)|goal|area (?:of|for) (?:improvement|growth)|further practice|please (?:review|practi[sc]e|continue))\b/i;
const SAMPLE = "Your child demonstrates considerable understanding of addition and subtraction, and explains answers with some clarity. Multiplication facts are recalled with limited accuracy, and word problems are solved with frequent reminders. Next steps: your child is encouraged to practise times tables at home and to show each step when solving a problem.";
function mark(text) { // "with considerable support" is about help, so those phrases are looked for first
  const hits = [];
  for (const [lv, re] of [...WORDS].reverse()) for (const m of text.matchAll(re)) if (!hits.some(h => m.index < h.to && m.index + m[0].length > h.at)) hits.push({ at: m.index, to: m.index + m[0].length, lv, t: m[0] });
  return hits.sort((a, b) => a.at - b.at);
}
function readComment() {
  const text = $("#rcText").value.slice(0, 4000), box = $("#rcRead");
  if (text.trim().split(/\s+/).length < 5) { box.hidden = false; box.innerHTML = "<p>Paste a sentence or two from the report card first.</p>"; return; }
  const hits = mark(text); let h = "", at = 0;
  for (const x of hits) { h += BSQ.esc(text.slice(at, x.at)) + `<mark class="m${x.lv}">${BSQ.esc(x.t)}${x.lv === "h" ? "" : `<sup>${x.lv}</sup>`}</mark>`; at = x.to; }
  h += BSQ.esc(text.slice(at));
  const next = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g).map(s => s.trim()).filter(s => NEXT.test(s)).slice(0, 4), by = ["4", "3", "2", "1", "h"].map(l => [l, hits.filter(x => x.lv === l)]).filter(([, l]) => l.length);
  const say = { 4: "Level 4 word. A real strength.", 3: "Level 3 word. On track.", 2: "Level 2 word. Partly there.", 1: "Level 1 word. This part needs the most help.", h: "About help. Your child gets there with support or reminders." };
  box.hidden = false;
  box.innerHTML = `<h3 tabindex="-1">What the words are telling you</h3><p class="rc-text">${h}</p>`
    + (by.length ? `<ul class="rc-by">${by.map(([l, list]) => `<li><b class="m${l}">${l === "h" ? "?" : l}</b><span><b>${say[l]}</b> “${[...new Set(list.map(x => BSQ.esc(x.t.toLowerCase())))].join("”, “")}”</span></li>`).join("")}</ul>` : "<p>None of Ontario's level words are in this part. Look at the mark beside it, or paste the whole comment.</p>")
    + (next.length ? `<div class="rc-act"><h4>The part to act on</h4>${next.map(s => `<p>${BSQ.esc(s)}</p>`).join("")}</div>` : "<p>There's no clear next step in this part. It's fair to ask the teacher for one.</p>")
    + `<p class="small muted">This looks only for common phrases, so read it as a guide. The teacher can tell you what they meant.</p>`;
  $("h3", box).focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
}
$("#rcReadBtn").addEventListener("click", readComment);
$("#rcSample").addEventListener("click", () => { $("#rcText").value = SAMPLE; readComment(); });
$("#rcShare").addEventListener("click", e => Share.send(e.currentTarget, `This explains Ontario report cards in plain words, and helps you write to the teacher:\n${Share.link("report-card.html", { via: "report" })}`));
const g = new URLSearchParams(window.PREVIEW_Q ?? location.search).get("grade"); if (/^([1-9]|10)$/.test(g || "")) form.elements.grade.value = g;
fillMarks(); show();
}
