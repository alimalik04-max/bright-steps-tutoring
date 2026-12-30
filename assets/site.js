/* BrightSteps Tutoring site script.
   EDIT THESE when something changes. Everything else reads from here. */
const CONFIG = {
  phone: "+14377274621",          // used for "Text us" and call links
  phoneShown: "437-727-4621",
  email: "contact@alimalikbusiness.ca", // where booking requests go
  rate: 35,                       // dollars per hour
  seniorRate: 45,                 // dollars per hour for Grade 11 and 12 courses
  adultRate: 40,                  // dollars per hour for adults preparing for the CAEC or a college test
  // Free Web3Forms access key: paste it here and every request is emailed to you right away.
  // Get one at web3forms.com (enter contact@alimalikbusiness.ca, the key arrives by email). See README.
  web3formsKey: "4d71fbd9-d1a9-4d4b-a47b-3a1635586845",
  // A copy of every request for whoever answers leads (Nayalash). His own free Web3Forms key,
  // made at web3forms.com with nayalash@alimalikbusiness.ca. Leave empty to send to the key above only.
  copyKey: "",
  copyEmail: "nayalash@alimalikbusiness.ca", // also copied on the "Send by email" fallback
  // Backup only, if you'd rather use another form service: paste its form address, for example
  // a free Formspree form like "https://formspree.io/f/abcd1234". Ignored while web3formsKey is filled in.
  formEndpoint: "",
  offer: { on: true, percent: 15, endsOn: "2027-01-10", maxLessons: 8 }, // winter break offer: last day to book, and the most lessons it covers
  // Free assessment times (24-hour clock, Mississauga time). 0 = Sunday ... 6 = Saturday
  slots: { 0: ["14:00", "15:00"], 1: ["18:30", "19:30"], 2: ["18:30", "19:30"], 3: ["18:30", "19:30"], 4: ["18:30", "19:30"], 6: ["14:00", "15:00"] },
  daysAhead: 14,
  closed: ["2027-01-14", "2027-02-11", "2027-03-11", "2027-04-08", "2027-05-13", "2027-06-10"], // days with no assessment times
  // Single times already booked or held, as "date time". A day with nothing left disappears from the form.
  taken: ["2026-12-30 18:30", "2026-12-30 19:30"]
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => "$" + (Math.round(n * 100) / 100).toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = new Date();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if ($("#yr")) $("#yr").textContent = today.getFullYear();

/* ---------- winter offer ---------- */
let offerOn = false;
function showOffer() {
  const end = new Date(CONFIG.offer.endsOn + "T23:59:59");
  offerOn = CONFIG.offer.on && today <= end;
  if (!$("#offerBar")) return;
  $("#offerBar").hidden = !offerOn;
  const days = Math.ceil((end - today) / 864e5);
  $("#offerLeft").textContent = days <= 1 ? "Last day to book" : `${days} days left to book`;
}
showOffer();
const monthDay = d => new Date(d + "T12:00:00").toLocaleDateString("en-CA", { month: "long", day: "numeric" });

/* ---------- prices in the text ----------
   data-set follows the hub's settings. data-price is a 4-week total worked out from the hourly rate:
   online is one 1-hour lesson a week, at home is one 2-hour visit a week. */
function showPrices() {
  const off = lessons => 1 - Math.min(lessons, CONFIG.offer.maxLessons) / lessons * CONFIG.offer.percent / 100;
  const set = { rate: money(CONFIG.rate), rate2: money(CONFIG.rate * 2), offerPercent: CONFIG.offer.percent + "%", offerEnds: monthDay(CONFIG.offer.endsOn) };
  const online = CONFIG.rate * 4, home = CONFIG.rate * 2 * 4;
  const four = { online4: money(online), online4Offer: money(online * off(4)), home4: money(home), home4Offer: money(home * off(4)) };
  $$("[data-set]").forEach(el => { if (el.dataset.set in set) el.textContent = set[el.dataset.set]; });
  $$("[data-price]").forEach(el => { if (el.dataset.price in four) el.textContent = four[el.dataset.price]; });
  $$("[data-offer]").forEach(el => { el.hidden = !offerOn; });
  /* the tab title and the text Google shows name the hourly price too */
  const say = t => t.replace(/\$\d+(?= an hour)/, set.rate);
  document.title = say(document.title);
  $$('meta[name="description"], meta[property="og:title"], meta[property="og:description"]').forEach(m => { m.content = say(m.content); });
}
showPrices();

/* ---------- dated notices: hide a section after its data-until day ---------- */
$$("[data-until]").forEach(el => { if (today > new Date(el.dataset.until + "T23:59:59")) el.hidden = true; });
$$("[data-from]").forEach(el => { el.hidden = today < new Date(el.dataset.from + "T00:00:00"); }); // and show one from its data-from day

/* ---------- header: solid on scroll, mobile menu ---------- */
const header = $(".top");
const onScroll = () => header && header.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const menuBtn = $("#menuBtn");
if (menuBtn) {
  /* turning a tablet swaps the row of links for the phone menu: don't let the closed menu flash on the way */
  matchMedia("(max-width: 900px)").addEventListener("change", () => { const nav = $(".nav"); nav.style.transition = "none"; setTimeout(() => { nav.style.transition = ""; }, 60); });
  const setMenu = open => {
    if (open) document.documentElement.style.setProperty("--menu-top", header.getBoundingClientRect().bottom + "px"); // below the logo, also when the offer bar is showing
    $$("main, .foot, .offer-bar, .mobile-bar").forEach(el => { el.inert = open; }); // the page behind can't be reached while the menu covers it
    document.body.classList.toggle("nav-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  menuBtn.addEventListener("click", e => {
    const open = menuBtn.getAttribute("aria-expanded") !== "true";
    setMenu(open);
    if (open && !e.detail) $("#nav a").focus(); // opened from the keyboard
  });
  $$("#nav a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setMenu(false); menuBtn.focus(); } });
  matchMedia("(min-width: 901px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
}

/* ---------- phones: the bar at the bottom waits until you scroll, and steps aside for a form ---------- */
const bar = $(".mobile-bar");
if (bar) {
  let busyHere = false;
  const setBar = () => bar.classList.toggle("away", busyHere || scrollY < 240);
  bar.style.transition = "none"; // no slide on the first screen
  addEventListener("scroll", setBar, { passive: true }); setBar();
  requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = ""; }));
  const form = $("#bookForm, #groupForm, #calc");
  if (form && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { busyHere = e.isIntersecting; setBar(); }, { rootMargin: "0px 0px -90px 0px" }).observe(form);
}

