// v199 · Remitos y facturas a la vista: el remito cargado con la IA (también «💲 Solo precios» y «completar» con solo
// precios) queda guardado con su miniatura y sus códigos; la ficha del material muestra los últimos («🧾 Remitos y
// facturas») y tocar uno abre la Galería en el álbum «Remitos y facturas», en ese remito; la Galería (v191) también para
// Administración, Oficina, Pañol y Dirección (menú «🖼 Galería»), con los álbumes de las obras. Cuadrilla igual que antes.
// Uso: APP=index.html node t_v199.js [cel]   (SOLO=0..4)
const fs = require('fs');
const path = require('path');
const { abrir, prueba, baseDatos, DOM } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = process.env.SOLO;
const URL_IA = 'https://ema-ia.mdiaz-60f.workers.dev/ia';
const FOTO = path.join(__dirname, 'foto.jpg');
const CAP = process.env.CAP || '';
function datos() {
  const d = baseDatos();
  d.db.movimientos = {};
  d.db.catalogoProductos = { 3017: { codigo: 3017, costo: 90, costoFecha: '2020-01-01', costoTs: 1, editadoTs: 1 } };
  const U = d.db.usuarios;
  Object.assign(d.cuentas, { ['ofi@' + DOM]: { pass: 'clave123', uid: 'uOfi' }, ['pan@' + DOM]: { pass: 'clave123', uid: 'uPan' }, ['dir@' + DOM]: { pass: 'clave123', uid: 'uDir' } });
  U.uOfi = { email: 'ofi@' + DOM, usuario: 'ofi', nombre: 'Lucía Oficina', rol: 'oficina', activo: true };
  U.uPan = { email: 'pan@' + DOM, usuario: 'pan', nombre: 'Pablo Pañol', rol: 'panol', activo: true };
  U.uDir = { email: 'dir@' + DOM, usuario: 'dir', nombre: 'Roberto Directo', rol: 'direccion', activo: true };
  return d;
}
const rem = (hoy, prov, numero, renglones, extra) => Object.assign({ legible: true, motivo: '', proveedor: prov, numero, fecha: hoy, moneda: 'ARS', preciosConIva: false, ivaPct: null, renglones }, extra || {});
const FUS = (precio) => ({ desc: 'FUSIBLE CILINDRICO 10X38 2A', cant: 20, un: 'u', precio, ean: null });
const GAS = { desc: 'Gaseosa cola 2,25 L', cant: 2, un: 'u', precio: 3000, ean: null };

async function sesion(c, quien, D, op) {
  const A = await abrir(Object.assign({ sesion: quien, datos: D, cel, espera: 4000, https: true, iaPro: true, v191: true, v199: true }, op || {})), p = A.page;
  p.on('dialog', (x) => x.accept());
  const guion = [];
  await p.route(URL_IA, async (rt) => {
    let b = null; try { b = JSON.parse(rt.request().postData() || 'null'); } catch (e) { }
    const x = guion.shift();
    return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', model: b.model, content: [{ type: 'text', text: JSON.stringify(x || { legible: false, motivo: 'nada' }) }], stop_reason: 'end_turn', ema: { costoUsd: 0.01, modelo: b.model, version: 'v4-ia' } }) });
  });
  return { A, p, guion };
}
const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { await p.waitForTimeout(150); if (await p.evaluate(fn)) return true; } return false; };
async function ficha(p, cod) {
  await p.evaluate(() => window.__v135.irStock('inventario')); await p.waitForTimeout(400);
  await p.evaluate((k) => { document.getElementById('pfModal') && document.getElementById('pfModal').remove(); const b = document.createElement('button'); b.className = 'pf-link'; b.dataset.cod = k; document.body.appendChild(b); b.click(); b.remove(); }, String(cod));
  await p.waitForTimeout(900);
}
async function cargarPrecios(p, guion, r) {
  await p.evaluate(() => { window.__remitoFoto.cerrar(); window.__remitoFoto.abrir(); }); await p.waitForTimeout(300);
  await p.click('#rfOv [data-rf="modo"][data-m="precios"]');
  guion.push(r);
  await p.setInputFiles('#rfFotoGal', FOTO);
  await esperar(p, () => !!document.querySelector('#rfFilas'));
  await p.click('#rfOv [data-rf="sip"]');
  await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'));
  await p.evaluate(() => window.__remitoFoto.cerrar()); await p.waitForTimeout(200);
}
async function cargarEntrada(p, guion, r) {
  await p.evaluate(() => { window.__remitoFoto.cerrar(); window.__remitoFoto.abrir('entrada'); }); await p.waitForTimeout(300);
  guion.push(r);
  await p.setInputFiles('#rfFotoGal', FOTO);
  await esperar(p, () => !!document.querySelector('#rfFilas, #rfCartel, #rfDup'));
  await p.waitForTimeout(250);
}

