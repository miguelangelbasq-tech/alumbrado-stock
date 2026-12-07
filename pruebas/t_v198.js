// v198 · Los puntos de la orden por las tareas, no por las horas (Ángel 07/12).
//  OT-2026-198 de hoy en LOS ÁLAMOS: Pablo, Juan y Mario (los 3 Oficial), zanjeo 20 m y excavación 4 para toda la cuadrilla;
//  la cuadrilla cargó mal las horas (Juan 3 h, Mario 8 h) y la orden dice Pablo hasta las 14 (6 h).
//  0) cierre (Lucía): las horas quedan cargadas como siempre, el cartel dice que no cuentan, los puntos salen iguales para los 3;
//     al guardar: horasPersona guardadas (Pablo 6, Juan 3) y puntos fijados iguales; el auditor (v154) da lo mismo y lo explica.
//  1) puntosDeOrden: 0 h = 0 pts (no fue); el rol sigue pesando (Ayudante 0,6); asignada / repartida igual que antes.
//  2) __v198No: como antes (rol × horas).
const { abrir, prueba } = require('./h');
const { datos173 } = require('./datos173');
const cel = process.argv[2] === 'cel';
const REGLAS = !!process.env.REGLAS;
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
function datos198() {
  const d = datos173(), hoy = d.hoy, ahora = Date.now();
  const per = [{ nombre: 'Pablo Picone', rol: 'Oficial' }, { nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Mario Díaz', rol: 'Oficial' }];
  d.db.ordenesTrabajo.ot198 = { numero: 'OT-2026-198', fecha: hoy, plazaId: 'p1', plazaNombre: 'Plaza Los Álamos', obraId: '4031', horaInicio: '08:00', horaFin: '16:00', cuadrilla: 'Pablo, Juan y Mario',
    responsable: 'Pablo Picone', personal: per, personalNombres: ['pablo picone', 'juan perez', 'mario diaz'], actividades: ['zanjeo', 'excavacion'], previsto: { zanjeo: 20, excavacion: 4 }, actividadesManuales: [],
    horario: { 'Pablo Picone': { desde: '08:00', hasta: '14:00' } }, estado: 'En curso', creado: ahora - 3600e3, ts: ahora - 3600e3, creadoPor: 'lucia@ema-alumbrado.app',
    campo: { horas: { 'juan perez': { nombre: 'Juan Pérez', ini: '08:00', fin: '11:00', horas: 3 }, 'mario diaz': { nombre: 'Mario Díaz', ini: '08:00', fin: '16:00', horas: 8 } },
      marcas: { zanjeo: { hecho: true, cant: 20 }, excavacion: { hecho: true, cant: 4 } }, enviados: { 'juan perez': { ts: ahora - 600e3 } } } };
  return d;
}
(async () => {
  const c = prueba('v198' + (cel ? ' cel' : '') + (REGLAS ? ' REGLAS' : ''));
  const MOD = { ofPasos: true, porPartes: true, https: true, v153: true, v154: true, v173: true, v198: true, reglas: REGLAS, antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; } };
  let browser = null;
  const sesion = async (op) => { const A = await abrir(Object.assign({ sesion: 'lucia', datos: datos198(), browser, espera: 4500, cel }, MOD, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(800); return A; };
  const errsJs = (A) => (A.errores || []).filter((e) => !/Missing or insufficient permissions|permission-denied|ERR_|Failed to fetch|aborted|fetching the script|prueba|sin permiso|Sin permiso|unsupported MIME/i.test(e));
  const r1 = (x) => Math.round(x * 100) / 100;
  const pdo = (p, o) => p.evaluate((o) => { const z = window.puntosDeOrden(o); return Object.fromEntries((z.porPersona || []).map((x) => [x.nombre.split(' ')[0], Math.round(x.pts * 100) / 100])); }, o);
  const base = (cierre, personal) => ({ id: 'x', fecha: '2026-12-07', personal: personal || [{ nombre: 'Pablo Picone', rol: 'Oficial' }, { nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Mario Díaz', rol: 'Oficial' }],
    horaInicio: '08:00', horaFin: '16:00', actividades: ['zanjeo', 'excavacion'], previsto: { zanjeo: 20, excavacion: 4 }, cierre: Object.assign({ cantidades: { zanjeo: 20, excavacion: 4 }, horasPersonaV: 2 }, cierre) });

  // ================================================================= 0) el cierre
  if (SOLO(0)) {
    const A = await sesion(); const o = A.page;
    await o.evaluate(() => { window.mostrarVista('parte'); window.abrirCierreOt('ot198'); }); await o.waitForTimeout(1500);
    await o.evaluate(() => { document.querySelectorAll('#cierreCuerpo .cierre-qty').forEach((i) => { i.value = i.dataset.k === 'zanjeo' ? '20' : '4'; i.dispatchEvent(new Event('input', { bubbles: true })); }); }); await o.waitForTimeout(600);
    await o.evaluate(() => { const i = [...document.querySelectorAll('#cierreCuerpo .cierre-horas-p')].find((x) => /^Juan/.test(x.dataset.n)); i.value = '3'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await o.waitForTimeout(500);
    const hs = await o.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cierreCuerpo .cierre-horas-p')].map((i) => [i.dataset.n.split(' ')[0], +i.value || +i.placeholder])));
    c(hs.Pablo === 6 && hs.Juan === 3, 'las horas se cargan como siempre (Pablo 6 por el horario, Juan 3 a mano) · ' + JSON.stringify(hs));
    const hint = await o.evaluate(() => [...document.querySelectorAll('#cierreCuerpo .hint')].map((h) => h.textContent).join(' | '));
    c(/Los puntos no dependen de las horas/.test(hint), 'el cierre dice «Los puntos no dependen de las horas» · ' + (hint.match(/Los puntos no dependen[^|]{0,80}/) || [hint.slice(0, 100)])[0]);
    const pv = await o.evaluate(() => Object.fromEntries([...document.querySelectorAll('#cierreCuerpo .cierre-pers')].map((i) => [i.dataset.n.split(' ')[0], +String(i.value || i.placeholder).replace(',', '.')])));
    const esp = await o.evaluate(() => { const ot = ordenesTrabajo.find((x) => x.id === 'ot198'); const z = window.puntosDeOrden(Object.assign({}, ot, { cierre: { cantidades: { zanjeo: 20, excavacion: 4 }, horasPersona: { 'Pablo Picone': 6, 'Juan Pérez': 3, 'Mario Díaz': 8 }, horasPersonaV: 2 } })); return { total: z.total, pp: Object.fromEntries(z.porPersona.map((x) => [x.nombre.split(' ')[0], Math.round(x.pts * 100) / 100])) }; });
    c(esp.pp.Pablo === esp.pp.Juan && esp.pp.Juan === esp.pp.Mario && Math.abs(esp.pp.Pablo * 3 - esp.total) < 0.05, 'puntosDeOrden: 6 h, 3 h y 8 h dan lo mismo a los 3 (total ÷ 3) · ' + JSON.stringify(esp));
    c(!pv.Pablo || (Math.abs(pv.Pablo - pv.Juan) < 0.06 && Math.abs(pv.Juan - pv.Mario) < 0.06), 'en la pantalla del cierre los 3 iguales · ' + JSON.stringify(pv));
    await o.evaluate(() => { const r = document.querySelector('#cierreCuerpo input[name="coCierreResp"][value="no"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }); await o.waitForTimeout(200);
    await o.evaluate(() => window.guardarCierreOt()); await o.waitForTimeout(2400);
    const ot = await o.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}').ordenesTrabajo.ot198);
    const hp = (ot.cierre || {}).horasPersona || {}, pp = Object.fromEntries((((ot.cierre || {}).puntos || {}).porPersona || []).map((x) => [x.nombre.split(' ')[0], r1(x.pts)]));
    c(hp['Pablo Picone'] === 6 && hp['Juan Pérez'] === 3, 'las horas se guardan igual (para Gastos y los tiempos) · ' + JSON.stringify(hp));
    c(pp.Pablo === pp.Juan && pp.Juan === pp.Mario && pp.Pablo > 0, 'puntos fijados al cerrar: iguales para los 3 · ' + JSON.stringify(pp));
    const au = await o.evaluate(() => { const e = window.__auditPuntos.explicarOrden('ot198', { persona: 'Juan Pérez' }); return JSON.stringify(e); });
    c(/las horas no cuentan/.test(au), 'el auditor de puntos lo explica «por rol (las horas no cuentan)» · ' + (au.match(/[^"]{0,60}por rol[^"]{0,80}/) || [au.slice(0, 120)])[0]);
    const cu = await o.evaluate(() => { const ot = ordenesTrabajo.find((x) => x.id === 'ot198'); const z = window.__auditPuntos.cuenta(ot); return (z.personas || z.pp || []).map((x) => Math.round(x.pts * 100) / 100); });
    c(Array.isArray(cu) && cu.length === 3 && Math.abs(cu[0] - pp.Pablo) < 0.02 && Math.abs(cu[1] - pp.Juan) < 0.02, 'la cuenta del auditor da lo mismo que lo guardado · ' + JSON.stringify(cu));
    const rev = await o.evaluate(() => JSON.stringify((window.__auditPuntos.revisar({ otId: 'ot198' }) || {}).hallazgos || []));
    c(!/repartoNoSuma/.test(rev), 'el auditor no ve un reparto que no suma · ' + rev.slice(0, 120));
    c(errsJs(A).length === 0, 'sin errores · ' + errsJs(A).slice(0, 2).join(' | '));
    await A.ctx.close();
  }

  // ================================================================= 1) reglas de siempre que siguen
  if (SOLO(1)) {
    const A = await sesion(); const o = A.page;
    const cero = await pdo(o, base({ horasPersona: { 'Pablo Picone': 0, 'Juan Pérez': 3, 'Mario Díaz': 8 } }));
    c(cero.Pablo === 0 && cero.Juan === cero.Mario && cero.Juan > 0, '0 horas = 0 puntos (no fue), los otros dos iguales · ' + JSON.stringify(cero));
    const rol = await pdo(o, base({ horasPersona: { 'Juan Pérez': 3 } }, [{ nombre: 'Pablo Picone', rol: 'Oficial' }, { nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Mario Díaz', rol: 'Ayudante' }]));
    c(rol.Pablo === rol.Juan && Math.abs(rol.Mario / rol.Pablo - 0.6) < 0.01, 'el rol sigue pesando: Ayudante 0,6 de un Oficial · ' + JSON.stringify(rol));
    const asg = await pdo(o, Object.assign(base({ horasPersona: { 'Juan Pérez': 3 } }), { asignada: { zanjeo: 'Juan Pérez' } }));
    const tot = await o.evaluate((x) => window.puntosDeOrden(x).total, base({}));
    const excav = await o.evaluate((x) => window.puntosDeOrden(Object.assign({}, x, { cierre: Object.assign({}, x.cierre, { cantidades: { excavacion: 4 } }) })).total, base({}));
    c(Math.abs(asg.Juan - ((tot - excav) + excav / 3)) < 0.05 && asg.Pablo === asg.Mario, 'la tarea asignada sigue siendo de quien la tiene · ' + JSON.stringify(asg));
    c(errsJs(A).length === 0, 'sin errores (1)');
    await A.ctx.close();
  }

  // ================================================================= 3) imprimir «Cuánto vale cada tarea»
  if (SOLO(3)) {
    const A = await sesion({ v190: true }); const p = A.page;
    await p.evaluate(() => mostrarVista('produccion')); await p.waitForTimeout(600);
    await p.evaluate(() => { const b = [...document.querySelectorAll('#subtabsProd .subtab')].find((x) => /vale/i.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(800);
    const bt = await p.evaluate(() => { const b = document.getElementById('imp198Btn'); if (!b) return null; const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, ve: r.width > 0 && getComputedStyle(b).display !== 'none' }; });
    c(bt && bt.ve && bt.h >= 44, 'el botón «🖨 Imprimir» está en «Cuánto vale cada tarea» (≥ 44 px) · ' + JSON.stringify(bt));
    await p.click('#imp198Btn'); await p.waitForTimeout(1500);
    const h = await p.evaluate(() => { const ov = document.getElementById('hojaOv'); if (!ov) return null; const d = ov.querySelector('iframe').contentDocument; return { tit: (ov.querySelector('.hj-tit b') || {}).textContent || '', txt: d && d.body ? d.body.innerText.replace(/\s+/g, ' ') : '', filas: d ? d.querySelectorAll('tbody tr').length : 0, bots: [...ov.querySelectorAll('[data-hj]')].map((b) => b.dataset.hj) }; });
    c(h && /Cuánto vale cada tarea/.test(h.tit + h.txt) && h.bots.indexOf('imprimir') >= 0, 'abre la hoja A4 con Imprimir · ' + (h ? h.tit + ' · ' + h.bots.join(',') : 'sin hoja'));
    const esp = await p.evaluate(() => { const b = window.baremoActual(); return { pts: b.excavacion && b.excavacion.pts, n: window.__imp198.filas().length }; });
    c(h && h.filas === esp.n && h.filas > 30 && /Obra civil/.test(h.txt) && /Excavación de pozos/.test(h.txt), 'las tareas por rubro con sus puntos (' + (h && h.filas) + ' tareas) · ' + (h ? (h.txt.match(/Excavación de pozos[^A-Z]{0,30}/) || [''])[0] : ''));
    const ret = await p.evaluate(() => window.__imp198.filas().some((f) => f.k === 'acometida' || f.k === 'tablero'));
    c(!ret, 'sin las tareas retiradas (las viejas que ya no se usan)');
    const fant = await p.evaluate(() => { const b = window.baremoActual(); b.propia_borrada = { un: 'unidad', pts: 2 }; const f = window.__imp198.filas(); delete b.propia_borrada; return f.some((x) => /propia_/.test(x.k + x.label)); });
    c(!fant, 'una tarea propia borrada (que quedó en el baremo) no sale con su nombre interno');
    c(h && !/\$/.test(h.txt), 'sin plata ($)');
    if (process.env.CAP) { require('fs').mkdirSync(process.env.CAP, { recursive: true }); await p.screenshot({ path: process.env.CAP + '/v198_imprimir' + (cel ? '_cel' : '') + '.png' }); }
    c(errsJs(A).length === 0, 'sin errores (imprimir)');
    await A.ctx.close();
  }

  // ================================================================= 2) apagado
  if (SOLO(2)) {
    const A = await sesion({ antes: () => { window.__v198No = true; window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; } }); const o = A.page;
    const v = await pdo(o, base({ horasPersona: { 'Pablo Picone': 6, 'Juan Pérez': 3, 'Mario Díaz': 8 } }));
    c(v.Juan < v.Pablo && v.Pablo < v.Mario, '__v198No: como antes, por rol × horas · ' + JSON.stringify(v));
    c(await o.evaluate(() => { const b = document.getElementById('imp198Btn'); return !b || getComputedStyle(b).display === 'none'; }), '__v198No: sin el botón de imprimir');
    await A.ctx.close();
  }
  if (browser) await browser.close(); process.exit(c.fin() ? 1 : 0);
})();
