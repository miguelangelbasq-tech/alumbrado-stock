// medir_nav.js — la cuadrilla moviéndose entre pantallas (celu, CPU frenada): del toque al cuadro dibujado y tareas largas.
// Uso: APP=… [CPU=4] [GRANDE=1] [PERFIL=1] [HASTA=202] node medir_nav.js
process.env.CPU = process.env.CPU || '4';
const { abrir } = require('./h');
const { datos147 } = require('./datos147');
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= +(process.env.HASTA || 202); v++) OP['v' + v] = true;
const GRANDE = !!process.env.GRANDE;
function datosM() { const d = datos147(); if (!GRANDE) return d; const { datosGrande } = require('./datosGrande'); const g = datosGrande(); ['avanceObras', 'movimientos', 'reservas', 'historialCalculos', 'planSemanal', 'historialEtapas', 'catalogoProductos', 'gastosObra', 'adjuntos', 'fotosObra', 'planosObra', 'mapaPuntos', 'herramientas'].forEach((c) => { d.db[c] = Object.assign({}, g.db[c] || {}, d.db[c] || {}); }); Object.entries(g.db.ordenesTrabajo || {}).forEach(([k, o]) => { if (!d.db.ordenesTrabajo[k] && !(o.personalNombres || []).includes('juan perez')) d.db.ordenesTrabajo[k] = o; }); return d; }
const prep = () => {
  window.__stubPorColeccion = true;
  window.__LT = []; window.__T0 = 0;
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push([e.startTime, e.duration]))).observe({ entryTypes: ['longtask'] }); } catch (e) { }
  window.addEventListener('error', (e) => (window.__ERR = window.__ERR || []).push(String(e.message)));
};
(async () => {
  const A = await abrir(Object.assign({ datos: datosM(), sesion: 'juan', cel: true, espera: 9000, antes: prep }, OP));
  const p = A.page, ev = (f, a) => p.evaluate(f, a);
  await p.waitForTimeout(5000);
  const cdp = p.__cdp;
  const pasos = [
    ['barra puntos', '#navN1 [data-n1="puntos"]'], ['barra hoy', '#navN1 [data-n1="hoy"]'], ['barra galeria', '#navN1 [data-n1="galeria"]'], ['barra hoy', '#navN1 [data-n1="hoy"]'],
    ['barra perfil', '#navN1 [data-n1="perfil"]'], ['barra hoy', '#navN1 [data-n1="hoy"]'], ['barra mapa', '#navN1 [data-n1="mapa"]'], ['barra hoy', '#navN1 [data-n1="hoy"]'],
    ['menú', '#btnMenu'], ['menú: mis tareas', '#menuLateral [data-vista="mistareas"]'], ['barra hoy', '#navN1 [data-n1="hoy"]'],
    ['hoy: la orden', '#cdApp [data-cd="orden"], #cdApp [data-cdir="orden"]'], ['atrás', 'BACK'], ['hoy: modo obra', '#cdApp [data-cd="obra"], #cdApp [data-cdir="obra"]'], ['atrás', 'BACK'],
  ];
  let perf = null;
  if (process.env.PERF) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); perf = await ev(() => performance.now()); }
  const out = [];
  for (const [nom, sel] of pasos) {
    await ev(() => { window.__LT = []; });
    if (process.env.PASO) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
    const t0 = await ev(() => performance.now());
    if (sel === 'BACK') await p.goBack().catch(() => {});
    else {
      const b = await p.locator(sel).first().boundingBox().catch(() => null);
      if (!b) { if (process.env.PASO) await cdp.send('Profiler.stop'); out.push(nom + ': NO ESTÁ (' + sel + ')'); continue; }
      await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    }
    // del toque al primer cuadro dibujado (doble rAF) y hasta que la página queda quieta 600 ms
    const r = await ev(async (t0) => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const f = performance.now() - t0; await new Promise((r) => setTimeout(r, 2500)); const lt = window.__LT.filter(([s]) => s >= t0 - 5); return { f: Math.round(f), n: lt.length, tot: Math.round(lt.reduce((a, x) => a + x[1], 0)), max: Math.round(Math.max(0, ...lt.map((x) => x[1]))) }; }, t0);
    if (process.env.PASO) { const { profile } = await cdp.send('Profiler.stop'); const byId = new Map(profile.nodes.map((n) => [n.id, n])); const par = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => par.set(c, n.id))); const incl = new Map(), self = new Map(); const nm = (n) => (n.callFrame.functionName || '(anón)') + ':' + (n.callFrame.lineNumber + 1);
      profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] || 0) / 1000; const n0 = byId.get(id); if (/^\((idle|program)\)$/.test(n0.callFrame.functionName)) return; self.set(nm(n0), (self.get(nm(n0)) || 0) + dt); const vis = new Set(); let x = id; while (x != null) { const nn = byId.get(x); const k = nm(nn); if (nn.callFrame.url && !vis.has(k)) { vis.add(k); incl.set(k, (incl.get(k) || 0) + dt); } x = par.get(x); } });
      out.push('  [incl] ' + [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOPN||14)).map(([k, v]) => Math.round(v) + ' ' + k).join(' | '));
      { const NAT = /^(querySelectorAll|querySelector|getBoundingClientRect|getComputedStyle|closest|matches|scrollTo|pushState|\(garbage collector\))$/; const qc = new Map();
        profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] || 0) / 1000; const n0 = byId.get(id); if (!NAT.test(n0.callFrame.functionName) && n0.callFrame.url) return; if (/^\((idle|program)\)$/.test(n0.callFrame.functionName)) return; let x = par.get(id); while (x != null && !byId.get(x).callFrame.url) x = par.get(x); const k = n0.callFrame.functionName + '<-' + (x != null ? nm(byId.get(x)) : '?'); qc.set(k, (qc.get(k) || 0) + dt); });
        (global.__QC = global.__QC || new Map()); qc.forEach((v, k) => global.__QC.set(k, (global.__QC.get(k) || 0) + v)); }
      out.push('  [self] ' + [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')); }
    out.push(nom.padEnd(18) + ' cuadro ' + String(r.f).padStart(5) + ' ms · largas ' + r.n + ' = ' + r.tot + ' ms (máx ' + r.max + ')');
  }
  // quieta 15 s en Hoy
  await ev(() => { window.__LT = []; }); const q0 = await ev(() => performance.now()); await p.waitForTimeout(15000);
  const q = await ev((q0) => { const lt = window.__LT.filter(([s]) => s >= q0); return { n: lt.length, tot: Math.round(lt.reduce((a, x) => a + x[1], 0)), max: Math.round(Math.max(0, ...lt.map((x) => x[1]))) }; }, q0);
  out.push('quieta 15 s en Hoy: largas ' + q.n + ' = ' + q.tot + ' ms (máx ' + q.max + ')');
  console.log(out.join('\n'));
  if (global.__QC) { console.log('\nNATIVO POR QUIÉN LO LLAMA (todo el recorrido):'); [...global.__QC.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([k, v]) => console.log(String(Math.round(v)).padStart(6) + '  ' + k)); }
  if (perf != null) {
    const { profile } = await cdp.send('Profiler.stop');
    const byId = new Map(profile.nodes.map((n) => [n.id, n])); const self = new Map(); const incl = new Map(); const par = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => par.set(c, n.id)));
    const nom = (n) => (n.callFrame.functionName || '(anón)') + ':' + (n.callFrame.lineNumber + 1) + ':' + (n.callFrame.columnNumber + 1);
    profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] || 0) / 1000; const n = byId.get(id); if (/^\((idle|program)\)$/.test(n.callFrame.functionName)) return; self.set(nom(n), (self.get(nom(n)) || 0) + dt); const vis = new Set(); let x = id; while (x != null) { const nn = byId.get(x); const k = nom(nn); if (nn.callFrame.url && !vis.has(k)) { vis.add(k); incl.set(k, (incl.get(k) || 0) + dt); } x = par.get(x); } });
    console.log('\nPROPIO:'); [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(String(Math.round(v)).padStart(6) + '  ' + k));
    console.log('\nINCLUIDO:'); [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50).forEach(([k, v]) => console.log(String(Math.round(v)).padStart(6) + '  ' + k));
  }
  console.log('errores', JSON.stringify(((await ev(() => window.__ERR || [])).concat(A.errores)).slice(0, 5)));
  await A.browser.close();
})();
