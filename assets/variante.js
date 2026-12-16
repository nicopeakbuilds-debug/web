/* Precio de HVAC y plomería (prueba A/B de enero): la variante llega en el link (?v=a o ?v=b). Sin nada o con otra cosa, A.
   Se acuerda por la sesión del navegador para que demo, términos y portada muestren lo mismo. Cambiar precios SOLO acá. */
(() => {
  const P = { a: { pilot: "$197", setup: "$500", month: "$300" }, b: { pilot: "$297", setup: "$1,000", month: "$500" } };
  let v = "a";
  try {
    const q = (new URLSearchParams(location.search).get("v") || "").toLowerCase();
    v = P[q] ? q : (P[sessionStorage.getItem("np_v")] ? sessionStorage.getItem("np_v") : "a");
    sessionStorage.setItem("np_v", v);
  } catch (e) {}
  document.documentElement.dataset.v = v;
  const poner = () => document.querySelectorAll("[data-pv]").forEach(e => { e.textContent = P[v][e.dataset.pv]; });
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", poner) : poner();
})();
