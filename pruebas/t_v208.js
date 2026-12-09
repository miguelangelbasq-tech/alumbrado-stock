// v208 · Repartir más automático (Ángel 09/12): especialidad (1), parejas (2), que elija la cuadrilla (4) y «✋ Quedármela».
//  0) Lucía: «👥 Repartir la obra» Los Álamos mañana con Pablo, Pedro (pareja, izaje), Juan (vínculos, cargado) y Mario (lo que
//     hizo: hormigón) → «⚡ Repartir por especialidad» → el montaje mitad y mitad Pablo / Pedro con sus columnas, el vínculo a
//     Juan, el hormigonado a Mario, la inspección a todos; el vínculo «🙋 Que la elija la cuadrilla» → emitir → ot.aElegir.
//     «⚙ Especialidades»: cambiar a Mario → configEquipo/personal.especialidades.
//  1) OT-2026-193 (hoy, Juan y Mario) con el zanjeo «para elegir»: Juan ve «✋ Esta la hago yo» en Mis tareas y en «🤝 Ayudar»
//     → campo.tomadas; los puntos del zanjeo pasan a Juan; Mario la ve «La tomó Juan» y en Ayudar con «✋ Quedármela».
//  2) La oficina la pasa a su nombre sola (asignada) y antes de cerrar.
//  3) «✋ Quedármela» con dueño: Juan pide el tablero de Mario → Mario acepta → reparto: lo que falta es de Juan.
//  5) «📝 ¿Faltó algo?»: Juan manda el zanjeo → «Sí, faltó algo» → Jabalina + texto → campo.faltantes; «No, quedó todo» no anota.
//  6) La oficina: Obras › «📝 Notas de faltantes», el legajo, cerrar (→ «Notas cerradas»), reabrir, anotar a mano, el
//     recordatorio en «Llenar orden» y en «Repartir la obra»; Dirección mira sin botones.
//  4) Reglas viejas: «Quedármela» avisa (Ayudar sigue); a las 08:30 lo que sigue sin dueño avisa a la oficina una vez; __v208No.
const fs = require('fs');
const { abrir, prueba, DOM } = require('./h');
const { datos193 } = require('./datos193');
const CAP = process.env.CAP || '';
const REGLAS = !!process.env.REGLAS;
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const datos = (op = {}) => {
  const d = datos193(), P = d.db.configEquipo.personal, hoy = d.hoy;
  P.equiposHab = [{ nombres: ['Pablo Picone', 'Pedro Gómez'], vehiculoId: '', tareas: 'izaje' }];
  P.especialidades = { 'pablo picone': ['izaje'], 'pedro gomez': ['izaje'], 'juan perez': ['vinculo'] };
  // Mario: lo que hizo (2 hormigonados en órdenes viejas)
  const vieja = (id, f) => ({ numero: id.toUpperCase(), fecha: f, plazaId: 'p2', plazaNombre: 'Plaza Las Acacias', personal: [{ nombre: 'Mario Díaz', rol: 'Oficial' }], personalNombres: ['mario diaz'], actividades: ['hormigonado'], previsto: { hormigonado: 2 }, asignada: { hormigonado: 'Mario Díaz' }, estado: 'Terminada', creado: Date.now() - 864e6 });
  const ayer = (n) => { const x = new Date(hoy + 'T12:00:00'); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  d.db.ordenesTrabajo.ov1 = vieja('ov1', ayer(5)); d.db.ordenesTrabajo.ov2 = vieja('ov2', ayer(9));
  if (op.elegir) d.db.ordenesTrabajo.ot193.aElegir = ['zanjeo'];
  if (op.faltante) d.db.ordenesTrabajo.ot193.campo.faltantes = { fa1: { id: 'fa1', texto: 'Falta la jabalina de la Col 4', k: 'zanjeo', tarea: 'Zanjeo troncal', por: 'Juan Pérez', porClave: 'juan perez', ts: Date.now() - 3600e3 } };
  if (op.tomada) d.db.ordenesTrabajo.ot193.campo.tomadas = { zanjeo: { 'juan perez': { nombre: 'Juan Pérez', ts: Date.now() - 600e3 } } };
  return d;
};
(async () => {
  const c = prueba('v208' + (REGLAS ? ' REGLAS' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v173: true, v191: true, v192: true, v193: true, v194: true, v208: true, reglas: REGLAS,
    antes: () => { window.__pmPausa = true; window.__cvSinMic = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; window.__rp208Ahora = () => { const d = new Date(); d.setHours(7, 0, 0, 0); return d; }; } };
  let browser = null;
  const sesion = async (quien, op, d) => {
    const A = await abrir(Object.assign({ sesion: quien, datos: d || datos(), browser, espera: 4500 }, MOD, { cel: !process.env.PC }, op || {})); browser = A.browser;
    A.page.on('dialog', (x) => x.accept());
    await A.ctx.grantPermissions(['geolocation'], { origin: 'https://app.test' }); await A.ctx.setGeolocation({ latitude: -31.40, longitude: -64.20, accuracy: 8 });
    await A.page.waitForTimeout(900); return A;
  };
  const otra = async (A, quien, op) => { const B = await abrir(Object.assign({ sesion: quien, browser: A.browser, ctx: A.ctx, espera: 4500 }, MOD, { cel: !process.env.PC }, op || {})); B.page.on('dialog', (x) => x.accept()); await B.page.waitForTimeout(900); return B; };
  const foto = async (p, n) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + '.png' }); };
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const ordenes = async (p) => Object.entries((await db(p)).ordenesTrabajo || {}).map(([id, o]) => Object.assign({ id }, o));
  const ot = async (p, id) => (await ordenes(p)).find((x) => x.id === id);
  const tablero = async (p) => { await p.evaluate(() => { mostrarVista('parte'); irSubOrdenes('tablero'); }); await p.waitForTimeout(1800); };
  const t = (p, s) => p.locator('#rp194Ov ' + s).first().click();
  const sumar = async (p, n) => { await t(p, '[data-rp194="sumar"]'); await p.fill('#rp194Q', n); await p.waitForTimeout(150); await t(p, '[data-rp194s]'); await p.waitForTimeout(120); };
  const manana = (p) => p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return fechaAISO(d); });
  const scrollX = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const ayudar = async (p) => {
    await p.evaluate(() => mostrarVista('mistareas')); await p.waitForTimeout(1200);
    await p.evaluate(() => window.__ay193.abrir()); await p.waitForTimeout(500);
    if (await p.$('#ay193Ov [data-ay193mot]')) { await p.click('[data-ay193mot="Hay que esperar"]'); await p.click('[data-ay193="seguir"]'); }
    await p.waitForFunction(() => window.__ay193.estado().op && !window.__ay193.estado().buscando, null, { timeout: 8000 }).catch(() => { });
    await p.waitForTimeout(400);
    return p.evaluate(() => document.getElementById('ay193Ov').innerText);
  };
  const ptsDe = (p, id, n) => p.evaluate(([id, n]) => { const o0 = ordenesTrabajo.find((x) => x.id === id); const o = Object.assign({}, o0, { cierre: { cantidades: Object.assign({}, o0.previsto) } }); const r = ((puntosDeOrden(o) || {}).porPersona || []).find((x) => x.nombre === n); return Math.round(((r && r.pts) || 0) * 100) / 100; }, [id, n]);   // como si se cerrara con todo hecho

  // ================================================================= 0) repartir por especialidad + pareja + para elegir
  if (SOLO(0)) {
    const A = await sesion('lucia'); const p = A.page;
    await tablero(p); await p.click('#rp194Tb button'); await p.waitForTimeout(400);
    const f = await manana(p);
    await p.selectOption('#rp194Obra', 'p1'); await p.waitForTimeout(300);
    for (const n of ['Pablo', 'Pedro', 'Juan', 'Mario']) await sumar(p, n);
    const esp = await p.evaluate(() => ['Pablo Picone', 'Mario Díaz'].map((n) => __rp208.especDe(n)));
    c(esp[0].fuente === 'cargada' && esp[0].rubros.join() === 'izaje' && esp[1].fuente === 'hizo' && esp[1].rubros.join() === 'civil', 'especialidad: Pablo cargada (izaje), Mario según lo que hizo (pozos y hormigón) · ' + JSON.stringify(esp));
    c(await p.isVisible('#rp194Ov [data-rp194="solo"].btn-primary') && /especialidad/.test(await p.locator('#rp194Ov [data-rp194="solo"]').innerText()), '«⚡ Repartir por especialidad» como botón principal');
    await t(p, '[data-rp194="solo"]'); await p.waitForTimeout(250);
    const st = await p.evaluate(() => { const S = __rp194.estado(), P = __rp194.plan(); return { msg: S.msg, T: JSON.parse(JSON.stringify(S.T)), F: P.F }; });
    const mo = st.T.montaje_prfv || {};
    c(mo.por && mo.por['Pablo Picone'] > 0 && mo.por['Pedro Gómez'] > 0 && Math.abs(mo.por['Pablo Picone'] - mo.por['Pedro Gómez']) <= 1 && !mo.juntos, 'el montaje a la pareja Pablo y Pedro, mitad y mitad · ' + JSON.stringify(mo));
    const rmo = (st.F.reparto || {}).montaje_prfv || [];
    c(rmo.length === 2 && rmo.every((x) => x.cols && x.cols.length) && rmo[0].cols.every((x) => rmo[1].cols.indexOf(x) < 0), 'cada uno sus columnas (seguidas, sin repetir) · ' + JSON.stringify(rmo));
    c((st.F.asignada || {}).armado_vinculo === 'Juan Pérez' && (st.F.asignada || {}).hormigonado === 'Mario Díaz', 'el vínculo a Juan, el hormigonado a Mario · ' + JSON.stringify(st.F.asignada));
    c(/Repartido por especialidad/.test(st.msg), 'dice cómo lo repartió · ' + st.msg);
    // el vínculo: que la elija la cuadrilla
    await t(p, '[data-rp194p^="Juan"]'); await t(p, '[data-rp194t="armado_vinculo"]'); await p.waitForTimeout(150);
    c(await p.isVisible('#rp194Ov [data-rp208el="armado_vinculo"][data-rp208v="1"]'), 'una tarea sin dueño: «🙋 Que la elija la cuadrilla»');
    await t(p, '[data-rp208el="armado_vinculo"][data-rp208v="1"]'); await p.waitForTimeout(150);
    const fila = await p.evaluate(() => document.querySelector('#rp194Ov [data-rp194k="armado_vinculo"]').innerText);
    c(/la eligen/.test(fila) && /Mejor la doy yo/.test(fila), 'queda «🙋 la eligen» · ' + fila.replace(/\n/g, ' | '));
    await foto(p, '0_repartir');
    c((await scrollX(p)) <= 0, 'sin scroll de costado');
    await t(p, '[data-rp194="ver"]'); await p.waitForTimeout(250);
    c(/Para que elijan[\s\S]*Armado del vínculo/.test(await p.locator('#rp194Ov').innerText()), '«Cómo queda»: «🙋 Para que elijan»');
    await foto(p, '0_comoqueda');
    await t(p, '[data-rp194="emitir"]');
    await p.waitForFunction(() => __rp194.estado().paso === 'ok' || /⚠/.test(__rp194.estado().msg || ''), null, { timeout: 15000 }).catch(() => { });
    const o = (await ordenes(p)).find((x) => x.plazaId === 'p1' && x.fecha === f);
    c(o && (o.aElegir || []).join() === 'armado_vinculo' && !(o.asignada || {}).armado_vinculo && !(o.reparto || {}).armado_vinculo && o.previsto.armado_vinculo > 0, 'la orden: aElegir = el vínculo, sin dueño · ' + JSON.stringify(o && { a: o.aElegir, as: o.asignada }));
    // especialidades
    await t(p, '[data-rp194="x"]').catch(() => { });
    await p.evaluate(() => { __rp194.abrir({ obra: 'p1' }); }); await p.waitForTimeout(300);
    await t(p, '[data-rp208="esp"]'); await p.waitForTimeout(300);
    const eh = await p.locator('#rp208Esp').innerText();
    c(/Especialidades/.test(eh) && /según lo que hizo/.test(eh), 'la hoja «⚙ Especialidades» (lo que hizo, en gris)');
    await p.locator('#rp208Esp [data-rp208esp="Mario Díaz"][data-rp208r="electrico"]').click();
    await p.locator('#rp208Esp [data-rp208="espg"]').click(); await p.waitForTimeout(900);
    const pe = (((await db(p)).configEquipo || {}).personal || {}).especialidades || {};
    c(pe['mario diaz'] && pe['mario diaz'].join() === 'civil,electrico' && pe['pablo picone'], 'guardado: configEquipo/personal.especialidades (Mario civil + tableros; los otros siguen) · ' + JSON.stringify(pe));
    c(/Guardado/.test(await p.locator('#rp208Esp').innerText()), '«✓ Guardado.»');
    await foto(p, '0_esp');
    await p.close();
  }

  // ================================================================= 1) la cuadrilla la toma
  if (SOLO(1)) {
    const A = await sesion('juan', {}, datos({ elegir: true })); const p = A.page;
    await p.waitForTimeout(800);
    const cab = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); return __mtTareaCab(o, { k: 'zanjeo' }); });
    c(/Para elegir/.test(cab) && /Esta la hago yo/.test(cab), 'Mis tareas: el zanjeo «🙋 Para elegir · ✋ Esta la hago yo»');
    const L = await ayudar(p);
    c(/PARA ELEGIR[\s\S]*Zanjeo/i.test(L), '«🤝 Ayudar»: sección «🙋 Para elegir» con el zanjeo');
    await foto(p, '1_ayudar');
    const antesJ = await ptsDe(p, 'ot193', 'Juan Pérez'), antesM = await ptsDe(p, 'ot193', 'Mario Díaz');
    await p.locator('#ay193Ov [data-rp208tom="ot193|zanjeo"]').click(); await p.waitForTimeout(1500);
    const o = await ot(p, 'ot193');
    const tom = (((o || {}).campo || {}).tomadas || {}).zanjeo || {};
    c(tom['juan perez'] && tom['juan perez'].nombre === 'Juan Pérez', 'campo.tomadas.zanjeo = Juan (en la base) · ' + JSON.stringify(tom));
    const despJ = await ptsDe(p, 'ot193', 'Juan Pérez'), despM = await ptsDe(p, 'ot193', 'Mario Díaz');
    c(despJ > antesJ && despM < antesM, 'los puntos del zanjeo pasan a Juan · Juan ' + antesJ + ' → ' + despJ + ' · Mario ' + antesM + ' → ' + despM);
    const cab2 = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); return __mtTareaCab(o, { k: 'zanjeo' }); });
    c(/La tomaste vos/.test(cab2) && /Dejarla/.test(cab2), 'Juan la ve «La tomaste vos · Dejarla»');
    const B = await otra(A, 'mario'); const q = B.page;
    await q.waitForTimeout(1200);
    const cab3 = await q.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); return __mtTareaCab(o, { k: 'zanjeo' }); });
    c(/La tomó Juan/.test(cab3) && /Sumarme/.test(cab3), 'Mario la ve «La tomó Juan · ✋ Sumarme»');
    const L2 = await ayudar(q);
    c(/Juan[\s\S]*Zanjeo[\s\S]*Ayudar a Juan[\s\S]*Quedármela/.test(L2), 'Mario en «🤝 Ayudar»: el zanjeo de Juan con «Ayudar a Juan» y «✋ Quedármela» · ' + L2.slice(0, 300).replace(/\n/g, ' | '));
    await foto(q, '1_mario');
    await q.close(); await p.close();
  }

  // ================================================================= 2) la oficina la pasa a su nombre
  if (SOLO(2)) {
    const A = await sesion('lucia', {}, datos({ elegir: true, tomada: true })); const p = A.page;
    await p.evaluate(() => { window.__rp208Quieto = 0; __rp208.tic(); }); await p.waitForTimeout(1500);
    const o = await ot(p, 'ot193');
    c(o && (o.asignada || {}).zanjeo === 'Juan Pérez' && o.asignada.armado_tablero === 'Mario Díaz', 'la oficina la pasó a nombre de Juan (asignada) sola · ' + JSON.stringify(o && o.asignada));
    const B = await sesion('lucia', {}, datos({ elegir: true, tomada: true })); const q = B.page;
    await q.evaluate(() => { window.__rp208Quieto = 9e9; }); await q.waitForTimeout(300);
    await q.evaluate(() => abrirCierreOt('ot193')); await q.waitForTimeout(2500);
    const o2 = await ot(q, 'ot193');
    c(o2 && (o2.asignada || {}).zanjeo === 'Juan Pérez', 'al abrir el cierre, antes la pasa a su nombre · ' + JSON.stringify(o2 && o2.asignada));
    await q.close(); await p.close();
  }

  // ================================================================= 3) «✋ Quedármela» con dueño
  if (SOLO(3)) {
    const A = await sesion('juan'); const p = A.page;
    const L = await ayudar(p);
    c(/Mario[\s\S]*tablero[\s\S]*Quedármela/i.test(L), 'Juan: el tablero de Mario con «✋ Quedármela»');
    const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('#ay193Ov .ay9-op')].find((x) => /tablero/i.test(x.textContent)); const bt = b && b.querySelector('[data-ay193modo="quedar"]'); if (!bt) return false; bt.click(); return true; });
    await p.waitForTimeout(1500);
    const ay = Object.values((await db(p)).ayudas || {});
    c(ok && ay.length === 1 && ay[0].modo === 'quedar' && ay[0].paraClave === 'mario diaz' && ay[0].k === 'armado_tablero', 'el pedido «quedar» (en la base) · ' + JSON.stringify(ay.map((a) => ({ m: a.modo, k: a.k, p: a.paraClave }))));
    const B = await otra(A, 'mario'); const q = B.page;
    await q.evaluate(() => mostrarVista('mistareas')); await q.waitForTimeout(2500);
    const card = await q.evaluate(() => [...document.querySelectorAll('.ay9-pide')].map((x) => x.innerText).join(' || '));
    c(/quiere quedarse con tu tarea/.test(card) && /Lo que ya hiciste sigue siendo tuyo/.test(card), 'Mario: «Juan quiere quedarse con tu tarea» · ' + card.replace(/\n/g, ' | '));
    await foto(q, '3_mario');
    await q.evaluate(() => { const b = document.querySelector('.ay9-pide [data-ay193si]'); b && b.click(); }); await q.waitForTimeout(2500);
    const o = await ot(q, 'ot193');
    const r = ((o || {}).reparto || {}).armado_tablero || [];
    c(r.length === 1 && r[0].nombre === 'Juan Pérez' && r[0].cant === 1, 'la orden: el tablero ahora es de Juan (reparto) · ' + JSON.stringify(r));
    const tk = await q.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); return [__mtAPI.tareasDe(o, 'Mario Díaz').map((x) => x.k), __mtAPI.tareasDe(o, 'Juan Pérez').map((x) => x.k)]; });
    c(tk[0].indexOf('armado_tablero') < 0 && tk[1].indexOf('armado_tablero') >= 0, 'Mario ya no lo tiene, Juan sí · ' + JSON.stringify(tk));
    await q.close(); await p.close();
  }


  // ================================================================= 5) la cuadrilla: «¿Faltó algo?»
  if (SOLO(5)) {
    const A = await sesion('juan'); const p = A.page;
    await p.evaluate(() => mostrarVista('mistareas')); await p.waitForTimeout(1200);
    await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); __mtAPI.guardar(o, { 'campo.tareaEnv.zanjeo.Juan Pérez': { estado: 'si', ts: Date.now(), por: 'Juan Pérez' } }); });
    await p.waitForTimeout(1300);
    const h = await p.evaluate(() => (document.getElementById('fa208Ov') || {}).innerText || '');
    c(/Mandaste «Zanjeo troncal»/.test(h) && /Faltó algo/.test(h) && /No, quedó todo/.test(h) && /Sí, faltó algo/.test(h), 'al mandar la tarea: «¿Faltó algo?» No / Sí · ' + h.replace(/\n/g, ' | ').slice(0, 160));
    await foto(p, '5_pregunta');
    await p.click('#fa208Ov [data-fa208="si"]'); await p.waitForTimeout(200);
    c(await p.evaluate(() => document.querySelector('#fa208Ov [data-fa208="guardar"]').disabled), 'sin escribir no guarda');
    await p.click('#fa208Ov [data-fa208r="Jabalina"]'); await p.waitForTimeout(100);
    await p.fill('#fa208Tx', 'Jabalina de la Col 4, no había en el camión'); await p.waitForTimeout(100);
    const chicos = await p.evaluate(() => [...document.querySelectorAll('#fa208Ov button')].filter((b) => b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim()));
    c(!chicos.length && (await scrollX(p)) <= 0, 'botones ≥ 44 px, sin scroll de costado · ' + JSON.stringify(chicos));
    await foto(p, '5_nota');
    await p.click('#fa208Ov [data-fa208="guardar"]'); await p.waitForTimeout(1800);
    const f = ((((await ot(p, 'ot193')) || {}).campo || {}).faltantes) || {};
    const v = Object.values(f);
    c(v.length === 1 && /Jabalina de la Col 4/.test(v[0].texto) && v[0].por === 'Juan Pérez' && v[0].k === 'zanjeo', 'campo.faltantes en la orden (en la base) · ' + JSON.stringify(v));
    c(!(await p.$('#fa208Ov')) && /Anotado/.test(await p.evaluate(() => (document.getElementById('fa208Toast') || {}).textContent || '')), 'se cierra y dice «📝 Anotado…»');
    // la otra tarea: «No, quedó todo»
    await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); __mtAPI.guardar(o, { 'campo.tareaEnv.armado_tablero.Juan Pérez': { estado: 'si', ts: Date.now(), por: 'Juan Pérez' } }); });
    await p.waitForTimeout(1300);
    await p.click('#fa208Ov [data-fa208="no"]'); await p.waitForTimeout(800);
    c(Object.keys(((((await ot(p, 'ot193')) || {}).campo || {}).faltantes) || {}).length === 1, '«No, quedó todo»: no anota nada');
    // «no se hizo»: no pregunta
    await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); __mtAPI.guardar(o, { 'campo.tareaEnv.otra.Juan Pérez': { estado: 'no', ts: Date.now(), por: 'Juan Pérez' } }); });
    await p.waitForTimeout(1200);
    c(!(await p.$('#fa208Ov')), '«No se hizo» (ya dice por qué): no pregunta');
    await p.close();
  }

  // ================================================================= 6) la oficina: notas, cerrar, recordatorio
  if (SOLO(6)) {
    const A = await sesion('lucia', {}, datos({ faltante: true })); const p = A.page;
    await p.evaluate(() => mostrarVista('obras')); await p.waitForTimeout(2000);
    const card = await p.evaluate(() => (document.getElementById('fa208Card') || {}).innerText || '');
    c(/Notas de faltantes · 1 abierta/.test(card) && /LAS ACACIAS: Falta la jabalina/.test(card), 'Obras: «📝 Notas de faltantes · 1 abierta» con la obra · ' + card.replace(/\n/g, ' | '));
    await foto(p, '6_obras');
    await p.click('#fa208Card button'); await p.waitForTimeout(400);
    const L = await p.locator('#fa208Lista').innerText();
    c(/Abiertas \(1\)/.test(L) && /Notas cerradas \(0\)/.test(L) && /Falta la jabalina de la Col 4/.test(L) && /Juan · Zanjeo troncal · OT-2026-193/.test(L), 'la hoja: Abiertas / Notas cerradas, con quién, la tarea y la orden');
    await p.click('#fa208Lista [data-fa208ci]'); await p.waitForTimeout(200);
    await p.fill('#fa208Nota', 'La puso Mario el lunes'); await p.click('#fa208Lista [data-fa208ce]'); await p.waitForTimeout(1500);
    const ob = (((await db(p)).avanceObras || {}).p2 || {}).faltantesCerradas || {};
    const cv = Object.values(ob)[0] || {};
    c(cv.cerrada === true && cv.nota === 'La puso Mario el lunes', 'cerrada en la base (avanceObras.faltantesCerradas) con cómo se resolvió · ' + JSON.stringify(ob));
    const L2 = await p.locator('#fa208Lista').innerText();
    c(/Abiertas \(0\)/.test(L2) && /Notas cerradas \(1\)/.test(L2), 'pasó a «Notas cerradas»');
    await p.click('#fa208Lista [data-fa208t="ce"]'); await p.waitForTimeout(300);
    c(/✓ Cerrada[\s\S]*La puso Mario el lunes/.test(await p.locator('#fa208Lista').innerText()), '«Notas cerradas»: la nota con «✓ Cerrada … La puso Mario el lunes»');
    await foto(p, '6_cerradas');
    await p.click('#fa208Lista [data-fa208re]'); await p.waitForTimeout(1200);
    c(/Abiertas \(1\)/.test(await p.locator('#fa208Lista').innerText()), '«↶ Reabrir» la vuelve a abiertas');
    await p.click('#fa208Lista [data-fa208="ox"]'); await p.waitForTimeout(200);
    // el legajo
    await p.evaluate(() => abrirLegajo('p2')); await p.waitForTimeout(2500);
    const s = await p.evaluate(() => (document.getElementById('lgFaSec') || {}).innerText || '');
    c(/Notas de faltantes/.test(s) && /Falta la jabalina/.test(s), 'el legajo: sección «📝 Notas de faltantes»');
    await p.click('#lgFaSec [data-fa208an]'); await p.waitForTimeout(200);
    await p.fill('#fa208An', 'Pegar la tapita del tablerito Col 2'); await p.click('#lgFaSec [data-fa208ag]'); await p.waitForTimeout(1500);
    const man = Object.values((((await db(p)).avanceObras || {}).p2 || {}).faltantesMano || {});
    c(man.length === 1 && /tapita/.test(man[0].texto), '«＋ Anotar faltante» a mano (avanceObras.faltantesMano)');
    await p.waitForTimeout(1600);
    c(/tapita/.test(await p.evaluate(() => document.getElementById('lgFaSec').innerText)), 'y se ve en el legajo');
    await foto(p, '6_legajo');
    // Llenar orden: el recordatorio
    await p.evaluate(() => { mostrarVista('parte'); irSubOrdenes('nueva'); }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const s = document.getElementById('otPlaza'); s.value = 'p2'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(2000);
    const rec = await p.evaluate(() => (document.getElementById('fa208Rec') || {}).innerText || '');
    c(/En esta obra faltó/.test(rec) && /jabalina/.test(rec) && /tapita/.test(rec), '«Llenar orden»: «📝 En esta obra faltó…» al elegir la obra · ' + rec.replace(/\n/g, ' | '));
    await foto(p, '6_llenar');
    await p.evaluate(() => { const s = document.getElementById('otPlaza'); s.value = 'p1'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(1800);
    c(!(await p.$('#fa208Rec')), 'otra obra sin faltantes: no aparece');
    await p.evaluate(() => __rp194.abrir({ obra: 'p2' })); await p.waitForTimeout(500);
    c(/En esta obra faltó/.test(await p.locator('#rp194Ov').innerText()), '«👥 Repartir la obra»: el mismo recordatorio');
    c((await scrollX(p)) <= 0, 'sin scroll de costado');
    await p.close();
    const B = await sesion('dir', {}, (() => { const d = datos({ faltante: true }); d.db.usuarios.uDir = { email: 'dir@' + DOM, usuario: 'dir', nombre: 'Roberto Dirección', rol: 'direccion', activo: true }; d.cuentas['dir@' + DOM] = { pass: 'clave123', uid: 'uDir' }; return d; })()); const q = B.page;
    await q.evaluate(() => mostrarVista('obras')); await q.waitForTimeout(2000);
    await q.evaluate(() => abrirLegajo('p2')); await q.waitForTimeout(2500);
    const sd = await q.evaluate(() => (document.getElementById('lgFaSec') || {}).innerHTML || '');
    c(/Falta la jabalina/.test(sd) && !/data-fa208ci|data-fa208an/.test(sd), 'Dirección: ve las notas, sin cerrar ni anotar');
    await q.close();
  }

  // ================================================================= 4) reglas viejas, aviso de las 08:30 y __v208No
  if (SOLO(4)) {
    if (REGLAS) {
      const A = await sesion('juan', { antes: () => { localStorage.setItem('stub.sinReglas208', '1'); window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } }); const p = A.page;
      await ayudar(p);
      await p.evaluate(() => { const b = [...document.querySelectorAll('#ay193Ov .ay9-op')].find((x) => /tablero/i.test(x.textContent)); b && b.querySelector('[data-ay193modo="quedar"]').click(); }); await p.waitForTimeout(1500);
      c(/Reglas v208/.test(await p.locator('#ay193Ov').innerText()), 'sin las reglas v208: «Quedármela» avisa que faltan publicarlas');
      await p.close();
    }
    const A = await sesion('lucia', { antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; window.__rp208Ahora = () => { const d = new Date(); d.setHours(9, 0, 0, 0); return d; }; } }, datos({ elegir: true })); const p = A.page;
    await p.evaluate(() => __rp208.avisoSinDueno()); await p.waitForTimeout(1500);
    await p.evaluate(() => __rp208.avisoSinDueno()); await p.waitForTimeout(800);
    const av = Object.values((await db(p)).avisosPush || {}).filter((a) => /sin dueño/.test(a.titulo || '') || /sin dueño/.test(a.cuerpo || ''));
    c(av.length >= 1 && av.every((a) => /Zanjeo/.test(a.cuerpo)) && new Set(av.map((a) => a.email)).size === av.length, 'a las 08:30 lo que sigue sin dueño: un aviso a la oficina (una vez) · ' + av.length);
    await p.close();
    const B = await sesion('juan', { v208: false }, datos({ elegir: true })); const q = B.page;
    const cab = await q.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); return __mtTareaCab(o, { k: 'zanjeo' }) || ''; });
    const L = await ayudar(q);
    await q.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot193'); __mtAPI.guardar(o, { 'campo.tareaEnv.zanjeo.Juan Pérez': { estado: 'si', ts: Date.now(), por: 'Juan Pérez' } }); }); await q.waitForTimeout(1300);
    c(!/Esta la hago yo/.test(cab) && !/Quedármela/.test(L) && /Pedirle a/.test(L) && !(await q.$('#fa208Ov')), '__v208No: como antes (sin «¿Faltó algo?»)');
    await q.close();
  }
  if (browser) await browser.close();
  process.exit(c.fin() ? 1 : 0);
})();
