# Notas para rebasar `rubros-feb-mar` sobre main (18/12/2026)

NO se mezcló nada: esto es solo el plan. La rama `origin/rubros-feb-mar` tiene 2 commits propios (`c1d82c5`, `88c3259`) sobre `2f2d534`;
`origin/main` está 13 commits más adelante. Se toca lo mismo en 4 archivos; el resto de la rama (42 archivos) es nuevo y no choca.

## Rebasar (`git rebase origin/main` sobre la rama), resolviendo así

| Archivo | Qué hacer |
|---|---|
| `assets/config.js` | **Conservar el de main** y solo agregarle las 6 líneas de los rubros nuevos (`electrical`, `garage`, `medspa`, `lasik`, `implants`, `injury`). NO traer el «cupo 40» ni el `cupo: 10` en el objeto de los rubros viejos. El cupo de pilotos sale de `/api/precios`, no de este archivo. |
| `assets/precios.js` | **Conservar el de main** (lee `/api/precios`, tiene los 5 rubros y `dev6`/`dev9` para los términos). En la rama es un archivo distinto con el mismo nombre (solo atiende los 6 rubros nuevos y usa `data-precio`): si hace falta, meter esos 6 rubros dentro de `BASE`/`ALIAS`/`NOMBRES` del de main en vez de reemplazarlo. Si se pisa, se deshacen los 10 pilotos por rubro y los precios nuevos. |
| `_build/shell.py` | Rebasar a mano: de la rama van `RUBROS` nuevos (con `hidden`/`sin_start`), el filtro `not v.get("hidden")` en el pie y `cta()` con `sin_start`. De main va todo lo demás (`BASE_PRECIOS`, `precios()` con `uso6/dev6/dev9`, `terms="/terms/#roofing"` de techos, `<meta name="referrer">` en `head()`). Hay que agregar los 6 rubros nuevos a `BASE_PRECIOS` (electricistas 750 + 500, piloto 297; med spa, LASIK, implantes 1.200 + 800, piloto 530; abogados sin precio). |
| `_build/build.py` | Rebasar a mano: de la rama van `hidden`/`sin_start`/`demo_url`/`price=None` y los `HL` nuevos. De main van las portadas **sin** botón `vplay` ni `data-src` de video y la línea «A free 15-minute video call with our team. Want to see it first? …» (en la rama sigue «one of our closers» y el botón «Watch how it works (60 s)»). |
| `_build/LEEME.md`, `_build/deco.py`, `_build/content/*.json` | Los `.json` de los 6 rubros nuevos entran tal cual; revisar que no tengan «one of our closers», «13 times over» ni «many times over». `deco.py` entra tal cual. |

## Después de rebasar (obligatorio)

1. `python _build/build.py` para **regenerar** las páginas de los 6 rubros (siguen con el botón de video y «closers» hasta que se regeneren) y las de main.
2. `_build/a_mano/terms_rubros_feb.py` (de la rama) trae precios escritos viejos: «6 months $5,200 / 12 months $7,700» para clínicas. Con el plan vigente son **4.400** (clínicas) y **2.750** (oficios). Hay que corregirlo antes de publicar y decidir con el abogado si esos `terms` llevan también la sección de reembolso por salida anticipada que ahora tienen `/terms/`, `/hvac/terms/` y `/plumbing/terms/` (hoy los de la rama no la tienen).
3. Los 6 rubros nuevos no tienen `/start/` ni `/demo/` (botones a la reunión): se quedan así hasta que el CRM conozca sus planes. No publicar `sitemap.xml` ni `robots.txt` de la rama sin mirar (quedan `hidden`).
4. Comprobar con `python -m http.server` que todos los enlaces internos dan 200 y que no hay azul ni violeta nuevos.

## Los otros archivos de la rama (nuevos, no chocan)

`dental-implants/`, `electrical/`, `garage-doors/`, `lasik/`, `med-spa/`, `personal-injury/` (5 archivos cada uno: portada, how-it-works, pricing, faq, terms) y `_build/a_mano/terms_rubros_feb.py`.
