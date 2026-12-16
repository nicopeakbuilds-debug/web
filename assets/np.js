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
