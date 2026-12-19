/* Agenda de 15 minutos (/<rubro>/book/): horarios reales del CRM, o pedido de llamada si no hay ninguno. */
(() => {
  const API = "https://crm.nicopeak.cloud/api/book", caja = document.getElementById("book"), rubro = caja.dataset.rubro;
  const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York";
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f = (t, o, l = "en-US") => new Intl.DateTimeFormat(l, { timeZone: TZ, ...o }).format(t);
  const clave = t => f(t, {}, "en-CA"), hora = { hour: "numeric", minute: "2-digit" };
  const largo = t => f(t, { weekday: "long", month: "long", day: "numeric", ...hora, timeZoneName: "short" });
  const S = { slots: [], dia: null, t: null, err: "", datos: {} };

  async function cargar() {
    try {
      const r = await fetch(API + "/horarios"), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not load times");
      S.slots = Array.isArray(j.slots) ? j.slots : [];
    } catch { S.slots = []; } // sin horarios igual se puede pedir la llamada
    if (!S.slots.some(t => clave(t) === S.dia)) S.dia = S.slots.length ? clave(S.slots[0]) : null;
    if (!S.slots.includes(S.t)) S.t = null;
    pintar();
  }
  const campo = (n, texto, attrs, ancho = "") => `<div class="field${ancho}"><label for="b-${n}">${texto}</label><input id="b-${n}" name="${n}" ${attrs}></div>`;
  function formulario(pedido) {
    return `<form>${campo("nombre", "Your name", 'autocomplete="name" maxlength="80" required')}${campo("email", "Email", 'type="email" autocomplete="email" maxlength="120" required')}
      ${campo("negocio", "Business name", 'autocomplete="organization" maxlength="120" required')}${campo("telefono", "Phone", 'type="tel" autocomplete="tel" maxlength="30" placeholder="+1 555 123 4567" required')}
      ${pedido ? campo("horario", "Best time to reach you", 'maxlength="140" placeholder="e.g. weekdays after 2 pm Eastern"', " wide") : ""}
      <div class="visually-hidden" aria-hidden="true"><label for="b-empresa">Company</label><input id="b-empresa" name="empresa" tabindex="-1" autocomplete="off"></div>
      <p class="status" role="status" data-state="error">${esc(S.err)}</p>
      <button class="btn" type="submit">${pedido ? "Request my call" : "Confirm my call"}</button></form>`;
  }
  function pintar() {
    const pedido = !S.slots.length;
    if (pedido) caja.innerHTML = `<h2>Request your call</h2><p class="book-note">Tell us how to reach you and the best time. We’ll contact you to set up the call.</p>${formulario(true)}`;
    else {
      const dias = [...new Set(S.slots.map(clave))];
      caja.innerHTML = `<h2>Pick a time</h2><p class="book-note">Times are in your time zone: ${esc(TZ.replace(/_/g, " "))}.</p>
        <div class="book-days">${dias.map(d => { const t = S.slots.find(x => clave(x) === d); return `<button type="button" data-d="${d}" aria-pressed="${d === S.dia}"><small>${f(t, { weekday: "short" })}</small>${f(t, { month: "short", day: "numeric" })}</button>`; }).join("")}</div>
        <div class="book-hours">${S.slots.filter(t => clave(t) === S.dia).map(t => `<button type="button" data-t="${t}" aria-pressed="${t === S.t}">${f(t, hora)}</button>`).join("")}</div>
        ${S.t ? `<h2 class="book-sub">${esc(largo(S.t))}</h2><p class="book-note">We’ll email you a calendar invitation with the video-call link.</p>${formulario(false)}` : S.err ? `<p class="status" role="status" data-state="error">${esc(S.err)}</p>` : ""}`;
      caja.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { S.dia = b.dataset.d; S.t = null; S.err = ""; pintar(); caja.querySelector(`[data-d="${S.dia}"]`).focus(); });
      caja.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { S.t = Number(b.dataset.t); S.err = ""; pintar(); const n = caja.querySelector("[name=nombre]"); n.focus({ preventScroll: true }); n.scrollIntoView({ block: "center" }); });
    }
    const form = caja.querySelector("form"); if (!form) return;
    for (const [k, v] of Object.entries(S.datos)) if (form.elements[k]) form.elements[k].value = v;
    form.oninput = () => { S.datos = Object.fromEntries(new FormData(form)); };
    form.onsubmit = e => { e.preventDefault(); enviar(form, pedido); };
  }
  async function enviar(form, pedido) {
    const d = Object.fromEntries(new FormData(form)), btn = form.querySelector(".btn"), st = form.querySelector(".status");
    S.datos = d; S.err = st.textContent = ""; btn.disabled = true; btn.textContent = pedido ? "Sending…" : "Booking…";
    try {
      // text/plain: sin preflight de CORS
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ ...d, inicio: pedido ? null : S.t, tz: TZ, rubro, l: window.NPL || "" }) }), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Something went wrong");
      caja.innerHTML = `<h2 tabindex="-1">${pedido ? "Request received." : "You’re booked."}</h2>` + (pedido
        ? `<p>Thanks. We’ll contact you at <b>${esc(d.email)}</b> or by phone to set up your 15-minute call.</p>`
        : `<p><b>${esc(largo(S.t))}</b></p><p class="book-note">The calendar invitation with the video-call link is on its way to <b>${esc(d.email)}</b>. If you don’t see it in a minute, check your spam folder.</p>`);
      caja.firstChild.focus();
    } catch (er) {
      S.err = er instanceof TypeError ? "Could not connect. Check your internet and try again." : er.message;
      if (!pedido && /taken|refused|time/i.test(er.message)) { S.t = null; return cargar(); }
      pintar();
    }
  }
  cargar();
})();
