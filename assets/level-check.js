/* BrightSteps quick level check for parents. Answers stay on the page: nothing is sent or saved.
   EDIT THE QUESTIONS HERE. Ten for each grade, the first five in English and the last five in math:
   [what it's about, the question, [the right answer first, then two wrong ones]]. The page shuffles the answers. */
const CHECKS = {
  K: [["Letter sounds", "Which word starts with the same sound as <b>ball</b>?", ["Bat", "Dog", "Sun"]], ["Rhyming words", "Which word rhymes with <b>cat</b>?", ["Hat", "Cup", "Bed"]], ["Ending sounds", "What sound do you hear at the end of <b>dog</b>?", ["g", "d", "t"]], ["Capital letters", "Which is the big letter for <b>r</b>?", ["R", "P", "B"]], ["Understanding a story", "“Sam has a wet coat.” What was the weather most likely like?", ["Rainy", "Sunny", "Hot"]],
    ["Counting", "What number comes after 7?", ["8", "6", "9"]], ["Comparing numbers", "Which number is the biggest?", ["9", "5", "3"]], ["Adding", "2 apples and 3 apples make how many apples?", ["5", "4", "6"]], ["Shapes", "Which shape has three sides?", ["Triangle", "Square", "Circle"]], ["Taking away", "You have 4 grapes and eat 1. How many are left?", ["3", "5", "2"]]],
  1: [["Short vowel sounds", "Which word has the same middle sound as <b>pig</b>?", ["Fin", "Pen", "Cup"]], ["Two letters, one sound", "Which two letters start the word <b>ship</b>?", ["sh", "ch", "th"]], ["Sentences", "Which sentence is written correctly?", ["The dog is big.", "the dog is big", "The dog is big"]], ["More than one", "One dog, two ___.", ["dogs", "dog", "doges"]], ["Understanding a story", "“Ana put on her boots, mitts and scarf.” Where is Ana most likely going?", ["Out in the snow", "To bed", "To the pool"]],
    ["Adding to 20", "8 + 5 = ?", ["13", "12", "14"]], ["Taking away", "10 − 4 = ?", ["6", "5", "7"]], ["Tens and ones", "What number is 3 tens and 4 ones?", ["34", "43", "7"]], ["Skip counting", "10, 20, 30, ___", ["40", "31", "35"]], ["Fair sharing", "Two children share 8 cookies equally. How many does each one get?", ["4", "2", "6"]]],
  2: [["Long vowel sounds", "Which word has the same vowel sound as <b>rain</b>?", ["Cake", "Ran", "Ring"]], ["Past tense", "Yesterday we ___ a snowman.", ["made", "make", "maked"]], ["End marks", "Which end mark goes here? <b>Where is my hat__</b>", ["?", ".", ","]], ["Word meanings", "Which word means almost the same as <b>happy</b>?", ["Glad", "Angry", "Tired"]], ["Understanding a story", "“Ben's plant was brown and dry. He filled the watering can.” Why?", ["The plant needed water", "He was thirsty", "It was raining"]],
    ["Adding two-digit numbers", "27 + 15 = ?", ["42", "32", "43"]], ["Subtracting two-digit numbers", "50 − 18 = ?", ["32", "38", "42"]], ["Place value", "In 146, what is the 4 worth?", ["40", "4", "400"]], ["Money", "Which coins make 35 cents?", ["A quarter and a dime", "Two dimes", "A quarter and a nickel"]], ["Equal groups", "3 bags hold 5 marbles each. How many marbles in all?", ["15", "8", "10"]]],
  3: [["Homophones", "Which word fits? <b>The kids lost ___ ball.</b>", ["their", "there", "they're"]], ["Prefixes", "What does <b>unhappy</b> mean?", ["Not happy", "Very happy", "Happy again"]], ["Quotation marks", "Which is written correctly?", ["“Come in,” said Mom.", "Come in, “said Mom.”", "“Come in, said Mom.”"]], ["Parts of speech", "Which word is the verb? <b>The small bird sang loudly.</b>", ["sang", "bird", "small"]], ["Reading between the lines", "“Kai's stomach fluttered as he walked to the stage.” How does Kai feel?", ["Nervous", "Bored", "Sleepy"]],
    ["Times tables", "5 × 6 = ?", ["30", "25", "35"]], ["Division", "Share 20 stickers equally among 4 friends. How many each?", ["5", "4", "16"]], ["Adding three-digit numbers", "346 + 127 = ?", ["473", "463", "219"]], ["Fractions", "A pizza is cut into 4 equal slices. You eat 1. What fraction did you eat?", ["1/4", "1/3", "4/1"]], ["Perimeter", "A rectangle is 5 cm long and 3 cm wide. How far is it all the way around?", ["16 cm", "15 cm", "8 cm"]]],
  4: [["Its and it's", "Which word fits? <b>The cat licked ___ paw.</b>", ["its", "it's", "its'"]], ["Adjectives", "Which word is an adjective? <b>The curious fox ran quickly.</b>", ["curious", "quickly", "fox"]], ["Comparing words", "This test was ___ than the last one.", ["easier", "more easier", "easiest"]], ["Word clues", "“The path was so narrow that we had to walk one at a time.” What does <b>narrow</b> mean?", ["Not wide", "Not long", "Very steep"]], ["Main idea", "“Bees carry pollen between flowers. Without them, many fruits would not grow.” What is the main idea?", ["Bees help plants make fruit", "Flowers smell nice", "Bees can sting"]],
    ["Times tables", "7 × 8 = ?", ["56", "54", "48"]], ["Multiplying bigger numbers", "23 × 4 = ?", ["92", "82", "812"]], ["Comparing fractions", "Which fraction is the largest?", ["3/4", "1/2", "1/4"]], ["Decimals", "0.6 + 0.3 = ?", ["0.9", "0.09", "9"]], ["Time", "A movie starts at 2:45 and lasts 90 minutes. When does it end?", ["4:15", "3:35", "4:45"]]],
  5: [["Subject and verb", "Which word fits? <b>The box of pencils ___ on the desk.</b>", ["is", "are", "were"]], ["Word roots", "The root <b>port</b> means carry. What does <b>transport</b> mean?", ["Carry across", "Carry under", "Stop carrying"]], ["Commas", "Which is written correctly?", ["After lunch, we went outside.", "After, lunch we went outside.", "After lunch we, went outside."]], ["Figurative language", "“The classroom was a zoo.” What does this mean?", ["It was noisy and wild", "It had animals in it", "It was outdoors"]], ["Drawing conclusions", "“Rosa checked her watch, tapped her foot and looked down the empty track.” What is she doing?", ["Waiting for a late train", "Running a race", "Buying a watch"]],
    ["Fractions", "3/8 + 4/8 = ?", ["7/8", "7/16", "1/8"]], ["Percents", "What is 50% of 80?", ["40", "30", "50"]], ["Long division", "144 ÷ 6 = ?", ["24", "26", "14"]], ["Decimals", "4.5 − 1.75 = ?", ["2.75", "3.25", "2.25"]], ["Area", "A garden is 12 m long and 7 m wide. What is its area?", ["84 square metres", "38 square metres", "19 square metres"]]],
  6: [["Pronouns", "Which word fits? <b>Mom drove Liam and ___ to practice.</b>", ["me", "I", "myself"]], ["Joining sentences", "Which is a correct sentence?", ["It was raining, so we stayed in.", "It was raining, we stayed in.", "It was raining we stayed in."]], ["Shades of meaning", "Which word is the strongest?", ["Furious", "Annoyed", "Upset"]], ["Point of view", "“I never wanted the puppy, but I couldn't put him down.” Who is telling the story?", ["A character in it", "Someone outside the story", "The puppy"]], ["Finding evidence", "Which detail best shows that a town is proud of its park?", ["Neighbours plant flowers there every spring", "The park is on Main Street", "The park opened in 1990"]],
    ["Integers", "−3 + 8 = ?", ["5", "−5", "11"]], ["Percents", "A $60 jacket is 25% off. What is the sale price?", ["$45", "$35", "$15"]], ["Fractions", "2/3 + 1/6 = ?", ["5/6", "3/9", "1/2"]], ["Order of operations", "4 + 3 × 5 = ?", ["19", "35", "27"]], ["Area of a triangle", "A triangle has a base of 10 cm and a height of 6 cm. What is its area?", ["30 square cm", "60 square cm", "16 square cm"]]],
  7: [["Active voice", "Which sentence is in the active voice?", ["Maya kicked the ball.", "The ball was kicked by Maya.", "The ball was kicked."]], ["Semicolons", "Which is written correctly?", ["I was tired; I went to bed.", "I was; tired I went to bed.", "I was tired; and."]], ["Figurative language", "“The wind whispered through the trees” is an example of", ["personification", "simile", "alliteration"]], ["Persuasive writing", "Which sentence is an opinion?", ["Summer is the best season.", "Summer starts in June.", "Summer days are longer than winter days."]], ["Making inferences", "“He read the letter twice, folded it and slid it to the bottom of the drawer.” What can we infer?", ["The letter matters, but he wants to hide it", "He can't read", "He plans to answer it right away"]],
    ["Integers", "−7 − 5 = ?", ["−12", "−2", "12"]], ["Fractions", "3/4 × 2/5 = ?", ["3/10", "5/9", "8/15"]], ["Algebra", "If 3x + 4 = 19, what is x?", ["5", "7", "15"]], ["Circles", "A circle has a radius of 5 cm. About how far is it around? (Use 3.14)", ["31.4 cm", "15.7 cm", "78.5 cm"]], ["Ratios", "The ratio of cats to dogs is 2 to 3. There are 12 dogs. How many cats?", ["8", "6", "18"]]],
  8: [["Affect and effect", "Which word fits? <b>The new rule will ___ everyone.</b>", ["affect", "effect", "affects"]], ["Clear sentences", "Which sentence is clearest?", ["Running for the bus, I dropped my phone.", "Running for the bus, my phone dropped.", "My phone, running for the bus, dropped."]], ["Thesis statements", "Which makes the strongest thesis?", ["Schools should start later because teenagers need more sleep.", "This essay is about school.", "Schools have start times."]], ["Tone", "“Oh, wonderful. Another flat tire.” The speaker's tone is", ["sarcastic", "joyful", "calm"]], ["Bias", "Who is most likely to be biased about a new cereal?", ["The company that sells it", "A food scientist with no ties to it", "Someone who has never heard of it"]],
    ["Pythagorean theorem", "A right triangle has short sides of 6 cm and 8 cm. How long is the longest side?", ["10 cm", "14 cm", "12 cm"]], ["Exponents", "2³ × 2² = ?", ["32", "64", "12"]], ["Algebra", "If 5x − 3 = 2x + 9, what is x?", ["4", "2", "6"]], ["Percent change", "A price goes from $40 to $50. What is the percent increase?", ["25%", "20%", "10%"]], ["Probability", "You roll one fair die. What is the chance of rolling more than 4?", ["1/3", "1/2", "1/6"]]],
  9: [["Pronouns", "Which word fits? <b>The coach, ___ we all respect, is retiring.</b>", ["whom", "who", "which"]], ["Combining ideas", "Which word best joins these? <b>The plan was risky; ___, they went ahead.</b>", ["however", "therefore", "for example"]], ["Literary devices", "“He was a lion in the fight” is a", ["metaphor", "simile", "alliteration"]], ["Using evidence", "What should come right after a quotation in an essay?", ["An explanation of how it supports your point", "Another quotation", "A new topic"]], ["Theme", "Which is a theme, not a topic?", ["Power can corrupt good people", "Friendship", "War"]],
    ["Slope", "What is the slope of the line y = 3x − 2?", ["3", "−2", "2"]], ["Exponents", "x⁵ ÷ x² = ?", ["x³", "x⁷", "x¹⁰"]], ["Algebra", "Simplify 2(3x − 4) + 5.", ["6x − 3", "6x + 1", "5x + 1"]], ["Linear relations", "A gym charges $20 to join and $15 a month. What is the cost for 6 months?", ["$110", "$90", "$210"]], ["Volume", "A cylinder has a radius of 3 cm and a height of 10 cm. About what is its volume? (Use 3.14)", ["282.6 cubic cm", "94.2 cubic cm", "188.4 cubic cm"]]],
  10: [["Parallel structure", "Which sentence is best balanced?", ["She likes hiking, swimming and cycling.", "She likes hiking, to swim and cycling.", "She likes to hike, swimming and to cycle."]], ["Word choice", "Which word means “to suggest without saying directly”?", ["imply", "infer", "state"]], ["Irony", "A fire station burns down. This is an example of", ["irony", "foreshadowing", "a flashback"]], ["Comma splices", "Which is written correctly?", ["The rain stopped, but the field was flooded.", "The rain stopped, the field was flooded.", "The rain stopped the field was flooded."]], ["Counter-arguments", "Why would a writer mention the other side of an argument?", ["To answer it and make their own case stronger", "To confuse the reader", "To make the essay longer"]],
    ["Factoring", "Factor x² + 5x + 6.", ["(x + 2)(x + 3)", "(x + 1)(x + 6)", "(x + 5)(x + 1)"]], ["Quadratics", "What are the solutions of x² − 9 = 0?", ["3 and −3", "9 and −9", "Only 3"]], ["Trigonometry", "In a right triangle, sin θ is", ["opposite ÷ hypotenuse", "adjacent ÷ hypotenuse", "opposite ÷ adjacent"]], ["Linear systems", "Where do y = x + 1 and y = 3x − 5 meet?", ["(3, 4)", "(2, 3)", "(4, 5)"]], ["Midpoint", "What is the midpoint of (2, 3) and (8, 7)?", ["(5, 5)", "(6, 4)", "(10, 10)"]]]
};

