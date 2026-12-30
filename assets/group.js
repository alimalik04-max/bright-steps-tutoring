/* Small group class: the "Save a spot" form on group.html.
   Uses the phone, email and form key from CONFIG in site.js. */
const GROUP = {
  label: "Small group English, Grades 4 to 6, Saturdays 6:30 PM, January 16 to February 6",
  signupEnds: "2027-01-13" // after this day the form asks about the next group instead
};
{
  const form = $("#groupForm");
  const v = n => (form.elements[n].value || "").trim();
  const closed = today > new Date(GROUP.signupEnds + "T23:59:59");
  if (closed) {
    $("#saveTitle").textContent = "Ask about the next group";
    $("#saveText").textContent = "Sign-up for this group has ended. Tell us your child's grade and we'll let you know when the next one starts.";
  }
  const clear = () => {
    $$(".field-hint", form).forEach(h => h.remove());
    $$("[aria-invalid]", form).forEach(el => el.removeAttribute("aria-invalid"));
    $("#groupError").textContent = "";
  };
  const fail = (names, text) => {
    const els = names.map(n => form.elements[n]);
    els.forEach(el => el.setAttribute("aria-invalid", "true"));
    els[0].closest("label").insertAdjacentHTML("beforeend", `<span class="field-hint">${text}</span>`);
    $("#groupError").textContent = text;
    els[0].focus({ preventScroll: true });
    els[0].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  form.addEventListener("input", clear);
  const done = (title, text, actions) => {
    form.hidden = true;
    $("#groupSentTitle").textContent = title;
    $("#groupSentText").textContent = text;
    $("#groupSentActions").innerHTML = actions;
    $("#groupSent").hidden = false;
    $("#groupSent").focus({ preventScroll: true });
    $("#groupSent").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form.querySelector('[type="submit"]').disabled) return; // already sending
    clear();
    if (!v("grade")) return fail(["grade"], "Please choose your child's grade.");
    if (!v("name")) return fail(["name"], "Please add your name.");
    if (!v("phone") && !v("email")) return fail(["phone", "email"], "Please add a phone number or email so we can reply.");
    if (v("phone") && !PHONE_OK.test(v("phone"))) return fail(["phone"], "Please check your phone number. It looks incomplete.");
    if (v("email") && !EMAIL_OK.test(v("email"))) return fail(["email"], "Please check your email address. It looks incomplete.");
    const help = $$('input[name="help"]:checked', form).map(c => c.value).join(", ");
    const lines = [
      closed ? "Hi BrightSteps, please tell me when the next small group starts." : "Hi BrightSteps, please save a spot for my child.",
      `Class: ${GROUP.label}`, `Child's grade: ${v("grade")}`, `Help with: ${help || "not sure yet"}`, `Name: ${v("name")}`,
      v("phone") && `Phone: ${v("phone")}`, v("email") && `Email: ${v("email")}`, v("notes") && `Notes: ${v("notes")}`
    ];
    const body = lines.filter(Boolean).join("\n");
    const subject = `Group class request: ${v("grade")}`;
    const first = v("name").split(" ")[0];
    if (window.PREVIEW_ONLY) return done("Preview only", `Nothing was sent. On the live site, ${first} would see a thank-you here and you'd get this request by email.`, "");
    busy(form, true);
    const sent = await sendOnline(subject, "BrightSteps website", { name: v("name"), phone: v("phone"), email: v("email"), body });
    busy(form, false);
    if (sent) return done("Request sent", `Thanks, ${first}. We'll reply by ${v("phone") ? "text" : "email"}, usually the same day. There's nothing to pay yet.`, '<a class="btn ghost full" href="games.html">Play the learning games</a>');
    done("Almost done", "Your request is ready. Send it by email or text and we'll get back to you.",
      `<a class="btn full" href="mailto:${CONFIG.email}?cc=${encodeURIComponent(CONFIG.copyEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}">Send by email</a>` +
      `<a class="btn ghost full" href="sms:${CONFIG.phone}?&body=${encodeURIComponent(body)}">Send by text</a>`);
  });
}
