// v213 · la cámara queda abierta en la misma columna (Mis tareas): 3 fotos de la Col 1, › a la Col 2, ✓ Listo.
const { abrir, prueba } = require('./h');
const { datos147, P } = require('./datos147');
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, iaPro: true, ofPasos: true, guias: true };
for (let v = 145; v <= 213; v++) OP['v' + v] = true;
const prep = () => {
  window.__stubPorColeccion = true;
  const dib = (c) => { const x = c.getContext('2d'); x.fillStyle = '#9cc3e6'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#c33'; x.fillRect((Date.now() / 7) % c.width, 100, 60, 60); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { await new Promise((r) => setTimeout(r, 300)); const c = document.createElement('canvas'); c.width = 1920; c.height = 1440; dib(c); setInterval(() => dib(c), 200); return c.captureStream(10); };
};
(async () => {
  const c = prueba('v213');
  const juan = async (op) => {
    const d = datos147(); const o = d.db.ordenesTrabajo.ot1; o.actividades = ['montaje_prfv', 'hormigonado']; o.previsto = { montaje_prfv: 12, hormigonado: 12 };
    const A = await abrir(Object.assign({ datos: d, sesion: 'juan', cel: true, espera: 7000, antes: prep }, OP, op || {}));
    const p = A.page; p.on('dialog', (x) => x.accept());
    await A.ctx.route(/ema-fotos\.mdiaz-60f\.workers\.dev/, (rq) => rq.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true }) }).catch(() => {}));
    await A.ctx.grantPermissions(['camera', 'geolocation'], { origin: 'https://app.test' });
    await A.ctx.setGeolocation({ latitude: P.bul[0] + 0.0002, longitude: P.bul[1], accuracy: 8 });
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(400); }
    await p.waitForTimeout(1200); return A;
  };
  const T = '#mtApp .mt-tarea.mtc-on[data-k="montaje_prfv"]';
  const tocar = async (p, sel) => { await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300); const b = await p.locator(sel).first().boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
  const disparar = async (p) => {
    await p.waitForFunction(() => document.getElementById('viOv') || document.body.classList.contains('ec-abierta'), null, { timeout: 6000 }).catch(() => {});
    if (await p.$('#viOv')) { await p.waitForTimeout(400); const bb = await p.locator('#viOv [data-vi="iniciar"], #viOv .vi-si').first().boundingBox(); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); }
    await p.waitForFunction(() => { const v = document.getElementById('ecVideo'); return v && v.videoWidth > 0 && v.readyState >= 2; }, null, { timeout: 15000, polling: 30 });
    await p.waitForTimeout(600);
    const d = await p.locator('#emaCam [data-ec="disparar"]').boundingBox(); await p.touchscreen.tap(d.x + d.width / 2, d.y + d.height / 2);
    await p.waitForTimeout(3500);
    await p.evaluate(() => { const x = document.querySelector('#emaCam [data-ec="cerrar"], #emaCam [data-fn="listo"], #emaCam .ec-x'); x && document.body.classList.contains('ec-abierta') && x.click(); });
    await p.waitForTimeout(2500);
  };
  const fotosOt = (p) => p.evaluate(async () => { const o = (await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {}; return Object.values((o.campo || {}).fotos || {}).filter((f) => f && !f.borrada && f.k === 'montaje_prfv').map((f) => f.num); });

  const barra = (p) => p.evaluate(() => { const b = document.getElementById('f213Bar'); return { abierta: document.body.classList.contains('ec-abierta'), t: b ? b.innerText.replace(/\s+/g, ' ') : '', btn: b ? [...b.querySelectorAll('button')].map((x) => Math.round(x.getBoundingClientRect().height)) : [], tit: (document.querySelector('#emaCam .ec-tit') || {}).textContent || '' }; });
  const tap = async (p, sel) => { const d = await p.locator(sel).first().boundingBox(); await p.touchscreen.tap(d.x + d.width / 2, d.y + d.height / 2); };
  const abrirCam = async (p) => {
    await p.waitForFunction(() => document.getElementById('viOv') || document.body.classList.contains('ec-abierta'), null, { timeout: 6000 }).catch(() => {});
    if (await p.$('#viOv')) { await p.waitForTimeout(400); await tap(p, '#viOv [data-vi="iniciar"], #viOv .vi-si'); }
    await p.waitForFunction(() => { const v = document.getElementById('ecVideo'); return v && v.videoWidth > 0 && v.readyState >= 2; }, null, { timeout: 15000, polling: 30 });
    await p.waitForTimeout(800);
  };
  const disp = async (p) => { await tap(p, '#emaCam [data-ec="disparar"]'); await p.waitForTimeout(2200); };
  if (SOLO(0)) {
    const A = await juan(); const p = A.page;
    await tocar(p, T + ' .a3-slot[aria-label="Sacar la foto de Col 1"]'); await abrirCam(p);
    let b = await barra(p);
    c(b.abierta && /Columna 1/.test(b.t) && b.btn.length === 3 && b.btn.every((h) => h >= 44), 'tocar la Columna 1 abre la cámara con «‹ Columna 1 › ✓ Listo» (' + b.t + ' · ' + b.btn.join('/') + ' px)');
    await disp(p); await disp(p); await disp(p);
    b = await barra(p);
    c(b.abierta, 'después de 3 fotos la cámara sigue abierta');
    c(/3 fotos/.test(b.t), 'arriba dice «3 fotos» (' + b.t + ')');
    await tap(p, '#f213Bar [data-f213="next"]'); await p.waitForTimeout(700);
    b = await barra(p);
    c(/Columna 2/.test(b.t) && /Col(umna)? 2/.test(b.tit), '› pasa a la Columna 2 sin cerrar (barra «' + b.t + '», título «' + b.tit + '»)');
    await disp(p); await disp(p);
    b = await barra(p); c(/2 fotos/.test(b.t), 'Columna 2 · 2 fotos (' + b.t + ')');
    await tap(p, '#f213Bar [data-f213="prev"]'); await p.waitForTimeout(700);
    b = await barra(p); c(/Columna 1/.test(b.t) && /3 fotos/.test(b.t), '‹ vuelve a la Columna 1 con sus 3 (' + b.t + ')');
    await tap(p, '#f213Bar [data-f213="listo"]'); await p.waitForTimeout(3500);
    b = await barra(p); c(!b.abierta && !b.t, '«✓ Listo» cierra la cámara');
    const f = await fotosOt(p);
    c(f.filter((x) => x === 'Col 1').length === 3 && f.filter((x) => x === 'Col 2').length === 2, 'en la orden: 3 de la Col 1 y 2 de la Col 2 (' + f.join(', ') + ')');
    const s = await p.evaluate((T) => [...document.querySelectorAll(T + ' .f212-c .a3-slot')].map((x) => x.innerText.replace(/\s+/g, ' ')), T);
    c(s.some((x) => /Columna 1\b/.test(x) && /3 fotos/.test(x)) && s.some((x) => /Columna 2\b/.test(x) && /2 fotos/.test(x)) && s.length === 12, 'la tarjeta: «Columna 1 · 3 fotos», «Columna 2 · 2 fotos» y los 12 cuadros (' + s.slice(0, 3).join(' | ') + ')');
    c(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'sin scroll de costado');
    await A.browser.close();
  }
  if (SOLO(1)) {
    const A = await juan({ v213: false }); const p = A.page;
    await tocar(p, T + ' .a3-slot[aria-label="Sacar la foto de Col 1"]'); await abrirCam(p);
    await disp(p); await p.waitForTimeout(2000);
    const b = await barra(p);
    c(!b.t && !b.abierta, 'con __v213No la cámara se cierra después de la foto, sin la barra');
    await A.browser.close();
  }
  c.fin ? c.fin() : null;
})();
