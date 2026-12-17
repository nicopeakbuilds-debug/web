/* Comun a todas las paginas: codigo del llamador (?l=), boton de reunion, precios del Fundador, video y conteo de visitas. */
(() => {
  const q = new URLSearchParams(location.search);
  let l = (q.get("l") || "").slice(0, 40);
  try { if (l) sessionStorage.setItem("np_l", l); else l = sessionStorage.getItem("np_l") || ""; } catch {}
  window.NPL = l;
  // El codigo viaja en todos los links internos y en el de la reunion (crm.nicopeak.cloud/book?rubro=...&l=CODIGO).
  document.querySelectorAll("a[href]").forEach(a => {
    if (!l) return;
    const u = new URL(a.href, location.href);
    if (a.dataset.book !== undefined || u.origin === location.origin) { u.searchParams.set("l", l); a.href = a.dataset.book !== undefined ? u.href : u.pathname + u.search + u.hash; }
  });
  // Links viejos con ancla (/#pilot, /roofing/#plans) siguen llegando a lo que buscaban.
  const dest = { pilot: "pricing", plans: "pricing", founder: "pricing", how: "how-it-works", says: "how-it-works", faq: "faq" }[location.hash.slice(1)];
  const slug = document.documentElement.dataset.slug;
  if (dest && slug) location.replace("/" + slug + "/" + dest + "/" + location.search);
  // Fundador: mensual / 6 meses / 12 meses.
  const f = document.getElementById("founder"), go = document.getElementById("founder-go");
  f?.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => {
    const t = b.dataset.t;
    f.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-checked", x === b));
    f.querySelectorAll("[data-p]").forEach(x => x.hidden = x.dataset.p !== t);
    if (go) { const u = new URL(go.href); u.searchParams.set("plan", "founder" + (t === "1" ? "" : t)); go.href = u.pathname + u.search; }
  }));
  // Video de la portada: si el archivo existe se muestra el reproductor; si no, queda el cuadro con la foto.
  document.querySelectorAll(".video[data-src]").forEach(async box => {
    const src = box.dataset.src;
    try {
      if (!(await fetch(src, { method: "HEAD" })).ok) return;
      const v = document.createElement("video");
      v.controls = true; v.playsInline = true; v.preload = "metadata"; v.poster = box.dataset.poster; v.src = src;
      v.setAttribute("aria-label", box.dataset.label || "Intro video");
      const cc = src.replace(/\.mp4$/, ".vtt");
      if ((await fetch(cc, { method: "HEAD" }).catch(() => ({}))).ok) { const t = document.createElement("track"); t.kind = "captions"; t.src = cc; t.srclang = "en"; t.label = "English"; t.default = true; v.append(t); }
      box.replaceChildren(v); box.classList.add("live");
    } catch {}
  });
  // Entrada suave: los bloques aparecen al llegar a la pantalla (solo con JS y sin "reducir movimiento").
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px 12% 0px" });
    document.querySelectorAll("main :is(.card,.plan,.coming > li,.cal > li,.perks > *,.rows > li,.gets > div,.two > div,.pay,details,.video,.proof > *)").forEach((n, i) => {
      if (n.closest("#quiz")) return;
      n.classList.add("rv"); n.style.setProperty("--d", (i % 3) * 40 + "ms"); io.observe(n);
    });
    window.NP_REVEAL = () => document.querySelectorAll(".rv").forEach(n => n.classList.add("in"));
  }
  // Un solo botón de acción por pantalla: el del menú se esconde mientras la página muestra el mismo (y el fijo de celular, al revés).
  const nb = document.querySelector(".nav-end > .btn, .top-actions > .btn"), st = document.querySelector(".sticky-cta");
  if (nb && "IntersectionObserver" in window) {
    const same = [...document.querySelectorAll("main a[href]")].filter(a => !a.closest(".sticky-cta") && a.getAttribute("href") === nb.getAttribute("href"));
    if (/\/start\/$/.test(location.pathname)) nb.classList.add("is-off");
    else if (same.length) {
      const on = new Set();
      const io2 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); nb.classList.toggle("is-off", on.size > 0); st?.classList.toggle("is-off", on.size > 0); }, { rootMargin: "-72px 0px 0px 0px" });
      same.forEach(a => io2.observe(a));
    }
  }
  // Conteo de visitas del CRM.
  const u = "https://crm.nicopeak.cloud/api/web";
  let r = ""; try { r = new URL(document.referrer).hostname; } catch {}
  const s = e => navigator.sendBeacon?.(u, JSON.stringify({ evento: e, pagina: location.pathname, origen: r }));
  s("vista");
  document.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    if (a.dataset.book !== undefined) s("agendar"); else if (a.href.includes("/start/")) s("comprar"); else if (a.href.startsWith("tel:")) s("llamar_demo");
  });
})();

