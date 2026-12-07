// v193 · «🤝 Ayudar» (Ángel 06/12): la cuadrilla ayuda a un compañero aunque no haya terminado lo suyo; acepta el que tiene la
// tarea (o la oficina).
//  0) Juan (zanja trabada) → Mis tareas › «🤝 Ayudar» → «Falta material» → la lista (en tu obra / otras obras, a 3,2 km, ⭐)
//     → «Pedirle a Pablo» la excavación → ayudas «pedida», pausa en su orden, avisos a Pablo y a la oficina. Pablo (otra página)
//     ve «Juan quiere ayudarte» → «Aceptar» → la orden suma a Juan (personal, personalNombres, reparto Pablo 3 · Juan 2 con sus
//     columnas); el armado de luminaria sigue de Pablo y Pedro. Juan ve la excavación (2) y la franja «Ayudando a Pablo»;
//     «Volver a mis tareas». La oficina ve la pausa y la ayuda en el «📸 Avance».
//  1) Pedro dice que no; Lucía (oficina) ve «Pedidos de ayuda 1» y acepta por Mario (misma obra: el tablero pasa a ser de los dos).
//  2) REGLAS=1: Juan no se acepta solo ni se suma a una orden sin pedido aceptado; Mario no acepta lo de Pablo; nadie suma a otro.
//  3) Juan terminó lo suyo: «¿Ayudás a un compañero?» (Mis tareas y «Hoy»).
//  4) __v193No: nada.
const fs = require('fs');
const { abrir, prueba } = require('./h');
const { datos193 } = require('./datos193');
const CAP = process.env.CAP || '';
const REGLAS = !!process.env.REGLAS;
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
(async () => {
  const c = prueba('v193' + (REGLAS ? ' REGLAS' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v173: true, v191: true, v192: true, v193: true, reglas: REGLAS,
    antes: () => { window.__pmPausa = true; window.__cvSinMic = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } };
  let browser = null;
  const sesion = async (quien, op, datos) => {
    const A = await abrir(Object.assign({ sesion: quien, datos: datos || datos193(), browser, espera: 4500 }, MOD, { cel: true }, op || {})); browser = A.browser;
    A.page.on('dialog', (x) => x.accept());
    await A.ctx.grantPermissions(['geolocation'], { origin: 'https://app.test' }); await A.ctx.setGeolocation({ latitude: -31.40, longitude: -64.20, accuracy: 8 });
    await A.page.waitForTimeout(900); return A;
  };
  const otra = async (A, quien, op) => { const B = await abrir(Object.assign({ sesion: quien, browser: A.browser, ctx: A.ctx, espera: 4500 }, MOD, { cel: true }, op || {})); B.page.on('dialog', (x) => x.accept()); await B.page.waitForTimeout(900); return B; };
  const foto = async (p, n) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + '.png' }); };
  const errsJs = (A) => (A.errores || []).filter((e) => !/Missing or insufficient permissions|permission-denied|ERR_|Failed to fetch|aborted|fetching the script|prueba|sin permiso|Sin permiso|unsupported MIME/i.test(e));
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const ayudas = async (p) => Object.entries((await db(p)).ayudas || {}).map(([id, a]) => Object.assign({ id }, a));
  const mis = async (p) => { await p.evaluate(() => mostrarVista('mistareas')); await p.waitForTimeout(1300); };
  const scrollX = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const pedirA = async (p, quien, tarea, motivo) => {
    await mis(p);
    await p.click('#ay193Bar [data-ay193="abrir"]'); await p.waitForTimeout(500);
    if (motivo && await p.$('[data-ay193mot]')) { await p.click(`[data-ay193mot="${motivo}"]`); await p.click('[data-ay193="seguir"]'); }
    await p.waitForFunction(() => window.__ay193.estado().op && !window.__ay193.estado().buscando, null, { timeout: 8000 }).catch(() => { });
    await p.waitForTimeout(300);
    const ok = await p.evaluate(([quien, tarea]) => {
      const b = [...document.querySelectorAll('#ay193Ov .ay9-op')].find((x) => x.textContent.indexOf(tarea) >= 0 && x.querySelector(`[data-ay193p="${quien}"]`));
      const bt = b && b.querySelector(`[data-ay193p="${quien}"]`); if (!bt) return false; bt.click(); return true;
    }, [quien, tarea]);
    await p.waitForTimeout(1500);
    return ok;
  };

  // ================================================================= 0) Juan ayuda a Pablo en otra obra
  if (SOLO(0)) {
    const A = await sesion('juan'); const p = A.page;
    await p.evaluate(() => mostrarVista('inicio')); await p.waitForTimeout(1200);
    c(/Ayudar a un compañero/.test(await p.evaluate(() => { const e = document.querySelector('#cdApp .ay9-hoy'); return e ? e.innerText : ''; })), '«Hoy»: «🤝 Ayudar a un compañero» (debajo de los puntos)');
    await foto(p, '0_hoy');
    await mis(p);
    const bar = await p.evaluate(() => { const b = document.getElementById('ay193Bar'); const t = b && [...b.querySelectorAll('.ay9-tab')]; return b ? { txt: b.textContent, h: t.map((x) => x.getBoundingClientRect().height), arriba: b.getBoundingClientRect().top < document.getElementById('mtApp').getBoundingClientRect().top } : null; });
    c(bar && /Mis tareas/.test(bar.txt) && /Ayudar/.test(bar.txt) && bar.h.every((h) => h >= 44) && bar.arriba, 'arriba de Mis tareas: «📋 Mis tareas» · «🤝 Ayudar» (≥ 44 px) · ' + JSON.stringify(bar));
    await p.click('#ay193Bar [data-ay193="abrir"]'); await p.waitForTimeout(500);
    const h1 = await p.evaluate(() => document.getElementById('ay193Ov').innerText);
    c(/Todavía tenés una tarea sin terminar/.test(h1) && /Zanjeo/.test(h1) && /No llegó la grúa/.test(h1) && /Falta material/.test(h1) && /Hay que esperar/.test(h1) && /Otro/.test(h1), 'tiene la zanja sin terminar: pregunta por qué la deja (No llegó la grúa / Falta material / Hay que esperar / Otro)');
    c(await p.evaluate(() => document.querySelector('[data-ay193="seguir"]').disabled), 'sin elegir el motivo no sigue');
    await p.click('[data-ay193mot="Otro"]'); await p.waitForTimeout(200);
    c(!!(await p.$('#ay193Mot')) && !!(await p.$('[data-ay193="mic"]')), '«Otro»: se escribe o se dicta (🎤)');
    await p.click('[data-ay193mot="Falta material"]'); await p.waitForTimeout(150);
    await foto(p, '0_motivo');
    await p.click('[data-ay193="seguir"]');
    await p.waitForFunction(() => window.__ay193.estado().op && !window.__ay193.estado().buscando, null, { timeout: 8000 }).catch(() => { });
    await p.waitForTimeout(300);
    const L = await p.evaluate(() => document.getElementById('ay193Ov').innerText);
    c(/EN TU OBRA[\s\S]*Mario[\s\S]*tablero/i.test(L), '«En tu obra»: el tablero de Mario');
    c(/OTRAS OBRAS DE HOY[\s\S]*Pablo y Pedro[\s\S]*Excavación[\s\S]*a 3,2 km/.test(L), '«Otras obras de hoy»: Pablo y Pedro en Los Álamos, a 3,2 km');
    c(/faltan 10 de 10/.test(L) && /⭐ ≈ 25 pts/.test(L), 'lo que falta y los puntos de la tarea (10 pozos × 2,5 = ≈ 25 pts)');
    c(!/Zanjeo troncal · Plaza Las Acacias[\s\S]*Pedirle/.test(L.split('OTRAS')[0].replace(/^[\s\S]*EN TU OBRA/, '')), 'su propia zanja no aparece para ayudar');
    c(/Cómo llegar/.test(L), 'otra obra: «📍 Cómo llegar»');
    c(await scrollX(p) <= 0, 'celu: sin scroll de costado');
    await foto(p, '0_lista');
    const ok = await p.evaluate(() => { const b = [...document.querySelectorAll('#ay193Ov .ay9-op')].find((x) => /Excavación/.test(x.textContent)); const bt = b && b.querySelector('[data-ay193p="pablo picone"]'); bt && bt.click(); return !!bt; });
    await p.waitForTimeout(1800);
    const A0 = (await ayudas(p))[0] || {};
    c(ok && A0.estado === 'pedida' && A0.paraClave === 'pablo picone' && A0.deClave === 'juan perez' && A0.otId === 'ot173' && A0.k === 'excavacion' && A0.motivo === 'Falta material', '«Pedirle a Pablo» → pedido «pedida» con el motivo · ' + JSON.stringify([A0.estado, A0.paraClave, A0.motivo]));
    c(/Le pedimos a Pablo/.test(await p.evaluate(() => document.getElementById('ay193Ov').innerText)), 'cartel «Le pedimos a Pablo»');
    const D = await db(p);
    const pa = (((D.ordenesTrabajo.ot193.campo || {}).pausas || {})['juan perez'] || {}).zanjeo || {};
    c(pa.motivo === 'Falta material' && pa.ayudaA === 'Pablo Picone', 'su zanja queda en pausa con el motivo (campo.pausas) · ' + JSON.stringify(pa));
    const av = Object.values(D.avisosPush || {}).filter((x) => x.tipo === 'ayuda');
    c(av.some((x) => x.clave === 'pablo picone') && av.some((x) => x.email === 'lucia@ema-alumbrado.app') && av.some((x) => x.email === 'admin@ema-alumbrado.app'), 'aviso al celu de Pablo, de Lucía y de Administración · ' + av.map((x) => x.clave || x.email).join(', '));
    await p.click('[data-ay193="x"]'); await p.waitForTimeout(400);
    c(/Esperando que Pablo acepte/.test(await p.evaluate(() => document.getElementById('ay193Bar').innerText)), 'Mis tareas: «⏳ Esperando que Pablo acepte»');
    // Pablo acepta
    const B = await otra(A, 'pablo'); const q = B.page;
    await mis(q); await q.waitForTimeout(1500);
    const tp = await q.evaluate(() => (document.getElementById('ay193Bar') || {}).innerText || '');
    c(/Juan quiere ayudarte/.test(tp) && /Excavación/.test(tp) && /Aceptar/.test(tp), 'Pablo ve «Juan quiere ayudarte» con la excavación · ' + tp.slice(0, 120));
    await foto(q, '0_pablo');
    await q.click('#ay193Bar [data-ay193si]'); await q.waitForTimeout(2500);
    const D2 = await db(q), o = D2.ordenesTrabajo.ot173, a2 = (D2.ayudas || {})[A0.id] || {};
    c(a2.estado === 'aceptada' && a2.decNombre === 'Pablo Picone' && a2.aplicadoTs, 'aceptada por Pablo y aplicada a la orden');
    c(o.personalNombres.indexOf('juan perez') >= 0 && o.personal.some((x) => x.nombre === 'Juan Pérez' && x.ayudante), 'Juan entra a la OT-2026-173 (ayudante)');
    const ex = o.reparto.excavacion.map((x) => x.nombre.split(' ')[0] + ' ' + x.cant + (x.cols ? ' ' + x.cols.join('/') : '')).join(' · ');
    c(/Pablo 3 Col 1\/Col 2\/Col 3/.test(ex) && /Pedro 5/.test(ex) && /Juan 2 Col 4\/Col 5/.test(ex), 'excavación: Pablo 3 (Col 1–3), Juan 2 (Col 4 y 5), Pedro 5 sigue igual · ' + ex);
    c(o.reparto.armado_luminaria.every((x) => x.nombre !== 'Juan Pérez'), 'el armado de luminaria sigue de Pablo y Pedro');
    // Juan ve la excavación y la franja
    await p.waitForTimeout(2500); await mis(p);
    const tj = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot173'); return o ? window.__mtAPI.tareasDe(o, 'Juan Pérez').map((t) => t.k + ':' + t.prev).join(',') : 'sin orden'; });
    c(tj === 'excavacion:2', 'Juan tiene la excavación (2) en Mis tareas, sin el armado · ' + tj);
    const bj = await p.evaluate(() => document.getElementById('ay193Bar').innerText);
    c(/Ayudando a Pablo/.test(bj) && /Volver a mis tareas/.test(bj), 'franja «🤝 Ayudando a Pablo» con «Volver a mis tareas»');
    const pts = await p.evaluate(() => { const o = JSON.parse(JSON.stringify(ordenesTrabajo.find((x) => x.id === 'ot173'))); o.cierre = { cantidades: { excavacion: 10, armado_luminaria: 10 }, hecho: {}, horas: 8 }; const r = window.puntosDeOrden(o); return JSON.stringify(r && (r.porPersona || r)); });
    c(/Juan/.test(pts), 'los puntos de la orden ya cuentan a Juan · ' + pts.slice(0, 160));
    await foto(p, '0_juan_ayuda');
    // la oficina lo ve
    const of = await p.evaluate(() => window.__ay193.pausasTxt(ordenesTrabajo.find((x) => x.id === 'ot193')).concat(window.__ay193.pausasTxt(ordenesTrabajo.find((x) => x.id === 'ot173'))).join(' | '));
    c(/Juan Pérez dejó «Zanjeo[^»]*»: Falta material \(fue a ayudar a Pablo Picone\)/.test(of) && /Juan Pérez ayuda a Pablo Picone/.test(of), 'en el «📸 Avance» de la oficina: la pausa con el motivo y la ayuda · ' + of);
    await p.click('#ay193Bar [data-ay193="volver"]'); await p.waitForTimeout(1500);
    const D3 = await db(p);
    c(((D3.ayudas || {})[A0.id] || {}).finTs && ((((D3.ordenesTrabajo.ot193.campo || {}).pausas || {})['juan perez'] || {}).zanjeo || {}).finTs, '«Volver a mis tareas»: la ayuda termina y la zanja sale de la pausa');
    c(!/Ayudando a Pablo/.test(await p.evaluate(() => document.getElementById('ay193Bar').innerText)), 'la franja se va');
    c(!errsJs(A).length && !errsJs(B).length, 'sin errores · ' + errsJs(A).concat(errsJs(B)).slice(0, 3).join(' | '));
    await B.page.close(); await p.close();
  }

  // ================================================================= 1) Pedro dice que no; la oficina acepta por Mario
  if (SOLO(1)) {
    const A = await sesion('juan'); const p = A.page;
    c(await pedirA(p, 'pedro gomez', 'Armado de luminaria', 'Hay que esperar'), 'Juan le pide a Pedro el armado');
    await p.click('[data-ay193="x"]').catch(() => { });
    const B = await otra(A, 'pedro'); const q = B.page;
    await mis(q); await q.waitForTimeout(1500);
    await q.click('#ay193Bar [data-ay193no]'); await q.waitForTimeout(2000);
    const a1 = (await ayudas(q)).find((x) => x.paraClave === 'pedro gomez') || {};
    c(a1.estado === 'rechazada' && a1.decNombre === 'Pedro Gómez', 'Pedro: «No, gracias» → rechazada');
    c((await db(q)).ordenesTrabajo.ot173.personalNombres.indexOf('juan perez') < 0, 'la orden de Pedro no cambia');
    await p.waitForTimeout(2000);
    c(await p.evaluate(() => !/Esperando que Pedro/.test(document.getElementById('ay193Bar').innerText)), 'Juan ya no espera a Pedro');
    c(Object.values((await db(p)).avisosPush || {}).some((x) => x.clave === 'juan perez' && /No hace falta/.test(x.titulo)), 'aviso a Juan: «No hace falta la ayuda»');
    // a Mario, en su obra; acepta la oficina
    c(await pedirA(p, 'mario diaz', 'tablero', ''), 'Juan le pide a Mario el tablero (su obra, ya sin pedir el motivo otra vez)');
    const C = await otra(A, 'lucia'); const r = C.page;
    await r.waitForTimeout(1500);
    await r.waitForSelector('#menuAyuda193', { state: 'attached', timeout: 8000 }).catch(() => { });
    const menu = await r.evaluate(() => { abrirMenuLateral && abrirMenuLateral(); const m = document.getElementById('menuAyuda193'); return m ? m.textContent : ''; });
    c(/Pedidos de ayuda\s*1/.test(menu), 'oficina: menú «🤝 Pedidos de ayuda 1» · ' + menu);
    await r.click('#menuAyuda193'); await r.waitForTimeout(600);
    const oh = await r.evaluate(() => document.getElementById('ay193Of').innerText);
    c(/Juan Pérez → Mario Díaz/.test(oh) && /Aceptar por Mario/.test(oh) && /Pedro Gómez/.test(oh) && /Hay que esperar/.test(oh), 'la hoja de la oficina: el pedido con «Aceptar por Mario» y el de Pedro respondido con el motivo');
    await foto(r, '1_oficina');
    await r.click('#ay193Of [data-ay193si]'); await r.waitForTimeout(2500);
    const D = await db(r), a2 = (await ayudas(r)).find((x) => x.paraClave === 'mario diaz') || {};
    c(a2.estado === 'aceptada' && /lucia/.test(a2.decPor || '') && a2.aplicadoTs, 'Lucía aceptó por Mario');
    c(JSON.stringify(D.ordenesTrabajo.ot193.equipoTarea.armado_tablero) === JSON.stringify(['Mario Díaz', 'Juan Pérez']), 'el tablero ahora es de Mario y Juan · ' + JSON.stringify(D.ordenesTrabajo.ot193.equipoTarea));
    c(JSON.stringify(D.ordenesTrabajo.ot193.personalNombres) === JSON.stringify(['juan perez', 'mario diaz']), 'misma orden: la gente no cambia');
    c(Object.values(D.avisosPush || {}).some((x) => x.clave === 'mario diaz' && /Te suman ayuda/.test(x.titulo)), 'aviso a Mario: «la oficina aceptó»');
    c(!errsJs(A).length && !errsJs(B).length && !errsJs(C).length, 'sin errores');
    await r.close(); await q.close(); await p.close();
  }

  // ================================================================= 2) las reglas
  if (SOLO(2) && REGLAS) {
    const A = await sesion('juan'); const p = A.page;
    c(await pedirA(p, 'pablo picone', 'Excavación', 'Falta material'), 'Juan pide (con las reglas nuevas se puede)');
    const id = ((await ayudas(p)).find((x) => x.paraClave === 'pablo picone') || {}).id;
    const prob = (pg, f, arg) => pg.evaluate(async ([f, arg]) => { try { await (new Function('arg', 'return (' + f + ')(arg)'))(arg); return 'ok'; } catch (e) { return 'NO ' + (e.code || e.message); } }, [String(f), arg]);
    c(/^NO/.test(await prob(p, (id) => firebase.firestore().collection('ayudas').doc(id).update({ estado: 'aceptada', decTs: 1 }), id)), 'Juan no se acepta solo');
    c(/^NO/.test(await prob(p, () => firebase.firestore().collection('ordenesTrabajo').doc('ot173').update({ personalNombres: ['pablo picone', 'pedro gomez', 'juan perez'], ayudaUltima: 'x' }))), 'Juan no se suma a una orden sin pedido aceptado');
    c(/^NO/.test(await prob(p, () => firebase.firestore().collection('ayudas').doc('falsa').set({ fecha: '2026-12-06', ts: 1, estado: 'aceptada', otId: 'ot173', deUid: 'uJuan', deClave: 'juan perez', paraClaves: ['pablo picone'] }))), 'no se puede crear un pedido ya aceptado');
    const M = await otra(A, 'mario');
    c(/^NO/.test(await prob(M.page, (id) => firebase.firestore().collection('ayudas').doc(id).update({ estado: 'aceptada', decTs: 1 }), id)), 'Mario no acepta lo que es de Pablo');
    const B = await otra(A, 'pablo'); const q = B.page;
    await mis(q); await q.waitForTimeout(1200);
    c(/^NO/.test(await prob(q, (id) => firebase.firestore().collection('ordenesTrabajo').doc('ot173').update({ personalNombres: ['pablo picone', 'pedro gomez', 'mario diaz'], ayudaUltima: id }), id)), 'Pablo no suma a otro con el pedido de Juan');
    await q.click('#ay193Bar [data-ay193si]'); await q.waitForTimeout(2500);
    const D = await db(q);
    c(D.ordenesTrabajo.ot173.personalNombres.indexOf('juan perez') >= 0 && (D.ayudas[id] || {}).estado === 'aceptada', 'con «Aceptar» de Pablo sí: Juan entra a la orden');
    c(/^NO/.test(await prob(q, () => firebase.firestore().collection('ordenesTrabajo').doc('ot173').update({ personalNombres: firebase.firestore.FieldValue.arrayRemove('pedro gomez') }))), 'nadie saca a otro de la orden');
    await q.close(); await M.page.close(); await p.close();
  }

  // ================================================================= 3) terminó lo suyo
  if (SOLO(3)) {
    const A = await sesion('juan', {}, datos193({ juanTermino: true })); const p = A.page;
    await mis(p); await p.waitForTimeout(600);
    const t = await p.evaluate(() => document.getElementById('ay193Bar').innerText);
    c(/Terminaste lo tuyo/.test(t) && /Ayudás a un compañero/.test(t), 'Mis tareas: «✅ Terminaste lo tuyo. ¿Ayudás a un compañero?»');
    await p.click('#ay193Bar .ay9-fin [data-ay193="abrir"]'); await p.waitForTimeout(500);
    c(!(await p.$('[data-ay193mot]')) && /Buscando|EN TU OBRA|OTRAS/.test(await p.evaluate(() => document.getElementById('ay193Ov').innerText)), 'sin tareas pendientes no pregunta el motivo: va directo a la lista');
    await p.click('[data-ay193="x"]');
    await p.evaluate(() => window.__cuadrillaDia && window.__cuadrillaDia.ir && window.__cuadrillaDia.ir('hoy')); await p.evaluate(() => mostrarVista('inicio')); await p.waitForTimeout(1500);
    const h = await p.evaluate(() => { const e = document.querySelector('#cdApp .ay9-hoy'); return e ? e.innerText : ''; });
    c(/Terminaste lo tuyo/.test(h) && /Ayudar/.test(h) && !/Ayudar a un compañero/.test(h), '«Hoy»: «✅ Terminaste lo tuyo · 🤝 Ayudar» (sin repetir el botón) · ' + h.slice(0, 80));
    await foto(p, '3_hoy');
    await p.close();
  }

  // ================================================================= 4) __v193No
  if (SOLO(4)) {
    const A = await sesion('juan', { v193: false }); const p = A.page;
    await mis(p);
    c(!(await p.$('#ay193Bar')) && !(await p.$('#cdApp .ay9-hoy')), '__v193No: sin «Ayudar»');
    await p.close();
  }
  if (browser) await browser.close();
  process.exit(c.fin() ? 1 : 0);
})();