/* ---------- computers without a texting app: a text link copies the number instead of doing nothing ---------- */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !/Mac|iPhone|iPad|Android/.test(navigator.userAgent)) document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="sms:"]');
  if (!a || !navigator.clipboard) return;
  e.preventDefault();
  const was = a.innerHTML, tell = t => { a.textContent = t; setTimeout(() => { a.innerHTML = was; }, 2500); };
  navigator.clipboard.writeText(CONFIG.phoneShown).then(() => tell("Number copied"), () => tell(CONFIG.phoneShown));
});

/* ---------- what we teach ---------- */
const TOPICS = {
  k2: [
    ["Reading", ["Letter sounds and blending", "Sight words", "Reading short books out loud", "Talking about what happened"]],
    ["Writing", ["Holding a pencil and forming letters", "Writing a full sentence", "Capitals and periods", "Simple spelling patterns"]],
    ["Math", ["Counting and number sense to 100", "Adding and taking away", "Shapes and patterns", "Telling time and money"]]
  ],
  g35: [
    ["Reading", ["Reading longer passages smoothly", "Main idea and details", "Answering \"how do you know?\"", "New vocabulary"]],
    ["Writing", ["Paragraphs with a clear point", "Retelling and summaries", "Spelling and grammar", "Neat, readable work"]],
    ["Math", ["Times tables and division facts", "Fractions", "Word problems", "Multi-digit adding and subtracting"]]
  ],
  g68: [
    ["Reading", ["Novels and non-fiction", "Making inferences", "Finding evidence in the text", "Test-style questions"]],
    ["Writing", ["Essays and reports", "Planning before writing", "Editing their own work", "Book and research projects"]],
    ["Math", ["Fractions, decimals and percents", "Ratios and integers", "Early algebra", "Geometry and data"]]
  ],
  g910: [
    ["English", ["Novels, short stories and poetry", "Essays with a clear thesis", "Practice for the Grade 10 literacy test", "Reading for tests and exams"]],
    ["Writing", ["Planning and structuring essays", "Quoting and explaining evidence", "Editing for grammar and flow", "Lab reports and assignments"]],
    ["Math", ["Linear relations and graphing", "Algebra and equations", "Quadratics (Grade 10)", "Trigonometry basics (Grade 10)"]]
  ],
  g1112: [
    ["Math", ["Functions (Grade 11)", "Advanced Functions", "Calculus and Vectors", "Data Management"]],
    ["Science", ["Biology, Grades 11 and 12", "Chemistry, Grades 11 and 12", "Physics, Grades 11 and 12", "Lab questions and calculations"]],
    ["Tests and exams", ["Finding the topics worth the most", "Practice questions under time", "Filling gaps from Grade 10", "Showing full solutions"]]
  ],
  adult: [
    ["High school credits", ["Keeping up with a course", "Getting ready for tests", "Skills from earlier grades"]],
    ["Equivalency test (CAEC)", ["Math with and without a calculator", "Reading science questions", "Fractions, percents and algebra", "Geometry and data"]],
    ["College entry tests", ["Mental math and arithmetic", "Algebra", "Practice under time"]]
  ]
};
function showBand(band) {
  $$(".grade-pick button").forEach(b => { const on = b.dataset.band === band; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
  $("#topics").innerHTML = TOPICS[band].map(([h, items]) =>
    `<div class="topic"><h3>${h}</h3><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></div>`).join("");
}
if ($("#topics")) {
  const gb = $$(".grade-pick button");
  gb.forEach((b, i) => {
    b.addEventListener("click", () => showBand(b.dataset.band));
    b.addEventListener("keydown", e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const n = gb[(i + step + gb.length) % gb.length];
      showBand(n.dataset.band); n.focus();
    });
  });
  showBand("k2");
}

/* ---------- price calculator ---------- */
const LENGTHS = { home: [2, 2.5, 3], online: [1] };
let perWeek = 1;
const hrs = h => (h === 1 ? "1 hour" : `${h} hours`);
const lenNow = () => parseFloat(($('input[name="len"]:checked') || {}).value || 2);
function fillLengths() {
  const where = $('input[name="where"]:checked').value;
  const prev = $('input[name="len"]:checked') ? lenNow() : null;
  const opts = LENGTHS[where];
  const pick = opts.includes(prev) ? prev : opts[0];
  $("#len").classList.toggle("single", opts.length === 1);
  $("#len").innerHTML = opts.map(h => `<label><input type="radio" name="len" value="${h}"${h === pick ? " checked" : ""}> ${hrs(h)}</label>`).join("");
  $$('input[name="len"]').forEach(r => r.addEventListener("change", calc));
  $("#calcBook").href = `book.html?where=${where}${$('input[name="level"]:checked').value === "adult" ? "&grade=adult" : ""}`;
}
let lastTotal = "";
function calc() {
  const len = lenNow();
  const weeks = parseInt($('input[name="weeks"]:checked').value, 10);
  const lessons = weeks * perWeek;
  const level = $('input[name="level"]:checked').value;
  const rate = level === "senior" ? CONFIG.seniorRate : level === "adult" ? CONFIG.adultRate : CONFIG.rate;
  const each = len * rate;
  const full = lessons * each;
  const offerLessons = Math.min(lessons, CONFIG.offer.maxLessons); // the offer stops after this many lessons
  const pay = offerOn ? full - offerLessons * each * CONFIG.offer.percent / 100 : full;
  $("#perWeek").textContent = perWeek;
  $("#perWord").textContent = perWeek === 1 ? "lesson a week" : "lessons a week";
  $("#perMinus").disabled = perWeek <= 1;
  $("#perPlus").disabled = perWeek >= 3;
  const total = $("#total");
  total.textContent = money(pay);
  if (lastTotal && lastTotal !== total.textContent && !reduceMotion) {
    const box = total.parentElement; box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
  }
  lastTotal = total.textContent;
  $("#was").hidden = !offerOn;
  $("#was").textContent = money(full);
  $("#detail").textContent = `${lessons} lessons of ${hrs(len)} at ${money(rate)} an hour.`;
  $("#weekly").innerHTML = `That's <b>${money(perWeek * each)} a week</b>${offerOn ? " at the regular price" : ""}, for ${weeks} weeks.`;
  $("#offerNote").textContent = `Winter break price: ${CONFIG.offer.percent}% off ${lessons > offerLessons ? `the first ${offerLessons} lessons` : "this first payment"} when you book by ${monthDay(CONFIG.offer.endsOn)}.`;
  $("#offerNote").hidden = !offerOn;
}
if ($("#calc")) {
  $$('input[name="where"]').forEach(r => r.addEventListener("change", () => { fillLengths(); calc(); }));
  $$('input[name="level"]').forEach(r => r.addEventListener("change", () => { // adults learn online only
    const adult = r.value === "adult", home = $('input[name="where"][value="home"]');
    home.disabled = adult; home.parentElement.classList.toggle("off", adult); $("#levelNote").hidden = !adult;
    if (adult) $('input[name="where"][value="online"]').checked = true;
    fillLengths(); calc();
  }));
  $$('input[name="weeks"]').forEach(r => r.addEventListener("change", calc));
  $("#perMinus").addEventListener("click", () => { perWeek = Math.max(1, perWeek - 1); calc(); });
  $("#perPlus").addEventListener("click", () => { perWeek = Math.min(3, perWeek + 1); calc(); });
  fillLengths(); calc();
}

/* ---------- assessment booking ---------- */
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYFULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONFULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const nice = t => { const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
let chosen = { date: null, time: null };

/* The visitor's own time for a Mississauga time, or "" when their clock matches ours. */
function visitorTime(date, time) {
  try {
    const parts = z => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: z, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at).map(p => [p.type, p.value]));
    const wall = p => Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
    const want = new Date(`${date}T${time}:00Z`).getTime();
    let at = new Date(want);
    at = new Date(want + (want - wall(parts("America/Toronto"))));
    const here = parts(undefined);
    if (wall(here) === want) return "";
    const d = new Date(wall(here));
    return `${DAYFULL[d.getUTCDay()]}, ${MONFULL[d.getUTCMonth()]} ${d.getUTCDate()} at ${nice(`${here.hour}:${here.minute}`)}`;
  } catch (_) { return ""; }
}

