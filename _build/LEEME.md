# Cómo se arma la web

- `python _build/build.py` regenera la portada general y, por rubro, la portada, How it works, Pricing y FAQ.
- El texto de cada rubro está en `_build/content/<rubro>.json`; cabecera, pie, botones y el texto del botón de reunión (`BOOK_TEXT`) en `_build/shell.py`.
- Start, demo, terms, privacy y /team son archivos a mano (solo comparten cabecera y pie).
- Precios y cupos: `assets/config.js` y cada página de precios.
- Videos: `video/<rubro>.mp4` (ver VIDEOS-GUION.md). Si el archivo existe, el cuadro del video pasa a ser el reproductor.
- Reunión con un closer: `https://crm.nicopeak.cloud/book?rubro=<slug>&l=<código>` (el `l` lo agrega `assets/np.js`).
