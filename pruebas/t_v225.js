// v225 · Precio por unidad o total: cada renglón de «Solo precios» dice si la lista da el precio por cada m / kg / Un.
// o el total de N, con la cuenta a la vista y un aviso si parece el otro caso.
// Uso: APP=index.html node t_v225.js [cel]   (SOLO=0..2)   · las planillas: pruebas/v225 (armar_planillas.py)
const path = require('path');
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
const URL_IA = 'https://ema-ia.mdiaz-60f.workers.dev/ia';
const PL = (n) => path.join(__dirname, 'v225', n);
function datos() {
  const d = baseDatos();
  d.db.movimientos = {};
  d.db.catalogoProductos = { 3017: { codigo: 3017, costo: 90, costoFecha: '2020-01-01', costoTs: 1, editadoTs: 1 } };
  return d;
}
const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { await p.waitForTimeout(150); if (await p.evaluate(fn)) return true; } return false; };
async function sesion(op) {
  const A = await abrir(Object.assign({ sesion: 'admin', datos: datos(), cel, espera: 4000, https: true, iaPro: true, v191: true, v199: true, v223: true, v224: true, v225: true }, op || {})), p = A.page;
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
const filas = (p) => p.evaluate(() => window.__remitoFoto.estado().filas.map((f) => ({ cod: String(f.cod), pes: f.pes, pq: f.pq, pr: f.precio, usa: !!f.usa })));
const idx = (p, cod) => p.evaluate((c) => window.__remitoFoto.estado().filas.findIndex((f) => String(f.cod) === c), cod);
const abrirTodo = (p) => p.evaluate(() => document.querySelectorAll('#rfFilas details').forEach((d) => (d.open = true)));

(async () => {
  const c = prueba('v225' + (cel ? ' cel' : ''));
  if (!SOLO || SOLO === '0') {
    const { A, p, pedidos, errores } = await sesion();
    // ====== 0) planilla con «Importe total» y «Cantidad»: total → por unidad
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL('totales.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    await abrirTodo(p);
    let f = await filas(p);
    const fu = f.find((x) => x.cod === '3017'), pf = f.find((x) => x.cod === '3053');
    c(pedidos.length === 0 && fu && fu.pes === 't' && fu.pq === 20 && fu.pr === 120, 'Importe total de 20 u → $ 120 por unidad · ' + JSON.stringify(fu));
    c(pf && pf.pr === 950.5, 'el portafusible: 3802 / 4 = 950,50 · ' + JSON.stringify(pf));
    const i0 = await idx(p, '3017');
    const ui = await p.evaluate((i) => {
      const sel = document.querySelector('#rfFilas [data-rf="pes"][data-i="' + i + '"]');
      const q = document.querySelector('#rfFilas [data-rf="pq"][data-i="' + i + '"]');
      const r = document.querySelector('#rfFilas [data-rf225r="' + i + '"]');
      const b = sel ? sel.getBoundingClientRect() : null;
      return { sel: sel && sel.value, q: q && q.value, r: r && r.textContent, alto: b && b.height, ancho: document.documentElement.scrollWidth <= window.innerWidth + 1 };
    }, i0);
    c(ui.sel === 't' && ui.q === '20' && /\$ 120,00 por u/.test(ui.r), 'el renglón dice «total de 20 u = $ 120,00 por u» · ' + JSON.stringify(ui));
    c(!cel || (ui.alto >= 44 && ui.ancho), 'en el celu se toca bien y sin scroll de costado');
    // cambiar la cantidad del total en vivo
    await p.fill('#rfFilas [data-rf="pq"][data-i="' + i0 + '"]', '10'); await p.waitForTimeout(200);
    f = await filas(p);
    const pv = await p.evaluate((i) => document.querySelector('#rfFilas [data-rf="precio"][data-i="' + i + '"]').value, i0);
    c(f[i0].pr === 240 && pv === '240', 'cantidad 10 → $ 240 por unidad (y el precio de abajo) · ' + f[i0].pr + ' · ' + pv);
    // pasar a «por cada»
    await p.fill('#rfFilas [data-rf="pq"][data-i="' + i0 + '"]', '20'); await p.waitForTimeout(200);
    await p.selectOption('#rfFilas [data-rf="pes"][data-i="' + i0 + '"]', 'u'); await p.waitForTimeout(300);
    f = await filas(p);
    const op = await p.evaluate(() => [...document.querySelectorAll('#rfFilas details.rf224')].map((d) => d.open));
    c(f[i0].pes === 'u' && f[i0].pr === 2400 && op.every(Boolean), '«por cada u» = $ 2.400 y los grupos quedan abiertos · ' + f[i0].pr);
    const sug = await p.evaluate((i) => { const b = document.querySelector('#rfFilas [data-rf="pes225"][data-i="' + i + '"]'); return b ? b.closest('p').textContent : ''; }, i0);
    c(/Antes costaba/.test(sug) && /total de 20 u/.test(sug), 'avisa que parece el total (antes costaba $ 90) · ' + sug.slice(0, 110));
    await p.selectOption('#rfFilas [data-rf="pes"][data-i="' + i0 + '"]', 't'); await p.waitForTimeout(300);
    await p.fill('#rfFilas [data-rf="pq"][data-i="' + i0 + '"]', '20'); await p.waitForTimeout(200);
    await p.click('#rfOv [data-rf="sip"]');
    await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'), 60);
    const D = await p.evaluate(() => window.__stubDB());
    const cat = D.catalogoProductos || {};
    c(cat[3017] && cat[3017].costo === 120 && cat[3053] && cat[3053].costo === 950.5, 'guarda $ 120 y $ 950,50 por unidad · ' + JSON.stringify({ a: cat[3017] && cat[3017].costo, b: cat[3053] && cat[3053].costo }));
    c(errores.length === 0, 'sin errores en la página ' + errores.slice(0, 2).join(' | '));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '1') {
    const { A, p } = await sesion();
    // ====== 1) «Precio unitario» que en realidad es el total: el aviso y «Cambiar»
    await abrirPrecios(p);
    await p.setInputFiles('#rfFotoGal', PL('mal_unitario.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    await abrirTodo(p);
    let f = await filas(p);
    c(f[0].pes === 'u' && f[0].pr === 1800, 'la columna dice «unitario»: $ 1.800 por unidad · ' + JSON.stringify(f[0]));
    const s = await p.evaluate(() => { const b = document.querySelector('#rfFilas [data-rf="pes225"]'); return b ? b.closest('p').textContent : ''; });
    c(/total de 20 Un\./.test(s) && /\$ 90,00/.test(s), 'aviso: «parece el total de 20 u (quedaría $ 90)» · ' + s.slice(0, 120));
    await p.click('#rfFilas [data-rf="pes225"]'); await p.waitForTimeout(300);
    f = await filas(p);
    c(f[0].pes === 't' && f[0].pr === 90, '«Cambiar» → total de 20 = $ 90 por unidad');
    await A.browser.close();
  }
  if (!SOLO || SOLO === '2') {
    const { A, p, pedidos, guion } = await sesion();
    // ====== 2) la IA marca «precioEs: total»
    await abrirPrecios(p);
    guion.push({ legible: true, motivo: '', proveedor: 'Richetta', numero: '7', fecha: null, moneda: 'ARS', preciosConIva: false, ivaPct: null, renglones: [
      { desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 50, un: 'u', precio: 5500, precioEs: 'total' }] });
    await p.setInputFiles('#rfFotoGal', path.join(__dirname, 'foto.jpg'));
    await esperar(p, () => !!document.querySelector('#rfFilas'), 60);
    const sys = (((pedidos[0] || {}).system || [])[0] || {}).text || '';
    const f = await filas(p);
    c(/precioEs/.test(sys) && f[0].pes === 't' && f[0].pq === 50 && f[0].pr === 110, 'la IA dice «total»: 5.500 / 50 = $ 110 por unidad · ' + JSON.stringify(f[0]));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    await A.browser.close();
    // ====== __v225No: como la v224
    const B = await sesion({ v225: false });
    await abrirPrecios(B.p);
    await B.p.setInputFiles('#rfFotoGal', PL('totales.xlsx'));
    await esperar(B.p, () => !!document.querySelector('#rfFilas, #rfOv.rf-ilegible, #rfOv.rf-falla'), 30);
    const v = await B.p.evaluate(() => ({ n: document.querySelectorAll('#rfFilas .rf225').length }));
    c(v.n === 0, '__v225No: sin «por unidad / total» · ' + JSON.stringify(v));
    await B.A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.log('ERROR', e); process.exit(1); });
