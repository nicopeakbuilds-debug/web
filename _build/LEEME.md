# Cómo se arma la web

- `python _build/build.py` regenera la portada general y, por rubro, la portada, How it works, Pricing y FAQ.
- El texto de cada rubro está en `_build/content/<rubro>.json`; cabecera, pie, botones y el texto del botón de reunión (`BOOK_TEXT`) en `_build/shell.py`.
- Start, demo, terms, privacy y /team son archivos a mano (solo comparten cabecera y pie).
- Precios del Fundador: se escriben UNA vez en `_build/shell.py` (`BASE_PRECIOS`: armado, mensual, piloto; 6 meses = armado + 4 mensuales, el armado incluye el primer mes; 12 meses = 80 % de 12 mensuales a la centena; tarjeta +5 %). Los textos usan `{{armado}}`, `{{m6}}`, `{{m12c}}`, etc. (ver `precios()`); `build.py` los convierte en `<span data-pr="...">` con el precio escrito. Las páginas a mano (start, terms) llevan los mismos `<span data-pr>`, y el respaldo de JS en `assets/precios.js` (`BASE`) tiene que coincidir con `BASE_PRECIOS`.
- Precio vigente y cupo de pilotos (10 por rubro): `assets/precios.js` los lee de `GET https://crm.nicopeak.cloud/api/precios`. Sin respuesta: precio escrito y piloto sin número. Cupo 0: se esconde el piloto. `assets/config.js` solo tiene `fundadorListo` y `lleno` (esconder el piloto a mano).
- CONTRATO ESPERADO DE /api/precios (lo ajusta la sesión del CRM; el código de lectura es tolerante, ver el comentario de arriba de `assets/precios.js`):
  `GET`, JSON, con `Access-Control-Allow-Origin: https://nicopeak.cloud`:
  `{ "rubros": { "capilar"|"plastica"|"techos"|"hvac"|"plomeria": { "pilotos_restantes": 7, "cupo": 10, "armado": 1200, "mensual": 800, "plan6": 4400, "plan12": 7700 } } }`
  Montos en dólares enteros; lo que falte queda con el precio escrito; la tarjeta (+5 %) la calcula la web.
- Claves de plan que manda la compra al CRM (`/api/compra`): clínicas `piloto | fundador | fundador6 | fundador12` (plástica además `rubro: "plastica"`); techos `techo_<plan>`; HVAC `hvacb_<plan>`; plomería `plomeriab_<plan>`. `hvacb_fundador6/12` y `plomeriab_fundador6/12` son nuevas (18/12).
- Videos: todavía NO existen los `video/<rubro>.mp4` (ver VIDEOS-GUION.md), así que la portada no tiene botón «Watch how it works» ni el cargador de video en `assets/np.js` (18/12). Cuando existan, volver a poner `data-src` en `.video`, el botón `.vplay` y el bloque «Video de la portada» de np.js (ver historial de git).
- Reunión con un closer: `/<rubro>/book/` (la genera `build_book`; la lógica está en `assets/book.js` y los horarios salen de `crm.nicopeak.cloud/api/book`). El `?l=<código>` lo agrega `assets/np.js`. El link viejo `crm.nicopeak.cloud/book?rubro=` redirige.
