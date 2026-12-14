// medirTb.js — el tablero de Órdenes: tareas largas y perfil por paso (admin, todo prendido, datos grandes)
const P = require('path').join(__dirname, '../../pruebas/');
const { abrir } = require(P + 'h');
const fs = require('fs');
const cel = process.argv.includes('cel');
const CPU = +(process.env.CPU || 4);
const TODO = {};
['mtNuevo','rsObra','lgPleg','pisoReal','porPartes','ofPasos','tarjetas','nav','inicio','iaPro','guias','crew','sugerida','obraGps','camaraB','mov','supervisor'].forEach(k => TODO[k] = true);
for (let v = 145; v <= 213; v++) TODO['v' + v] = true;
(async () => {
  const datos = require(P + 'datosGrande').datosGrande({ factor: +(process.env.F || 1) });
  // órdenes de hoy y abiertas, como la oficina en la semana
  const db = datos.db; const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const ids = Object.keys(db.ordenesTrabajo); let k = 0;
  for (const id of ids.slice(0, +(process.env.HOY || 25))) { const o = db.ordenesTrabajo[id]; if (o.estado === 'Anulada') continue; o.fecha = hoy; o.estado = k % 3 ? 'En curso' : 'Emitida'; delete o.cierre; k++; }
  const A = await abrir(Object.assign({ sesion: process.env.QUIEN || 'admin', cel, datos, espera: 14000, https: true }, TODO, { antes: () => { window.__stubPorColeccion = true; window.__stubSoloCambios = true; } }));
  const p = A.page; if (!cel) await p.setViewportSize({ width: 1280, height: 860 });
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask' }); });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  const res = [];
  const paso = async (nombre, fn, seg) => {
    await p.evaluate(() => { window.__lt = []; });
    await cdp.send('Profiler.start');
    const t0 = Date.now(); let err = '';
    try { await fn(); } catch (e) { err = String(e.message || e).slice(0, 120); }
    const dt = Date.now() - t0;
    if (seg) await p.waitForTimeout(seg * 1000);
    const { profile } = await cdp.send('Profiler.stop');
    const lt = await p.evaluate(() => window.__lt.slice());
    // self time por función
    const by = {}; const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
    const dts = profile.timeDeltas; const cnt = {};
    profile.samples.forEach((id, i) => { cnt[id] = (cnt[id] || 0) + (dts[i] || 0); });
    for (const [id, us] of Object.entries(cnt)) { const n = nodes.get(+id); const cf = n.callFrame; if (/^\((idle|program|garbage collector)\)$/.test(cf.functionName)) { by[cf.functionName] = (by[cf.functionName] || 0) + us; continue; } const key = (cf.functionName || '(anon)') + ' :' + (cf.lineNumber + 1); by[key] = (by[key] || 0) + us; }
    const top = Object.entries(by).filter(([k]) => !/idle/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => Math.round(v / 1000) + 'ms ' + k);
    const r = { nombre, ms: dt, lt: lt.length, ltTot: lt.reduce((a, b) => a + b, 0), ltMax: Math.max(0, ...lt), err, top };
    res.push(r);
    console.log(`\n== ${nombre}: ${dt} ms · tareas largas ${r.lt} (total ${r.ltTot} ms, máx ${r.ltMax} ms) ${err ? '· ERROR ' + err : ''}`);
    top.forEach((x) => console.log('   ' + x));
    fs.writeFileSync(process.env.OUT || 'medirTb.json', JSON.stringify(res, null, 1));
  };
  const clic = (sel) => async () => { await p.waitForSelector(sel, { timeout: 15000 }); await p.click(sel); await p.waitForTimeout(400); };
  await paso('Inicio quieto 10 s', async () => {}, 10);
  await paso('Abrir Órdenes', async () => { await p.evaluate(() => window.mostrarVista('parte')); await p.waitForSelector('#otTablero .ot-tb-card, #otTablero [data-tbs]', { timeout: 30000 }); }, 2);
  await paso('Tablero quieto 15 s', async () => {}, 15);
  for (const t of ['revisar', 'prox', 'atras', 'cerr', 'anul', 'manana', 'obra']) {
    await paso('Subpestaña ' + t, async () => { const s = '#otTablero [data-tbs="' + t + '"]'; if (!(await p.$(s))) throw new Error('no está ' + t); await p.click(s); await p.waitForTimeout(300); }, 2);
  }
  await paso('Volver a Hoy', clic('#otTablero [data-tbs="obra"]'), 2);
  await paso('📸 Avance de la primera', async () => { await p.click('#otTablero [data-ota="avance"]'); await p.waitForTimeout(800); }, 2);
  await p.keyboard.press('Escape'); await p.evaluate(() => { const x = document.querySelector('#avOt [data-av="x"], #avOt .av-x, #avOt [aria-label="Cerrar"]'); x && x.click(); }); await p.waitForTimeout(800);
  await paso('✅ Cerrar (hoja de cierre)', async () => { await p.click('#otTablero [data-ota="cerrar"]'); await p.waitForTimeout(1000); }, 2);
  await p.evaluate(() => { const x = document.querySelector('#ct206Ov [aria-label="Cerrar"], #ct206Ov [data-ct="x"]'); x && x.click(); }); await p.waitForTimeout(800);
  await paso('Mover el mouse 10 s sobre el tablero', async () => { const t0 = Date.now(); while (Date.now() - t0 < 10000) { await p.mouse.move(200 + Math.random() * 800, 200 + Math.random() * 500, { steps: 3 }); await p.waitForTimeout(150); } }, 0);
  const cambiar = () => p.evaluate(() => { const d = JSON.parse(localStorage.getItem('stub.db')); const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const ids = Object.keys(d.ordenesTrabajo).filter((k) => d.ordenesTrabajo[k].fecha === hoy && d.ordenesTrabajo[k].estado !== 'Anulada'); const id = ids[(window.__ci = (window.__ci || 0) + 1) % ids.length];
    const o = d.ordenesTrabajo[id]; o.campo = o.campo || {}; o.campo.latido = Date.now(); localStorage.setItem('stub.db', JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: 'stub.db' })); });
  await paso('La cuadrilla cambia una orden cada 2 s (20 s)', async () => { for (let i = 0; i < 10; i++) { await cambiar(); await p.waitForTimeout(2000); } }, 0);
  await paso('Llenar orden (nueva)', async () => { await p.click('#otNuevaBtn'); await p.waitForTimeout(1500); }, 2);
  if (A.errores.length) console.log('\nERRORES de la página:', A.errores.slice(0, 15));
  await A.browser.close();
})();
