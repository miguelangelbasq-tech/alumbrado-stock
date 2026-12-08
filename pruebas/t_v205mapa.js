// v205 · el Mapa con 250 obras: las etiquetas con los nombres quedan en el mismo lugar que antes y se dibujan mucho más rápido.
process.env.CPU = process.env.CPU || '4';
const { abrir, prueba } = require('./h'); const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
function datosM() { const d = datos155(); const { datosGrande } = require('./datosGrande'); const g = datosGrande(); ['avanceObras', 'ordenesTrabajo', 'historialCalculos'].forEach((c) => { d.db[c] = Object.assign({}, g.db[c] || {}, d.db[c] || {}); }); return d; }
(async () => {
  const c = prueba('v205mapa' + (cel ? ' cel' : ''));
  const OP = { nav: true, inicio: true, https: true, leaflet: true, cel, ofPasos: true }; for (let v = 145; v <= 205; v++) OP['v' + v] = true;
  const res = {};
  for (const viejo of [false, true]) {
    const op = Object.assign({ datos: datosM(), sesion: 'admin', espera: 12000 }, OP); if (viejo) op.v205 = false;
    const A = await abrir(op), p = A.page; await p.waitForTimeout(3000);
    const t0 = Date.now(); await p.evaluate(() => mostrarVista('mapa')); const ms = Date.now() - t0; await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const l = [...document.querySelectorAll('.leaflet-tooltip.mapa-etiqueta')]; return { n: l.length, pos: l.slice(0, 40).map((e) => { const b = e.getBoundingClientRect(); return [e.textContent.trim(), Math.round(b.left), Math.round(b.top), Math.round(b.width)]; }) }; });
    res[viejo ? 'antes' : 'ahora'] = { ms, ...r };
    c(r.n > 100, (viejo ? '[antes] ' : '') + 'el Mapa muestra los nombres de las obras: ' + r.n + ' · ' + ms + ' ms');
    // volver a dibujar (cambia la selección) también queda bien
    { await p.evaluate(() => { mapaFirmaObras = ''; renderMapaObras(); }); await p.waitForTimeout(4000); const r2 = await p.evaluate(() => document.querySelectorAll('.leaflet-tooltip.mapa-etiqueta').length); c(r2 === r.n, (viejo ? '[antes] ' : '') + 'redibujar el Mapa deja las mismas etiquetas: ' + r2); }
    c(!(A.errores || []).length, 'sin errores ' + (A.errores || []).slice(0, 2).join(' | '));
    await A.browser.close();
  }
  const a = res.antes.pos, b = res.ahora.pos; const dif = b.filter((x, i) => !a[i] || a[i][0] !== x[0] || Math.abs(a[i][1] - x[1]) > 1 || Math.abs(a[i][2] - x[2]) > 1);
  c(dif.length === 0, 'las etiquetas quedan exactamente en el mismo lugar que antes (' + b.length + ' comparadas) ' + JSON.stringify(dif.slice(0, 2)));
  c(res.ahora.ms < res.antes.ms * 0.5, 'abrir el Mapa: ' + res.antes.ms + ' ms → ' + res.ahora.ms + ' ms');
  c.fin();
})();