const openTimes = d => CONFIG.closed.includes(iso(d)) ? [] :
  (CONFIG.slots[d.getDay()] || []).filter(t => !CONFIG.taken.includes(`${iso(d)} ${t}`));

function buildDays() {
  const out = [];
  for (let i = 1; out.length < CONFIG.daysAhead && i < 40; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (!openTimes(d).length) continue;
    out.push(d);
  }
  $("#days").innerHTML = out.map(d =>
    `<button type="button" class="day" aria-pressed="false" data-date="${iso(d)}"><small>${DOW[d.getDay()]}</small> <b>${d.getDate()}</b> <small>${MON[d.getMonth()]}</small></button>`).join("");
  $$(".day").forEach(b => b.addEventListener("click", () => pickDay(b)));
  $("#times").innerHTML = out.length ? `<p class="hint">Choose a day to see open times.</p>` : `<p>There are no open times online right now. Call or text ${CONFIG.phoneShown} and we'll find one.</p>`;
}
function pickDay(btn) {
  $$(".day").forEach(b => b.setAttribute("aria-pressed", b === btn));
  chosen = { date: btn.dataset.date, time: null };
  $("#picked").hidden = true;
  clearError("days");
  const d = new Date(btn.dataset.date + "T12:00:00");
  $("#times").innerHTML = openTimes(d).map(t =>
    `<button type="button" class="time" aria-pressed="false" data-time="${t}">${nice(t)}</button>`).join("");
  $$(".time").forEach(b => b.addEventListener("click", () => {
    $$(".time").forEach(x => x.setAttribute("aria-pressed", x === b));
    chosen.time = b.dataset.time;
    const mine = visitorTime(chosen.date, chosen.time);
    clearError("days");
    $("#picked").textContent = `${DAYFULL[d.getDay()]}, ${MONFULL[d.getMonth()]} ${d.getDate()} at ${nice(chosen.time)}${mine ? " in Mississauga" : ""}. ${mine ? `That's ${mine} where you are. ` : ""}About 30 minutes, online.`;
    $("#picked").hidden = false;
  }));
}
if ($("#bookForm")) {
  buildDays();
  // book.html?where=online (from the price calculator or the lesson cards) fills in the lesson type
  const w = new URLSearchParams(location.search).get("where");
  const map = { home: "At home in Mississauga", online: "Online" };
  if (map[w]) $("#bookForm").elements.where.value = map[w];
  // book.html?grade=4 (from a grade's resources page) fills in the grade
  const g = new URLSearchParams(location.search).get("grade");
  const gradeName = g === "K" ? "Kindergarten" : g === "adult" ? "Adult learner" : "Grade " + g;
  if (g && [...$("#bookForm").elements.grade.options].some(o => o.text === gradeName)) $("#bookForm").elements.grade.value = gradeName;
  // book.html?course=MCR3U (from the high school page) adds the course to the notes
  const course = new URLSearchParams(location.search).get("course");
  if (/^[A-Z]{3}\d[A-Z]$/.test(course || "")) {
    $("#bookForm").elements.notes.value = "Course: " + course;
    const box = $(`input[name="subject"][value="${course[0] === "M" ? "Math" : "Science"}"]`); if (box) box.checked = true;
  }
  const usual = ["#bookTitle", "#bookLede", "#bookSteps"].map(q => [q, $(q).innerHTML]);
  const forAdult = () => { // an adult books for themselves, so the page talks to them
    const adult = $("#bookForm").elements.grade.value === "Adult learner";
    if ($(".to-check")) $(".to-check").hidden = adult;
    usual.forEach(([q, html]) => { $(q).innerHTML = html; });
    if (!adult) return;
    $("#bookTitle").innerHTML = "Let's find out <em>where to start.</em>";
    $("#bookLede").textContent = "Pick a time that suits you. The assessment is about 30 minutes, online, with just you and the tutor. We'll confirm by text or email, usually the same day.";
    $("#bookSteps").innerHTML = ["You tell us what you're studying for and when.", "You try some short questions, from easier to harder.", "We tell you what's going well, what to work on first, and how often to meet."].map(t => `<li>${t}</li>`).join("");
    $("#bookForm").elements.where.value = "Online";
  };
  forAdult();
  $("#bookForm").elements.grade.addEventListener("change", forAdult);
  // clear a field's message as soon as it's fixed
  $$("#bookForm input, #bookForm select, #bookForm textarea").forEach(el =>
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => clearError(el.name)));
}

