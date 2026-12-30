/* The guide pages: test dates, mark-it-yourself practice, the monthly cost calculator and the example home visit.
   Loads after site.js and uses its helpers ($, $$, money, CONFIG, today). Nothing here is sent or saved. */
{
  /* ---------- test windows: opens in / open now / closed ---------- */
  const at = (d, t = "T00:00:00") => new Date(d + t), say = d => at(d, "T12:00:00").toLocaleDateString("en-CA", { month: "long", day: "numeric" });
  $$("[data-window]").forEach(el => {
    const [from, to] = el.dataset.window.split(","), days = Math.ceil((at(from) - today) / 864e5);
    const open = today >= at(from) && today <= at(to, "T23:59:59");
    el.classList.toggle("open", open || (days > 0 && days <= 30));
    el.textContent = open ? `Open now, until ${say(to)}` : days > 0 ? `Opens in ${days} day${days === 1 ? "" : "s"}` : `Finished on ${say(to)}`;
  });

  /* ---------- practice ---------- */
  const NEXT = {
    Algebra: "Start with algebra. It's 18 of the 50 questions that count. Practise solving one equation and reading one line on a graph each day.",
    Number: "Go back to fractions, integers and powers. They hide inside the algebra questions too.",
    Data: "Look at graphs in the news together. Ask what the graph shows, and what it can't prove.",
    Geometry: "Draw every shape and write the formula beside it before putting numbers in.",
    Money: "Work with real things: a phone plan, a sale, a savings account.",
    Reading: "Read together for ten minutes a night, and ask \"how do you know?\" once.",
    Writing: "One good sentence a day beats a page on Sunday. Read it out loud, then fix it.",
    Math: "Pick the kind of question that was missed, and do three like it tomorrow."
  };
  const tally = $("#tally"), groups = $$(".tries");
  const show = () => {
    const seen = groups.filter(g => !g.closest("[hidden]")).flatMap(g => $$("details", g)), done = seen.filter(d => d.dataset.got);
    tally.hidden = !done.length; if (!done.length) return;
    const miss = [...new Set(Object.keys(NEXT).filter(s => done.some(d => d.dataset.got === "0" && d.dataset.strand === s)))];
    const got = done.filter(d => d.dataset.got === "1").length;
    tally.innerHTML = `<p><b>${got} right out of ${done.length} marked.</b>${done.length < seen.length ? ` ${seen.length - done.length} still to try.` : ""}</p>` +
      (miss.length ? miss.slice(0, 2).map(s => `<p>${NEXT[s]}</p>`).join("") : done.length === seen.length ? "<p>All of them. The official sample test is the next step.</p>" : "");
  };
  groups.forEach(g => $$("details", g).forEach(d => {
    const row = document.createElement("div"); row.className = "mark"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "Mark this answer");
    row.innerHTML = '<button type="button" data-m="1" aria-pressed="false">Got it</button><button type="button" data-m="0" aria-pressed="false">Not yet</button>';
    row.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; d.dataset.got = b.dataset.m; $$("button", row).forEach(x => x.setAttribute("aria-pressed", x === b)); show(); });
    $(".ans", d).append(row);
  }));

  /* ---------- one group at a time: grades on the EQAO page, ages on the home visit page ---------- */
  const oneAtATime = (pick, name, key) => {
    if (!pick) return; pick.hidden = false;
    const go = () => { const v = $(`input[name=${name}]:checked`, pick).value; $$(`[data-${key}]`).forEach(el => { el.hidden = el.dataset[key] !== v; }); if (tally) show(); };
    pick.addEventListener("change", go); go();
  };
  const asked = new URLSearchParams(location.search).get("grade"), gradePick = $(".pickgrade");
  if (gradePick && asked === "6") $("input[value='6']", gradePick).checked = true;
  oneAtATime(gradePick, "eg", "grade");
  oneAtATime($("#visitPick"), "vb", "visit");

  /* ---------- what it costs in a month ---------- */
  const price = $("#ccPrice");
  if (price) {
    let touched = false;
    const cost = () => {
      const len = +$("input[name=cclen]:checked").value, per = +$("input[name=ccper]:checked").value, tax = $("#ccHst").checked ? 1.13 : 1, n = per * 4, all = +price.value * len * n * tax;
      $("#ccRate").textContent = money(+price.value); price.setAttribute("aria-valuetext", money(+price.value) + " an hour");
      $("#ccTotal").textContent = money(all);
      $("#ccDetail").textContent = `${n} lessons, ${n * len} hour${n * len === 1 ? "" : "s"} in all${tax > 1 ? ", with HST" : ""}.`;
      $("#ccLong").innerHTML = `For 12 weeks, about a school term, that's <b>${money(all * 3)}</b>.`;
    };
    $("#costCalc").addEventListener("input", e => { if (e.target === price) touched = true; cost(); });
    price.value = CONFIG.rate; cost();
    SiteSettings.start("brightsteps", v => { if (v.rate && !touched) { price.value = v.rate; cost(); } }); // follows the hub's price until someone moves it
  }
}
