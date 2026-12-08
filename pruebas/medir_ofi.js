// medir_ofi.js — Oficina / Administración / Dirección moviéndose por la app (CPU frenada, 250 obras): del toque al cuadro y tareas largas.
// Uso: APP=… [ROL=admin|lucia|dir] [CEL=1] [CPU=4] [GRANDE=1] [PASO=1] [HASTA=204] node medir_ofi.js
process.env.CPU = process.env.CPU || '4';
const { abrir } = require('./h');
const { datos155 } = require('./datos155');
const OP = { mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true, leaflet: true };
for (let v = 145; v <= +(process.env.HASTA || 204); v++) OP['v' + v] = true;
const GRANDE = process.env.GRANDE !== '0';
function datosM() { const d = datos155(); if (!GRANDE) return d; const { datosGrande } = require('./datosGrande'); const g = datosGrande(); ['avanceObras', 'movimientos', 'reservas', 'historialCalculos', 'planSemanal', 'historialEtapas', 'catalogoProductos', 'gastosObra', 'adjuntos', 'fotosObra', 'planosObra', 'mapaPuntos', 'herramientas', 'ordenesTrabajo'].forEach((c) => { d.db[c] = Object.assign({}, g.db[c] || {}, d.db[c] || {}); }); return d; }
const prep = () => {
  window.__stubPorColeccion = true; window.__LT = [];
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT.push([e.startTime, e.duration]))).observe({ entryTypes: ['longtask'] }); } catch (e) { }
  window.addEventListener('error', (e) => (window.__ERR = window.__ERR || []).push(String(e.message)));
};
const ROL = process.env.ROL || 'admin', CEL = !!process.env.CEL;
(async () => {
  const t00 = Date.now();
  const A = await abrir(Object.assign({ datos: datosM(), sesion: ROL, cel: CEL, espera: 12000, antes: prep }, OP));
  const p = A.page, ev = (f, a) => p.evaluate(f, a);
  const ini = await ev(() => ({ lt: Math.round(window.__LT.reduce((a, x) => a + x[1], 0)), n: window.__LT.length, nodos: document.getElementsByTagName('*').length }));
  await p.waitForTimeout(4000);
  const cdp = p.__cdp;
  const M = (v) => [['menú', '#btnMenu:visible, #ini186 [data-dr="menu"]:visible'], ['→ ' + v, '#menuLateral [data-vista="' + v + '"]']];
  const vistas = (process.env.VISTAS || (ROL === 'dir' ? 'obras,avance,mapa,informe,produccion,inicio' : 'obras,parte,stock,avance,mapa,produccion,gastos,inicio')).split(',');
  const pasos = [];
  vistas.forEach((v) => pasos.push(...M(v)));
  const out = ['inicio: largas ' + ini.n + ' = ' + ini.lt + ' ms · elementos ' + ini.nodos + ' · ' + Math.round((Date.now() - t00) / 1000) + ' s'];
  const tot = { f: 0, lt: 0 };
  for (const [nom, sel] of pasos) {
    await ev(() => { window.__LT = []; });
    if (process.env.PASO) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start'); }
    const t0 = await ev(() => performance.now());
    const loc = p.locator(sel).first();
    await loc.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    const b = await loc.boundingBox().catch(() => null);
    if (!b) { if (process.env.PASO) await cdp.send('Profiler.stop'); out.push(nom + ': NO ESTÁ'); continue; }
    if (CEL) await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    const r = await ev(async (t0) => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const f = performance.now() - t0; await new Promise((r) => setTimeout(r, 2500)); const lt = window.__LT.filter(([s]) => s >= t0 - 5); return { f: Math.round(f), n: lt.length, tot: Math.round(lt.reduce((a, x) => a + x[1], 0)), max: Math.round(Math.max(0, ...lt.map((x) => x[1]))) }; }, t0);
    if (process.env.PASO) { const { profile } = await cdp.send('Profiler.stop'); const byId = new Map(profile.nodes.map((n) => [n.id, n])); const par = new Map(); profile.nodes.forEach((n) => (n.children || []).forEach((c) => par.set(c, n.id))); const incl = new Map(); const nm = (n) => (n.callFrame.functionName || '(anón)') + ':' + (n.callFrame.lineNumber + 1);
      profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] || 0) / 1000; const n0 = byId.get(id); if (/^\((idle|program)\)$/.test(n0.callFrame.functionName)) return; const vis = new Set(); let x = id; while (x != null) { const nn = byId.get(x); const k = nm(nn); if (nn.callFrame.url && !vis.has(k)) { vis.add(k); incl.set(k, (incl.get(k) || 0) + dt); } x = par.get(x); } });
      if (process.env.CADENA) { // la cadena más pesada: desde la raíz, el hijo con más tiempo incluido
        const inc = new Map(); profile.samples.forEach((id, i) => { const dt = (profile.timeDeltas[i] || 0) / 1000; let x = id; while (x != null) { inc.set(x, (inc.get(x) || 0) + dt); x = par.get(x); } });
        let cur = profile.nodes[0].id, cad = []; for (let k = 0; k < 60; k++) { const kids = (byId.get(cur).children || []).filter((c) => !/^\((idle|program|garbage)/.test(byId.get(c).callFrame.functionName)); if (!kids.length) break; kids.sort((a, b) => (inc.get(b) || 0) - (inc.get(a) || 0)); cur = kids[0]; const nn = byId.get(cur); if ((inc.get(cur) || 0) < 150) break; cad.push(Math.round(inc.get(cur)) + ' ' + nm(nn) + ':' + (nn.callFrame.columnNumber + 1)); }
        out.push('  [cadena] ' + cad.join(' > ')); }
      out.push('  [incl] ' + [...incl.entries()].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOPN || 14)).map(([k, v]) => Math.round(v) + ' ' + k).join(' | ')); }
    tot.f += r.f; tot.lt += r.tot;
    out.push(nom.padEnd(16) + ' cuadro ' + String(r.f).padStart(5) + ' ms · largas ' + r.n + ' = ' + r.tot + ' ms (máx ' + r.max + ')');
  }
  out.push('TOTAL cuadros ' + tot.f + ' ms · largas ' + tot.lt + ' ms');
  await ev(() => { window.__LT = []; }); const q0 = await ev(() => performance.now()); await p.waitForTimeout(15000);
  const q = await ev((q0) => { const lt = window.__LT.filter(([s]) => s >= q0); return { n: lt.length, tot: Math.round(lt.reduce((a, x) => a + x[1], 0)), max: Math.round(Math.max(0, ...lt.map((x) => x[1]))) }; }, q0);
  out.push('quieta 15 s en Inicio: largas ' + q.n + ' = ' + q.tot + ' ms (máx ' + q.max + ')');
  console.log(out.join('\n'));
  console.log('errores', JSON.stringify(((await ev(() => window.__ERR || [])).concat(A.errores)).slice(0, 5)));
  await A.browser.close();
})();
