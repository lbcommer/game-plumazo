// Une src/ en un solo index.html. Con --artefacto=RUTA genera además la versión para Claude.
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const icono = fs.readFileSync(path.join(__dirname, 'icons/favicon.svg')).toString('base64');
const fuentes = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bowlby+One&family=Barlow+Semi+Condensed:wght@500;600;700&display=swap">';
const descripcion = 'Caza en realidad aumentada para el móvil: busca pájaros con la cámara dentro de una mira telescópica.';
const css = src('estilos.css'), cuerpo = src('cuerpo.html'), js = src('juego.js');

fs.writeFileSync(path.join(__dirname, 'index.html'), `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Plumazo</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="${descripcion}">
<meta property="og:type" content="website">
<meta property="og:title" content="Plumazo">
<meta property="og:description" content="${descripcion}">
<meta property="og:url" content="https://lbcommer.github.io/game-plumazo/">
<meta property="og:image" content="https://lbcommer.github.io/game-plumazo/docs/compartir.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#58c3cf">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${icono}">
<link rel="alternate icon" href="icons/favicon.ico">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
${fuentes}
<style>
[hidden]{display:none!important}
${css}</style>
</head>
<body>
${cuerpo}<script>
${js}</script>
</body>
</html>
`);

const arg = process.argv.find(a => a.startsWith('--artefacto='));
if (arg) fs.writeFileSync(arg.split('=')[1], `<title>Plumazo</title>
<meta name="claude:search" content="Plumazo es un juego de caza en realidad aumentada para el navegador del móvil, en horizontal. Una mira telescópica muestra la cámara y pájaros de dibujo vuelan alrededor: hay que girarse con el móvil para encontrarlos, deslizar el pulgar para el zoom y pulsar el botón para disparar. Juego de puntería, AR, francotirador de pájaros.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="icon" href="data:image/svg+xml;base64,${icono}">
${fuentes}
<style>
${css}</style>
${cuerpo}<script>
${js}</script>
`);
