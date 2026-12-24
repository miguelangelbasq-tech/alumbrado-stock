// v223 · Precios desde foto, PDF o Excel: Pañol › Precios con «📷 Cargar precios: foto, PDF o Excel» (fijo en «Solo
// precios»), planillas .xlsx / .csv leídas por la app (sin la IA) cuando tienen «Descripción» y «Precio», y por la IA
// cuando no; la entrada de material sigue solo con foto o PDF.
// Uso: APP=index.html node t_v223.js [cel]   (SOLO=0..5)   · las planillas: pruebas/v223 (armar_planillas.py)
const path = require('path');
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
const URL_IA = 'https://ema-ia.mdiaz-60f.workers.dev/ia';
const PL = (n) => path.join(__dirname, 'v223', n);
function datos() {
  const d = baseDatos();
  d.db.movimientos = {};
  d.db.catalogoProductos = { 3017: { codigo: 3017, costo: 90, costoFecha: '2020-01-01', costoTs: 1, editadoTs: 1 } };
  return d;
}
const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { await p.waitForTimeout(150); if (await p.evaluate(fn)) return true; } return false; };
async function sesion(op) {
  const A = await abrir(Object.assign({ sesion: 'admin', datos: datos(), cel, espera: 4000, https: true, iaPro: true, v191: true, v199: true, v223: true }, op || {})), p = A.page;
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
const precios = async (p) => { await p.evaluate(() => window.__v135.irStock('precios')); await p.waitForTimeout(600); };
const filas = (p) => p.evaluate(() => [...document.querySelectorAll('#rfFilas [data-rf="cod"], #rfFilas select')].length);
const db = (p) => p.evaluate(() => window.__stubDB());

(async () => {
  const c = prueba('v223' + (cel ? ' cel' : ''));
  if (!SOLO || SOLO === '0' || SOLO === '1') {
    const { A, p, pedidos, errores } = await sesion();
    // ====== 0) Pañol › Precios: el botón y la ventana fija en «Solo precios»
    await precios(p);
    const bt = await p.evaluate(() => { const b = document.querySelector('#rf223Pre [data-rf223="abrir"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { vis: r.width > 0 && r.height > 0, alto: r.height, txt: b.textContent }; });
    c(bt && bt.vis && /foto, PDF o Excel/.test(bt.txt), 'Pañol › Precios: «📷 Cargar precios: foto, PDF o Excel» a la vista · ' + JSON.stringify(bt));
    c(!cel || (bt && bt.alto >= 40), 'el botón se toca bien en el celu (' + (bt && Math.round(bt.alto)) + ' px)');
    await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(500);
    let v = await p.evaluate(() => ({ ov: !!document.getElementById('rfOv'), tit: (document.querySelector('#rfOv h3') || {}).textContent, modo: !!document.querySelector('#rfOv .rf-modo'), acc: (document.getElementById('rfFotoGal') || {}).accept || '', gal: (document.getElementById('rf223Gal') || {}).textContent }));
    c(v.ov && /^💲 Cargar precios$/.test(v.tit) && !v.modo, 'abre «💲 Cargar precios» sin el botón de «Cargar entrada» · ' + JSON.stringify({ tit: v.tit, modo: v.modo }));
    c(/\.xlsx/.test(v.acc) && /\.csv/.test(v.acc) && /pdf/.test(v.acc) && /image/.test(v.acc) && /Excel/.test(v.gal), 'acepta fotos, PDF, Excel y CSV · ' + v.acc.slice(0, 60));
    // ====== 1) Excel con títulos: lo lee la app sola, solo los productos del pañol
    await p.setInputFiles('#rfFotoGal', PL('lista.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const nf = await p.evaluate(() => document.querySelectorAll('#rfFilas .rf-ren').length);
    const nota = await p.evaluate(() => [...document.querySelectorAll('#rfOv .rf-ayuda')].map((x) => x.textContent).join(' '));
    c(pedidos.length === 0, 'el Excel con títulos no gasta la IA (' + pedidos.length + ' pedidos)');
    c(nf === 3 && /3 de 5/.test(nota) && /2 no se muestran/.test(nota), 'muestra los 3 renglones que son del pañol (de 5) · ' + nf + ' · ' + nota.slice(0, 120));
    const st = await p.evaluate(() => window.__remitoFoto.estado());
    const pre = (st.filas || []).map((f) => [String(f.cod), f.precio]);
    c(JSON.stringify(pre.map((x) => x[0])) === '["3017","3053","7015"]' && pre[2][1] === 12500.5 && pre[1][1] === 950.5, 'códigos propuestos y precios bien leídos (12.500,50 → 12500,5) · ' + JSON.stringify(pre));
    c(st.datos && st.datos.conIva === false && st.datos.moneda === 'ARS', 'lista sin IVA en pesos');
    const lab = await p.evaluate(() => (document.querySelector('label[for="rfNum"]') || {}).textContent);
    c(/Lista \/ orden/.test(lab || ''), 'el número dice «Lista / orden N°» · ' + lab);
    await p.fill('#rfProv', 'Electro Norte');
    await p.click('#rfOv [data-rf="sip"]');
    await esperar(p, () => !!document.querySelector('#rfOv.rf-listo') || /Listo|✓/.test((document.getElementById('rfMsg') || {}).textContent || ''), 60);
    let D = await db(p);
    const cat = D.catalogoProductos || {};
    c(cat[3017] && cat[3017].costo === 120 && cat[7015] && cat[7015].costo === 12500.5 && cat[3053] && cat[3053].costo === 950.5, 'actualiza el costo del catálogo · ' + JSON.stringify({ 3017: cat[3017] && cat[3017].costo, 3053: cat[3053] && cat[3053].costo, 7015: cat[7015] && cat[7015].costo }));
    c(/^lista Electro Norte lista\.xlsx$/.test((cat[3017] || {}).costoFuente || ''), 'de dónde salió el precio: «' + (cat[3017] || {}).costoFuente + '»');
    c(Object.keys(D.movimientos || {}).length === 0, 'no mueve el stock (sin entradas)');
    const res = Object.values(D.adjuntos || {}).filter((a) => a.tipo === 'remitoRes');
    c(res.length === 1 && res[0].modo === 'precios' && res[0].proveedor === 'Electro Norte', 'queda en «📜 Listas y remitos cargados» como solo precios');
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // CSV con «Precio c/IVA»
    await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(400);
    await p.setInputFiles('#rfFotoGal', PL('lista.csv'));
    await esperar(p, () => !!document.querySelector('#rfFilas'));
    const s2 = await p.evaluate(() => { const e = window.__remitoFoto.estado(); return { n: e.filas.length, iva: e.datos.conIva, pct: e.datos.ivaPct, pr: e.filas[0] && e.filas[0].precio }; });
    c(s2.n === 1 && s2.iva === true && s2.pct === 21 && s2.pr === 145.2 && pedidos.length === 0, 'CSV con «Precio c/IVA»: lo lee solo y marca IVA 21 % · ' + JSON.stringify(s2));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    c(errores.length === 0, 'sin errores en la página ' + errores.slice(0, 2).join(' | '));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '2' || SOLO === '3') {
    const { A, p, pedidos, guion } = await sesion();
    await precios(p);
    // ====== 2) Excel sin títulos (orden de compra): lo lee la IA como texto
    await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(400);
    guion.push({ legible: true, motivo: '', proveedor: 'Richetta', numero: '4455', fecha: null, moneda: 'ARS', preciosConIva: false, ivaPct: null, renglones: [{ desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 20, un: 'u', precio: 130 }, { desc: 'Gaseosa cola 2,25 L', cant: 2, un: 'u', precio: 3000 }] });
    await p.setInputFiles('#rfFotoGal', PL('sin_titulos.xlsx'));
    await esperar(p, () => !!document.querySelector('#rfFilas'), 60);
    const b = pedidos[0] || {};
    const cont = ((b.messages || [])[0] || {}).content || [];
    const txt = cont.filter((x) => x.type === 'text').map((x) => x.text).join('\n');
    c(pedidos.length === 1 && /Planilla «sin_titulos\.xlsx»/.test(txt) && /ORDEN DE COMPRA N° 4455/.test(txt) && /FUSIBLE CILINDRICO 10X38 2A\t20\t\$ 130,00/.test(txt), 'sin títulos: la IA recibe la planilla como texto (orden de compra)');
    c(!cont.some((x) => x.type === 'image' || x.type === 'document') && /lista de precios, una cotización o una orden de compra/.test(((b.system || [])[0] || {}).text || ''), 'sin imágenes, y la IA sabe de listas y órdenes de compra');
    const s3 = await p.evaluate(() => { const e = window.__remitoFoto.estado(); return { n: e.filas.length, prov: e.datos.proveedor, num: e.datos.numero, cod: String(e.filas[0].cod), pr: e.filas[0].precio }; });
    c(s3.prov === 'Richetta' && s3.num === '4455' && s3.cod === '3017' && s3.pr === 130, 'la tarjeta con lo que leyó la IA · ' + JSON.stringify(s3));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // ====== 3) Excel viejo (.xls) avisa qué hacer
    await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(400);
    await p.setInputFiles('#rfFotoGal', PL('viejo.xls'));
    await p.waitForTimeout(700);
    const m3 = await p.evaluate(() => (document.getElementById('rfMsg') || {}).textContent || '');
    c(/\.xlsx/.test(m3) && /CSV/.test(m3), '.xls viejo: dice cómo guardarlo · ' + m3.slice(0, 100));
    await p.evaluate(() => window.__remitoFoto.cerrar());
    await A.browser.close();
  }
  if (!SOLO || SOLO === '4') {
    const { A, p } = await sesion();
    // ====== 4) la entrada de material sigue solo con foto o PDF
    await p.evaluate(() => window.__v135.irStock('registrar')); await p.waitForTimeout(500);
    await p.evaluate(() => { const s = document.getElementById('stockMovTipo'); if (s) { s.value = 'entrada'; s.dispatchEvent(new Event('change', { bubbles: true })); } });
    await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('rfBtn').click()); await p.waitForTimeout(400);
    let v = await p.evaluate(() => ({ modo: !!document.querySelector('#rfOv .rf-modo'), acc: document.getElementById('rfFotoGal').accept, tit: document.querySelector('#rfOv h3').textContent }));
    c(v.modo && !/xlsx/.test(v.acc) && /^📷 Remito con foto$/.test(v.tit), 'entrada: foto o PDF (sin Excel), con «💲 Solo precios» al lado · ' + v.acc);
    await p.setInputFiles('#rfFotoGal', PL('lista.xlsx')); await p.waitForTimeout(500);
    const m = await p.evaluate(() => (document.getElementById('rfMsg') || {}).textContent || '');
    c(/solo para cargar precios/.test(m), 'un Excel en la entrada avisa que es solo para precios · ' + m.slice(0, 80));
    await p.click('#rfOv [data-rf="modo"][data-m="precios"]'); await p.waitForTimeout(300);
    v = await p.evaluate(() => ({ acc: document.getElementById('rfFotoGal').accept, txt: (document.getElementById('rf223Txt') || {}).textContent, on: (document.querySelector('#rfOv [data-m="precios"]') || {}).className }));
    c(/xlsx/.test(v.acc) && /lista de precios/.test(v.txt) && /activo/.test(v.on), 'tocando «💲 Solo precios» acepta el Excel');
    await p.click('#rfOv [data-rf="modo"][data-m="entrada"]'); await p.waitForTimeout(300);
    v = await p.evaluate(() => document.getElementById('rfFotoGal').accept);
    c(!/xlsx/.test(v), 'y vuelve a «Cargar entrada» sin Excel');
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // abrir desde Precios y después desde la entrada: la entrada vuelve a ser entrada
    await precios(p); await p.click('#rf223Pre [data-rf223="abrir"]'); await p.waitForTimeout(300); await p.evaluate(() => window.__remitoFoto.cerrar());
    await p.evaluate(() => window.__v135.irStock('registrar')); await p.waitForTimeout(400);
    await p.evaluate(() => document.getElementById('rfBtn').click()); await p.waitForTimeout(400);
    v = await p.evaluate(() => ({ on: document.querySelector('#rfOv [data-m="entrada"]').className, acc: document.getElementById('rfFotoGal').accept }));
    c(/activo/.test(v.on) && !/xlsx/.test(v.acc), 'después de Precios, el botón de la entrada abre la entrada');
    await A.browser.close();
  }
  if (!SOLO || SOLO === '5') {
    // ====== 5) Chrome viejo (sin «deflate-raw») y __v223No
    let { A, p } = await sesion();
    await p.evaluate(() => { const Orig = window.DecompressionStream; window.DecompressionStream = function (t) { if (t === 'deflate-raw') throw new TypeError('no'); return new Orig(t); }; });
    // el archivo se pasa por un input para no depender de rutas
    await p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 't223In'; document.body.appendChild(i); });
    await p.setInputFiles('#t223In', PL('lista.xlsx'));
    const ok = await p.evaluate(async () => { const f = document.getElementById('t223In').files[0]; const L = await window.__planilla223.leer(f); const lo = window.__planilla223.local(L); return lo && lo.renglones.length; });
    c(ok === 5, 'sin «deflate-raw» (Chrome 80–102) igual abre el Excel · ' + ok);
    await A.browser.close();
    ({ A, p } = await sesion({ v223: false }));
    await precios(p);
    const no = await p.evaluate(() => ({ b: !!document.getElementById('rf223Pre'), x: (window.__remitoFoto.abrir('precios', true), document.getElementById('rfFotoGal').accept), modo: !!document.querySelector('#rfOv .rf-modo') }));
    c(!no.b && !/xlsx/.test(no.x) && no.modo, '__v223No: como la v222 (sin botón en Precios ni Excel)');
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.log('ERROR', e); process.exit(1); });