// Luz que sigue lo que se mira (Nico, 16/12): los haces de arriba a la izquierda giran de a poco hacia la parte de la
// página que está en el centro de la pantalla (o al campo que se tocó), y cada panel y el objeto del rubro se iluminan
// según si el haz les pega y desde dónde: brillo del lado de la luz, sombra del otro. No sigue al mouse (pedido de Nico).
(() => {
  const root = document.documentElement, quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PANEL = ".card, .plan, .perks li, .quiz, .coming > li, .cal > li, .two > div, .rows > li, .gets > div, .card-data > div, .week, .proof > *, details, .order-done, .chat, .pay, .credit, form.panel, .deco";
  const FOCO = "main :is(h1, h2, .actions, .perks li, .video, .card, .plan, .coming > li, .cal > li, .two > div, .rows > li, .gets > div, .proof > *, details, .pay, .chat, form.panel, .quiz, .trade, .field, .order-done)";
  const BASE = 134, GIRO = 18, GANA = 2.4, HAZ = 15;  // grados: sin foco, giro máximo, cuánto se exagera el giro y ancho del haz
  const ang = (x, y) => Math.atan2(x, -Math.max(y, 1)) * 180 / Math.PI;  // desde la esquina de la luz: 90 = derecha, 180 = abajo
  let cur = BASE, meta = BASE, haz = BASE, metaHaz = BASE, fx = innerWidth * .62, fy = innerHeight * .38, tfx = fx, tfy = fy, foco = null, raf = 0, sucio = true;
  const vistos = new Set();
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)), { rootMargin: "120px" }) : null;
  document.querySelectorAll(PANEL).forEach(n => io ? io.observe(n) : vistos.add(n));

  function elegir() {
    const H = innerHeight, W = innerWidth, a = document.activeElement;
    let el = a && a !== document.body && a.closest("main") ? a.closest("label, .plan, .card, details, .pay, .field, form.panel") || a : null;
    if (el) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) el = null; }
    if (!el) {
      let mejor = null, ms = 1e9, actual = 1e9;
      for (const n of document.querySelectorAll(FOCO)) {
        const r = n.getBoundingClientRect();
        if (!r.width || r.bottom < 70 || r.top > H - 40) continue;
        const s = Math.abs(r.top + r.height / 2 - H * .42) + .3 * Math.abs(r.left + r.width / 2 - W / 2);
        if (s < ms) { ms = s; mejor = n; }
        if (n === foco) actual = s;
      }
      el = foco && actual < ms * 1.25 + 30 ? foco : mejor;  // no saltar de foco por poco
    }
    foco = el;
    if (el) { const r = el.getBoundingClientRect(); tfx = r.left + r.width / 2; tfy = r.top + r.height / 2; }
    else { tfx = W * .55; tfy = H * .42; }  // nada en pantalla para mirar: al centro
    // el haz real apunta al foco; los rayos dibujados exageran el giro (casi todo lo que se mira queda cerca del centro)
    metaHaz = ang(tfx, tfy);
    meta = BASE + Math.max(-GIRO, Math.min(GIRO, GANA * (metaHaz - ang(W * .5, H * .42))));
  }

  function pintar() {
    root.style.setProperty("--ra", cur.toFixed(2) + "deg");
    root.style.setProperty("--fx", fx.toFixed(0) + "px"); root.style.setProperty("--fy", fy.toFixed(0) + "px");
    for (const n of vistos) {
      const r = n.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const d = (ang(cx, cy) - haz) / HAZ, enFoco = foco && (n === foco || n.contains(foco) || foco.contains(n));
      const lit = Math.min(1, .22 + .78 * Math.exp(-d * d) * (enFoco ? 1 : .82));
      const l = Math.hypot(cx, cy) || 1, sx = -cx / l, sy = -cy / l;  // hacia la luz
      const s = n.style;
      if (n.classList.contains("deco")) {
        // pesos de las 3 fotos del objeto: luz desde la izquierda (180°), arriba a la izquierda (135°) o arriba (95°)
        const t = Math.atan2(-sy, sx) * 180 / Math.PI, wa = Math.max(0, Math.min(1, (t - 135) / 45)), wc = Math.max(0, Math.min(1, (135 - t) / 40));
        s.setProperty("--wa", wa.toFixed(3)); s.setProperty("--wc", wc.toFixed(3)); s.setProperty("--wb", (1 - wa - wc).toFixed(3));
        s.setProperty("--k", (.22 + .62 * lit).toFixed(3));  // plateado, nunca blanco plástico s.setProperty("--sh", (-sx * 30).toFixed(1));
        continue;
      }
      s.setProperty("--lit", lit.toFixed(3));
      s.setProperty("--sx", (50 + 75 * sx).toFixed(1) + "%"); s.setProperty("--sy", (50 + 75 * sy).toFixed(1) + "%");
      s.setProperty("--shx", (-sx * (6 + 18 * lit)).toFixed(1)); s.setProperty("--shy", (-sy * (6 + 18 * lit) + 8).toFixed(1));
      s.setProperty("--ix", (-sx * 1.2).toFixed(2)); s.setProperty("--iy", (-sy * 1.2).toFixed(2));
    }
  }

  function paso() {
    raf = 0;
    if (sucio) { sucio = false; elegir(); }
    const f = quieto ? 1 : .07;
    cur += (meta - cur) * f; haz += (metaHaz - haz) * f; fx += (tfx - fx) * f * 1.4; fy += (tfy - fy) * f * 1.4;
    pintar();
    if (Math.abs(meta - cur) > .03 || Math.abs(metaHaz - haz) > .03 || Math.abs(tfx - fx) > .6 || Math.abs(tfy - fy) > .6) raf = requestAnimationFrame(paso);
  }
  const pedir = () => { sucio = true; if (!raf) raf = requestAnimationFrame(paso); };
  addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir);
  document.addEventListener("focusin", pedir); document.addEventListener("focusout", () => setTimeout(pedir));
  document.addEventListener("toggle", pedir, true); document.addEventListener("change", pedir);
  addEventListener("load", pedir); pedir();
})();
