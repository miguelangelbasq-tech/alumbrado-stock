// v209 · el paso a paso nuevo, el checklist de cada tarea y las inspecciones a 15 puntos.
//  0) Juan en el celu: el checklist del izado en Mis tareas (0 de N), tildar, elegir quién, se guarda en la orden;
//     «Listo, mandar» con algo sin tildar → «Te falta…» (no manda); «Mandar igual» pide la nota → falta + nota de
//     faltante (la v208 no vuelve a preguntar) y sigue mandando.
//  1) Todo tildado → «Listo, mandar» pasa directo. Tarea sin checklist: igual que antes.
//  2) El paso a paso: las 15 tareas con el texto nuevo; si alguien lo corrigió después (pasos209), queda lo corregido.
//  3) La oficina: el «📸 Avance» y «Cerrar por tarea» muestran «☑ N de M», lo que falta y la nota.
//  4) Producción: «Inspecciones: 15 puntos» con «Sí» (por el auditor v154: historial y motivo). La cuadrilla no la ve.
//  5) __v209No: nada de lo nuevo.
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const CAP = process.env.CAP;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= 209; v++) OP['v' + v] = true;
const shot = async (p, n) => { if (CAP) { require('fs').mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + '.png' }); } };
const ot1 = async (p) => p.evaluate(async () => (await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {});
const segur = async (p) => { for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(400); } };
const sacaVi = async (p) => { if (await p.$('#viOv')) { await p.evaluate(() => { const b = document.querySelector('#viOv .vi-no') || document.querySelector('#viOv [data-vi="x"]'); b && b.click(); }); await p.waitForTimeout(700); } await p.evaluate(() => { const v = document.getElementById('viOv'); v && v.remove(); }); };
(async () => {
  const c = prueba('v209');
  const T = '#mtApp .mt-tarea.mtc-on[data-k="montaje_prfv"]';
  if (SOLO(0)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 6000 }, OP)); const p = A.page; p.on('dialog', (x) => x.accept());
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500); await segur(p);
    const r = await p.evaluate((T) => { const t = document.querySelector(T), b = t && t.querySelector('.c9'); return b ? { cnt: b.querySelector('.c9-cnt').textContent, n: b.querySelectorAll('.c9-it').length, h: Math.min(...[...b.querySelectorAll('button.c9-it')].map((x) => x.getBoundingClientRect().height)), antesListo: (() => { const l = t.querySelector('[data-a3="listo"]'); return !!l && !!(b.compareDocumentPosition(l) & 4); })() } : null; }, T);
    c(r && /^0 de 10$/.test(r.cnt), 'el izado tiene su checklist «0 de 10» (' + (r && r.cnt) + ')');
    c(r && r.n === 11, 'once renglones (dos «si pasó»)');
    c(r && r.h >= 44, 'se tocan bien (' + (r && Math.round(r.h)) + ' px)');
    c(r && r.antesListo, 'va antes de «📤 Listo, mandar»');
    await shot(p, '1_checklist_vacio');
    await p.click(T + ' [data-c9t="izada"]'); await p.waitForTimeout(500);
    await p.click(T + ' [data-c9t="jabalina"]'); await p.waitForTimeout(500);
    await p.click(T + ' [data-c9e="telgopor"][data-c9v="Civil"]'); await p.waitForTimeout(500);
    await p.click(T + ' [data-c9t="sucio"]'); await p.waitForTimeout(800);
    const r1 = await p.evaluate((T) => document.querySelector(T + ' .c9-cnt').textContent, T);
    c(r1 === "3 de 10", 'tildar y elegir cuenta al toque (' + r1 + '; lo opcional no suma)');
    const d1 = await ot1(p); const ck = ((d1.campo || {}).check209 || {}).montaje_prfv || {};
    c(ck.it && ck.it.izada && ck.it.izada.s === 1 && ck.it.telgopor.v === 'Civil' && /Juan/.test(ck.it.izada.por), 'queda en la orden con quién lo tildó');
    await p.click(T + ' [data-c9t="jabalina"]'); await p.waitForTimeout(600);
    c((await p.evaluate((T) => document.querySelector(T + ' .c9-cnt').textContent, T)) === "2 de 10", 'tocar de nuevo la destilda');
    await p.click(T + ' [data-c9t="jabalina"]'); await p.waitForTimeout(600);
    await shot(p, '2_checklist_tildado');
    // «Listo, mandar» con cosas sin tildar
    await p.click(T + ' [data-a3="listo"]'); await p.waitForTimeout(900);
    const r2 = await p.evaluate((T) => { const pa = document.querySelector(T + ' .c9-pan'); return { pan: pa ? pa.innerText : '', igual: pa && pa.querySelector('[data-c9="igual"]').disabled, et: !!document.getElementById('etPop'), vi: !!document.getElementById('viOv') }; }, T);
    c(/Te falta tildar/.test(r2.pan) && /Vínculo puesto/.test(r2.pan) && /Foto de la carga/.test(r2.pan), '«Listo» con algo sin tildar muestra qué falta');
    c(!r2.et && !r2.vi, 'y no manda ni arranca nada');
    c(r2.igual === true, '«Mandar igual» pide la nota primero');
    await shot(p, '3_te_falta');
    await p.click(T + ' [data-c9="volver"]'); await p.waitForTimeout(500);
    c(!(await p.$(T + ' .c9-pan')), '«Voy a completarlo» cierra el aviso');
    await p.click(T + ' [data-a3="listo"]'); await p.waitForTimeout(800);
    await p.fill(T + ' .c9-pan textarea', 'No llegó el vínculo de la Col 3'); await p.waitForTimeout(300);
    await shot(p, '4_te_falta_nota');
    await p.click(T + ' [data-c9="igual"]'); await p.waitForTimeout(1500);
    await sacaVi(p);
    for (let i = 0; i < 15 && !(await p.$('#etPop')); i++) await p.waitForTimeout(300);
    const pop = await p.$('#etPop');
    c(!!pop || !!(await p.$('#viOv')), 'después de la nota sigue el mandar de siempre');
    if (pop) { await p.evaluate(() => { const b = document.querySelector('#etPop [data-etp="enviar"]'); b && b.click(); }); await p.waitForTimeout(2000); }
    const d2 = await ot1(p); const ck2 = ((d2.campo || {}).check209 || {}).montaje_prfv || {};
    c(ck2.falta && /Col 3/.test(ck2.falta.txt) && ck2.falta.faltan.indexOf('vinculo') >= 0, 'queda la nota y lo que no se tildó');
    const fa = Object.values((d2.campo || {}).faltantes || {}).find((x) => x.check209);
    c(fa && /Col 3/.test(fa.texto) && fa.k === 'montaje_prfv', 'y como nota de faltante de la obra (v208)');
    c(!(await p.$('#fa208Ov')), 'la v208 no vuelve a preguntar «¿Faltó algo?»');
    c(!A.errores.length, 'sin errores (' + A.errores.slice(0, 2).join(' | ') + ')');
    await A.browser.close();
  }
  if (SOLO(1)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 6000 }, OP)); const p = A.page; p.on('dialog', (x) => x.accept());
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500); await segur(p);
    for (const id of ['carga', 'izada', 'cable', 'jabalina', 'vinculo', 'aplomar', 'tablerito', 'limpio']) { await p.click(T + ' [data-c9t="' + id + '"]'); await p.waitForTimeout(250); }
    await p.click(T + ' [data-c9e="telgopor"][data-c9v="Nosotros"]'); await p.waitForTimeout(250);
    await p.click(T + ' [data-c9e="destapo"][data-c9v="No estaba tapada"]'); await p.waitForTimeout(600);
    const r = await p.evaluate((T) => { const b = document.querySelector(T + ' .c9'); return { cnt: b.querySelector('.c9-cnt').textContent, todo: b.classList.contains('c9-todo') }; }, T);
    c(r.cnt === "10 de 10" && r.todo, 'todo tildado: «10 de 10» en verde');
    await shot(p, '5_checklist_completo');
    await p.click(T + ' [data-a3="listo"]'); await p.waitForTimeout(1200);
    c(!(await p.$(T + ' .c9-pan')), 'con todo tildado «Listo» pasa directo');
    await sacaVi(p); await A.browser.close();
  }
  if (SOLO(2)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 5000 }, OP)); const p = A.page;
    const r = await p.evaluate(() => { const C = ACTIVIDADES_CATALOGO, P = window.__pasos209.P; const ids = Object.keys(P); return { n: ids.length, ok: ids.filter((k) => { const t = C.find((x) => x.id === k); return t && t.pasos === P[k]; }), falta: ids.filter((k) => !C.find((x) => x.id === k)), iz: (C.find((x) => x.id === 'montaje_prfv') || {}).pasos || '', P: Object.fromEntries(ids.filter((k) => { const t = C.find((x) => x.id === k); return t && t.pasos !== P[k]; }).map((k) => [k, 1])) }; });
    c(r.n === 15 && r.ok.length === 15, 'las 15 tareas con el paso a paso nuevo (' + r.ok.length + '; sin: ' + r.falta.join(',') + ' · distinta: ' + Object.keys(r.P||{}).join(',') + ')');
    c(/hasta 12 de PRFV/.test(r.iz) && /jabalina/.test(r.iz), 'el izado dice lo del documento');
    const r2 = await p.evaluate(() => { window.__baremoNube = Object.assign({}, window.__baremoNube || {}, { pasos: { pat: '1. Lo mío' }, pasos209: { pat: 1 } }); window.aplicarBaremoDeLaNube(); return (ACTIVIDADES_CATALOGO.find((x) => x.id === 'pat') || {}).pasos; });
    c(r2 === '1. Lo mío', 'si alguien lo corrigió después de la v209, queda lo corregido');
    const r3 = await p.evaluate(() => { window.__baremoNube.pasos = { excavacion: '1. viejo' }; window.aplicarBaremoDeLaNube(); return (ACTIVIDADES_CATALOGO.find((x) => x.id === 'excavacion') || {}).pasos; });
    c(/vallar toda el área/.test(r3), 'lo viejo guardado en la base no le gana al documento');
    await A.browser.close();
  }
  if (SOLO(3)) {
    const d = datos147(); const o = d.db.ordenesTrabajo.ot1; o.campo = Object.assign({}, o.campo, { check209: { montaje_prfv: { it: { izada: { s: 1, por: 'Juan Pérez', ts: Date.now() }, cable: { s: 1 }, telgopor: { v: 'Civil' } }, falta: { txt: 'No llegó el vínculo', faltan: ['vinculo'], por: 'Juan Pérez', ts: Date.now() } } } });
    const A = await abrir(Object.assign({ datos: d, sesion: 'lucia', cel, espera: 5000 }, OP)); const p = A.page;
    const r = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot1'); const h = window.__cdOficinaHtml(o); return h; });
    c(/Checklist de la cuadrilla/.test(r) && /3 de 10/.test(r) && /No llegó el vínculo/.test(r) && /telgopor[^<]*<b>Civil/.test(r), 'el «📸 Avance» con el checklist, lo que falta y la nota');
    const ok206 = await p.evaluate(async () => { if (!window.__ct206) return 'sin'; window.__ct206.abrir({ ot: 'ot1' }); await new Promise((r) => setTimeout(r, 900)); const b = document.querySelector('#ct206Ov [data-c6t]'); b && b.click(); await new Promise((r) => setTimeout(r, 900)); const x = document.querySelector('#ct206Ov .c9-of'); return x ? x.innerText : ''; });
    c(/3 de 10/.test(ok206), '«Cerrar por tarea» lo muestra (' + String(ok206).slice(0, 60) + ')');
    await shot(p, '6_oficina_cerrar');
    await A.browser.close();
  }
  if (SOLO(4)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 5000 }, OP)); const p = A.page;
    await p.evaluate(() => window.mostrarVista('produccion')); await p.waitForTimeout(800);
    await p.evaluate(() => { const b = document.querySelector('#viewProduccion [data-sub="baremo"]'); b && b.click(); }); await p.waitForTimeout(2200);
    const t = await p.evaluate(() => (document.getElementById('pt209') || {}).innerText || '');
    c(/15 puntos/.test(t) && /Inspección interna/.test(t), 'la tarjeta de las inspecciones en «Cuánto vale cada tarea»');
    await p.evaluate(() => document.getElementById('pt209').scrollIntoView()); await shot(p, '7_inspecciones');
    await p.click('[data-pt209="poner"]'); await p.waitForTimeout(400);
    c(/Seguro/.test(await p.evaluate(() => document.getElementById('pt209').innerText)), 'pide «Sí» antes');
    await p.click('[data-pt209="si"]'); await p.waitForTimeout(2500);
    const v = await p.evaluate(() => [window.__auditPuntos.vigente('inspeccion_interna'), window.__auditPuntos.vigente('inspeccion')]);
    c(v[0] === 15 && v[1] === 15, 'las dos valen 15 (' + v.join(', ') + ')');
    const b = await p.evaluate(async () => (await firebase.firestore().collection('configEquipo').doc('baremo').get()).data() || {});
    c(b.baremo && b.baremo.inspeccion_interna.pts === 15 && (b.hist || []).some((h) => h.k === 'inspeccion' && /15 puntos/.test(h.motivo)), 'guardado con historial y motivo');
    await A.browser.close();
    const B = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 5000 }, OP));
    c(!(await B.page.$('#pt209')), 'la cuadrilla no la ve'); await B.browser.close();
  }
  if (SOLO(5)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 6000 }, OP, { v209: false })); const p = A.page;
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    c(!(await p.$('#mtApp .c9')), '__v209No: sin checklist');
    c(await p.evaluate(() => !/hasta 12 de PRFV/.test((ACTIVIDADES_CATALOGO.find((x) => x.id === 'montaje_prfv') || {}).pasos || '')), '__v209No: los pasos de antes');
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})();
