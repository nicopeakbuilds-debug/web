# Cómo se arma la web

- `python _build/build.py` regenera la portada general y, por rubro, la portada, How it works, Pricing y FAQ.
- El texto de cada rubro está en `_build/content/<rubro>.json`; cabecera, pie, botones y el texto del botón de reunión (`BOOK_TEXT`) en `_build/shell.py`.
- Start, demo, terms, privacy y /team son archivos a mano (solo comparten cabecera y pie).
- Precios y cupos: `assets/config.js` y cada página de precios.
- Videos: `video/<rubro>.mp4` (ver VIDEOS-GUION.md). Si el archivo existe, el cuadro del video pasa a ser el reproductor.
- Reunión con un closer: `https://crm.nicopeak.cloud/book?rubro=<slug>&l=<código>` (el `l` lo agrega `assets/np.js`).

## Objeto plateado de cada rubro y luz (16/12/2026)
- Cada rubro tiene un objeto plateado facetado (casa, equipo de aire, gota, folículo, cabeza) al costado del título. Se arma y renderiza en Blender con `objetos_blender.py` (4 fotos por objeto: luz ambiente, luz desde la izquierda, arriba a la izquierda y arriba, cada una con contraluz lima) y se pasa a `img/obj/` con `objetos_webp.py`. `build.py` lo pone en cada página (`deco.hero`).
- `assets/np.js` mueve la luz: los rayos de arriba a la izquierda giran hacia lo que se está mirando (la parte del centro de la pantalla o el campo tocado, nunca el mouse), y cada panel y el objeto se iluminan según el haz (brillo del lado de la luz, sombra del otro). Con «reducir movimiento» la luz salta sin animar.
- Se ve desde 75rem de ancho; en celular el objeto no aparece (no hay lugar sin tapar texto), pero la luz y los paneles sí.