/* help shown right next to the field that needs it */
function fieldEls(name) {
  if (name === "days") return [$("#days")];
  if (name === "contact") return [$("#bookForm").elements.phone, $("#bookForm").elements.email];
  return [$("#bookForm").elements[name]];
}
function showError(name, text) {
  $("#formError").textContent = text;
  const els = fieldEls(name);
  els.forEach(el => { if (el.tagName !== "DIV") el.setAttribute("aria-invalid", "true"); });
  const first = els[0];
  first.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  if (first.tagName === "DIV") { const t = $(".time") || $(".day"); t && t.focus({ preventScroll: true }); }
  else first.focus({ preventScroll: true });
  const label = first.closest("label") || first.parentElement;
  if (!label.querySelector(".field-hint")) label.insertAdjacentHTML("beforeend", `<span class="field-hint" data-for="${name}">${text}</span>`);
}
function clearError(name) {
  const names = name === "phone" || name === "email" ? ["contact", "phone", "email"] : [name];
  names.forEach(n => {
    $$(`.field-hint[data-for="${n}"]`).forEach(h => h.remove());
    if ($("#bookForm")) fieldEls(n).forEach(el => el && el.removeAttribute && el.removeAttribute("aria-invalid"));
  });
  if (!$(".field-hint")) $("#formError").textContent = "";
}

