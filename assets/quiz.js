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

  const API = "https://crm.nicopeak.cloud/api/compra";
  const PREFIX = { "hair-transplant": "", "plastic-surgery": "", roofing: "techo_", hvac: "hvacb_", plumbing: "plomeriab_" }[slug] || "";
  const params = new URLSearchParams(location.search);
  const KEY = "npq:" + slug;
  let A = {}, nombre = "", token = "", act = Q.map((_, k) => k), i = 0;
  try { A = JSON.parse(sessionStorage.getItem(KEY) || "{}") || {}; } catch {}
  const label = (qi, v) => Q[qi][3].find(o => o[0] === v)?.[1] || v;
  const code = (qi, t) => Q[qi][3].find(o => o[1] === t)?.[0] || t;
  // Lo que viaja al CRM: texto legible de cada opcion (claves services, missed, hours, booking, lang, urgent).
  const payload = () => Object.fromEntries(Q.flatMap((q, qi) => { const v = A[q[1]]; if (v == null || (Array.isArray(v) && !v.length)) return []; return [[q[1], Array.isArray(v) ? v.map(x => label(qi, x)) : label(qi, v)]]; }));
  const save = () => { window.NPQ = { answers: A, payload, token }; try { sessionStorage.setItem(KEY, JSON.stringify(A)); } catch {} };
  save();

  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const lower = s => s.charAt(0).toLowerCase() + s.slice(1);
  const go = n => { i = n; draw(); root.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const planActual = () => PREFIX + (document.querySelector("#form [name=plan]:checked")?.value || "piloto");
  const finish = () => { root.hidden = true; order.hidden = false; order.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const post = async (path, body) => {
    const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
    return j;
  };

  order.hidden = true; root.hidden = false;

  function frame(inner) { root.replaceChildren(...inner); }
  function bar(n) { const b = el("div", "q-bar"); const f = el("i"); f.style.width = n + "%"; b.append(f); b.setAttribute("aria-hidden", "true"); return b; }

  function draw() {
    if (i >= act.length) return system();
    const qi = act[i], [text, key, multi, opts] = Q[qi];
    const pb = bar((i + 1) / (act.length + 1) * 100); pb.setAttribute("role", "progressbar"); pb.removeAttribute("aria-hidden"); pb.setAttribute("aria-valuemin", 1); pb.setAttribute("aria-valuemax", act.length); pb.setAttribute("aria-valuenow", i + 1);
    const step = el("p", "q-step", `Question ${i + 1} of ${act.length}`);
    const fs = el("fieldset", "q-set"); fs.append(el("legend", "q-title", text));
    const list = el("div", "q-opts"), cur = A[key];
    opts.forEach(([v, t]) => {
      const lb = el("label"), inp = el("input");
      inp.type = multi ? "checkbox" : "radio"; inp.name = key; inp.value = v;
      inp.checked = multi ? Array.isArray(cur) && cur.includes(v) : cur === v;
      lb.append(inp, el("span", "", t));
      inp.addEventListener("change", () => {
        if (multi) { const on = [...list.querySelectorAll("input:checked")].map(x => x.value); A[key] = on; if (!on.length) delete A[key]; save(); next.disabled = !on.length; }
        else { A[key] = v; save(); setTimeout(() => go(i + 1), 220); }
      });
      list.append(lb);
    });
    fs.append(list);
    const nav = el("div", "q-nav");
    const back = el("button", "btn btn-quiet", "Back"); back.type = "button"; back.hidden = i === 0; back.addEventListener("click", () => go(i - 1));
    const next = el("button", "btn", "Continue"); next.type = "button"; next.hidden = !multi; next.disabled = !(multi && Array.isArray(cur) && cur.length);
    next.addEventListener("click", () => go(i + 1));
    nav.append(back, next);
    const skip = el("button", "q-skip", "Skip — finish later on WhatsApp"); skip.type = "button"; skip.addEventListener("click", pausa);
    frame([pb, step, fs, nav, skip]);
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
    const focus = { missed: ["First focus: missed calls", "Every missed call gets a reply, and you see them in the daily report."], speed: ["First focus: speed", "Every web inquiry gets an answer in under a minute."], oldlist: ["First focus: your old list", "One follow-up to your old list by email, only where you have permission."], noshow: ["First focus: no-shows", "Reminders before each visit and an email to win back no-shows (Founder plan)."], storm: ["First focus: the storm rush", "Calls and requests are answered at once, however many arrive."], afterhours: ["First focus: after hours", "Calls outside your hours are answered and passed to your team by email."] }[A.urgent];
    if (focus) out.push(focus);
    out.push(["A daily report by email", "What came in, what was booked and what needs a person."]);
    return out;
  }

  function system() {
    const h = el("h2", "q-sys-h"); const setH = () => h.textContent = nombre ? `Your system for ${nombre}` : "Your system"; setH();
    const sub = el("p", "q-sub", "Built from your answers. This is what your receptionist will do.");
    const nm = el("div", "field"), nl = el("label", "", "Business name (optional)"), ni = el("input"); nl.htmlFor = ni.id = "q-name"; ni.maxLength = 120; ni.autocomplete = "organization"; ni.value = nombre;
    ni.addEventListener("input", () => { nombre = ni.value.trim(); setH(); });
    nm.append(nl, ni);
    const ul = el("ul", "q-sys");
    lines().forEach(([t, d]) => { const li = el("li"); li.append(el("b", "", t), el("span", "", d)); ul.append(li); });
    const nav = el("div", "q-nav");
    const back = el("button", "btn btn-quiet", "Back"); back.type = "button"; back.addEventListener("click", () => go(act.length - 1));
    const done = el("button", "btn", "Continue to your order"); done.type = "button";
    done.addEventListener("click", () => { const c = order.querySelector("#clinica"); if (c && nombre && !c.value) c.value = nombre; finish(); });
    nav.append(back, done);
    frame([bar(100), h, sub, ul, nm, nav]);
  }

  // Saltar: guarda lo contestado en el CRM y sigue por WhatsApp o por mail (POST /api/compra/pausa).
  function pausa() {
    const h = el("h2", "q-sys-h", "Finish later");
    const sub = el("p", "q-sub", "Leave your details and we save your answers. Pick it up on WhatsApp or by email, any time.");
    const form = el("form", "q-skipform"); form.noValidate = true;
    const field = (id, lab, attrs) => { const d = el("div", "field"), l = el("label", "", lab), i = el("input"); l.htmlFor = i.id = id; Object.assign(i, attrs); d.append(l, i); form.append(d); return i; };
    const fn = field("q-n", "Your name", { maxLength: 80, autocomplete: "name", required: true });
    const fc = field("q-c", "Business name", { maxLength: 120, autocomplete: "organization", required: true, value: nombre });
    const fw = field("q-w", "WhatsApp, with country code", { type: "tel", maxLength: 30, autocomplete: "tel", placeholder: "+1 305 555 0123" });
    const fe = field("q-e", "Email", { type: "email", maxLength: 120, autocomplete: "email" });
    form.append(el("p", "q-hint", "WhatsApp or email: at least one."));
    const hp = el("div", "visually-hidden"); hp.setAttribute("aria-hidden", "true"); const hpi = el("input"); hpi.name = "hp"; hpi.tabIndex = -1; hpi.autocomplete = "off"; hp.append(hpi); form.append(hp);
    const st = el("p", "status"); st.setAttribute("role", "status");
    const nav = el("div", "q-nav");
    const back = el("button", "btn btn-quiet", "Back"); back.type = "button"; back.addEventListener("click", () => go(Math.min(i, act.length - 1)));
    const send = el("button", "btn", "Save and continue later"); send.type = "submit";
    nav.append(back, send); form.append(st, nav);
    form.addEventListener("submit", async e => {
      e.preventDefault();
      [fn, fc, fw, fe].forEach(x => x.removeAttribute("aria-invalid"));
      const bad = [];
      if (!fn.value.trim()) bad.push(fn); if (!fc.value.trim()) bad.push(fc);
      if (!fw.value.trim() && !fe.value.trim()) bad.push(fw, fe);
      if (fe.value.trim() && !fe.validity.valid) bad.push(fe);
      if (bad.length) { bad.forEach(x => x.setAttribute("aria-invalid", "true")); st.dataset.state = "error"; st.textContent = bad.includes(fe) && fe.value.trim() ? "That email does not look right." : "Please fill in the highlighted fields. WhatsApp or email is enough."; bad[0].focus(); return; }
      send.disabled = true; send.textContent = "Saving…"; st.dataset.state = ""; st.textContent = "";
      try {
        const body = { rubro: slug, plan: planActual(), nombre: fn.value.trim(), empresa: fc.value.trim(), respuestas: payload(), hp: hpi.value };
        if (fw.value.trim()) body.whatsapp = fw.value.trim(); if (fe.value.trim()) body.email = fe.value.trim();
        const l = params.get("l") || window.NPL || ""; if (l) body.l = l.slice(0, 40);
        const j = await post("/pausa", body);
        listo(j, body);
      } catch (err) { st.dataset.state = "error"; st.textContent = err.message; send.disabled = false; send.textContent = "Save and continue later"; }
    });
    frame([bar((i + 1) / (act.length + 1) * 100), h, sub, form]); fn.focus({ preventScroll: true });
  }

  async function listo(j, body) {
    let numero = ""; try { numero = String((await (await fetch("https://crm.nicopeak.cloud/api/config")).json()).whatsapp_ventas || "").replace(/\D/g, ""); } catch {}
    const h = el("h2", "q-sys-h", "Saved."); const ul = el("ul", "q-sys");
    const add = (t, d, extra) => { const li = el("li"); li.append(el("b", "", t), el("span", "", d)); if (extra) li.append(extra); ul.append(li); };
    if (numero) {
      const a = el("a", "btn", "Open WhatsApp"); a.target = "_blank"; a.rel = "noopener";
      a.href = `https://wa.me/${numero}?text=` + encodeURIComponent(`Hi! I'm ${body.nombre} from ${body.empresa}. Ref ${j.ref}`);
      add("Open WhatsApp", "Send the message that is ready for you and we pick it up from there.", a);
    }
    add("We’ll send you the link", body.email ? `We emailed your link to ${body.email}. Open it on any device to finish.` : "We’ll send you your link so you can finish on any device.");
    root.replaceChildren(bar(100), h, el("p", "q-sub", `Your reference is ${j.ref}.`), ul);
    root.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  // Retomar desde el link (?r=token): trae lo guardado, pregunta solo lo que falta y, si esta completo, va directo al pago.
  async function seguir(t) {
    try {
      const r = await fetch(API + "/seguir/" + encodeURIComponent(t));
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "");
      token = t; save();
      const part = j.respuestas_parciales || {};
      Q.forEach((q, qi) => { const v = part[q[1]]; if (v == null) return; A[q[1]] = q[2] ? [].concat(v).map(x => code(qi, x)) : code(qi, [].concat(v)[0]); });
      save();
      if (j.nombre) { const e = order.querySelector("#nombre"); if (e && !e.value) e.value = j.nombre; }
      if (j.empresa) { nombre = j.empresa; const c = order.querySelector("#clinica"); if (c && !c.value) c.value = j.empresa; }
      const pl = String(j.plan || "").replace(PREFIX, ""), rad = order.querySelector(`[name=plan][value="${pl}"]`); if (rad && !rad.closest("label")?.hidden) { rad.checked = true; rad.dispatchEvent(new Event("change", { bubbles: true })); }
      if (j.completo) return finish();
      const falta = new Set(j.faltan || []); const sub = Q.map((q, qi) => qi).filter(qi => falta.has(Q[qi][1]));
      if (sub.length) act = sub;
      i = 0; draw();
    } catch (err) {
      i = 0; draw();
      const n = el("p", "status", err.message || "We could not open that link. Answer the questions below to continue."); n.dataset.state = "error"; root.prepend(n);
    }
  }

  const r = params.get("r");
  if (r) { seguir(r); }
  else { i = Q.every(q => A[q[1]] && (!q[2] || A[q[1]].length)) ? act.length : 0; draw(); }
})();
