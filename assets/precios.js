/* Precio y cupo de pilotos de cada rubro, leídos del CRM (plan Fundador, 18/12/2026).
   La página trae escrito el valor de respaldo; si el CRM contesta, se reemplaza.
   [Suposición] formato de https://crm.nicopeak.cloud/api/precios (público, CORS para nicopeak.cloud):
   {"electricistas": {"armado": 750, "mensual": 500, "m6": 3250, "m12": 4800, "piloto": 297, "pilotos": 10, "tarjeta": 5}, ...}
   (también acepta la clave del nicho de la web: electrical, garage, medspa, lasik, implants, injury). */
(() => {
  const CRM = { electrical: "electricistas", garage: "electricistas", medspa: "medspa", lasik: "medspa", implants: "implantes", injury: "abogados" };
  const nicho = document.documentElement.dataset.nicho;
  if (!nicho || !(nicho in CRM)) return;
  const usd = n => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const aplicar = p => {
    document.querySelectorAll("[data-precio]").forEach(el => {
      const v = p[el.dataset.precio];
      if (v === undefined || v === null || v === "") return;
      el.textContent = el.dataset.precio === "pilotos" ? String(v) : usd(v);
    });
    if (Number(p.pilotos) === 0) document.querySelectorAll("[data-solo-piloto]").forEach(el => (el.hidden = true));
  };
  fetch("https://crm.nicopeak.cloud/api/precios", { credentials: "omit" })
    .then(r => (r.ok ? r.json() : null))
    .then(d => {
      const p = d && (d[nicho] || d[CRM[nicho]] || (d.rubros && (d.rubros[nicho] || d.rubros[CRM[nicho]])));
      if (!p) return;
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => aplicar(p));
      else aplicar(p);
    })
    .catch(() => {}); // sin CRM queda el valor escrito
})();