function readForm() {
  const f = $("#bookForm");
  const v = n => (f.elements[n].value || "").trim();
  const d = chosen.date && chosen.time ? new Date(chosen.date + "T12:00:00") : null;
  return {
    whenThere: d ? visitorTime(chosen.date, chosen.time) : "",
    when: d ? `${DOW[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()} at ${nice(chosen.time)}` : "",
    grade: v("grade"), where: v("where"),
    subjects: $$('input[name="subject"]:checked').map(c => c.value).join(", "),
    name: v("name"), area: v("area"), phone: v("phone"), email: v("email"), notes: v("notes")
  };
}
function message(r) {
  return [
    `Hi BrightSteps, I'd like a free assessment.`,
    ``,
    `Time: ${r.when}${r.whenThere ? " (Mississauga time)" : ""}`,
    r.whenThere ? `Their time: ${r.whenThere}` : "",
    `Grade: ${r.grade}`,
    `Help with: ${r.subjects || "not sure yet"}`,
    `Lessons: ${r.where}${r.area ? " (" + r.area + ")" : ""}`,
    `Name: ${r.name}`,
    r.phone ? `Phone: ${r.phone}` : "",
    r.email ? `Email: ${r.email}` : "",
    r.notes ? `Notes: ${r.notes}` : ""
  ].filter(Boolean).join("\n");
}

