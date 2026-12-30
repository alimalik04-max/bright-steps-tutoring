/* Ontario Ready page: the 8 weeks by grade, lesson times by country, and the assessment form.
   Uses CONFIG, $, $$, busy() and sendOnline() from site.js. */
{
  /* ---------- the 8 weeks: [English, Math in English] for Grades 1 to 3, 4 to 6, 7 to 10 ---------- */
  const LESSONS = [
    [["Say your name, your age and what you like", "Say and write numbers in English"], ["Introduce yourself in five sentences", "Big numbers and decimals the Ontario way, like 10,000 and 3.5"], ["Introduce yourself and say what you've studied", "Read equations and expressions out loud"]],
    [["Do what you hear: line up, circle, cut out", "Math words: add, take away, more, fewer"], ["Instruction words: list, compare, explain", "Math words: difference, product, estimate"], ["Instruction words: analyze, justify, summarize", "Algebra words: term, variable, simplify"]],
    [["Answer questions about a short story in full sentences", "Show an answer with a drawing and words"], ["Find the words in a story that prove your answer", "Show each step, then say why it works"], ["Back up an opinion with a quotation", "Write a solution someone else can follow"]],
    [["Read a page out loud, then retell it", "Adding and subtracting in word problems"], ["Read a longer story and find the main idea", "Word problems with two steps"], ["Sum up an article in four sentences", "Word problems with ratios and percents"]],
    [["Talk about the weather and what to wear", "Canadian coins and bills, and centimetres"], ["Read facts about winter and take notes", "Prices, change and metric units"], ["Take notes from an information text", "Prices with tax, budgets and metric units"]],
    [["Take turns, share an idea, ask to join a game", "Read a simple graph and talk about it"], ["Agree, disagree and add an idea about a story", "Fractions, explained out loud to a partner"], ["Join a discussion and build on someone's point", "Read graphs and defend a conclusion"]],
    [["Three sentences that belong together", "The math topic your child needs most"], ["One strong paragraph: point, proof, explanation", "The math topic your child needs most"], ["A paragraph or essay plan with a clear thesis", "The math topic your child needs most"]],
    [["A friendly practice interview, then reading and writing", "A short math check at grade level"], ["A practice interview, then reading and writing", "A short math check at grade level"], ["A practice interview, then reading and writing", "A short math check at grade level"]]
  ];
  const rows = $$("#countdown li");
  const buttons = $$("#levels button");
  const showLevel = n => {
    rows.forEach((li, i) => $$("dd", li).forEach((dd, j) => { dd.textContent = LESSONS[i][n][j]; }));
    buttons.forEach((b, i) => { b.setAttribute("aria-checked", i === n); b.tabIndex = i === n ? 0 : -1; });
  };
  buttons.forEach((b, i) => {
    b.addEventListener("click", () => showLevel(i));
    b.addEventListener("keydown", e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const n = (i + step + buttons.length) % buttons.length;
      showLevel(n); buttons[n].focus();
    });
  });

  /* ---------- lesson times ----------
     Mississauga times we usually have open: day (0 = Sunday) and 24-hour time. No weekday mornings. */
  const OPEN = [[5, "21:00"], [6, "09:00"], [6, "10:00"], [6, "21:00"], [0, "09:00"], [0, "10:00"]];
  const PLACES = [
    ["Vietnam", "Asia/Ho_Chi_Minh"], ["Philippines", "Asia/Manila"], ["India", "Asia/Kolkata"], ["Pakistan", "Asia/Karachi"],
    ["Bangladesh", "Asia/Dhaka"], ["United Arab Emirates", "Asia/Dubai"], ["Saudi Arabia", "Asia/Riyadh"],
    ["China or Hong Kong", "Asia/Hong_Kong"], ["Nigeria", "Africa/Lagos"], ["United Kingdom", "Europe/London"]
  ];
  const wall = (zone, at) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at).map(x => [x.type, x.value]));
    return new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute));
  };
  const clock = d => nice(`${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, "0")}`);
  const next = (day, time) => { // the next such day and time in Mississauga, as a real moment
    const now = wall("America/Toronto", new Date());
    const add = (day - now.getUTCDay() + 7) % 7 || 7;
    const [h, m] = time.split(":").map(Number);
    const want = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + add, h, m);
    return new Date(want + (want - wall("America/Toronto", new Date(want)).getTime()));
  };
  const place = $("#place");
  place.innerHTML = PLACES.map(([n, z]) => `<option value="${z}">${n}</option>`).join("");
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const same = { "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Calcutta": "Asia/Kolkata", "Asia/Shanghai": "Asia/Hong_Kong" }[mine] || mine;
  place.value = PLACES.some(p => p[1] === same) ? same : "Asia/Ho_Chi_Minh";
  const showTimes = () => {
    const list = OPEN.map(([day, time]) => {
      const at = next(day, time), there = wall(place.value, at);
      return { there, text: `${DAYFULL[day]} ${nice(time)} in Mississauga` };
    }).filter(s => s.there.getUTCHours() >= 8 && s.there.getUTCHours() <= 20)
      .sort((a, b) => (a.there.getUTCDay() || 7) - (b.there.getUTCDay() || 7) || a.there.getUTCHours() - b.there.getUTCHours());
    $("#slots").innerHTML = list.map(s => `<li><b>${DAYFULL[s.there.getUTCDay()]} ${clock(s.there)}</b><span>${s.text}</span></li>`).join("");
    const soon = today < new Date("2027-03-14T00:00:00");
    const moves = place.value !== "Europe/London";
    $("#clockNote").textContent = `${soon && moves ? "Clocks change in Ontario on March 14, so these times move one hour earlier for you after that. " : ""}Need another time or live somewhere else? Tell us in the form.`;
  };
  place.addEventListener("change", showTimes);
  showTimes();

  /* ---------- the form ---------- */
  const form = $("#readyForm");
  const v = n => (form.elements[n].value || "").trim();
  const clear = () => {
    $$(".field-hint", form).forEach(h => h.remove());
    $$("[aria-invalid]", form).forEach(el => el.removeAttribute("aria-invalid"));
    $("#readyError").textContent = "";
  };
  const fail = (name, text) => {
    const el = form.elements[name];
    el.setAttribute("aria-invalid", "true");
    el.closest("label").insertAdjacentHTML("beforeend", `<span class="field-hint">${text}</span>`);
    $("#readyError").textContent = text;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  const done = (title, text, actions) => {
    form.hidden = true;
    $("#readySentTitle").textContent = title;
    $("#readySentText").textContent = text;
    $("#readySentActions").innerHTML = actions;
    $("#readySent").hidden = false;
    $("#readySent").focus({ preventScroll: true });
    $("#readySent").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  form.addEventListener("input", clear);
  form.addEventListener("submit", async e => {
    e.preventDefault();
    clear();
    if (!v("grade")) return fail("grade", "Please choose a grade, or \"Not sure\".");
    if (!v("place")) return fail("place", "Please add your city and country, so we can match your time zone.");
    if (!v("name")) return fail("name", "Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) return fail("email", v("email") ? "Please check your email address. It looks incomplete." : "Please add your email so we can reply.");
    const body = [
      "Hi BrightSteps, I'd like a free assessment for Ontario Ready.",
      `Grade in Ontario: ${v("grade")}`, `Moving: ${v("when") || "not given"}`, `Lives in: ${v("place")}`,
      `Name: ${v("name")}`, `Email: ${v("email")}`, v("notes") && `Best times (their local time): ${v("notes")}`
    ].filter(Boolean).join("\n");
    const subject = `Ontario Ready request: ${v("grade")}, ${v("place")}`;
    const first = v("name").split(" ")[0];
    if (window.PREVIEW_ONLY) return done("Preview only", `Nothing was sent. On the live site, ${first} would see a thank-you here and you'd get this request by email.`, "");
    busy(form, true);
    const sent = await sendOnline(subject, "BrightSteps website", { name: v("name"), phone: "", email: v("email"), body });
    busy(form, false);
    if (sent) return done("Request sent", `Thanks, ${first}. We'll email you two assessment times for your time zone, usually within a day. There's nothing to pay yet.`, '<a class="btn ghost full" href="games.html">Play the learning games</a>');
    done("Almost done", "Your request is ready. Send it by email and we'll get back to you.",
      `<a class="btn full" href="mailto:${CONFIG.email}?cc=${encodeURIComponent(CONFIG.copyEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>`);
  });
}

/* The full price is 16 lessons at the hourly rate. It follows the hub like the other prices. */
{
  const others = showPrices;
  showPrices = () => { others(); $$("[data-ready-total]").forEach(el => { el.textContent = money(CONFIG.rate * 16); }); };
  showPrices();
}
