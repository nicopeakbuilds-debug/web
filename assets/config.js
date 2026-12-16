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
  // Los links de pago de Takenos NO van acá: se cargan en el CRM → Ajustes (crm.nicopeak.cloud).
  },
  // HVAC y plomería: mismo manejo que roofing (cupo 40 es provisorio hasta que Nico lo confirme).
  hvac: { cupo: 40, lleno: false, fundadorListo: false },
  plumbing: { cupo: 40, lleno: false, fundadorListo: false },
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
