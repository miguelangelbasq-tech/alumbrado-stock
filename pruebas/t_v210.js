// v210 · los puntos de cada tarea (Ángel 09/12), los extras del «☑ Antes de mandar», la acometida a 9, la espuma
// pendiente y la tarea nueva «Conexión del tablero en el poste».
//  0) Juan en el celu: el izado pide las columnas cargadas y las que quedaron sin cable; el poste «¿Pasamos los cables?»;
//     la acometida con racks, cable de alimentación y la espuma («No» pide el porqué y se manda igual con la nota).
//  1) Los puntos: base + extras en puntosDeOrden y el auditor (la misma cuenta); acometida = 9 sin importar los metros.
//  2) Producción: «Puntos nuevos de las tareas» con «Sí» (historial con motivo); la de las inspecciones de la v209 no sale.
//  3) La oficina: los extras en «📸 Avance» / «Cerrar por tarea» y «Crear la tarea de mañana» de la espuma (misma persona).
//  4) El diccionario: «Armado del tablero en galpón», «Conexión del tablero en el poste» con su paso a paso y checklist.
//  5) __v210No: todo como la v209.
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const CAP = process.env.CAP;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= 210; v++) OP['v' + v] = true;
const shot = async (p, n) => { if (CAP) { require('fs').mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + '.png' }); } };
const ot1 = async (p) => p.evaluate(async () => (await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {});
const segur = async (p) => { for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(400); } };
const sacaVi = async (p) => { await p.evaluate(() => { const b = document.querySelector('#viOv .vi-no') || document.querySelector('#viOv [data-vi="x"]'); b && b.click(); }); await p.waitForTimeout(500); await p.evaluate(() => { const v = document.getElementById('viOv'); v && v.remove(); }); };
const CK = (it) => ({ it: Object.fromEntries(Object.entries(it).map(([k, v]) => [k, Object.assign({ por: 'Juan Pérez', ts: Date.now() }, v === true ? { s: 1 } : typeof v == 'object' ? v : { v })])) });
function datos(op = {}) {
  const d = datos147(); const o = d.db.ordenesTrabajo.ot1;
  o.actividades = ['montaje_prfv', 'poste_tablero', 'acometida_aerea'];
  o.previsto = { montaje_prfv: 4, poste_tablero: 1, acometida_aerea: 25 };
  if (op.check) o.campo = Object.assign({}, o.campo, { check209: {
    montaje_prfv: CK({ cargadas: 4, sinCable: 1, sucios: 2, telgN: 1 }),
    poste_tablero: CK({ cablePoste: 'No', conTablero: true }),
    acometida_aerea: CK({ racksN: 2, cableAli: true, espuma: 'No' }),
  } });
  if (op.cerrada) { o.estado = 'Terminada'; o.cierre = { cantidades: { montaje_prfv: 4, poste_tablero: 1, acometida_aerea: 25 }, fecha: o.fecha }; }
  return d;
}
(async () => {
  const c = prueba('v210' + (cel ? ' cel' : ''));
  const sel = (k) => `#mtApp .mt-tarea[data-k="${k}"]`;
  if (SOLO(0)) {
    const A = await abrir(Object.assign({ datos: datos(), sesion: 'juan', cel: true, espera: 6000 }, OP)); const p = A.page; p.on('dialog', (x) => x.accept());
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500); await segur(p);
    const r = await p.evaluate((S) => { const t = (k) => document.querySelector(S.replace('K', k) + ' .c9'); const iz = t('montaje_prfv'), po = t('poste_tablero'), ac = t('acometida_aerea'); return { iz: iz && iz.innerText, po: po && po.innerText, ac: ac && ac.innerText, izN: iz && iz.querySelector('[data-c9n="sinCable"]') && iz.querySelector('[data-c9n="cargadas"]') ? 1 : 0 }; }, sel('K'));
    c(r.izN && /SIN el cable pasado/.test(r.iz) && /cargamos en el galpón/.test(r.iz), 'el izado pide las columnas cargadas y las que quedaron sin cable');
    c(/muy sucios/.test(r.iz) && /telgopor/.test(r.iz), 'y los extras (pozo sucio, telgopor, acometida cavada)');
    c(r.po && /Pasamos los cables/.test(r.po) && /junto con el poste \(\+2\)/.test(r.po), 'el poste: «¿Pasamos los cables?» y «subimos el tablero con el poste (+2)»');
    c(r.ac && /espuma de poliuretano/.test(r.ac) && /\+1,50/.test(r.ac) && /cable de alimentación \(\+1\)/.test(r.ac), 'la acometida: racks (+1,50), cable (+1) y la espuma');
    // izado: números
    await p.evaluate((T) => { const f = (id, v) => { const i = document.querySelector(T + ' [data-c9n="' + id + '"]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }; f('cargadas', '4'); }, sel('montaje_prfv')); await p.waitForTimeout(500);
    await p.evaluate((T) => { const f = (id, v) => { const i = document.querySelector(T + ' [data-c9n="' + id + '"]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }; f('sinCable', '1'); }, sel('montaje_prfv')); await p.waitForTimeout(500);
    await p.evaluate((T) => { const f = (id, v) => { const i = document.querySelector(T + ' [data-c9n="' + id + '"]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }; f('sucios', '2'); }, sel('montaje_prfv')); await p.waitForTimeout(800);
    const d1 = await ot1(p); const it = (((d1.campo || {}).check209 || {}).montaje_prfv || {}).it || {};
    c(it.cargadas && it.cargadas.v === 4 && it.sinCable.v === 1 && it.sucios.v === 2, 'queda en la orden (4 cargadas, 1 sin cable, 2 pozos sucios)');
    await shot(p, '1_izado');
    // acometida: espuma «No» → pide el porqué
    await p.evaluate((T) => { const q = (s) => document.querySelector(T + ' ' + s); ['racks', 'pre', 'foto'].forEach((id) => q('[data-c9t="' + id + '"]').click()); }, sel('acometida_aerea')); await p.waitForTimeout(900);
    for (const [id, v] of [['racksN', '2'], ['dist', '30'], ['gan', '3']]) { await p.evaluate(([T, id, v]) => { const i = document.querySelector(T + ' [data-c9n="' + id + '"]'); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [sel('acometida_aerea'), id, v]); await p.waitForTimeout(500); }
    await p.evaluate((T) => document.querySelector(T + ' [data-c9t="cableAli"]').click(), sel('acometida_aerea')); await p.waitForTimeout(500);
    await p.evaluate((T) => document.querySelector(T + ' [data-c9e="espuma"][data-c9v="No"]').click(), sel('acometida_aerea')); await p.waitForTimeout(800);
    const cnt = await p.evaluate((T) => document.querySelector(T + ' .c9-cnt').textContent, sel('acometida_aerea'));
    c(/^6 de 7$/.test(cnt), '«No» en la espuma cuenta como sin hacer (' + cnt + ')');
    await p.evaluate((T) => { const b = document.querySelector(T + ' [data-a3="listo"]') || document.querySelector(T + ' [data-et="si"]'); b && b.click(); }, sel('acometida_aerea')); await p.waitForTimeout(900);
    const pan = await p.evaluate((T) => { const x = document.querySelector(T + ' .c9-pan'); return x ? x.innerText : ''; }, sel('acometida_aerea'));
    c(/Te falta tildar/.test(pan) && /espuma/.test(pan), '«Listo» pide el porqué de la espuma');
    await p.fill(sel('acometida_aerea') + ' .c9-pan textarea', 'No había espuma en el pañol').catch(async () => { await p.evaluate((T) => { const t = document.querySelector(T + ' .c9-pan textarea'); t.value = 'No había espuma en el pañol'; t.dispatchEvent(new Event('input', { bubbles: true })); }, sel('acometida_aerea')); });
    await p.waitForTimeout(300); await shot(p, '2_espuma');
    await p.evaluate((T) => document.querySelector(T + ' [data-c9="igual"]').click(), sel('acometida_aerea')); await p.waitForTimeout(1500); await sacaVi(p);
    const d2 = await ot1(p); const ac = (((d2.campo || {}).check209 || {}).acometida_aerea || {});
    c(ac.it && ac.it.espuma.v === 'No' && ac.falta && /espuma en el pañol/.test(ac.falta.txt), 'queda «No» con el porqué');
    c(!A.errores.length, 'sin errores (' + A.errores.slice(0, 2).join(' | ') + ')');
    await A.browser.close();
  }
  if (SOLO(1)) {
    const A = await abrir(Object.assign({ datos: datos({ check: true, cerrada: true }), sesion: 'admin', cel, espera: 5000 }, OP)); const p = A.page;
    const r = await p.evaluate(() => {
      const o = ordenesTrabajo.find((x) => x.id === 'ot1'), v = (k) => window.__auditPuntos.vigente(k);
      const P = window.puntosDeOrden(o, true), C = window.__auditPuntos.cuenta(o);
      const ren = (R, k) => (R.renglones || []).find((x) => x.k === k) || {};
      return { tot: P.total, aud: C.total, iz: ren(P, 'montaje_prfv').pts, po: ren(P, 'poste_tablero').pts, ac: ren(P, 'acometida_aerea').pts, vIz: v('montaje_prfv'), vPo: v('poste_tablero'), suma: P.porPersona.reduce((s, x) => s + x.pts, 0) };
    });
    c(Math.abs(r.iz - (4 * r.vIz + 2)) < 1e-6, 'izado: 4 × ' + r.vIz + ' − 3 (sin cable) + 4 (2 pozos sucios) + 1 (telgopor) = ' + r.iz);
    c(Math.abs(r.po - (r.vPo - 1)) < 1e-6, 'poste: ' + r.vPo + ' − 3 (sin cables) + 2 (con el tablero) = ' + r.po);
    c(Math.abs(r.ac - 13) < 1e-6, 'acometida: 9 (no 25 m) + 3 (2 racks) + 1 (cable) = ' + r.ac);
    c(Math.abs(r.tot - r.aud) < 1e-6 && Math.abs(r.suma - r.tot) < 1e-6, 'el auditor da lo mismo y se reparte todo (' + r.tot + ' · ' + r.aud + ' · ' + r.suma + ')');
    await A.browser.close();
  }
  if (SOLO(2)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 5000 }, OP)); const p = A.page;
    await p.evaluate(() => window.mostrarVista('produccion')); await p.waitForTimeout(800);
    await p.evaluate(() => { const b = document.querySelector('#viewProduccion [data-sub="baremo"]'); b && b.click(); }); await p.waitForTimeout(2500);
    const t = await p.evaluate(() => (document.getElementById('pt210') || {}).innerText || '');
    c(/Puntos nuevos/.test(t) && /→ 20/.test(t) && /→ 10/.test(t) && /→ 15/.test(t), 'la tarjeta con los puntos nuevos (' + t.slice(0, 80).replace(/\n/g, ' ') + ')');
    c(!(await p.$('#pt209')), 'la de las inspecciones de la v209 no sale aparte');
    await p.evaluate(() => document.getElementById('pt210').scrollIntoView()); await shot(p, '3_puntos');
    await p.click('[data-pt210="poner"]'); await p.waitForTimeout(400);
    c(/Seguro/.test(await p.evaluate(() => document.getElementById('pt210').innerText)), 'pide «Sí» antes');
    await p.click('[data-pt210="si"]'); await p.waitForTimeout(4000);
    const v = await p.evaluate(() => Object.keys(window.__ex210.PTS).filter((k) => window.__auditPuntos.vigente(k) !== window.__ex210.PTS[k]));
    c(!v.length, 'quedan todos con el valor nuevo (' + v.join(',') + ')');
    const b = await p.evaluate(async () => (await firebase.firestore().collection('configEquipo').doc('baremo').get()).data() || {});
    c(b.baremo && b.baremo.excavacion.pts === 20 && b.baremo.poste_tablero.pts === 10 && (b.hist || []).some((h) => h.k === 'excavacion' && /09\/12/.test(h.motivo)), 'guardado con historial y motivo');
    await A.browser.close();
  }
  if (SOLO(3)) {
    const A = await abrir(Object.assign({ datos: datos({ check: true }), sesion: 'lucia', cel, espera: 5000 }, OP)); const p = A.page;
    const h = await p.evaluate(() => window.__cdOficinaHtml(ordenesTrabajo.find((x) => x.id === 'ot1')));
    c(/sin el cable pasado/.test(h) && /2 racks/.test(h) && /vale 9 por acometida/.test(h), 'el «📸 Avance» con los extras');
    c(/No pusieron la espuma/.test(h) && /con Juan/.test(h), 'y la espuma pendiente con «Crear la tarea de mañana con Juan»');
    const ok206 = await p.evaluate(async () => { window.__ct206.abrir({ ot: 'ot1' }); await new Promise((r) => setTimeout(r, 900)); const b = [...document.querySelectorAll('#ct206Ov [data-c6t]')].find((x) => /acometida/i.test(x.innerText)) || document.querySelector('#ct206Ov [data-c6t]'); b && b.click(); await new Promise((r) => setTimeout(r, 900)); return (document.querySelector('#ct206Ov') || {}).innerText || ''; });
    c(/espuma/i.test(ok206), '«Cerrar por tarea» también');
    await shot(p, '4_espuma_oficina');
    const n0 = await p.evaluate(() => ordenesTrabajo.length);
    await p.evaluate(() => document.querySelector('[data-ex210="espuma"]').click()); await p.waitForTimeout(3000);
    const r = await p.evaluate(async () => { const s = await firebase.firestore().collection('ordenesTrabajo').get(); const all = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); const o = all.find((x) => x.id === 'ot1'); const n = all.find((x) => (x.actividadesManuales || []).some((m) => /Espuma/.test(m.actividad))); return { n: n && { fecha: n.fecha, gente: n.personalNombres, plaza: n.plazaId }, f: o.fecha, pasado: Object.keys(o.pasadoA || {}), ui: (document.querySelector('.ex210-e') || {}).innerText || '' }; });
    c(r.n && r.n.plaza === 'p1' || (r.n && r.n.plaza), 'se creó la tarea de la espuma en otra orden (' + JSON.stringify(r.n) + ')');
    c(r.n && r.n.fecha > r.f && (r.n.gente || []).length === 1 && /juan/.test(r.n.gente[0]), 'al día siguiente y solo con Juan');
    c(r.pasado.some((k) => /Espuma/i.test(k)) && /ya está en la orden/.test(r.ui), 'la orden de hoy dice que ya pasó');
    c(!A.errores.length, 'sin errores (' + A.errores.slice(0, 2).join(' | ') + ')');
    await A.browser.close();
  }
  if (SOLO(4)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 5000 }, OP)); const p = A.page;
    const r = await p.evaluate(() => { const C = ACTIVIDADES_CATALOGO, t = (k) => C.find((x) => x.id === k) || {}; return { arm: t('armado_tablero').label, con: t('conexion_tablero_poste').label, conP: t('conexion_tablero_poste').pasos || '', armP: t('armado_tablero').pasos || '', acP: t('acometida_aerea').pasos || '', L: ['conexion_tablero_poste', 'armado_tablero'].every((k) => window.__ch209.lista(k)), llenar: !!document.querySelector('#otActividades input[value="conexion_tablero_poste"], #otActividades [data-k="conexion_tablero_poste"]') }; });
    c(r.arm === 'Armado del tablero en galpón' && r.con === 'Conexión del tablero en el poste', 'las dos tareas del tablero con su nombre');
    c(/calcomanía/.test(r.armP) && /fotocontrol/.test(r.conP) && /9 puntos por acometida/.test(r.acP), 'con su paso a paso');
    c(r.L, 'y su «☑ Antes de mandar»');
    await A.browser.close();
  }
  if (SOLO(5)) {
    const A = await abrir(Object.assign({ datos: datos({ check: true, cerrada: true }), sesion: 'admin', cel, espera: 5000 }, OP, { v210: false })); const p = A.page;
    const r = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot1'); const P = window.puntosDeOrden(o, true); const v = (k) => window.__auditPuntos.vigente(k); return { tot: P.total, esp: o.cierre.cantidades.montaje_prfv * v('montaje_prfv') + v('poste_tablero') + 25 * v('acometida_aerea'), lab: (ACTIVIDADES_CATALOGO.find((x) => x.id === 'armado_tablero') || {}).label, con: !!ACTIVIDADES_CATALOGO.find((x) => x.id === 'conexion_tablero_poste') }; });
    c(Math.abs(r.tot - r.esp) < 1e-6, '__v210No: los puntos de siempre (' + r.tot + ')');
    c(r.lab === 'Armado y conexionado del tablero general' && !r.con, '__v210No: las tareas de antes');
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})();
