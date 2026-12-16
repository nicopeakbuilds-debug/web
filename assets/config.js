/* Lo único que hay que tocar para cambiar lo que dice la web (clínicas y /roofing).
   Guardar el archivo y subirlo: no hace falta tocar nada más. */
window.NP = {
  // Clínicas: false = los botones del Fundador dicen "Join the founder list" y no se ve "Skip the pilot".
  // Pasar a true SOLO cuando estén armados todos los extras del Fundador (tope: 15/1).
  fundadorListo: false,

  // Cupo de pilotos por mes. Si se llena, poner lleno: true y los botones pasan a "Join the waitlist".
  clinicas: { cupo: 40, lleno: false },
  roofing: {
    cupo: 40, lleno: false,
    fundadorListo: false, // igual que arriba, para los techistas
    // LINKS DE PAGO DE TAKENOS (tarjeta) de /roofing. Pegar acá, entre comillas, cuando existan.
    // Vacío = el botón dice "Reserve" y le abre un mail a Nico; no se inventa ningún link.
    links: {
      piloto: "",      // USD 297
      fundador: "",    // USD 1.000 de armado (después 500/mes)
      fundador6: "",   // USD 3.675 con tarjeta (3.500 por ACH)
      fundador12: "",  // USD 5.250 con tarjeta (5.000 por ACH)
    },
  },
};
// Links de pago (solo /roofing): con link va directo al pago; sin link abre un mail a Nico.
window.NP.enlazar = a => {
  const d = document.documentElement, nicho = window.NP[d.dataset.nicho] || window.NP.clinicas;
  a.dataset.con = a.dataset.con || a.textContent;
  if (nicho.lleno && a.dataset.pago === "piloto") return; // lista de espera: lo maneja el otro bloque
  const link = (nicho.links || {})[a.dataset.pago];
  if (/^https:\/\//.test(link || "")) { a.href = link; a.rel = "noopener"; a.textContent = a.dataset.con; return; }
  a.textContent = a.dataset.sin || a.dataset.con;
  a.href = "mailto:nico@nicopeak.cloud?subject=" + encodeURIComponent(a.dataset.asunto || "Roofing order");
};
(() => {
  const d = document.documentElement, np = window.NP;
  const nicho = np[d.dataset.nicho] || np.clinicas;
  d.dataset.fundador = (d.dataset.nicho === "roofing" ? nicho.fundadorListo : np.fundadorListo) ? "listo" : "lista";
  d.dataset.cupo = nicho.lleno ? "lleno" : "abierto";
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-cupo-n]").forEach(s => s.textContent = nicho.cupo);
    // Pilotos: con cupo lleno el botón pasa a la lista de espera.
    document.querySelectorAll("a[data-piloto]").forEach(a => {
      if (!nicho.lleno) return;
      a.textContent = "Join the waitlist";
      a.href = "mailto:nico@nicopeak.cloud?subject=" + encodeURIComponent("Waitlist: " + (d.dataset.nicho === "roofing" ? "roofing pilot" : "pilot"));
    });
    document.querySelectorAll("a[data-pago]").forEach(window.NP.enlazar);
  });
})();
