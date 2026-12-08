// Mide la foto de la cuadrilla en Mis tareas (tarjeta A): tocar el cuadro → cámara a la vista → disparar → destello →
// cámara cerrada → la miniatura en el cuadro. CPU ×4 (CPU=6 para peor). Uso: APP=… node medir_foto.js [v]
const { abrir } = require('./h');
const { datos147, P } = require('./datos147');
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= +(process.env.HASTA || 204); v++) OP['v' + v] = true;
const prep = () => {
  window.__stubPorColeccion = true;
  const dib = (c) => { const x = c.getContext('2d'); x.fillStyle = '#9cc3e6'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#c33'; x.fillRect((Date.now() / 7) % c.width, 100, 60, 60); };
  if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { (window.__gum = window.__gum || []).push(Math.round(performance.now() - (window.__t0 || 0))); await new Promise((r) => setTimeout(r, 300)); const c = document.createElement('canvas'); c.width = 1920; c.height = 1440; dib(c); setInterval(() => dib(c), 200); return c.captureStream(10); };
  window.__LT = []; document.addEventListener('change', (e) => { if (e.target && e.target.classList && e.target.classList.contains('mt-foto-t')) window.__chg = performance.now(); }, true); try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] }); } catch (e) {}
  const an = Element.prototype.animate; Element.prototype.animate = function () { if (this.id === 'ecFlash' && !window.__flash) requestAnimationFrame((t) => (window.__flash = t)); return an.apply(this, arguments); };
};
(async () => {
  process.env.CPU = process.env.CPU || '4';
  const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 7000, antes: prep }, OP)); const p = A.page; p.on('dialog', (x) => x.accept());
  await A.ctx.route(/ema-fotos\.mdiaz-60f\.workers\.dev/, async (rq) => { await new Promise((r) => setTimeout(r, 1500)); rq.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true }) }).catch(() => {}); });
  await A.ctx.grantPermissions(['camera', 'geolocation'], { origin: 'https://app.test' });
  await A.ctx.setGeolocation({ latitude: P.bul[0] + 0.0002, longitude: P.bul[1], accuracy: 8 });
  const t0 = Date.now(); await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForSelector('#mtApp .a3-slot', { timeout: 20000 }).catch(() => {}); const tMis = Date.now() - t0;
  await p.waitForTimeout(2000);
  for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(400); }
  await p.waitForTimeout(1500);
  const T = '#mtApp .mt-tarea.mtc-on[data-k="montaje_prfv"]';
  const R = { mistareas: tMis, fotos: [] };
  for (let i = 0; i < 3; i++) {
    const sel = T + ' .a3-slot[data-a3i="' + i + '"]';
    await p.locator(sel).scrollIntoViewIfNeeded().catch(() => {}); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(500); const b = await p.locator(sel).boundingBox(); if (!b) { R.fotos.push('sin cuadro ' + i); break; }
    await p.evaluate(() => { window.__flash = 0; window.__LT = []; window.__t0 = performance.now(); });
    let cdp = null; if (process.env.PROF && i === 1) { cdp = await A.ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); await cdp.send('Tracing.start', { categories: 'devtools.timeline', transferMode: 'ReturnAsStream' }).catch(() => {}); }
    await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    // el «Voy a iniciar»
    const vi = await p.waitForFunction(() => document.getElementById('viOv') || (document.getElementById('emaCam') && getComputedStyle(document.getElementById('emaCam')).display !== 'none' && document.body.classList.contains('ec-abierta')), null, { timeout: 5000, polling: 30 }).then(() => p.evaluate(() => !!document.getElementById('viOv')), () => false);
    let tVi = 0; if (vi) { tVi = await p.evaluate(() => Math.round(performance.now() - window.__t0)); await p.waitForTimeout(400); const bb = await p.locator('#viOv [data-vi="iniciar"], #viOv .vi-si').first().boundingBox(); await p.evaluate(() => (window.__t0 = performance.now())); await p.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); }
    if (process.env.DBG) { await p.waitForTimeout(1500); console.log(await p.evaluate(() => JSON.stringify({ vi: !!document.getElementById('viOv'), cam: !!document.getElementById('emaCam'), seg: [...document.querySelectorAll('#mtApp [data-seg]')].map((x) => x.dataset.seg + '=' + x.dataset.v + (x.className.indexOf('on') >= 0 ? '*' : '')).join(' '), av: (document.getElementById('avisoApp') || {}).textContent || '' }))); }
    const cam = await p.waitForFunction(() => { const v = document.getElementById('ecVideo'); return v && v.videoWidth > 0 && v.readyState >= 2; }, null, { timeout: 15000, polling: 30 }).then(() => true, () => false);
    const tCam = await p.evaluate(() => Math.round(performance.now() - window.__t0)); if (cdp) { const { profile } = await cdp.send('Profiler.stop'); const par = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => par.set(c, n.id))); const byId = new Map(profile.nodes.map((n) => [n.id, n])); const incl = new Map(), self = new Map(); const nm = (n) => (n.callFrame.functionName || '(anón)') + ':' + (n.callFrame.lineNumber + 1); const dt = profile.timeDeltas; profile.samples.forEach((id, k) => { const d = (dt[k] || 0) / 1000; let n = byId.get(id); self.set(nm(n), (self.get(nm(n)) || 0) + d); const vis = new Set(); while (n) { const k2 = nm(n); if (!vis.has(k2)) { vis.add(k2); incl.set(k2, (incl.get(k2) || 0) + d); } n = byId.get(par.get(n.id)); } }); console.log('INCL', [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')); console.log('SELF', [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')); }
    if (process.env.DBG2) console.log('gum', JSON.stringify(await p.evaluate(() => { const g = window.__gum; window.__gum = []; return g; })), 'cam', tCam);
    if (!cam) { R.fotos.push({ i, vi: tVi, cam: 'no abrió' }); break; }
    await p.waitForTimeout(700);
    const d = await p.locator('#emaCam [data-ec="disparar"]').boundingBox();
    await p.evaluate(() => { window.__t0 = performance.now(); window.__LT = []; window.__G = []; if (!window.__gw) { window.__gw = 1; const w = (n) => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function () { const t = performance.now(); window.__G.push(n + '>' + Math.round(t - window.__t0) + (n === 'fbOtCampo' ? '[' + JSON.stringify(arguments[1]).slice(0, 160) + ']' : '')); const r = f.apply(this, arguments); if (r && r.then) r.then(() => window.__G.push(n + '<' + Math.round(performance.now() - window.__t0))); return r; }; Object.assign(window[n], f); }; ['guardarFotoObra', 'subirAdjunto', 'fbAdjuntoGuardar', 'fbOtCampo'].forEach(w); } });
    await p.touchscreen.tap(d.x + d.width / 2, d.y + d.height / 2);
    await p.evaluate((a) => { window.__okT = 0; clearInterval(window.__okI); window.__okI = setInterval(() => { const s = document.querySelectorAll(a.T + ' .a3-slot')[a.i]; if (s && s.classList.contains('ok') && s.querySelector('img')) { window.__okT = performance.now(); clearInterval(window.__okI); } }, 30); }, { T, i });
    const ok = await p.waitForFunction(() => window.__okT > 0, null, { timeout: +(process.env.ESP||60000), polling: 100 }).then(() => true, () => false);
    if (process.env.DBG) console.log(await p.evaluate((a) => { const all = document.querySelectorAll(a.T); const s = document.querySelector(a.T + ' .a3-slot[data-a3i="' + a.i + '"]'); const t = all[0]; return JSON.stringify({ hijos: t && [...t.querySelectorAll('.a3, .a3-slot, .fl-caja, .nm-viejo, .fl-fila')].map((x) => x.className.slice(0, 30)).join(' / '), n: all.length, cls: s && s.className, img: !!(s && s.querySelector('img')), okT: window.__okT, I: !!window.__okI }); }, { T, i }));
    const r = await p.evaluate(() => ({ flash: window.__flash ? Math.round(window.__flash - window.__t0) : null, mini: Math.round(window.__okT - window.__t0), chg: Math.round((window.__chg || 0) - window.__t0), G: (window.__G || []).join(' '), cam: !!document.getElementById('emaCam') && document.getElementById('emaCam').offsetParent !== null, lt: window.__LT.slice() }));
    R.fotos.push({ i, vi: tVi, camAbre: tCam, destello: r.flash, miniatura: ok ? r.mini : 'no', llegaAlCampo: r.chg, pasos: r.G, camaraSigue: r.cam, largas: r.lt.map((x) => x[1]).join(',') });
    // cerrar la cámara si sigue
    if (r.cam) { await p.evaluate(() => { try { window.camaraApp && window.camaraApp.cerrar && window.camaraApp.cerrar(); } catch (e) {} }); }
    await p.waitForTimeout(2500);
  }
  await p.waitForTimeout(6000); R.fin = await p.evaluate((T) => { const t = document.querySelector(T); const ot = (window.ordenesTrabajo || []).find((o) => o.id === 'ot1') || {}; const f = ((ot.campo || {}).fotos) || {}; return { slots: t ? [...t.querySelectorAll('.a3-slot')].map((x) => x.className + '|' + x.innerHTML.slice(0, 80)) : 'sin tarjeta', fotos: Object.values(f).map((x) => (x.k || '') + ':' + (x.num || '') + ':' + (x.por || '') + (x.subiendo ? ':sub' : '')), filas: t ? [...t.querySelectorAll('.nm-viejo .fl-fila')].map((x) => x.className) : [], sub: t ? t.querySelectorAll('.a3-sub').length : -1, pend: window.__a204 ? window.__a204.estado().pendientes.length : -1, bandeja: window.__fotoBandeja && window.__fotoBandeja.cantidad && window.__fotoBandeja.cantidad() }; }, T);
  console.log(JSON.stringify(R, null, 1));
  await A.browser.close();
})();
