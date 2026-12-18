/* Lo único que hay que tocar para cambiar lo que dice la web (clínicas y /roofing).
   Guardar el archivo y subirlo: no hace falta tocar nada más. */
window.NP = {
  // Plan Fundador abierto (16/12/2026). false lo oculta de las compras y de los botones.
  fundadorListo: true,

  // Cupo de pilotos por mes. Si se llena, poner lleno: true y los botones pasan a "Join the waitlist".
  clinicas: { cupo: 40, lleno: false },
  roofing: {
    cupo: 40, lleno: false,
    fundadorListo: true, // igual que arriba, para los techistas
  // Los links de pago de Takenos NO van acá: se cargan en el CRM → Ajustes (crm.nicopeak.cloud).
  },
  // HVAC y plomería: mismo manejo que roofing (cupo 40 es provisorio hasta que Nico lo confirme).
  hvac: { cupo: 40, lleno: false, fundadorListo: true },
  plumbing: { cupo: 40, lleno: false, fundadorListo: true },
  // Rubros de febrero-marzo 2027 (rama rubros-feb-mar, sin publicar): cupo PROVISORIO hasta que Nico lo confirme.
  electrical: { cupo: 40, lleno: false, fundadorListo: true },
  garage: { cupo: 40, lleno: false, fundadorListo: true },
  medspa: { cupo: 40, lleno: false, fundadorListo: true },
  lasik: { cupo: 40, lleno: false, fundadorListo: true },
  implants: { cupo: 40, lleno: false, fundadorListo: true },
  injury: { cupo: 40, lleno: false, fundadorListo: false },
};
(() => {
  const d = document.documentElement, np = window.NP;
  const nicho = np[d.dataset.nicho] || np.clinicas;
  d.dataset.fundador = (nicho.fundadorListo ?? np.fundadorListo) ? "listo" : "lista";
  d.dataset.cupo = nicho.lleno ? "lleno" : "abierto";
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-cupo-n]").forEach(s => s.textContent = nicho.cupo);
    // Pilotos: con cupo lleno el botón pasa a la lista de espera.
    document.querySelectorAll("a[data-piloto]").forEach(a => {
      if (!nicho.lleno) return;
      a.textContent = "Join the waitlist";
      a.href = "mailto:nico@nicopeak.cloud?subject=" + encodeURIComponent("Waitlist: " + (d.dataset.nicho === "roofing" ? "roofing pilot" : "pilot"));
    });
  });
})();
