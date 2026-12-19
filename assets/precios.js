(() => {
  "use strict";
  const API = "https://crm.nicopeak.cloud/api/precios", TIMEOUT_MS = 3500;
  const d = document.documentElement;

  const BASE = {
    "hair-transplant": { armado: 1200, mensual: 800, piloto: 530 },
    "plastic-surgery": { armado: 1200, mensual: 800, piloto: 530 },
    roofing: { armado: 750, mensual: 500, piloto: 297 },
    hvac: { armado: 750, mensual: 500, piloto: 297 },
    plumbing: { armado: 750, mensual: 500, piloto: 297 },
  };
  const ALIAS = {
    "hair-transplant": ["hair-transplant", "capilar", "hair", "clinicas_capilares", "clinicas"],
    "plastic-surgery": ["plastic-surgery", "plastica", "plastic", "cirugia_plastica", "clinicas"],
    roofing: ["roofing", "techos", "techo"],
    hvac: ["hvac", "calefaccion", "calefaccion_y_refrigeracion"],
    plumbing: ["plumbing", "plomeria"],
  };
  const NOMBRES = {
    left: ["pilotos_restantes", "pilotos_disponibles", "restantes", "cupo_restante", "cupos_restantes", "pilot_spots_left", "spots_left", "pilots_left", "left"],
    total: ["cupo", "cupo_total", "pilotos_cupo", "pilotos_total", "pilotos_por_rubro", "spots_total", "pilot_spots", "total"],
    armado: ["armado", "setup", "setup_fee", "precio_armado", "armado_usd"],
    mensual: ["mensual", "monthly", "mensualidad", "precio_mensual", "mensual_usd"],
    m6: ["plan6", "plan_6", "m6", "seis_meses", "meses6", "six_months", "fundador6", "prepago6"],
    m12: ["plan12", "plan_12", "m12", "doce_meses", "meses12", "twelve_months", "fundador12", "prepago12"],
    piloto: ["precio_piloto", "piloto_precio", "pilot_price", "piloto_usd"],
  };
  const SUB = ["precios", "precio", "prices", "price", "fundador", "founder", "piloto", "pilot", "pilotos"];
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

  const SLUGS = Object.keys(BASE);
  const path = location.pathname.split("/").filter(Boolean);
  const SLUG = SLUGS.includes(path[0]) ? path[0] : null;

  const card = n => Math.ceil(n * 105 / 100);
  const calc = b => {
    const A = b.armado, M = b.mensual, P = b.piloto;
    const m6 = b.m6 ?? A + 4 * M, m12 = b.m12 ?? Math.round(M * 12 * 0.8 / 100) * 100;
    return { piloto: P, armado: A, mensual: M, m6, m12, m6c: card(m6), m12c: card(m12),
      ahorro6: A + 5 * M - m6, ahorro12: A + 11 * M - m12, cred_armado: A - P, cred6: m6 - P, cred6c: card(m6) - P,
      cred12: m12 - P, cred12c: card(m12) - P,

      // Salida anticipada (Nico, 18/12): la mitad de los meses sin usar, hasta el fin del mes 6 en el plan de 12.
      dev12: m12 / 4 };
  };
  const fmt = n => "$" + Math.round(n).toLocaleString("en-US");

  // panel = extra «client portal» de este rubro ({mensual}) solo si la API dice que se puede pedir hoy; null = no se ofrece.
  const NPP = window.NPP = { slug: SLUG, fmt, P: {}, left: null, total: null, panel: null, cerrado: false, live: false, ready: null };
  const base = {}; SLUGS.forEach(s => { base[s] = { ...BASE[s] }; NPP.P[s] = calc(base[s]); });
  Object.defineProperty(NPP, "p", { get: () => NPP.P[SLUG] });

  const money = v => { const n = typeof v === "string" ? parseFloat(v.replace(/[^0-9.]/g, "")) : v; return Number.isFinite(n) && n >= 50 && n <= 50000 ? Math.round(n) : undefined; };
  const count = v => { const n = typeof v === "string" ? parseFloat(v) : v; return Number.isFinite(n) && n >= 0 && n <= 1000 ? Math.floor(n) : undefined; };
  function pick(o, key, conv) {
    if (!o || typeof o !== "object") return undefined;
    const lookup = x => { for (const k of Object.keys(x)) if (NOMBRES[key].includes(norm(k))) { const v = conv(x[k]); if (v !== undefined) return v; } };
    let v = lookup(o);
    if (v === undefined) for (const k of Object.keys(o)) if (SUB.includes(norm(k)) && o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) { v = lookup(o[k]); if (v !== undefined) break; }
    return v;
  }
  function entrada(data, slug) {
    let src = data && typeof data === "object" ? (data.rubros ?? data.industries ?? data) : null;
    if (!src) return null;
    const mapa = {};
    if (Array.isArray(src)) src.forEach(o => { const k = o && (o.rubro ?? o.slug ?? o.industry ?? o.nombre); if (k) mapa[norm(k)] = o; });
    else Object.keys(src).forEach(k => { mapa[norm(k)] = src[k]; });
    for (const a of ALIAS[slug]) { const o = mapa[norm(a)]; if (o && typeof o === "object") return o; }
    return null;
  }
  function aplicar(data) {
    let hubo = false;
    SLUGS.forEach(s => {
      const o = entrada(data, s); if (!o) return;
      const b = { ...BASE[s] };
      ["armado", "mensual", "m6", "m12", "piloto"].forEach(k => { const v = pick(o, k, money); if (v !== undefined) b[k] = v; });
      if (b.m6 !== undefined && b.m6 > b.armado + 5 * b.mensual) delete b.m6;
      if (b.m12 !== undefined && b.m12 > b.armado + 11 * b.mensual) delete b.m12;
      base[s] = b; NPP.P[s] = calc(b); hubo = true;
      if (s === SLUG) {
        NPP.left = pick(o, "left", count) ?? null; NPP.total = pick(o, "total", count) ?? null;
        const pn = o.panel, m = pn && typeof pn === "object" && pn.disponible === true ? money(pn.mensual) : undefined;
        NPP.panel = m === undefined ? null : { mensual: m };
      }
    });
    return hubo;
  }

  const dom = fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn();
  function pintar() {
    document.querySelectorAll("[data-pr]").forEach(el => {
      const k = el.dataset.pr, [s, key] = k.includes("/") ? k.split("/") : [SLUG, k];
      const v = NPP.P[s]?.[key]; if (v !== undefined) el.textContent = fmt(v);
    });
    const cerrado = NPP.cerrado || d.dataset.cupo === "lleno";
    const txt = cerrado ? "All pilot spots for this industry are taken."
      : NPP.left == null && NPP.total == null ? ""
      : NPP.total != null ? `Only ${NPP.total} pilot spots per industry.` + (NPP.left != null && NPP.left < NPP.total ? ` ${NPP.left} left in this industry.` : "")
      : `Only ${NPP.left} pilot spot${NPP.left === 1 ? "" : "s"} left in this industry.`;
    document.querySelectorAll("[data-spots-wrap]").forEach(w => { w.hidden = !txt; w.querySelectorAll("[data-spots]").forEach(s => s.textContent = txt); });
    if (cerrado) cerrarPiloto();
  }

  function cerrarPiloto() {
    NPP.cerrado = true; d.dataset.cupo = "lleno";
    if (!SLUG) return;
    document.querySelectorAll("a[data-piloto]").forEach(a => {
      const u = new URL("/" + SLUG + "/start/", location.origin); u.searchParams.set("plan", "founder");
      if (window.NPL) u.searchParams.set("l", window.NPL);
      a.href = u.pathname + u.search;
      a.textContent = a.closest(".nav-end") ? "Get started" : "Start the Founder plan";
    });
    document.querySelectorAll("#founder-go").forEach(a => { a.textContent = "Start the Founder plan"; a.classList.remove("btn-quiet"); a.classList.add("btn"); });
  }
  const avisar = () => document.dispatchEvent(new CustomEvent("np-precios", { detail: NPP }));

  const quiere = SLUG || path[0] === "terms";
  NPP.ready = !quiere ? Promise.resolve(false) : new Promise(res => {
    const ac = typeof AbortController === "function" ? new AbortController() : null, t = setTimeout(() => ac?.abort(), TIMEOUT_MS);
    let p; try { p = fetch(API, { headers: { Accept: "application/json" }, cache: "no-store", signal: ac?.signal }); } catch { p = Promise.reject(); }
    p.then(r => r.ok ? r.json() : Promise.reject()).then(data => {
      NPP.live = aplicar(data);
      if (NPP.live && NPP.left !== null && NPP.left <= 0) NPP.cerrado = true;
    }).catch(() => {}).then(() => { clearTimeout(t); res(NPP.live); });
  });
  NPP.ready.then(() => { dom(() => { pintar(); avisar(); }); });
  dom(() => { if (d.dataset.cupo === "lleno") cerrarPiloto(); pintar(); });
})();
