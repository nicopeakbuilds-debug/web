# Videos de la web: guiones y guía de grabación

*Hecho el 16/12/2026. Son 5 videos, uno por rubro. Van arriba de todo en la portada de cada rubro, antes de los dos botones. Los guiones están en inglés (es lo que dice Nico); las notas, en español.*

## Qué se graba, en una línea
Nico a cámara (15 a 20 segundos) + la demo real del rubro en pantalla (30 a 35 segundos) + un cierre corto de Nico (4 segundos). Total: **50 a 60 segundos**. Nico graba **una sola vez** a cámara el bloque de apertura de cada rubro y el cierre; la demo se graba en pantalla en la página `/rubro/demo/`.

| # | Rubro | Archivo que tiene que existir | Demo que se graba |
|---|---|---|---|
| 1 | Clínicas capilares | `video/hair-transplant.mp4` | nicopeak.cloud/hair-transplant/demo/ (Summit Hair Restoration) |
| 2 | Cirugía plástica | `video/plastic-surgery.mp4` | nicopeak.cloud/plastic-surgery/demo/ (Juniper Cove Plastic Surgery) |
| 3 | Techos | `video/roofing.mp4` | nicopeak.cloud/roofing/demo/ (Redwood Ridge Roofing) |
| 4 | Calefacción | `video/hvac.mp4` | nicopeak.cloud/hvac/demo/ (Cedar Hollow Heating and Cooling) |
| 5 | Plomería | `video/plumbing.mp4` | nicopeak.cloud/plumbing/demo/ (Lantern Creek Plumbing) |

## Cómo grabar (guía corta)

**Antes de grabar**
- Mirá cada guion en voz alta una vez. No lo leas de un papel pegado al lado de la cámara: ponelo detrás o arriba del lente (un teleprompter en el celular sirve). Si te trabás, repetí la frase entera, no la palabra.
- Ropa: camisa sin corbata y saco (lo que decidiste el 4/11). Fondo negro liso, como la foto de la web. Luz suave de frente y un poco de luz de borde; nada de sombras duras.
- Audio: lo que más se nota. Micrófono de solapa o el celular a 30 cm, en un cuarto sin eco. Grabá 10 segundos de silencio al principio de cada toma.
- Cámara: horizontal, 1920x1080, 30 cuadros, a la altura de los ojos. Vos del lado derecho del cuadro y el lado izquierdo vacío, como en la foto de la web (ahí aparece el título en la versión de escritorio).
- Tono: calmo, seguro, sin gritar. Hablás con un dueño de negocio, no con una cámara.

**Tomas a cámara (por rubro: apertura + cierre)**
- Hacé 3 tomas de la apertura y 3 del cierre y quedate con la mejor. Duración objetivo: apertura 15 a 20 s, cierre 4 s.
- Pausa corta (medio segundo) antes de «I'm Nico» y antes de «Watch» / «Here it is».

**La demo (grabación de pantalla)**
- Abrí la página de demo del rubro en el navegador a 1920x1080, con zoom del 100 %. Grabá la pantalla (OBS o la grabadora de Windows).
- Escribí la pregunta como lo haría un cliente (o tocá el botón de ejemplo). **No edites ni cambies la respuesta**: es la respuesta real y tiene que verse el tiempo de respuesta que muestra la tarjeta «What your team receives». Si la respuesta tarda, cortás la espera en la edición, pero el número que aparece es el real.
- Dejá a la vista el nombre del negocio inventado y poné en pantalla, abajo: **«A made-up company. Everything shown is an example.»** (en capilar y plástica: «clinic» / «practice»). Esto es obligatorio: no se muestra una demo como si fuera un cliente real.
- Nico dice el texto de la demo encima (voz en off, grabada aparte) o se pone en subtítulos. Elegí una sola de las dos para los 5 videos.

**Edición**
- Estilo de tus videos: monocromo oscuro (negro, vidrio gris, blanco), sin azul. Subtítulos en Poppins (Black para lo importante, Medium para lo normal), todo en blanco, de a 2 o 3 palabras.
- Música: baja, sin letra, de las 43 que tienen licencia. Que no tape la voz.
- No inventes nada: nada de «clientes», números de resultados, logos ni testimonios. Todavía no hay clientes.
- Tu cara y tu voz son las reales: no hace falta el cartel «hecho con IA». La voz de **Ava** (la recepcionista) sí es IA y la pantalla ya lo dice; si la mostrás hablando, poné el cartel «AI voice».

**Entrega (lo que sube a la web)**
1. `video/<rubro>.mp4`: H.264, 1920x1080, hasta unos 20 MB por video (la página lo carga solo al darle play).
2. `video/<rubro>.vtt`: subtítulos en inglés (opcional pero recomendado: accesibilidad).
3. No hay que tocar la página: apenas el archivo `video/<rubro>.mp4` existe, el cuadro de «Intro video coming soon» se convierte solo en el reproductor, con la foto de Nico como portada. Si querés otra portada, guardala como `video/<rubro>.jpg` y avisá (hoy usa `img/poster.jpg`).
4. Subir = que Claude haga el commit en la rama de la web y Nico apruebe antes de publicar (lo publicado es solo lo que Nico aprueba).

---

## Guion 1: Clínicas capilares (hair-transplant)

**Apertura, Nico a cámara (≈ 18 s)**
> One hair transplant is worth seven and a half to fifteen thousand dollars. And patients write at midnight, when nobody is at your front desk. I'm Nico. I built an AI receptionist that answers every inquiry in under a minute, and offers a time to book. Here it is.

