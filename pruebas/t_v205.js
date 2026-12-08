// v205 · el GPS de las fotos, fresco y preciso (Ángel 08/12: «me tira como en otra dirección y cuando estoy en otra»).
// Juan (cuadrilla) con la cámara de la app y el GPS simulado:
//  0 · foto en SAN PABLO, se «mueve» a BULEVARES (2 km) y saca otra a los 20 s: la foto va a BULEVARES con su GPS
//      (con la v204 quedaba la ubicación de SAN PABLO: la guardada valía 2 min);
//  1 · lo mismo a los 5 s de cerrar la cámara;
//  2 · una lectura imprecisa (±1500 m) no pisa una buena reciente; pasados 20 s, sí;
//  3 · el sello (Mis tareas con la cámara del teléfono) pide la ubicación de nuevo pasados 15 s;
//  4 · __v205No: como antes.
const { abrir, prueba } = require('./h');
const { datos144, P } = require('./datos144');
const camaraFalsa = () => {
  if (!navigator.mediaDevices) return;
  navigator.mediaDevices.getUserMedia = async () => { const c = document.createElement('canvas'); c.width = 720; c.height = 1280; const x = c.getContext('2d'); const dib = () => { x.fillStyle = '#8ab'; x.fillRect(0, 0, 720, 1280); x.fillStyle = '#fff'; x.fillRect(340, 100, 40, 800); }; dib(); setInterval(dib, 200); return c.captureStream(10); };
};
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
(async () => {
  const c = prueba('v205' + (cel ? ' cel' : ''));
  const MOD = { obraGps: true, camaraB: true, crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, inicio: true, https: true, leaflet: true, cel };
  for (let v = 145; v <= 205; v++) MOD['v' + v] = true;
  const correr = async (g, viejo) => {
    const op = Object.assign({ datos: datos144(), sesion: 'juan', espera: 4500, antes: camaraFalsa }, MOD); if (viejo) op.v205 = false;
    const J = await abrir(op), q = J.page;
    await J.ctx.route(/ema-fotos\.mdiaz-60f\.workers\.dev/, (rq) => rq.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true }) }));
    await J.ctx.grantPermissions(['geolocation', 'camera'], { origin: 'https://app.test' });
    const ir = (ll, acc) => J.ctx.setGeolocation({ latitude: ll[0] + 0.0002, longitude: ll[1], accuracy: acc || 8 });
    const esperar = (fn, arg, ms) => q.waitForFunction(fn, arg, { timeout: ms || 8000 }).then(() => true, () => false);
    const abrirCam = async () => {
      await q.evaluate(() => { if (document.getElementById('emaCam')) window.camaraApp.cerrar(); }); await q.waitForTimeout(300);
      await q.evaluate(() => document.getElementById('menuCamara').click());
      await esperar(() => { const v = document.getElementById('ecVideo'); return v && v.videoWidth > 0 && document.getElementById('cbPill'); }, null, 9000);
      await q.waitForTimeout(1500);
    };
    const disparar = async () => { const n0 = await q.evaluate(() => Object.keys(window.__stubDB().fotosObra || {}).length); await q.click('#emaCam [data-ec="disparar"]').catch(() => {}); await esperar((n) => Object.keys(window.__stubDB().fotosObra || {}).length > n, n0, 9000); await q.waitForTimeout(800); return q.evaluate(() => { const l = Object.values(window.__stubDB().fotosObra || {}).sort((a, b) => (b.ts || 0) - (a.ts || 0)); return l[0] ? JSON.parse(JSON.stringify(l[0])) : null; }); };
    const cerca = (f, ll) => f && Math.abs(f.lat - ll[0]) < 0.002 && Math.abs(f.lng - ll[1]) < 0.002;
    const pill = () => q.evaluate(() => ((document.getElementById('cbPill') || {}).textContent || '').replace(/\s+/g, ' '));
    if (g === 0 || g === 1) {
      await ir(P.sp); await abrirCam();
      const f1 = await disparar();
      c(f1 && f1.plazaId === 'p2' && cerca(f1, P.sp), (viejo ? '[antes] ' : '') + 'foto en SAN PABLO con su GPS · ' + (f1 && f1.plazaId + ' ' + f1.lat + ',' + f1.lng));
      await q.evaluate(() => window.camaraApp.cerrar());
      await ir(P.bul); await q.waitForTimeout(g === 0 ? 20000 : 5000);
      await abrirCam();
      const pl = await pill();
      const f2 = await disparar();
      const bien = f2 && f2.plazaId === 'p1' && cerca(f2, P.bul);
      if (viejo) c(!bien || !/BULEVARES/.test(pl), '[antes] a los ' + (g === 0 ? 20 : 5) + ' s en BULEVARES la cámara seguía diciendo SAN PABLO · ' + (f2 && f2.plazaId + ' ' + f2.lat + ',' + f2.lng) + ' · ' + pl);
      else c(bien && /BULEVARES/.test(pl), 'a los ' + (g === 0 ? 20 : 5) + ' s en BULEVARES: la píldora y la foto dicen BULEVARES con su GPS · ' + (f2 && f2.plazaId + ' ' + f2.lat + ',' + f2.lng) + ' · ' + pl);
    }
    if (g === 2) {
      const r = await q.evaluate(() => { const M = window.__gps205Mejor; const ah = Date.now(); const bueno = { lat: 1, lng: 1, prec: 8, ts: ah - 5000 }, malo = { lat: 2, lng: 2, prec: 1500, ts: ah }, viejo = { lat: 1, lng: 1, prec: 8, ts: ah - 30000 }, medio = { lat: 3, lng: 3, prec: 25, ts: ah };
        return { a: M(bueno, malo) === bueno, b: M(viejo, malo) === malo, c: M(bueno, medio) === medio, d: M(null, malo) === malo }; });
      c(r.a && r.b && r.c && r.d, 'una imprecisa no pisa una buena reciente; vieja o parecida, gana la nueva · ' + JSON.stringify(r));
      await ir(P.bul, 8); await abrirCam();
      await ir(P.sp, 1500); await q.waitForTimeout(2500);
      const pos = await q.evaluate(() => window.camaraApp.pos && window.camaraApp.pos());
      c(pos && cerca(pos, P.bul) && pos.prec <= 10, 'en la cámara: la lectura de ±1500 m no reemplaza la de ±8 m · ' + JSON.stringify(pos));
    }
    if (g === 3) {
      await ir(P.sp); const a = await q.evaluate(() => window.selloPedirGPS());
      await ir(P.bul); await q.waitForTimeout(16000);
      const b = await q.evaluate(() => window.selloPedirGPS());
      if (viejo) c(b && cerca(b, P.sp), '[antes] el sello repetía SAN PABLO a los 16 s · ' + JSON.stringify(b));
      else c(a && cerca(a, P.sp) && b && cerca(b, P.bul), 'el sello vuelve a pedir la ubicación pasados 15 s · ' + JSON.stringify(b));
    }
    if (g === 4) {
      const r = await q.evaluate(() => typeof window.__gps205Mejor);
      c(r === 'undefined', '__v205No: sin el módulo nuevo');
    }
    const err = (J.errores || []).filter((e) => !/ResizeObserver|favicon/.test(e));
    c(!err.length, 'sin errores ' + err.slice(0, 2).join(' | '));
    await J.browser.close();
  };
  for (const g of [0, 1, 2, 3]) if (SOLO == null || +SOLO === g) await correr(g);
  if (SOLO == null || SOLO === 'antes') { await correr(0, true); await correr(3, true); await correr(4, true); }
  c.fin ? c.fin() : null;
})();
