// v226 · La moneda de los precios, bien averiguada: el título de la columna, la columna «Moneda», el formato de la
// celda; «dólar para convertir» no cambia la moneda; si no se sabe, pregunta «¿pesos o dólares?» con una pista.
// Uso: APP=index.html node t_v226.js [cel]   (SOLO=0..4)   · las planillas: pruebas/v226 (armar_planillas.py)
const path = require('path');
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
const URL_IA = 'https://ema-ia.mdiaz-60f.workers.dev/ia';
const PL = (n) => path.join(__dirname, 'v226', n);
function datos() {
  const d = baseDatos();
  d.db.movimientos = {};
  d.db.catalogoProductos = { 3017: { codigo: 3017, costo: 90, costoFecha: '2020-01-01', costoTs: 1, editadoTs: 1 } };
  return d;
}
const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { await p.waitForTimeout(150); if (await p.evaluate(fn)) return true; } return false; };
async function sesion(op) {
  const A = await abrir(Object.assign({ sesion: 'admin', datos: datos(), cel, espera: 4000, https: true, iaPro: true, v191: true, v199: true, v223: true, v224: true, v225: true, v226: true }, op || {})), p = A.page;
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
const subir = async (p, n) => { await p.setInputFiles('#rfFotoGal', n); await esperar(p, () => !!document.querySelector('#rfFilas, #rfOv.rf-ilegible, #rfOv.rf-falla'), 60); };
const est = (p) => p.evaluate(() => { const e = window.__remitoFoto.estado(); return { mon: e.datos && e.datos.moneda, duda: !!(e.datos && e.datos.monedaDuda), box: !!document.querySelector('#rf226Mon'), pista: (document.querySelector('#rf226Mon .rf226-pz') || {}).textContent || '', filas: (e.filas || []).map((f) => ({ cod: String(f.cod), pr: f.ren && f.ren.precio, usa: !!f.usa })), chips: [...document.querySelectorAll('#rfOv [data-rf="p224"]')].map((b) => b.textContent.trim()), nota: [...document.querySelectorAll('#rfOv .rf-ayuda')].map((x) => x.textContent).join(' | ') }; });
const tildar = (p) => p.evaluate(() => document.querySelectorAll('#rfFilas details').forEach((d) => (d.open = true)));

(async () => {
  const c = prueba('v226' + (cel ? ' cel' : ''));
  if (!SOLO || SOLO === '0') {
    const { A, p, pedidos, errores } = await sesion();
    // ====== 0) como la planilla de Ángel
    await abrirPrecios(p);
    await subir(p, PL('como_angel.xlsx'));
    const e = await est(p);
    c(pedidos.length === 0 && e.mon === 'ARS' && !e.duda && !e.box, '«Dólar para convertir» arriba no la pasa a dólares: «Último precio $» = pesos, sin preguntar · ' + JSON.stringify({ mon: e.mon, duda: e.duda }));
    const fu = e.filas.find((x) => x.cod === '3017'), pf = e.filas.find((x) => x.cod === '3053');
    c(e.filas.length === 2 && fu && fu.pr === 95 && pf && pf.pr === 1655, 'un renglón por material, con el precio en pesos (sin repetir los de Historial) · ' + JSON.stringify(e.filas));
    c(/No leí las hojas «Buscar», «Comparación»/.test(e.nota) || /repetidos: quedó el precio más nuevo/.test(e.nota), 'dice lo que no leyó / los repetidos · ' + e.nota.slice(0, 200));
    c(/2 repetidos: quedó el precio más nuevo/.test(e.nota), 'los 2 de Historial cuentan como repetidos · ' + e.nota.slice(0, 200));
    c(errores.length === 0, 'sin errores ' + errores.slice(0, 2).join(' | '));
    await A.browser.close();
    // __v226No: como antes (todo en dólares)
    const B = await sesion({ v226: false });
    await abrirPrecios(B.p); await subir(B.p, PL('como_angel.xlsx'));
    const v = await est(B.p);
    c(v.mon === 'USD' && !v.box, '__v226No: como la v225 (la tomaba en dólares) · ' + v.mon);
    await B.A.browser.close();
  }
  if (!SOLO || SOLO === '1') {
    const { A, p, errores } = await sesion();
    // ====== 1) sin pista de moneda: pregunta, con la pista del pañol
    await abrirPrecios(p);
    await subir(p, PL('sin_moneda.xlsx'));
    let e = await est(p);
    c(e.duda && e.mon === '' && e.box, 'no se sabe: pregunta «¿pesos o dólares?» · ' + JSON.stringify({ mon: e.mon, duda: e.duda, box: e.box }));
    c(/parecen pesos/.test(e.pista) && /100,00/.test(e.pista) && /\$ 90,00/.test(e.pista), 'la pista: «parecen pesos» (dice 100 y en el pañol $ 90) · ' + e.pista);
    const ui = await p.evaluate(() => { const b = [...document.querySelectorAll('#rf226Mon [data-rf="m226"]')].map((x) => x.getBoundingClientRect().height); return { b, sel: document.querySelector('#rfMon').value, ancho: document.documentElement.scrollWidth <= window.innerWidth + 1 }; });
    c(ui.b.length === 2 && ui.b.every((h) => h >= 44) && ui.sel === '' && ui.ancho, 'dos botones grandes y la moneda en «— Elegí —» · ' + JSON.stringify(ui));
    await tildar(p);
    await p.click('#rfOv [data-rf="sip"]'); await p.waitForTimeout(400);
    const msg = await p.evaluate(() => (document.querySelector('#rfMsg') || {}).textContent || '');
    let D = await p.evaluate(() => window.__stubDB());
    c(/pesos o en dólares/.test(msg) && !(D.catalogoProductos[3017].costo !== 90), 'sin elegir no guarda · ' + msg);
    await p.click('#rf226Mon [data-rf="m226"][data-v="ARS"]'); await p.waitForTimeout(300);
    e = await est(p);
    c(e.mon === 'ARS' && !e.box, 'tocar «$ Pesos» la elige y se va la pregunta');
    await p.click('#rfOv [data-rf="sip"]');
    await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'), 60);
    D = await p.evaluate(() => window.__stubDB());
    c(D.catalogoProductos[3017].costo === 100, 'guarda $ 100 · ' + D.catalogoProductos[3017].costo);
    c(errores.length === 0, 'sin errores ' + errores.slice(0, 2).join(' | '));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '2') {
    const { A, p } = await sesion();
    // ====== 2) columna «Moneda» con pesos y dólares → por separado
    await abrirPrecios(p);
    await subir(p, PL('mixta.xlsx'));
    let e = await est(p);
    c(e.chips.length === 2 && e.chips.some((x) => /^En pesos · 1/.test(x)) && e.chips.some((x) => /^En dólares · 1/.test(x)), 'pesos y dólares se cargan por separado · ' + JSON.stringify(e.chips));
    const enUsd = e.mon === 'USD' ? e : null;
    await p.click('#rfOv [data-rf="p224"][data-p="1"]'); await p.waitForTimeout(400);
    const e2 = await est(p);
    const u = enUsd || (e2.mon === 'USD' ? e2 : null), a = e.mon === 'ARS' ? e : e2.mon === 'ARS' ? e2 : null;
    c(u && a && !u.box && !a.box && u.filas[0].cod === '3053' && a.filas[0].cod === '3017', 'cada grupo con su moneda, sin preguntar · ' + JSON.stringify([e.mon, e2.mon]));
    await A.browser.close();
  }
  if (!SOLO || SOLO === '3') {
    const { A, p } = await sesion();
    // ====== 3) el formato de la celda dice dólares
    await abrirPrecios(p);
    await subir(p, PL('formato_usd.xlsx'));
    const e = await est(p);
    c(e.mon === 'USD' && !e.box, 'el formato «[$USD]» de la celda = dólares · ' + e.mon);
    const dol = await p.evaluate(() => !!document.querySelector('#rfDolar'));
    c(dol, 'pide el dólar del día');
    await A.browser.close();
  }
  if (!SOLO || SOLO === '4') {
    const { A, p, pedidos, guion } = await sesion();
    // ====== 4) foto o PDF que no dice la moneda (la IA: monedaLeida false)
    await abrirPrecios(p);
    guion.push({ legible: true, motivo: '', proveedor: 'Richetta', numero: '7', fecha: null, moneda: 'ARS', monedaLeida: false, preciosConIva: false, ivaPct: null, renglones: [{ desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 10, un: 'u', precio: 0.06, precioEs: 'unidad' }] });
    await subir(p, path.join(__dirname, 'foto.jpg'));
    const sys = (((pedidos[0] || {}).system || [])[0] || {}).text || '';
    let e = await est(p);
    c(/monedaLeida/.test(sys) && e.box && e.mon === '' && /parecen dólares/.test(e.pista), 'la foto no dice la moneda: pregunta, y la pista dice «parecen dólares» · ' + e.pista);
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // la entrada (remito) también pregunta
    await p.evaluate(() => window.__remitoFoto.abrir('entrada'));
    await p.waitForTimeout(400);
    guion.push({ legible: true, motivo: '', proveedor: 'Richetta', numero: '8', fecha: '2026-12-20', moneda: 'ARS', monedaLeida: false, preciosConIva: false, ivaPct: null, renglones: [{ desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 10, un: 'u', precio: 100 }] });
    await subir(p, path.join(__dirname, 'foto.jpg'));
    e = await est(p);
    c(e.box, 'en la entrada también pregunta');
    await p.evaluate(() => window.__remitoFoto.cerrar());
    // con la moneda escrita, no pregunta
    await abrirPrecios(p);
    guion.push({ legible: true, motivo: '', proveedor: 'Richetta', numero: '9', fecha: null, moneda: 'USD', monedaLeida: true, preciosConIva: false, ivaPct: null, renglones: [{ desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 10, un: 'u', precio: 0.06 }] });
    await subir(p, path.join(__dirname, 'foto.jpg'));
    e = await est(p);
    c(!e.box && e.mon === 'USD', 'la factura dice U$S: no pregunta');
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.log('ERROR', e); process.exit(1); });
