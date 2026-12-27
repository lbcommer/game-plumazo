// Juega en un móvil simulado, con cámara y giroscopio falsos. Necesita Playwright.
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
(async () => {
  const nav = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  try {
    const ctx = await nav.newContext({ viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true, permissions: ['camera'] });
    const p = await ctx.newPage(), errores = [];
    p.on('pageerror', e => errores.push(e.message));
    await p.route('**/*', r => r.request().url() === 'https://plumazo.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await p.addInitScript(() => { window.enviado = []; navigator.canShare = () => true; navigator.share = async d => { enviado.push({ ...d, files: (d.files || []).map(f => [f.name, f.type, f.size]) }); }; });
    await p.goto('https://plumazo.test/');

    // Compartir el juego desde la portada
    await p.tap('#shareGame');
    assert.equal((await p.evaluate(() => enviado[0])).url, 'https://lbcommer.github.io/game-plumazo/');

    // Con cámara y giroscopio: la mira sigue al móvil
    await p.tap('#go');
    await p.waitForFunction(() => plumazo.S.on);
    const girar = async (a, b, g) => { for (let i = 0; i < 40; i++) { await p.evaluate(([alpha, beta, gamma]) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha, beta, gamma })), [a, b, g]); await p.waitForTimeout(16); } return p.evaluate(() => plumazo.S.F); };
    const f1 = await girar(90, 0, -80), f2 = await girar(80, 0, -80);
    assert.deepEqual(await p.evaluate(() => [plumazo.S.mode, plumazo.S.cam]), ['gyro', true]);
    assert(Math.abs(f1[0]) < .02 && f1[1] > .97, 'apunta al frente');
    assert(f2[0] > .15 && f2[0] < .19, 'girar 10 grados a la derecha mueve la mira a la derecha');

    // Sin cámara: apuntar a un pájaro y disparar lo derriba
    await p.reload(); await p.tap('#alt'); await p.waitForFunction(() => plumazo.S.on);
    await p.evaluate(() => plumazo.setZoom(4));
    const apuntar = () => p.evaluate(() => { const S = plumazo.S, b = S.birds[0]; S.yaw = b.az; S.pitch = b.el; });
    for (let i = 0; i < 4; i++) { await apuntar(); await p.waitForTimeout(40); await apuntar(); await p.waitForTimeout(20); await p.locator('#fire').dispatchEvent('pointerdown'); await p.waitForTimeout(600); }
    const r = await p.evaluate(() => ({ tiros: plumazo.S.shots, aciertos: plumazo.S.hits, puntos: plumazo.S.score }));
    assert.equal(r.tiros, 4); assert(r.aciertos >= 3, 'aciertos: ' + r.aciertos); assert(r.puntos > 0);

    // Al acabar el tiempo sale el resultado y se puede repetir
    await p.evaluate(() => { plumazo.S.t = .05; });
    await p.waitForSelector('#end:not([hidden])');
    await p.waitForTimeout(300); await p.tap('#shareScore');
    const env = await p.evaluate(() => enviado.at(-1));
    assert(env.text.includes('puntos en Plumazo') && env.text.endsWith('https://lbcommer.github.io/game-plumazo/'), env.text);
    assert(env.files[0][2] > 20000, 'lleva la imagen del resultado');
    // Sin menú de compartir, o si falla, se copia; si tampoco se puede, se enseña el enlace
    await p.evaluate(() => { navigator.share = async () => { throw new DOMException('', 'NotAllowedError'); }; });
    await p.tap('#shareScore'); await p.waitForFunction(() => document.getElementById('msg2').textContent);
    await p.tap('#home'); assert(await p.isVisible('#go'));
    await p.tap('#alt'); await p.waitForFunction(() => plumazo.S.on && plumazo.S.score === 0);
    assert.deepEqual(errores, []);
    console.log('Todo bien', r);
  } finally { await nav.close(); }
})().catch(e => { console.error(e); process.exit(1); });
