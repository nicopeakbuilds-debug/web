/* Cuestionario antes de pagar (paginas /start). Una pregunta por pantalla, barra de progreso, pantalla "Your system".
   Las respuestas viajan en POST /api/compra como respuestas: {clave: valor | [valores]}.
   Sin JavaScript el formulario de pedido queda visible y el cuestionario no aparece. */
(() => {
  const root = document.getElementById("quiz"), order = document.getElementById("pedido");
  if (!root || !order) return;
  const slug = root.dataset.rubro;
  const SKIP = "Not sure";

  // Claves iguales en todos los rubros: services, missed, hours, booking, lang, urgent. [clave, texto] por opcion.
  const MISSED = ["How many calls and inquiries do you miss in a typical week?", "missed", false, [["none", "Almost none"], ["1-5", "1 to 5"], ["6-15", "6 to 15"], ["16+", "16 or more"], ["unsure", SKIP]]];
  const LANG = ["Which languages do your customers speak?", "lang", false, [["en", "English only"], ["en-es", "English and Spanish"], ["other", "Other languages too"]]];
  const SETS = {
    "hair-transplant": [
      ["What do you offer? Pick all that apply.", "services", true, [["fue", "FUE hair transplant"], ["fut", "FUT or strip"], ["beard-brow", "Beard and eyebrow"], ["prp", "PRP and hair-loss treatments"], ["women", "Hair restoration for women"]]],
      MISSED,
      ["When is your clinic open?", "hours", false, [["weekdays", "Weekdays, daytime"], ["weekdays-sat", "Weekdays and Saturdays"], ["evenings", "Evenings too"], ["appt", "By appointment only"]]],
      ["How do patients book a consultation today?", "booking", false, [["calendar", "An online calendar"], ["software", "Our clinic or CRM software"], ["phone", "By phone, with a diary"], ["none", "No set way yet"]]],
      LANG,
      ["What is most urgent for you?", "urgent", false, [["missed", "Stop losing missed calls"], ["speed", "Answer web inquiries faster"], ["oldlist", "Wake up old leads"], ["noshow", "Fewer no-shows"]]],
    ],
    "plastic-surgery": [
      ["What do you offer? Pick all that apply.", "services", true, [["face", "Facelift and facial surgery"], ["breast", "Breast surgery"], ["body", "Body contouring"], ["nose", "Rhinoplasty"], ["injectables", "Injectables and skin"]]],
      MISSED,
      ["When is your practice open?", "hours", false, [["weekdays", "Weekdays, daytime"], ["weekdays-sat", "Weekdays and Saturdays"], ["evenings", "Evenings too"], ["appt", "By appointment only"]]],
      ["How do patients book a consultation today?", "booking", false, [["calendar", "An online calendar"], ["software", "Our practice or CRM software"], ["phone", "By phone, with a diary"], ["none", "No set way yet"]]],
      LANG,
      ["What is most urgent for you?", "urgent", false, [["missed", "Stop losing missed calls"], ["speed", "Answer web inquiries faster"], ["oldlist", "Wake up old leads"], ["noshow", "Fewer no-shows"]]],
    ],
    roofing: [
      ["What work do you do? Pick all that apply.", "services", true, [["repair", "Repairs and leaks"], ["replace", "Full replacements"], ["storm", "Storm and insurance damage"], ["inspect", "Inspections"], ["commercial", "Commercial roofs"]]],
      MISSED,
      ["When can customers reach your office?", "hours", false, [["weekdays", "Weekdays, daytime"], ["six", "Six days a week"], ["emergency", "Emergency calls day and night"], ["appt", "By appointment only"]]],
      ["How do you schedule estimates today?", "booking", false, [["calendar", "An online calendar"], ["software", "Job software, such as JobNimbus or AccuLynx"], ["phone", "By phone, with a diary"], ["none", "No set way yet"]]],
      LANG,
      ["What is most urgent for you?", "urgent", false, [["missed", "Stop losing missed calls"], ["speed", "Answer web quote requests faster"], ["oldlist", "Wake up old estimates"], ["storm", "Handle the rush after a storm"]]],
    ],
    hvac: [
      ["What work do you do? Pick all that apply.", "services", true, [["repair", "Repairs"], ["install", "Installs and replacements"], ["maintenance", "Maintenance plans"], ["emergency", "No heat or no cooling calls"], ["air", "Ducts and air quality"]]],
      MISSED,
      ["When can customers reach your office?", "hours", false, [["weekdays", "Weekdays, daytime"], ["six", "Six days a week"], ["emergency", "Emergency calls day and night"], ["appt", "By appointment only"]]],
      ["How do you schedule visits today?", "booking", false, [["calendar", "An online calendar"], ["software", "Field software, such as ServiceTitan or Jobber"], ["phone", "By phone, with a diary"], ["none", "No set way yet"]]],
      LANG,
      ["What is most urgent for you?", "urgent", false, [["missed", "Stop losing missed calls"], ["speed", "Answer web requests faster"], ["oldlist", "Wake up old customers"], ["afterhours", "Cover calls after hours"]]],
    ],
    plumbing: [
      ["What work do you do? Pick all that apply.", "services", true, [["repair", "Leaks and repairs"], ["drain", "Drain cleaning"], ["heater", "Water heaters"], ["install", "Fixtures and remodels"], ["sewer", "Sewer and main lines"]]],
      MISSED,
      ["When can customers reach your office?", "hours", false, [["weekdays", "Weekdays, daytime"], ["six", "Six days a week"], ["emergency", "Emergency calls day and night"], ["appt", "By appointment only"]]],
      ["How do you schedule visits today?", "booking", false, [["calendar", "An online calendar"], ["software", "Field software, such as ServiceTitan or Housecall Pro"], ["phone", "By phone, with a diary"], ["none", "No set way yet"]]],
      LANG,
      ["What is most urgent for you?", "urgent", false, [["missed", "Stop losing missed calls"], ["speed", "Answer web requests faster"], ["oldlist", "Wake up old customers"], ["afterhours", "Cover calls after hours"]]],
    ],
  };
  const Q = SETS[slug];
  if (!Q) return;

  const KEY = "npq:" + slug;
  let A = {}, i = 0, nombre = "";
  try { A = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; } catch {}
  const save = () => { window.NPQ = { answers: A }; try { sessionStorage.setItem(KEY, JSON.stringify(A)); } catch {} };
  save();

  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const label = (qi, v) => Q[qi][3].find(o => o[0] === v)?.[1] || v;
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
  const go = n => { i = n; draw(); root.scrollIntoView({ block: "start", behavior: "smooth" }); };

  order.hidden = true; root.hidden = false;

  function draw() {
    root.replaceChildren();
    if (i >= Q.length) return system();
    const [text, key, multi, opts] = Q[i];
    const bar = el("div", "q-bar"); bar.setAttribute("role", "progressbar"); bar.setAttribute("aria-valuemin", 1); bar.setAttribute("aria-valuemax", Q.length); bar.setAttribute("aria-valuenow", i + 1);
    const fill = el("i"); fill.style.width = ((i + 1) / (Q.length + 1) * 100) + "%"; bar.append(fill);
    const step = el("p", "q-step", `Question ${i + 1} of ${Q.length}`);
    const fs = el("fieldset", "q-set"), lg = el("legend", "q-title", text); fs.append(lg);
    const list = el("div", "q-opts");
    const cur = A[key];
    opts.forEach(([v, t]) => {
      const lb = el("label"), inp = el("input");
      inp.type = multi ? "checkbox" : "radio"; inp.name = key; inp.value = v;
      inp.checked = multi ? Array.isArray(cur) && cur.includes(v) : cur === v;
      lb.append(inp, el("span", "", t));
      inp.addEventListener("change", () => {
        if (multi) {
          const on = [...list.querySelectorAll("input:checked")].map(x => x.value);
          A[key] = on; if (!on.length) delete A[key]; save(); next.disabled = !on.length;
        } else { A[key] = v; save(); setTimeout(() => go(i + 1), 220); }
      });
      list.append(lb);
    });
    fs.append(list);
    const nav = el("div", "q-nav");
    const back = el("button", "btn btn-quiet", "Back"); back.type = "button"; back.hidden = i === 0; back.addEventListener("click", () => go(i - 1));
    const next = el("button", "btn", "Continue"); next.type = "button"; next.hidden = !multi; next.disabled = !(multi && Array.isArray(cur) && cur.length);
    next.addEventListener("click", () => go(i + 1));
    nav.append(back, next);
    root.append(bar, step, fs, nav);
    root.querySelector("input:checked, input")?.focus({ preventScroll: true });
  }

  // Lo que hace el recepcionista segun las respuestas. Solo cosas que el servicio hace hoy.
  function lines() {
    const out = [];
    const sv = (A.services || []).map(v => lower(label(0, v)));
    out.push(["Answers every call and web inquiry", sv.length ? `Ready for questions about ${sv.join(", ")}.` : "Ready for the questions your customers ask most."]);
    const m = A.missed;
    out.push(["Replies in under a minute", m && m !== "none" && m !== "unsure" ? `You miss about ${label(1, m)} a week today. Each one gets a reply.` : "Nobody waits for an answer."]);
    const h = A.hours;
    out.push([h === "emergency" ? "Flags urgent calls" : "Covers the hours you are closed", h === "emergency" ? "Emergency calls are marked, and your team gets an email alert." : "When your team cannot pick up, it does."]);
    out.push(["Books the visit", A.booking === "none" || !A.booking ? "Sets up a calendar for you, and emails your team each booking." : "Books on a calendar and emails your team each booking. We connect it during setup."]);
    out.push([A.lang === "en-es" ? "Replies in English and Spanish" : "Replies in English", A.lang === "en-es" ? "Spanish comes with the Founder plan. The pilot is in English." : A.lang === "other" ? "The pilot is in English. The Founder plan adds Spanish." : "In your voice and wording, set up with you."]);
    const u = A.urgent;
    const focus = { missed: ["First focus: missed calls", "Every missed call gets a reply, and you see them in the daily report."], speed: ["First focus: speed", "Every web inquiry gets an answer in under a minute."], oldlist: ["First focus: your old list", "One follow-up to your old list by email, only where you have permission."], noshow: ["First focus: no-shows", "Reminders before each visit and an email to win back no-shows (Founder plan)."], storm: ["First focus: the storm rush", "Calls and requests are answered at once, however many arrive."], afterhours: ["First focus: after hours", "Calls outside your hours are answered and passed to your team by email."] }[u];
    if (focus) out.push(focus);
    out.push(["A daily report by email", "What came in, what was booked and what needs a person."]);
    return out;
  }

  function system() {
    const h = el("h2", "q-sys-h", "Your system");
    const sub = el("p", "q-sub", "Built from your answers. This is what your receptionist will do.");
    const nm = el("div", "field"), nl = el("label", "", "Business name (optional)"), ni = el("input"); nl.htmlFor = ni.id = "q-name"; ni.maxLength = 120; ni.autocomplete = "organization"; ni.value = nombre;
    ni.addEventListener("input", () => { nombre = ni.value.trim(); h.textContent = nombre ? `Your system for ${nombre}` : "Your system"; });
    h.textContent = nombre ? `Your system for ${nombre}` : "Your system";
    nm.append(nl, ni);
    const ul = el("ul", "q-sys");
    lines().forEach(([t, d]) => { const li = el("li"); li.append(el("b", "", t), el("span", "", d)); ul.append(li); });
    const nav = el("div", "q-nav");
    const back = el("button", "btn btn-quiet", "Back"); back.type = "button"; back.addEventListener("click", () => go(Q.length - 1));
    const done = el("button", "btn", "Continue to your order"); done.type = "button";
    done.addEventListener("click", () => {
      root.hidden = true; order.hidden = false;
      const c = order.querySelector("#clinica"); if (c && nombre && !c.value) c.value = nombre;
      order.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    nav.append(back, done);
    const bar = el("div", "q-bar"); const fill = el("i"); fill.style.width = "100%"; bar.append(fill); bar.setAttribute("aria-hidden", "true");
    root.append(bar, h, sub, ul, nm, nav);
  }

  // Si ya contesto todo (volvio a la pagina), va directo a la pantalla final.
  i = Q.every(q => A[q[1]] && (!q[2] || A[q[1]].length)) ? Q.length : 0;
  draw();
})();