(async () => {
  const c = prueba('v199' + (cel ? ' cel' : ''));
  const hoy = datos().hoy;
  let r;

  if (!SOLO || SOLO === '0' || SOLO === '1' || SOLO === '2') {
    const { A, p, guion } = await sesion(c, 'admin', datos());
    // ======================================================== 0) se guarda con su miniatura y sus códigos
    await cargarPrecios(p, guion, rem(hoy, 'Richetta', '0001-777', [FUS(100), GAS]));
    let D = await p.evaluate(() => window.__stubDB());
    let adj = Object.entries(D.adjuntos || {}).map(([id, x]) => Object.assign({ id }, x));
    let res = adj.filter((a) => a.tipo === 'remitoRes'), fot = adj.filter((a) => a.tipo === 'remito');
    c(res.length === 1 && fot.length === 1 && res[0].fotoIds[0] === fot[0].id, '«Solo precios»: queda el remito (la foto) y su resumen atado · ' + res.length + '/' + fot.length);
    c(/^data:image\/jpeg/.test(fot[0].mini || '') && (fot[0].mini || '').length < 30000, 'la foto del remito lleva su miniatura (' + Math.round((fot[0].mini || '').length / 1024) + ' KB)');
    c(res[0] && JSON.stringify(res[0].codigos) === '["3017"]' && res[0].minis && res[0].minis[0] === fot[0].mini, 'el resumen lleva los códigos del pañol (sin el renglón sin código) y la miniatura · ' + JSON.stringify(res[0] && res[0].codigos));
    // una entrada (con foto) del mismo material
    await cargarEntrada(p, guion, rem(hoy, 'Electro Norte', '0003-00005555', [FUS(95)]));
    await p.click('#rfOv [data-rf="si"]');
    await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'));
    await p.evaluate(() => window.__remitoFoto.cerrar()); await p.waitForTimeout(300);
    D = await p.evaluate(() => window.__stubDB());
    res = Object.values(D.adjuntos || {}).filter((a) => a.tipo === 'remitoRes');
    c(res.length === 2 && res.every((x) => (x.codigos || []).indexOf('3017') >= 0), 'la entrada también guarda los códigos · ' + res.map((x) => JSON.stringify(x.codigos)).join(' '));

    // ======================================================== 1) la ficha del material → la Galería
    if (!SOLO || SOLO !== '2') {
      await ficha(p, 3017);
      await esperar(p, () => document.querySelectorAll('#rm199Box .rm9-c').length >= 2, 30);
      r = await p.evaluate(() => { const b = document.getElementById('rm199Box'); return b ? { n: b.querySelectorAll('.rm9-c').length, img: b.querySelectorAll('.rm9-c img').length, txt: b.textContent, h: Math.min(...[...b.querySelectorAll('.rm9-c')].map((x) => x.getBoundingClientRect().height)) } : null; });
      c(r && r.n === 2 && r.img === 2, 'ficha 3017: «🧾 Remitos y facturas» con los 2 últimos y su miniatura · ' + JSON.stringify(r && { n: r.n, img: r.img }));
      c(r && /Richetta/.test(r.txt) && /Electro Norte/.test(r.txt) && /0001-777/.test(r.txt) && /100,00/.test(r.txt) && /95,00 sin IVA/.test(r.txt) && r.h >= 44, 'cada uno con proveedor, N°, fecha y el precio de ESE material (≥ 44 px) · ' + (r && r.txt.replace(/\s+/g, ' ').slice(0, 200)));
      if (CAP) await p.screenshot({ path: CAP + '/ficha' + (cel ? '_cel' : '_pc') + '.png' });
      await p.click('#rm199Box .rm9-c >> nth=0'); await p.waitForTimeout(700);
      r = await p.evaluate(() => ({ pf: !!document.getElementById('pfModal'), g: !!document.getElementById('g191Ov'), est: window.__g199.estado(), txt: (document.getElementById('g191Ov') || {}).textContent || '', pags: document.querySelectorAll('#g191Ov .rm9-pag').length, on: document.querySelectorAll('#g191Ov tr.rm9-on').length }));
      c(!r.pf && r.g && r.est.sel && r.est.filtro === '3017' && r.pags === 1 && r.on === 1, 'tocar un remito cierra la ficha y abre la Galería en ese remito (página + renglón del material marcado) · ' + JSON.stringify({ pf: r.pf, g: r.g, sel: !!r.est.sel, pags: r.pags, on: r.on }));
      if (CAP) await p.screenshot({ path: CAP + '/remito' + (cel ? '_cel' : '_pc') + '.png' });
      await p.click('#g191Ov .rm9-pag'); await p.waitForTimeout(800);
      r = await p.evaluate(() => !!(window.emaGaleria && window.emaGaleria.abierta()));
      c(r, 'tocar la página abre la foto del remito en el visor');
      await p.evaluate(() => window.emaGaleria.cerrar()); await p.waitForTimeout(300);
      await p.click('#g191Ov [data-rm9="lista"]'); await p.waitForTimeout(400);
      r = await p.evaluate(() => ({ n: document.querySelectorAll('#g191Ov .rm9-r').length, f: ((document.querySelector('#g191Ov .rm9-filtro') || {}).textContent || '') }));
      c(r.n === 2 && /3017/.test(r.f), '«‹ Remitos y facturas»: la lista con «Solo los del código 3017» · ' + JSON.stringify(r));
      await p.click('#g191Ov [data-rm9t="prov"]'); await p.waitForTimeout(300);
      r = await p.evaluate(() => [...document.querySelectorAll('#g191Ov .g9-grc b')].map((x) => x.textContent));
      c(r.join('|') === 'Electro Norte|Richetta', 'Por proveedor · ' + r.join('|'));
      await p.fill('#rm9Q', 'richet'); await p.waitForTimeout(300);
      r = await p.evaluate(() => ({ n: document.querySelectorAll('#g191Ov .rm9-r').length, foco: document.activeElement && document.activeElement.id }));
      c(r.n === 1 && r.foco === 'rm9Q', 'el buscador filtra y no pierde el foco · ' + JSON.stringify(r));
      r = await p.evaluate(() => { const v = document.getElementById('g191Ov'); return v.scrollWidth <= v.clientWidth + 1; });
      c(r, 'sin scroll de costado');
      await p.click('#g191Ov [data-g191="x"]'); await p.waitForTimeout(300);
      r = await p.evaluate(() => ({ g: !!document.getElementById('g191Ov'), alb: [...document.querySelectorAll('#g191Ov .g9-alb .g9-nom')].map((x) => x.textContent) }));
      c(r.g && r.alb[0] === '🧾 REMITOS Y FACTURAS', '✕ vuelve a los álbumes: «Remitos y facturas» primero, después las obras · ' + r.alb.slice(0, 3).join(' | '));
      await p.click('#g191Ov [data-g191="x"]'); await p.waitForTimeout(300);
    }
    // ======================================================== 2) el menú «🖼 Galería» y completar con solo precios
    if (!SOLO || SOLO === '2') {
      await p.evaluate(() => window.abrirMenuLateral && window.abrirMenuLateral()); await p.waitForTimeout(500);
      r = await p.evaluate(() => { const b = document.getElementById('menuGaleria199'); return b ? { vis: b.offsetParent !== null, prev: (b.previousElementSibling || {}).id } : null; });
      c(r && r.vis && r.prev === 'menuCamara', 'menú: «🖼 Galería» debajo de «📷 Cámara» · ' + JSON.stringify(r));
      await p.click('#menuGaleria199'); await p.waitForTimeout(700);
      r = await p.evaluate(() => ({ g: !!document.getElementById('g191Ov'), alb: [...document.querySelectorAll('#g191Ov .g9-alb .g9-nom')].map((x) => x.textContent), obras: document.querySelectorAll('#g191Ov .g9-alb').length }));
      c(r.g && r.alb[0] === '🧾 REMITOS Y FACTURAS' && r.obras >= 2, 'abre la Galería con los álbumes (remitos + obras) · ' + r.alb.join(' | '));
      if (CAP) await p.screenshot({ path: CAP + '/galeria' + (cel ? '_cel' : '_pc') + '.png' });
      await p.click('#g191Ov .g9-alb >> nth=1'); await p.waitForTimeout(800);
      r = await p.evaluate(() => ({ h: ((document.querySelector('#g191Ov h2') || {}).textContent || ''), tabs: document.querySelectorAll('#g191Ov [data-g191t]').length }));
      c(r.tabs === 3 && r.h && !/REMITOS/.test(r.h), 'el álbum de una obra: Por columna · Por tarea · Por día, como la cuadrilla · ' + r.h);
      await p.click('#g191Ov [data-g191="x"]'); await p.click('#g191Ov [data-g191="x"]'); await p.waitForTimeout(300);
      // completar: el remito entró sin precio y después llega con precio → «Cargar solo lo que falta» guarda la foto
      await cargarEntrada(p, guion, rem(hoy, 'Mayorista Sur', '0005-1', [FUS(null)]));
      await p.click('#rfOv [data-rf="si"]'); await esperar(p, () => !!document.querySelector('#rfOv.rf-listo'));
      let D0 = await p.evaluate(() => window.__stubDB());
      const fotos0 = (Object.values(D0.adjuntos || {}).find((a) => a.tipo === 'remitoRes' && a.numero === '0005-1') || {}).fotoIds || [];
      await cargarEntrada(p, guion, rem(hoy, 'Mayorista Sur', '0005-1', [FUS(110)]));
      r = await p.evaluate(() => ({ cartel: (document.getElementById('rfCartel') || {}).textContent || '', falta: !!document.querySelector('#rfOv [data-rf="pfalta"]') }));
      if (r.falta) { await p.click('#rfOv [data-rf="pfalta"]'); await esperar(p, () => !!document.querySelector('#rfOv.rf-listo')); }
      D0 = await p.evaluate(() => window.__stubDB());
      const rs = Object.values(D0.adjuntos || {}).filter((a) => a.tipo === 'remitoRes' && a.numero === '0005-1');
      const f1 = (rs[0] || {}).fotoIds || [];
      c(r.falta && rs.length === 1 && f1.length === fotos0.length + 1 && (rs[0].minis || []).filter(Boolean).length === f1.length && (rs[0].codigos || []).indexOf('3017') >= 0, '«Cargar solo lo que falta» con solo el precio también guarda la foto nueva (con miniatura) · fotos ' + fotos0.length + ' → ' + f1.length);
      await p.evaluate(() => window.__remitoFoto.cerrar());
    }
    c(A.errores.length === 0, 'sin errores · ' + A.errores.slice(0, 3).join(' | '));
    await A.browser.close();
  }

  // ======================================================== 3) roles: oficina, pañol, Dirección sí; cuadrilla no
  if (!SOLO || SOLO === '3') {
    const D = datos();
    D.db.adjuntos = { rr1: { tipo: 'remitoRes', mes: hoy.slice(0, 7), proveedor: 'Richetta', numero: '0001-1', fecha: hoy, modo: 'precios', renglones: [{ desc: 'FUSIBLE', codigo: 3017, precio: 100, precioDespues: 100 }], codigos: ['3017'], fotoIds: ['af1'], minis: [''], ts: Date.now() }, af1: { tipo: 'remito', dataUrl: 'data:image/jpeg;base64,/9j/', ts: 1 } };
    for (const q of ['ofi', 'pan', 'dir']) {
      const { A, p } = await sesion(c, q, D);
      await ficha(p, 3017);
      await esperar(p, () => document.querySelectorAll('#rm199Box .rm9-c').length >= 1, 30);
      r = await p.evaluate(() => ({ box: document.querySelectorAll('#rm199Box .rm9-c').length, on: window.__g199.on(), gal: window.__gal191.on() }));
      await p.evaluate(() => { const m = document.getElementById('pfModal'); m && m.remove(); });
      await p.evaluate(() => window.abrirMenuLateral && window.abrirMenuLateral()); await p.waitForTimeout(400);
      r.menu = await p.evaluate(() => { const b = document.getElementById('menuGaleria199'); return !!(b && b.offsetParent !== null); });
      c(r.box === 1 && r.on && r.gal && r.menu, q + ': ve los remitos en la ficha y la Galería en el menú · ' + JSON.stringify(r));
      c(A.errores.length === 0, q + ': sin errores · ' + A.errores.slice(0, 3).join(' | '));
      await A.browser.close();
    }
    {
      const { A, p } = await sesion(c, 'juan', D, { cel: true });
      r = await p.evaluate(() => ({ on: window.__g199.on(), gal: window.__gal191.on(), crew: document.body.classList.contains('g191-crew'), menu: !!(document.getElementById('menuGaleria199') && document.getElementById('menuGaleria199').offsetParent !== null) }));
      c(!r.on && r.gal && r.crew && !r.menu, 'cuadrilla: su Galería de siempre (v191), sin remitos ni el menú nuevo · ' + JSON.stringify(r));
      await A.browser.close();
    }
  }
  // ======================================================== 4) apagado
  if (!SOLO || SOLO === '4') {
    const { A, p } = await sesion(c, 'admin', datos(), { v199: false });
    await ficha(p, 3017);
    r = await p.evaluate(() => ({ box: !!document.getElementById('rm199Box'), gal: window.__gal191.on(), menu: !!document.getElementById('menuGaleria199') && document.getElementById('menuGaleria199').style.display !== 'none' }));
    c(!r.box && !r.gal && !r.menu, '__v199No: como la v198 (sin remitos en la ficha, sin Galería para la oficina) · ' + JSON.stringify(r));
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
