# Plumazo

Juego de caza en realidad aumentada para el navegador del móvil. Una mira telescópica muestra lo que ve la cámara y a tu alrededor vuelan pájaros de dibujo: hay que girarse para encontrarlos y acertarles.

![Portada de Plumazo](docs/portada.png)

## Jugar

Solo para móvil y en horizontal. La cámara y el giroscopio exigen que la página se sirva por HTTPS, así que en el teléfono no basta con abrir el archivo.

| Acción | Control |
| --- | --- |
| Apuntar | Girar el móvil |
| Zoom, de ×1 a ×8 | Deslizar el pulgar izquierdo arriba y abajo |
| Disparar | Botón de la derecha |

Cada ronda dura 90 segundos. El cargador lleva cinco cartuchos y se recarga solo. Las flechas del borde de la mira señalan los pájaros más cercanos.

Desde la portada se comparte el juego. Al acabar la ronda se reta a un amigo: se envía una imagen con el resultado y un enlace que lleva la marca que hay que superar. Si el navegador no tiene menú de compartir, se copia el texto con el enlace.

El enlace del reto es la dirección del juego con `?de=Ana&reto=1240`; el nombre es opcional. No hay servidor que compruebe los puntos, así que cualquiera puede cambiarlos a mano.

Si no hay cámara se caza en un paisaje dibujado, y si no hay giroscopio se arrastra la mira con el dedo.

![Un acierto durante la partida](docs/partida.png)

| Pájaro | Puntos |
| --- | --- |
| Pato | 30 |
| Gorrión | 50 |
| Arrendajo | 70 |
| Faisán dorado | 200 |

A esos puntos se suma la distancia en metros, redondeada a decenas.

## Código

`index.html` se genera a partir de `src/`. Edita los archivos de `src/` y vuelve a generarlo con `npm run build`.

| Archivo | Contenido |
| --- | --- |
| `src/juego.js` | Pájaros, giroscopio, puntería, sonido, zoom y permisos |
| `src/estilos.css`, `src/cuerpo.html` | Interfaz |
| `icons/` | Favicon e iconos |
| `docs/compartir.jpg` | Imagen de la vista previa del enlace. Se regenera con `npm run imagen` (necesita Playwright) |

`node build.js --artefacto=RUTA` genera además la versión que se publica como artefacto de Claude.

## Pruebas

`npm test` juega una partida en un móvil simulado, con cámara y giroscopio falsos. Necesita Playwright.

## Estado

Prototipo con un solo modo de juego. Falta ajustarlo en teléfonos reales.
