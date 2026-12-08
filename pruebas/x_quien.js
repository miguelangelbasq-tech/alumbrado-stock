// x_quien.js — quién llama a las funciones caras al cambiar de pantalla (admin, 250 obras)
process.env.CPU = process.env.CPU || '1';
const { abrir } = require('./h'); const { datos155 } = require('./datos155');
const OP = { mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true, leaflet: true };
for (let v = 145; v <= 205; v++) OP['v' + v] = true;
function datosM() { const d = datos155(); const { datosGrande } = require('./datosGrande'); const g = datosGrande(); ['avanceObras', 'movimientos', 'reservas', 'historialCalculos', 'planSemanal', 'historialEtapas', 'catalogoProductos', 'gastosObra', 'adjuntos', 'fotosObra', 'planosObra', 'mapaPuntos', 'herramientas', 'ordenesTrabajo'].forEach((c) => { d.db[c] = Object.assign({}, g.db[c] || {}, d.db[c] || {}); }); return d; }
(async () => {
  const A = await abrir(Object.assign({ datos: datosM(), sesion: process.env.ROL || 'admin', cel: !!process.env.CEL, espera: 12000 }, OP)); const p = A.page; await p.waitForTimeout(4000);
  await p.evaluate(() => {
    window.__Q = [];
    const env = (obj, nom, k) => { const o = obj && obj[k]; if (typeof o !== 'function' || o.__q) return; const n = function () { const t0 = performance.now(); try { return o.apply(this, arguments); } finally { const d = performance.now() - t0; if (d > 30) window.__Q.push(Math.round(d) + 'ms ' + nom + '.' + k + ' ← ' + (new Error().stack || '').split('\n').slice(2, 9).map((s) => s.trim().replace(/https?:\/\/[^)]*\//, '').slice(0, 70)).join(' < ')); } }; Object.assign(n, o); n.__q = 1; obj[k] = n; };
    const g = (o, nom) => o && Object.keys(o).forEach((k) => env(o, nom, k));
    g(window.__auditAvance, 'auditAvance'); g(window.__supervisor, 'supervisor'); g(window.__pedidoCompras, 'pedidoCompras'); g(window.__sugerida, 'sugerida'); g(window.__av2, 'av2'); g(window.__carpetas, 'carpetas'); g(window.__mapaControl, 'mapaControl'); g(window.__matAvance, 'matAvance'); g(window.__docObra, 'docObra'); g(window.__hecho, 'hecho'); g(window.__sinTarea, 'sinTarea');
    ['saldoObra', 'calcularAvanceEtapasPct', 'renderMapa', 'renderStockTabla', 'renderCatalogoTabla'].forEach((k) => env(window, 'w', k));
  });
  for (const v of (process.env.VISTAS || 'mapa,obras,stock,parte,avance,inicio').split(',')) {
    await p.evaluate(() => { window.__Q = []; });
    await p.evaluate((v) => mostrarVista(v), v); await p.waitForTimeout(3000);
    const q = await p.evaluate(() => window.__Q);
    console.log('=== ' + v + ' (' + q.length + ')'); const agg = new Map(); q.forEach((l) => { const k = l.replace(/^\d+ms /, ''); const m = +l.match(/^(\d+)/)[1]; const a = agg.get(k) || [0, 0]; a[0] += m; a[1]++; agg.set(k, a); });
    [...agg.entries()].sort((a, b) => b[1][0] - a[1][0]).slice(0, 12).forEach(([k, [m, n]]) => console.log('  ' + m + 'ms ×' + n + ' ' + k));
  }
  await A.browser.close();
})();
