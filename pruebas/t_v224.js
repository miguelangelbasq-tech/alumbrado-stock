// v224 · Cargar precios: solo las 🟢 tildadas (las 🟡 para revisar) y varios proveedores separados (uno por vez).
// Uso: APP=index.html node t_v224.js [cel]   (SOLO=0..3)   · las planillas: pruebas/v224 (armar_planillas.py)
const path = require('path');
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
const URL_IA = 'https://ema-ia.mdiaz-60f.workers.dev/ia';
const PL = (n) => path.join(__dirname, 'v224', n);
const PL3 = (n) => path.join(__dirname, 'v223', n);
function datos() {
  const d = baseDatos();
  d.db.movimientos = {};
  d.db.catalogoProductos = { 3017: { codigo: 3017, costo: 90, costoFecha: '2020-01-01', costoTs: 1, editadoTs: 1 } };
  return d;
}
const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { await p.waitForTimeout(150); if (await p.evaluate(fn)) return true; } return false; };
async function sesion(op) {
  const A = await abrir(Object.assign({ sesion: 'admin', datos: datos(), cel, espera: 4000, https: true, iaPro: true, v191: true, v199: true, v223: true, v224: true }, op || {})), p = A.page;
  p.on('dialog', (x) => x.accept());
  const pedidos = [], guion = [];
  await p.route(URL_IA, async (rt) => {
    let b = null; try { b = JSON.parse(rt.request().postData() || 'null'); } catch (e) { }
    pedidos.push(b);
    const x = guion.shift();
    return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text: JSON.stringify(x || { legible: false, motivo: 'nada' }) }], stop_reason: 'end_turn', ema: { costoUsd: 0.01, modelo: b.model, version: 'v4-ia' } }) });
  });
  const errores = [];
  p.on('pageerror', (e) => errores.push(String(e)));
  return { A, p, pedidos, guion, errores };
}
const abrirPrecios = async (p) => { await p.evaluate(() => window.__v135.irStock('precios')); await p.waitForTimeout(500); await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(400); };
const est = (p) => p.evaluate(() => { const e = window.__remitoFoto.estado(); return { prov: e.datos && e.datos.proveedor, mon: e.datos && e.datos.moneda, filas: (e.filas || []).map((f) => ({ cod: String(f.cod), g: f.grado, usa: !!f.usa, pr: f.precio })) }; });
const guardar = async (p) => { await p.click('#rfOv [data-rf="sip"]'); await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'), 60); await p.waitForTimeout(300); };

(async () => {
  const c = prueba('v224' + (cel ? ' cel' : ''));
  if (!SOLO || SOLO === '0' || SOLO === '1') {
    const { A, p, pedidos, errores } = await sesion();
    // ====== 0) varios proveedores en una columna; solo las 🟢 tildadas
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL('varios.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const chips = await p.evaluate(() => [...document.querySelectorAll('#rfOv [data-rf="p224"]')].map((b) => b.textContent.trim()));
    c(chips.length === 2 && /Electro Norte · 2/.test(chips.join('|')) && /Richetta · 3/.test(chips.join('|')), 'distingue los 2 proveedores (sin el renglón que no es del pañol) · ' + JSON.stringify(chips));
    let e = await est(p);
    c(pedidos.length === 0, 'la planilla con títulos no gasta la IA');
    c(e.mon === 'ARS', 'en pesos aunque otra columna diga USD · ' + e.mon);
    c(e.prov === 'Richetta' && e.filas.length === 3, 'arranca con Richetta (el de más renglones), solo sus renglones · ' + e.prov + ' · ' + e.filas.length);
    const sec = await p.evaluate(() => [...document.querySelectorAll('#rfFilas details.rf224')].map((d) => ({ c: d.className, open: d.open, n: d.querySelectorAll('.rf-ren').length })));
    c(sec.length >= 1 && sec.every((s) => s.n > 0), 'renglones agrupados por color · ' + JSON.stringify(sec));
    const alls = e.filas;
    c(alls.filter((f) => f.g === 'v').every((f) => f.usa) && alls.filter((f) => f.g !== 'v').every((f) => !f.usa), 'las 🟢 vienen tildadas y las otras no · ' + JSON.stringify(alls));
    await guardar(p);
    let D = await p.evaluate(() => window.__stubDB());
    let cat = D.catalogoProductos || {};
    c(cat[3017] && cat[3017].costo === 130 && /Richetta/.test(cat[3017].costoFuente || ''), 'guarda los precios de Richetta con su fuente · ' + (cat[3017] && cat[3017].costo) + ' · ' + (cat[3017] && cat[3017].costoFuente));
    const sig = await p.evaluate(() => { const b = document.querySelector('#rfOv .v7-acc [data-rf="p224"]'); return b ? b.textContent : ''; });
    c(/Seguir con Electro Norte \(2\)/.test(sig), '«Seguir con Electro Norte (2)» · ' + sig);
    await p.click('#rfOv .v7-acc [data-rf="p224"]');
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    e = await est(p);
    const amar = e.filas.filter((f) => f.g !== 'v');
    c(e.prov === 'Electro Norte' && e.filas.length === 2 && amar.length === 1 && !amar[0].usa, 'Electro Norte: el cable 🟡 queda sin tildar · ' + JSON.stringify(e));
    const ch2 = await p.evaluate(() => [...document.querySelectorAll('#rfOv .rf224-provs [data-rf="p224"]')].map((b) => b.textContent.trim()));
    c(/✓ Richetta/.test(ch2.join('|')), 'Richetta marcada como lista · ' + JSON.stringify(ch2));
    // Tildar todas las 🟡
    await p.click('#rfOv [data-rf="t224"][data-g="a"][data-on="1"]'); await p.waitForTimeout(200);
    e = await est(p);
    const res = await p.evaluate(() => document.getElementById('rfRes').textContent);
    c(e.filas.every((f) => f.usa) && /2 precios/.test(res), '«Tildar todas las 🟡» las suma · ' + res);
    await p.click('#rfOv [data-rf="t224"][data-g="a"][data-on="0"]'); await p.waitForTimeout(200);
    await guardar(p);
    D = await p.evaluate(() => window.__stubDB()); cat = D.catalogoProductos || {};
    c(cat[3017].costo === 120 && /Electro Norte/.test(cat[3017].costoFuente) && !(cat[1028] && cat[1028].costo), 'Electro Norte: sube el 🟢 y no el 🟡 · ' + JSON.stringify({ f: cat[3017].costo, cable: cat[1028] && cat[1028].costo }));
    const fin = await p.evaluate(() => document.querySelector('#rfOv').textContent);
    c(/Listos los 2 proveedores/.test(fin), 'al terminar: «Listos los 2 proveedores»');
    const res2 = Object.values(D.adjuntos || {}).filter((a) => a.tipo === 'remitoRes').map((a) => a.proveedor).sort();
    c(JSON.stringify(res2) === '["Electro Norte","Richetta"]', 'dos cargas en «Listas y remitos cargados» · ' + JSON.stringify(res2));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // ====== 1) una hoja por proveedor
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL('por_hoja.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const ch3 = await p.evaluate(() => [...document.querySelectorAll('#rfOv .rf224-provs [data-rf="p224"]')].map((b) => b.textContent.trim()));
    c(ch3.length === 2 && /Electro Norte/.test(ch3.join()) && /Richetta/.test(ch3.join()), 'una hoja por proveedor: los separa · ' + JSON.stringify(ch3));
    await p.click('#rfOv .rf224-provs [data-rf="p224"][data-p="1"]'); await p.waitForTimeout(300);
    e = await est(p);
    c(e.filas.length === 1 && e.prov, 'tocar el otro chip cambia de proveedor · ' + e.prov);
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // una sola hoja / un solo proveedor: como antes (lista.xlsx de la v223)
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL3('lista.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const un = await p.evaluate(() => ({ chips: document.querySelectorAll('#rfOv .rf224-provs').length, n: document.querySelectorAll('#rfFilas .rf-ren').length }));
    c(un.chips === 0 && un.n === 3, 'un solo proveedor: sin chips, los 3 renglones · ' + JSON.stringify(un));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    c(errores.length === 0, 'sin errores en la página ' + errores.slice(0, 2).join(' | '));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '2') {
    const { A, p, pedidos, guion } = await sesion();
    // ====== 2) la IA marca el proveedor de cada renglón (foto de una lista con dos proveedores)
    await abrirPrecios(p);
    guion.push({ legible: true, motivo: '', proveedor: '', numero: '', fecha: null, moneda: 'ARS', preciosConIva: false, ivaPct: null, renglones: [
      { desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: null, un: 'u', precio: 140, proveedor: 'Electro Norte' },
      { desc: 'Portafusible tabaquera 10 x 38 mm', cant: null, un: 'u', precio: 970, proveedor: 'Richetta' }] });
    await p.setInputFiles('#rfFotoGal', path.join(__dirname, 'foto.jpg'));
    await esperar(p, () => !!document.querySelector('#rfFilas'), 60);
    const sys = (((pedidos[0] || {}).system || [])[0] || {}).text || '';
    const ch = await p.evaluate(() => [...document.querySelectorAll('#rfOv .rf224-provs [data-rf="p224"]')].length);
    c(/VARIOS proveedores/.test(sys) && ch === 2, 'la IA sabe marcar el proveedor y la app los separa · ' + ch);
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // ====== entrada (remito): nunca se separa ni se destilda nada
    await p.evaluate(() => { window.__remitoFoto.abrir('entrada'); }); await p.waitForTimeout(300);
    guion.push({ legible: true, motivo: '', proveedor: 'Electro Norte', numero: '0001-9', fecha: null, moneda: 'ARS', preciosConIva: false, ivaPct: null, renglones: [
      { desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 5, un: 'u', precio: 140, proveedor: 'Electro Norte' },
      { desc: 'Portafusible tabaquera 10 x 38 mm', cant: 2, un: 'u', precio: 970, proveedor: 'Otro' }] });
    await p.setInputFiles('#rfFotoGal', path.join(__dirname, 'foto.jpg'));
    await esperar(p, () => !!document.querySelector('#rfFilas, #rfCartel'), 60);
    const en = await p.evaluate(() => ({ chips: document.querySelectorAll('#rfOv .rf224-provs').length, n: window.__remitoFoto.estado().filas.length }));
    c(en.chips === 0 && en.n === 2, 'la entrada de un remito no se separa · ' + JSON.stringify(en));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '3') {
    // ====== 3) __v224No: como la v223
    const { A, p } = await sesion({ v224: false });
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL('varios.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const v = await p.evaluate(() => ({ chips: document.querySelectorAll('#rfOv .rf224-provs').length, det: document.querySelectorAll('#rfFilas details').length, n: window.__remitoFoto.estado().filas.length, usa: window.__remitoFoto.estado().filas.filter((f) => f.usa).length }));
    c(v.chips === 0 && v.det === 0 && v.n === 5 && v.usa === 5, '__v224No: todo junto y todo tildado, como antes · ' + JSON.stringify(v));
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.log('ERROR', e); process.exit(1); });