const PHONE_OK = /^(?:\D*\d){7}/; // at least 7 digits, however they're written
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- send the request to your inbox ----------
   With a Web3Forms access key, every request is emailed to you the moment it's sent.
   Without one (or if the internet fails), the visitor gets "Send by email" and "Send by text" buttons instead. */
async function sendOnline(subject, fromName, f) {
  const keys = [CONFIG.web3formsKey, CONFIG.copyKey].map(k => (k || "").trim()).filter(Boolean);
  const targets = keys.length ? keys.map(k => ["https://api.web3forms.com/submit", k]) : CONFIG.formEndpoint ? [[CONFIG.formEndpoint, ""]] : [];
  if (!targets.length) return false;
  const post = async ([url, key]) => {
    const data = { subject, _subject: subject, from_name: fromName, name: f.name, phone: f.phone || "not given", message: `${f.body}\n\n${CameFrom.line()}` };
    if (key) data.access_key = key;
    if (f.email) { data.email = f.email; data.replyto = f.email; }
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000); // a stuck connection ends with the email and text buttons
    try {
      const res = await fetch(url, { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      return res.ok && out.success !== false;
    } catch (_) { return false; } finally { clearTimeout(t); }
  };
  const results = await Promise.all(targets.map(post));
  return results[0]; // the first key (your inbox) decides; the copy is best effort
}
function busy(form, on) {
  const b = form.querySelector('button[type="submit"]');
  if (!b.dataset.label) b.dataset.label = b.innerHTML;
  b.disabled = on; b.innerHTML = on ? `<span class="spin" aria-hidden="true"></span> Sending your request` : b.dataset.label;
}

$("#bookForm") && $("#bookForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (e.target.querySelector('[type="submit"]').disabled) return; // already sending
  $$(".field-hint").forEach(h => h.remove());
  $$('#bookForm [aria-invalid="true"]').forEach(el => el.removeAttribute("aria-invalid"));
  if (!chosen.date || !chosen.time) {
    showError("days", !chosen.date ? "Please pick a day for the assessment." : "Please pick a time on that day.");
    return;
  }
  const r = readForm();
  const err = !r.grade ? ["grade", "Please choose a grade."] :
    !r.name ? ["name", "Please add your name."] :
    !r.phone && !r.email ? ["contact", "Please add a phone number or email so we can confirm."] :
    r.phone && !PHONE_OK.test(r.phone) ? ["phone", "Please check your phone number. It looks incomplete."] :
    r.email && !EMAIL_OK.test(r.email) ? ["email", "Please check your email address. It looks incomplete."] : null;
  if (err) { showError(...err); return; }
  $("#formError").textContent = "";
  const body = message(r);

  const subject = `Free assessment request: ${r.grade}, ${r.when}`;
  busy(e.target, true);
  const sent = await sendOnline(subject, "BrightSteps website", { name: r.name, phone: r.phone, email: r.email, body });
  busy(e.target, false);
  if (sent) {
    showDone("Request sent", `Thanks, ${r.name.split(" ")[0]}. We've got your request for ${r.when}. We'll confirm by ${r.phone ? "text" : "email"}, usually the same day.`,
      /Adult|1[12]$/.test(r.grade) ? [`<a class="btn ghost full" href="high-school.html">Back to the courses</a>`] : [`<a class="btn ghost full" href="games.html${r.grade ? "?grade=" + (r.grade === "Kindergarten" ? "K" : r.grade.replace(/\D/g, "")) : ""}">Play the learning games</a>`]);
    return;
  }
  showDone("Almost done", `Your request for ${r.when} is ready. Send it by email or text and we'll confirm the time.`, [
    `<a class="btn full" href="mailto:${CONFIG.email}?${CONFIG.copyEmail ? `cc=${encodeURIComponent(CONFIG.copyEmail)}&` : ""}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>`,
    `<a class="btn ghost full" href="sms:${CONFIG.phone}?&body=${encodeURIComponent(body)}">Send by text</a>`
  ]);
});
function showDone(title, text, actions) {
  $("#bookForm").hidden = true;
  $("#sentTitle").textContent = title;
  $("#sentText").textContent = text;
  $("#sentActions").innerHTML = actions.join("");
  $("#sent").hidden = false;
  $("#sent").focus({ preventScroll: true });
  $("#sent").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
}
if ($("#again")) $("#again").addEventListener("click", () => { $("#sent").hidden = true; $("#bookForm").hidden = false; });

