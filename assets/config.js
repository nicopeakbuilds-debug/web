/* Lo único que hay que tocar para cambiar lo que dice la web (clínicas y oficios).
   Guardar el archivo y subirlo: no hace falta tocar nada más.
   El cupo de pilotos (10 por rubro) y el precio vigente del Fundador NO van acá: los lee assets/precios.js de crm.nicopeak.cloud/api/precios. */
window.NP = {
  // Plan Fundador abierto (16/12/2026). false lo oculta de las compras y de los botones.
  fundadorListo: true,

  // lleno: true esconde el piloto de ese rubro a mano (queda solo el Fundador), aunque la API diga que quedan lugares.
  clinicas: { lleno: false },
  roofing: { lleno: false, fundadorListo: true },   // fundadorListo propio, para los oficios
  // Los links de pago de Takenos NO van acá: se cargan en el CRM → Ajustes (crm.nicopeak.cloud).
  hvac: { lleno: false, fundadorListo: true },
  plumbing: { lleno: false, fundadorListo: true },
};
(() => {
  const d = document.documentElement, np = window.NP;
  const nicho = np[d.dataset.nicho] || np.clinicas;
  d.dataset.fundador = (nicho.fundadorListo ?? np.fundadorListo) ? "listo" : "lista";
  d.dataset.cupo = nicho.lleno ? "lleno" : "abierto";
})();