/* Which practice sheet fits a missed question. A list means [grade, topic] pairs. Topics are in practice-data.js. */
const SHEET = { "Counting": "after", "Comparing numbers": "bigger10", "Adding": "addpic", "Taking away": [["K", "subpic"], ["1", "sub20"]], "Adding to 20": "add20", "Tens and ones": "tens", "Skip counting": "skip", "Fair sharing": "word20",
  "Adding two-digit numbers": "add100", "Subtracting two-digit numbers": "sub100", "Place value": "place", "Money": "coins", "Equal groups": "groups", "Times tables": [["3", "times5"], ["4", "times10"]], "Division": "div5", "Adding three-digit numbers": "add1000",
  "Fractions": [["3", "shade"], ["5", "addfrac"], ["6", "unlike"], ["7", "fmult"]], "Perimeter": "perim", "Multiplying bigger numbers": "mult1", "Comparing fractions": "compfrac", "Decimals": [["4", "dec1"], ["5", "dec2"]], "Percents": [["5", "percent"], ["6", "sale"]], "Long division": "remain", "Area": "area",
  "Integers": "intadd", "Order of operations": "order", "Area of a triangle": "tri", "Algebra": [["7", "twostep"], ["8", "bothsides"], ["9", "expand"]], "Circles": "circle", "Ratios": "rate", "Pythagorean theorem": "pyth", "Exponents": [["8", "expo"], ["9", "explaws"]], "Percent change": "pchange",
  "Slope": "slope", "Linear relations": "plans", "Volume": "volume", "Factoring": "factor", "Quadratics": "quad", "Trigonometry": "trig", "Linear systems": "system", "Midpoint": "midpoint" };
