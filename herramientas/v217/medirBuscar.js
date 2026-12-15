// medirBuscar.js — escribir en el buscador de Obras: tiempo por letra, tareas largas y perfil (admin, datos grandes)
const P = require('path').join(__dirname, '../../pruebas/');
const { abrir } = require(P + 'h');
const cel = process.argv.includes('cel');
const CPU = +(process.env.CPU || 4);
const TODO = {};
['mtNuevo','rsObra','lgPleg','pisoReal','porPartes','ofPasos','tarjetas','nav','inicio','iaPro','guias','crew','sugerida','obraGps','camaraB','mov','supervisor'].forEach(k => TODO[k] = true);
for (let v = 145; v <= 217; v++) TODO['v' + v] = true;
(async () => {
  const datos = require(P + 'datosGrande').datosGrande({});
  const A = await abrir(Object.assign({ sesion: 'admin', cel, datos, espera: 14000, https: true }, TODO, { antes: () => { window.__stubPorColeccion = true; window.__stubSoloCambios = true; } }));
  const p = A.page; if (!cel) await p.setViewportSize({ width: 1280, height: 860 });
  await p.evaluate(() => mostrarVista('obras')); await p.waitForTimeout(3000);
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await p.evaluate(() => { window.__lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask' }); });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await p.click('#lgBuscar'); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__lt = []; window.__mov = 0; const y0 = () => { const q = document.getElementById('lgBuscar'); return q ? Math.round(q.getBoundingClientRect().top) : -1; }; let last = y0(); window.__nuevoInput = 0; const q0 = document.getElementById('lgBuscar'); window.__q0 = q0; (function f() { const y = y0(); if (y !== last) { window.__mov++; last = y; } requestAnimationFrame(f); })(); });
  await cdp.send('Profiler.start');
  const tiempos = [];
  for (const ch of 'Agustin') {
    const t0 = Date.now();
    await p.keyboard.type(ch);
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
    tiempos.push(Date.now() - t0);
  }
  await p.waitForTimeout(1500);
  const { profile } = await cdp.send('Profiler.stop');
  const r = await p.evaluate(() => ({ lt: window.__lt.slice(), mov: window.__mov, mismo: document.getElementById('lgBuscar') === window.__q0, val: (document.getElementById('lgBuscar') || {}).value, foco: document.activeElement && document.activeElement.id, cards: document.querySelectorAll('#obrasApp .lg-card').length }));
  const by = {}; const nodes = new Map(profile.nodes.map((n) => [n.id, n])); const cnt = {};
  profile.samples.forEach((id, i) => { cnt[id] = (cnt[id] || 0) + (profile.timeDeltas[i] || 0); });
  for (const [id, us] of Object.entries(cnt)) { const cf = nodes.get(+id).callFrame; if (/idle/.test(cf.functionName)) continue; const k = (cf.functionName || '(anon)') + ' :' + (cf.lineNumber + 1); by[k] = (by[k] || 0) + us; }
  console.log('ms por letra', tiempos.join(' '), '· total', tiempos.reduce((a, b) => a + b, 0));
  console.log('tareas largas', r.lt.length, 'total', r.lt.reduce((a, b) => a + b, 0), 'máx', Math.max(0, ...r.lt));
  console.log('el buscador se movió', r.mov, 'veces · mismo input', r.mismo, '· valor', r.val, '· foco', r.foco, '· tarjetas', r.cards);
  console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => Math.round(v / 1000) + 'ms ' + k).join('\n'));
  try { await A.browser.close(); } catch (e) { } process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
