// v204 · la cuadrilla, más rápida (Ángel 08/12: «no puede ser tan lento… que tarde mucho en verse la foto»).
//  0) Juan en el celu (CPU ×4): tocar el cuadro de la Col 1 → la cámara de la app → disparar → la foto en el cuadro
//     en menos de 1 s, con «subiendo…»; cuando la orden la tiene, queda la de siempre (sin «subiendo»); 2 fotos = «2 de 4».
//  1) «Listo, mandar» con las fotos recién sacadas: se hizo con 2.
//  2) La Galería y la orden se abren igual; con __v204No, como antes (la foto recién al subir).
const { abrir, prueba } = require('./h');
const { datos147, P } = require('./datos147');
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= 204; v++) OP['v' + v] = true;
const prep = () => {
  window.__stubPorColeccion = true;
  const dib = (c) => { const x = c.getContext('2d'); x.fillStyle = '#9cc3e6'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#c33'; x.fillRect((Date.now() / 7) % c.width, 100, 60, 60); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { await new Promise((r) => setTimeout(r, 300)); const c = document.createElement('canvas'); c.width = 1920; c.height = 1440; dib(c); setInterval(() => dib(c), 200); return c.captureStream(10); };
};
(async () => {
  const c = prueba('v204');
  const juan = async (op) => {
    process.env.CPU = '4'; const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 7000, antes: prep }, OP, op || {})); delete process.env.CPU;
    const p = A.page; p.on('dialog', (x) => x.accept());
    await A.ctx.route(/ema-fotos\.mdiaz-60f\.workers\.dev/, async (rq) => { await new Promise((r) => setTimeout(r, 1500)); rq.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true }) }).catch(() => {}); });
    await A.ctx.grantPermissions(['camera', 'geolocation'], { origin: 'https://app.test' });
    await A.ctx.setGeolocation({ latitude: P.bul[0] + 0.0002, longitude: P.bul[1], accuracy: 8 });
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(400); }
    await p.waitForTimeout(1200); return A;
  };
  const T = '#mtApp .mt-tarea.mtc-on[data-k="montaje_prfv"]';
  const foto = async (p, i) => {
    const sel = T + ' .a3-slot[data-a3i="' + i + '"]';
    await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(400);
    const b = await p.locator(sel).boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await p.waitForFunction(() => document.getElementById('viOv') || document.body.classList.contains('ec-abierta'), null, { timeout: 6000 }).catch(() => {});
    if (await p.$('#viOv')) { await p.waitForTimeout(400); const bb = await p.locator('#viOv [data-vi="iniciar"], #viOv .vi-si').first().boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); }
    await p.waitForFunction(() => { const v = document.getElementById('ecVideo'); return v && v.videoWidth > 0 && v.readyState >= 2; }, null, { timeout: 15000, polling: 30 });
    await p.waitForTimeout(600);
    await p.evaluate((a) => { window.__okT = 0; window.__t0 = performance.now(); clearInterval(window.__okI); window.__okI = setInterval(() => { const s = document.querySelectorAll(a.T + ' .a3-slot')[a.i]; if (s && s.classList.contains('ok') && s.querySelector('img')) { window.__okT = performance.now(); window.__okSub = s.classList.contains('a3-sub'); clearInterval(window.__okI); } }, 20); }, { T, i });
    const d = await p.locator('#emaCam [data-ec="disparar"]').boundingBox(); await p.touchscreen.tap(d.x + d.width / 2, d.y + d.height / 2);
    await p.waitForFunction(() => window.__okT > 0, null, { timeout: 30000, polling: 50 }).catch(() => {});
    return p.evaluate(() => ({ ms: window.__okT ? Math.round(window.__okT - window.__t0) : -1, sub: !!window.__okSub }));
  };
  if (SOLO(0) || SOLO(1)) {
    const A = await juan(); const p = A.page;
    const r1 = await foto(p, 0);
    c(r1.ms > 0 && r1.ms < 1000 && r1.sub, 'la foto de la Col 1 en el cuadro al instante, con «subiendo…» (' + r1.ms + ' ms)');
    await p.waitForTimeout(6000);
    const r2 = await p.evaluate((T) => { const t = document.querySelector(T); const s = t.querySelectorAll('.a3-slot')[0]; return { ok: s.classList.contains('ok'), sub: s.classList.contains('a3-sub'), real: !!s.querySelector('img.fl-mini'), pend: window.__a204.estado().pendientes.length }; }, T);
    c(r2.ok && !r2.sub && r2.real && r2.pend === 0, 'cuando la orden la tiene, queda la foto de siempre (sin «subiendo»)');
    const r3 = await foto(p, 1);
    c(r3.ms > 0 && r3.ms < 1000, 'la Col 2 también al instante (' + r3.ms + ' ms)');
    const pr = await p.evaluate((T) => (document.querySelector(T + ' .a3-prog') || {}).textContent || '', T);
    c(/2 de 4/.test(pr), 'el contador al toque: «' + pr + '»');
    if (SOLO(1)) {
      await p.waitForTimeout(6000);
      await require('./tildar209')(p, T);   // v209
      await p.click(T + ' [data-a3="listo"]');
      for (let i = 0; i < 20 && !(await p.$('#etPop')); i++) await p.waitForTimeout(300);
      if (await p.$('#etPop')) { await p.evaluate(() => { const b = document.querySelector('#etPop [data-etp="enviar"]'); b && b.click(); }); await p.waitForTimeout(2500); }
      const r4 = await p.evaluate(async () => { const o = (await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {}; const m = ((o.campo || {}).marcas || {}).montaje_prfv || {}; const e = ((o.campo || {}).tareaEnv || {}).montaje_prfv || {}; return { hecha: !!m.hecho, cant: m.cant, env: Object.keys(e).length }; });
      c(r4.hecha && +r4.cant === 2 && r4.env > 0, '«Listo, mandar»: se hizo con 2 y se mandó (' + JSON.stringify(r4) + ')');
    }
    await A.browser.close();
  }
  if (SOLO(2)) {
    const A = await juan({ v204: false }); const p = A.page;
    const r = await foto(p, 0);
    c(r.ms > 1500 && !r.sub, 'con __v204No, como antes: la foto recién cuando sube (' + r.ms + ' ms)');
    await A.browser.close();
    const B = await juan(); const q = B.page;
    const g = await q.locator('#navN1 [data-n1="galeria"]').boundingBox(); await q.touchscreen.tap(g.x + g.width / 2, g.y + g.height / 2); await q.waitForTimeout(2500);
    const n = await q.evaluate(() => document.querySelectorAll('#g191Ov .g9-alb').length);
    c(n > 0, 'la Galería se abre con sus álbumes (' + n + ')');
    await B.browser.close();
  }
  c.fin ? c.fin() : null;
})();