**Demo en pantalla (≈ 32 s)**: `/hair-transplant/demo/`
1. (0 a 4 s) La demo abierta. Cartel: «A made-up clinic. Everything shown is an example.»
2. (4 a 14 s) Tocás «Cost of 2,000 FUE grafts?». Voz: «A patient asks what a transplant costs, on a Friday night.»
3. (14 a 22 s) Se ve la respuesta. Voz: «It answers, says it is an AI, and offers real times to book.» Se ve el tiempo de respuesta de la tarjeta.
4. (22 a 29 s) Bajás a «What your team receives». Voz: «Your team gets who wrote, what they asked, and the next step.»
5. (29 a 32 s) Foto de la página de reservas (`img/booking.webp`). Voz: «They pick a day and a time.»

**Cierre, Nico a cámara (≈ 4 s)**
> That is a made-up clinic. Start the seven-day pilot, or book a free call with our team. The buttons are right below.

---

## Guion 2: Cirugía plástica (plastic-surgery)

**Apertura, Nico a cámara (≈ 19 s)**
> Someone calls your practice at 7:40 at night and asks for a consultation. Nobody picks up, so they try the next practice on Google. I'm Nico. I built an AI receptionist that answers, says it is an AI, and books the consultation. It never quotes a surgical price and never gives medical advice. Watch.

**Demo en pantalla (≈ 33 s)**: `/plastic-surgery/demo/`
1. (0 a 4 s) La demo abierta. Cartel: «A made-up practice. Everything shown is an example.»
2. (4 a 15 s) Tocás «How much is a tummy tuck?». Voz: «Watch what it does with a price question.» Se ve que no da precio y ofrece la consulta.
3. (15 a 25 s) Tocás «Does it hurt? Can I send you photos?». Voz: «Medical questions go to your surgeon. It never asks for photos.»
4. (25 a 33 s) La tarjeta «What your team receives». Voz: «And your team gets the whole conversation, with the next step.»

**Cierre (≈ 4 s)**
> That is a made-up practice. Start the seven-day pilot, or book a free call with our team. The buttons are right below.

---

## Guion 3: Techos (roofing)

**Apertura, Nico a cámara (≈ 17 s)**
> A homeowner calls at 6:40 in the evening: there is a leak in the ceiling after the storm. Nobody answers, so they call the next roofer on Google. I'm Nico. I built an AI receptionist for roofing companies. It picks up, takes the details, and offers inspection times. Watch.

**Demo en pantalla (≈ 32 s)**: `/roofing/demo/`
1. (0 a 4 s) La demo abierta. Cartel: «A made-up company. Everything shown is an example.»
2. (4 a 16 s) Tocás «I have a leak after the storm». Voz: «Here is that call, as a message.» Se ve la respuesta.
3. (16 a 25 s) Tocás «How much is a roof inspection?». Voz: «It only says what the owner approved. In this demo, no prices.»
4. (25 a 32 s) La tarjeta de lo que recibe el equipo. Voz: «Your team sees who called, what happened, and when they can come.»

**Cierre (≈ 4 s)**
> That is a made-up company. Start the seven-day pilot, or book a free call with our team. The buttons are right below.

---

## Guion 4: Calefacción (hvac)

**Apertura, Nico a cámara (≈ 18 s)**
> It is 11:40 at night, well below zero, and a homeowner's furnace just stopped. They call your company and get voicemail. I'm Nico. I built an AI receptionist for heating and cooling companies. It answers, takes the details, and marks the urgent ones for your team. Watch.

**Demo en pantalla (≈ 32 s)**: `/hvac/demo/`
1. (0 a 4 s) La demo abierta. Cartel: «A made-up company. Everything shown is an example.»
2. (4 a 16 s) Tocás «My furnace stopped working tonight». Voz: «Here is that call, as a message.» Se ve la respuesta y que queda marcado como urgente.
3. (16 a 25 s) Tocás «Do you work on weekends?». Voz: «It answers with what the owner approved, nothing more.»
4. (25 a 32 s) La tarjeta de lo que recibe el equipo. Voz: «Your team sees who called, what happened, and that it is urgent.»

**Cierre (≈ 4 s)**
> That is a made-up company. Start the seven-day pilot, or book a free call with our team. The buttons are right below.

---

## Guion 5: Plomería (plumbing)

**Apertura, Nico a cámara (≈ 18 s)**
> It is 6:40 in the morning. A pipe froze and water is coming through the basement ceiling. The homeowner calls your company and gets voicemail. I'm Nico. I built an AI receptionist for plumbing companies. It answers, takes the details, and flags the urgent jobs for your team. Watch.

**Demo en pantalla (≈ 32 s)**: `/plumbing/demo/`
1. (0 a 4 s) La demo abierta. Cartel: «A made-up company. Everything shown is an example.»
2. (4 a 16 s) Tocás «My pipe froze this morning». Voz: «Here is that call, as a message.» Se ve la respuesta y que queda marcado como urgente.
3. (16 a 25 s) Tocás «How much to fix a burst pipe?». Voz: «No made-up prices: it says what the owner approved.»
4. (25 a 32 s) La tarjeta de lo que recibe el equipo. Voz: «Your team sees who called, what happened, and that it is urgent.»

**Cierre (≈ 4 s)**
> That is a made-up company. Start the seven-day pilot, or book a free call with our team. The buttons are right below.

---

## Antes de grabar: cosas que Nico tiene que confirmar
- Que la respuesta real de cada demo sea la que querés mostrar (probá cada demo una vez; si alguna responde raro, avisá y se arregla antes de grabar).
- Que en los videos de calefacción y plomería no se mencione gas ni emergencias: la demo no las muestra y la página ya explica qué hace en esos casos (en las preguntas frecuentes).
- Que el cierre diga «book a free call with our team» (la reunión la hace un closer, no vos).