const sheetFor = (about, g) => { const s = SHEET[about]; return Array.isArray(s) ? (s.find(x => x[0] === g) || [])[1] : s; };

{
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5"/></svg>';
const GRADES = ["K", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String);
const name = g => (g === "K" ? "Kindergarten" : "Grade " + g);
const file = g => (g === "K" ? "kindergarten.html" : `grade-${g}.html`);
const box = $("#check"), picks = $("#checkGrades");
let grade = null, at = 0, answers = [];

const show = () => { const y = box.getBoundingClientRect().top; if (y < 0 || y > innerHeight * .55) box.scrollIntoView({ block: "start", behavior: "auto" }); };
const button = (label, cls, go) => { const b = el("button", "btn " + cls, label); b.type = "button"; b.addEventListener("click", go); return b; };
function drawGrades() {
  picks.innerHTML = "";
  GRADES.forEach(g => {
    const b = el("button", "level", `<b>${g}</b>`); b.type = "button";
    b.setAttribute("aria-label", name(g)); b.setAttribute("aria-pressed", g === grade);
    b.addEventListener("click", () => ready(g));
    picks.append(b);
  });
}
function ready(g) {
  grade = g; drawGrades(); document.body.classList.remove("playing");
  const d = el("div", "g-ready"), h = el("h3", "", g ? `${name(g)} check` : "Which grade is your child in?");
  d.append(h, el("p", "", g ? `Ten questions: five in English and five in math. It only takes a few minutes.${GRADES.indexOf(g) < 3 ? " Read each question out loud to your child." : ""}` : "Pick a grade above to begin."));
  if (g) d.append(button(`Start ${ARROW}`, "lg", () => { at = 0; answers = []; ask(); }));
  box.innerHTML = ""; box.append(d);
}
function ask() {
  const [about, q, choices] = CHECKS[grade][at];
  document.body.classList.add("playing");
  const d = el("div", "quiz"), top = el("div", "g-top", `<span>${at < 5 ? "English" : "Math"}, question ${at + 1} of 10</span>`);
  const back = el("button", "link", at ? "Back" : "Stop"); back.type = "button";
  back.addEventListener("click", () => { if (!at) return ready(grade); at--; answers.length = at; ask(); });
  top.append(back);
  const bar = el("div", "bar", `<i style="width:${at * 10}%"></i>`);
  const h = el("h3", "quiz-q", q); h.tabIndex = -1;
  const list = el("div", "choices");
  shuffle(choices).concat(["I'm not sure"]).forEach((c, i) => {
    const b = el("button", "choice" + (i === choices.length ? " unsure" : ""), c); b.type = "button";
    b.addEventListener("click", () => { answers.push({ about, q, given: c, right: choices[0], ok: c === choices[0] }); at++; at < 10 ? ask() : done(); });
    list.append(b);
  });
  d.append(top, bar, h, list); box.innerHTML = ""; box.append(d);
  h.focus({ preventScroll: true }); show();
}
function done() {
  document.body.classList.remove("playing");
  const eng = answers.slice(0, 5).filter(a => a.ok).length, math = answers.slice(5).filter(a => a.ok).length, all = eng + math;
  const missed = answers.filter(a => !a.ok), up = GRADES[GRADES.indexOf(grade) + 1], down = GRADES[GRADES.indexOf(grade) - 1];
  const [title, text] = all >= 8 ? ["Going well!", `Most of these ${name(grade)} questions looked comfortable.${up ? ` You could try ${name(up)} next.` : ""}`]
    : all >= 5 ? ["A good start.", "Some of this is in place, and there are a few things to practise."]
    : ["Good to know.", `Several of these were tricky today, and that gives you a place to start.${down ? ` Trying ${name(down)} can show what's already solid.` : ""}`];
  const d = el("div", "g-done"), h = el("h3", "", title); h.tabIndex = -1;
  d.append(h, el("p", "", text));
  d.append(el("div", "tally", `<div><b>${eng}<small> of 5</small></b><span>English</span></div><div><b>${math}<small> of 5</small></b><span>Math</span></div>`));
  if (missed.length) {
    d.append(el("h4", "", "Worth practising"));
    d.append(el("ul", "review", missed.map(a => `<li><b>${a.about}</b><span>${a.q}</span><span class="fix">Answer: ${a.right}</span></li>`).join("")));
  }
  const topics = [...new Set(missed.map(a => sheetFor(a.about, grade)).filter(Boolean))].slice(0, 3), next = el("div", "g-actions");
  const sheet = el("a", "btn", `${missed.length ? "Print a sheet for these" : name(grade) + " practice sheets"} ${ARROW}`); sheet.href = `practice.html?g=${grade}${topics.length ? "&t=" + topics.join(",") : missed.length ? "&m=english" : ""}`;
  const send = button("Send this result", "ghost", () => Share.send(send, `BrightSteps level check, ${name(grade)}\nEnglish: ${eng} of 5\nMath: ${math} of 5${missed.length ? "\nWorth practising: " + [...new Set(missed.map(a => a.about.toLowerCase()))].join(", ") : ""}\n\nTry it with your child, free, with no sign-up:\n${Share.link("level-check.html", { grade, via: "check" })}`, "Copied. Paste it into a message to family."));
  next.append(sheet, send); d.append(next);
  const book = el("div", "check-book", `<h4>Want a closer look?</h4><p>Ten questions can only show so much. In a free 30-minute online assessment, we go through reading, writing and math with your child and tell you what to work on first.</p>`);
  const a = el("a", "btn lg", `Book a free assessment ${ARROW}`); a.href = `book.html?grade=${grade}`;
  book.append(a); d.append(book);
  const row = el("div", "g-actions"), more = el("a", "btn ghost", `${name(grade)} resources`); more.href = file(grade);
  const play = el("a", "btn ghost", `${name(grade)} games`); play.href = `games.html?grade=${grade}`;
  row.append(play, more, button("Check again", "ghost", () => ready(grade)));
  d.append(row, el("p", "small muted", "This is a short practice check. It isn't a formal assessment or an official grade level. The answers stay on this page."));
  box.innerHTML = ""; box.append(d); h.focus({ preventScroll: true }); show();
}
const asked = new URLSearchParams(location.search).get("grade");
ready(GRADES.includes(asked) ? asked : null);
}
