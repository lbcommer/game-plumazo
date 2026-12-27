# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Plumazo is a mobile-browser AR shooting game: a round scope shows the rear camera and cartoon birds fly around the player, who turns the phone to find them. It is plain HTML/CSS/JS on Canvas 2D, with no framework and no npm dependencies. UI text, comments, docs and commit messages are in Spanish; identifiers mix Spanish and English.

## Commands

```bash
npm run build     # src/ -> index.html
npm test          # plays a simulated round in Chromium (tests/partida.js)
npm run imagen    # redraws docs/compartir.jpg, the link-preview image
node build.js --artefacto=RUTA   # also writes the Claude artifact version to RUTA
```

- `npm test` and `npm run imagen` need Playwright, which is not listed in `package.json`; it must be resolvable from the environment.
- Both read the built `index.html`, not `src/`, so **run `npm run build` first** or they exercise old code.
- The test is a single sequential script with no runner or filter: there is no way to run one case. There is no linter.
- `npm run imagen` loads the Google Fonts over the network. Rerun it after changing `poster()`, `tarjeta()` or `drawBird()`.

## Build and publishing

`index.html` is generated but committed, because GitHub Pages serves it from the repository at https://lbcommer.github.io/game-plumazo/. Never edit it by hand: edit `src/`, rebuild, and commit both.

`build.js` inlines `src/estilos.css`, `src/cuerpo.html` and `src/juego.js` into two different templates: the full page, and an artifact fragment without `<html>`/`<head>`. Head changes (meta tags, fonts, the `[hidden]` rule) live in `build.js`, and the `[hidden]{display:none!important}` rule is only in the full-page template.

The public URL is hardcoded in `build.js` (Open Graph), `src/juego.js` (`URL_JUEGO` and the text drawn by `tarjeta()`) and `tests/partida.js`.

## How `src/juego.js` fits together

Everything is in one block scope. `S` holds the mutable game state, and `window.plumazo` exposes `S`, `V`, `proj`, `shoot`, `setZoom` and `tarjeta`; the test and `herramientas/imagen.js` depend on that object.

**Aiming pipeline.** World coordinates are x = east, y = north, z = up. Birds, feathers and score tags are positioned by direction (`az` degrees clockwise from north, `el` degrees above the horizon) plus `dist` in metres for birds and feathers.

1. `onOri` turns `deviceorientation` angles into the phone's forward/up vectors (`ori`). `flip` detects which way round landscape is held, from gravity.
2. `look(dt)` runs each frame. In `S.mode == 'gyro'` it smooths `S.F`/`S.U` towards `ori`, following faster when turning; in `'drag'` it uses `S.yaw`/`S.pitch`. It then adds hand sway and returns the view `V`.
3. `proj` projects a direction through `V` to lens pixels. Drawing and hit detection in `shoot` both use it, so what is under the reticle is what gets hit.

**Lining up with the camera.** The video is a `<video>` behind the transparent `#view` canvas, not drawn into it. `draw` moves and scales it with a CSS transform for zoom and sway, while `layout` derives the focal length `fbase` from the lens diameter `D`, the video's aspect ratio and an assumed `HFOV` of 65°. The 1.03 overscan factor appears in both `layout` and `draw` and must match, or birds drift against the background. Without a camera, `land()` paints a landscape instead.

**Challenge links.** `RETO` is parsed once from `?de=NAME&reto=POINTS` and stays `null` when the link is plain or malformed. Both values come from an untrusted URL: clean names with `limpiar` and render them only with `textContent`. The start screen always shares the plain URL; only the end screen builds a challenge link (`urlReto`), and only if something was hit.

**Fallbacks.** Camera and gyroscope are independent: any combination must be playable. A gyroscope event arriving after the round starts switches from drag to gyro (`useGyro`).

**User-gesture constraints.** Several flows are shaped by browser rules and are easy to break by adding an `await`:

- `start()` must call iOS `requestPermission()` for motion inside the tap itself. The only `await` ahead of it is the wait for `window.claude` permissions, which is skipped once they have resolved.
- Inside a Claude artifact, `window.claude`'s permissions API is used first. After requesting, `start()` returns and asks for a second tap; the `plumazo-ask` localStorage flag restores the message if the page reloads.
- The result image is rendered in `finish()`, not when Share is tapped, because the share sheet only opens within the tap. `compartir` falls back from the share sheet to the clipboard, then to showing the link.

Camera and motion need HTTPS, so opening the file on a phone is not enough to test them. The game is landscape-only: `layout` pauses it in portrait on touch devices.