/* ---------- gentle fade-in for what's further down the page. What's on screen is there from the start ---------- */
(() => {
  if (!("IntersectionObserver" in window) || reduceMotion) return;
  const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
    if (!isIntersecting) return;
    io.unobserve(el); el.classList.add("show"); el.classList.remove("wait");
    setTimeout(() => el.classList.remove("show"), 1500);
  }), { rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal]").forEach(el => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("wait"); io.observe(el); } });
})();

/* ---------- live settings from the owner's hub (assets/settings.js) ---------- */
SiteSettings.start("brightsteps", v => {
  if (v.rate) CONFIG.rate = v.rate;
  for (const [from, to] of [["offerOn", "on"], ["offerPercent", "percent"], ["offerEnds", "endsOn"]]) if (from in v) CONFIG.offer[to] = v[from];
  for (const k of ["slots", "closed", "taken"]) if (v[k]) CONFIG[k] = v[k];
  showOffer();
  showPrices();
  if ($("#calc")) calc();
  if ($("#bookForm")) {
    const { date, time } = chosen, left = date ? openTimes(new Date(date + "T12:00:00")) : [];
    if (time ? left.includes(time) : left.length) return keepDay(date, time);
    buildDays(); chosen = { date: null, time: null }; $("#picked").hidden = true;
    if (date) $("#times").innerHTML = `<p class="hint">${time ? "That time was just taken." : "That day just filled up."} Please choose another one.</p>`;
  }
});
/* the day list changed while a parent was choosing: keep what they picked */
function keepDay(date, time) {
  const x = $("#days").scrollLeft; buildDays();
  const b = $(`.day[data-date="${date}"]`); if (b) pickDay(b);
  const t = time && $(`.time[data-time="${time}"]`); if (t) t.click();
  $("#days").scrollLeft = x;
}
