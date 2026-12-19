window.NP = {

  fundadorListo: true,

  clinicas: { lleno: false },
  plastica: { lleno: false },
  roofing: { lleno: false, fundadorListo: true },

  hvac: { lleno: false, fundadorListo: true },
  plumbing: { lleno: false, fundadorListo: true },
};
(() => {
  const d = document.documentElement, np = window.NP;
  const nicho = np[d.dataset.nicho] || np.clinicas;
  d.dataset.fundador = (nicho.fundadorListo ?? np.fundadorListo) ? "listo" : "lista";
  d.dataset.cupo = nicho.lleno ? "lleno" : "abierto";
})();
