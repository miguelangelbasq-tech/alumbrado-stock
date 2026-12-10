// v212 · fotos por columna en Mis tareas (Ángel 09/12: «si son 12 columnas… columna 1, columna 2… que saquen varias
// fotos de esa columna y yo pueda identificar de qué columna es… el nombre se sugiere, no se impone»).
//  0) 12 columnas previstas → 12 cuadros «Columna 1…12», cada uno con «✎ Nombre» (≥ 44 px), sin scroll de costado.
//  1) «✎ Nombre» antes de sacar: el cuadro 2 pasa a «Columna 9» y la foto se guarda como «Col 9».
//  2) «📷 +» suma otra foto a la Columna 1: «2 fotos» y en la orden las dos con «Col 1».
//  3) «✎ Nombre» con fotos: las dos fotos de la Col 1 pasan a «Col 7».
//  4) __v212No: los 4 cuadros de antes.
const { abrir, prueba } = require('./h');
const { datos147, P } = require('./datos147');
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, iaPro: true, ofPasos: true, guias: true };
for (let v = 145; v <= 212; v++) OP['v' + v] = true;
const prep = () => {
  window.__stubPorColeccion = true;
  const dib = (c) => { const x = c.getContext('2d'); x.fillStyle = '#9cc3e6'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#c33'; x.fillRect((Date.now() / 7) % c.width, 100, 60, 60); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { await new Promise((r) => setTimeout(r, 300)); const c = document.createElement('canvas'); c.width = 1920; c.height = 1440; dib(c); setInterval(() => dib(c), 200); return c.captureStream(10); };
};
(async () => {
  const c = prueba('v212');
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
  const nombrar = async (p, txt) => {
    await p.waitForSelector('#nmOv #nmIn', { timeout: 5000 });
    await p.fill('#nmOv #nmIn', txt); await p.waitForTimeout(300);
    await p.click('#nmOv [data-nm="usar"]'); await p.waitForTimeout(1500);
  };
  const slots = (p) => p.evaluate((T) => [...document.querySelectorAll(T + ' .f212-c')].map((x) => ({ t: (x.querySelector('.a3-slot') || {}).innerText || '', ok: !!x.querySelector('.a3-slot.ok'), b: [...x.querySelectorAll('.f212-b button')].map((b) => [b.textContent.trim(), Math.round(b.getBoundingClientRect().height)]) })), T);
  if (SOLO(0) || SOLO(1) || SOLO(2) || SOLO(3)) {
    const A = await juan(); const p = A.page;
    let s = await slots(p);
    c(s.length === 12, '12 cuadros, uno por columna (' + s.length + ')');
    c(s.every((x, i) => new RegExp('Columna ' + (i + 1) + '\\b').test(x.t)), 'con su nombre «Columna 1…12»: ' + s.map((x) => x.t.replace(/\s+/g, ' ').replace('📷 ', '')).join(', '));
    c(s.every((x) => x.b.length && x.b[0][0].includes('Nombre') && x.b[0][1] >= 44), 'cada cuadro con «✎ Nombre» de 44 px o más');
    const sc = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    c(sc, 'sin scroll de costado');
    if (SOLO(1) || SOLO(2) || SOLO(3)) {
      await tocar(p, T + ' .f212-c:nth-child(2) [data-f212="ren"]');
      await nombrar(p, 'Col 9');
      s = await slots(p);
      c(/Columna 9/.test(s[1].t), '«✎ Nombre» antes de sacar: el cuadro 2 dice «Columna 9» (' + s[1].t.replace(/\s+/g, ' ') + ')');
      await tocar(p, T + ' .a3-slot[data-a3i="1"]'); await disparar(p);
      let f = await fotosOt(p);
      c(f.includes('Col 9'), 'la foto se guardó como «Col 9» (' + f.join(', ') + ')');
      await tocar(p, T + ' .a3-slot[aria-label="Sacar la foto de Col 1"]'); await disparar(p);
      s = await slots(p);
      const i1 = s.findIndex((x) => x.ok && /Columna 1\b/.test(x.t));
      c(i1 >= 0 && s[i1].b.some((b) => b[0].includes('📷')) && s[i1].b.some((b) => b[0] === '✎'), 'la Columna 1 con foto tiene «📷 + foto» y «✎»');
      await tocar(p, T + ' .f212-c:nth-child(' + (i1 + 1) + ') [data-f212="mas"]'); await disparar(p);
      f = await fotosOt(p); s = await slots(p);
      const n1 = f.filter((x) => x === 'Col 1').length;
      const t1 = s.find((x) => /Columna 1\b/.test(x.t));
      c(n1 === 2 && t1 && /2 fotos/.test(t1.t), '«📷 +»: 2 fotos de la Col 1 en la orden y el cuadro dice «2 fotos» (' + n1 + ' · ' + (t1 && t1.t.replace(/\s+/g, ' ')) + ')');
      c(s.length === 12, 'siguen los 12 cuadros (' + s.length + ')');
      if (SOLO(3)) {
        const j = s.findIndex((x) => /Columna 1\b/.test(x.t));
        await tocar(p, T + ' .f212-c:nth-child(' + (j + 1) + ') [data-f212="ren"]');
        await nombrar(p, 'Col 7'); await p.waitForTimeout(2500);
        f = await fotosOt(p);
        c(f.filter((x) => x === 'Col 7').length === 2 && !f.includes('Col 1'), '«✎ Nombre» con fotos: las 2 pasan a «Col 7» (' + f.join(', ') + ')');
      }
    }
    await A.browser.close();
  }
  if (SOLO(4)) {
    const A = await juan({ v212: false }); const p = A.page;
    const n = await p.evaluate((T) => ({ s: document.querySelectorAll(T + ' .a3-slot').length, b: document.querySelectorAll(T + ' [data-f212]').length }), T);
    c(n.s === 4 && n.b === 0, 'con __v212No, los 4 cuadros de antes (' + JSON.stringify(n) + ')');
    await A.browser.close();
  }
  c.fin ? c.fin() : null;
})();
