// v201 · «📅 Día a día» (Ángel 07/12: «ideas para seguir lo que hace cada uno, los puntos, el día a día» → «hacelas todas»).
//  0) Lucía (oficina): menú «📅 Día a día del equipo» → Personas: 4 con orden, Hugo ausente (vacaciones), Oscar sin tarea,
//     la línea de tiempo de Juan (llegó, seguridad, fotos, mandó), el hueco de 2 h 30, ≈ puntos sin cerrar; día anterior;
//     ⭐ Sin cerrar: OT-2026-151 con ≈ 6 pts de 2 personas → «Cerrar» abre el cierre; ⏱ Rendimiento: Pablo 35 min · Pedro 55;
//     Inicio › Para atender y Supervisor.
//  1) Antes de cerrar la quincena: el cartel con las órdenes sin cerrar → «Revisar primero» (no cierra) / «Cerrar igual».
//  2) Juan (celu): «Hoy» con «MI DÍA ≈ 4 pts» → «Falta algo» (vacío no deja) → mandar: campo.diaOk + aviso a la oficina;
//     la oficina lo ve; «Mi quincena día por día» → «No estoy de acuerdo» → reclamo de puntos; Mario: «Sí, está bien».
//  3) __v201No: nada (ni menú, ni tarjeta, ni cartel de la quincena). Dirección: mira sin «Cerrar».
const fs = require('fs');
const { abrir, prueba, DOM } = require('./h');
const { datos201 } = require('./datos201');
const CAP = process.env.CAP || '';
const REGLAS = !!process.env.REGLAS;
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
(async () => {
  const c = prueba('v201' + (REGLAS ? ' REGLAS' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v173: true, v191: true, v193: true, v201: true, v155: true, reglas: REGLAS,
    antes: () => { window.__pmPausa = true; window.__cvSinMic = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } };
  let browser = null;
  const sesion = async (quien, op, datos) => {
    const A = await abrir(Object.assign({ sesion: quien, datos: datos || datos201(), browser, espera: 4500, cel }, MOD, op || {})); browser = A.browser;
    A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(1200); return A;
  };
  const otra = async (A, quien, op) => { const B = await abrir(Object.assign({ sesion: quien, browser: A.browser, ctx: A.ctx, espera: 4500, cel }, MOD, op || {})); B.page.on('dialog', (x) => x.accept()); await B.page.waitForTimeout(1200); return B; };
  const foto = async (p, n) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + (cel ? '_cel' : '') + '.png' }); };
  const errsJs = (A) => (A.errores || []).filter((e) => !/Missing or insufficient permissions|permission-denied|ERR_|Failed to fetch|aborted|fetching the script|prueba|sin permiso|Sin permiso|unsupported MIME/i.test(e));
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const txt = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, sel);
  const scrollX = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const abrirMenu = async (p) => { await p.evaluate(() => abrirMenuLateral()); await p.waitForTimeout(500); };

  if (SOLO(0)) {
    const A = await sesion('lucia'); const p = A.page;
    await abrirMenu(p);
    const mi = await p.waitForSelector('#menuDia201', { timeout: 6000 }).catch(() => null);
    c(!!mi, 'menú «📅 Día a día del equipo» para la oficina');
    await p.click('#menuDia201'); await p.waitForTimeout(700);
    const h = await txt(p, '#dd201Ov');
    c(/con orden/.test(h) && /4\s*con orden/.test(h.replace(/\n/g, ' ')), 'Personas: 4 con orden · ' + h.slice(0, 160).replace(/\n/g, ' '));
    c(/Hugo Ruiz/.test(h) && /ausente · vacaciones/i.test(h), 'Hugo ausente (vacaciones)');
    c(/Oscar Vega/.test(h) && /sin tarea/.test(h), 'Oscar sin tarea');
    c(/Juan Pérez[\s\S]*≈ 4/.test(h), 'Juan con ≈ puntos (sin cerrar)');
    await p.click('#dd201Ov [data-ddp="juan perez"]'); await p.waitForTimeout(400);
    const tl = await txt(p, '#dd201Ov .dd-per.ab');
    c(/Llegó a/.test(tl) && /Seguridad/.test(tl) && /09:00/.test(tl) && /11:30/.test(tl) && /Mandó/.test(tl), 'línea de tiempo de Juan: llegó, seguridad, fotos 09:00 y 11:30, mandó');
    c(/09:00–11:30/.test(tl) && /no es para descontar/.test(tl), 'el hueco de 2 h 30 (09:00–11:30), para preguntar');
    await foto(p, '0_personas');
    c(await scrollX(p) <= 1, 'sin scroll de costado');
    const chicos = await p.evaluate(() => [...document.querySelectorAll('#dd201Ov button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim().slice(0, 20)));
    c(!chicos.length, 'botones ≥ 44 px ' + JSON.stringify(chicos));
    await p.click('#dd201Ov [data-dd="ant"]'); await p.waitForTimeout(400);
    const h2 = await txt(p, '#dd201Ov');
    c(/Pablo Picone/.test(h2) && /✓ aprobados|aprobados/.test(h2), 'día anterior: Pablo con lo aprobado');
    await p.click('#dd201Ov [data-ddt="frenados"]'); await p.waitForTimeout(400);
    const fr = await txt(p, '#dd201Ov');
    c(/6 pts/.test(fr) && /2 personas/.test(fr) && /OT-2026-151/.test(fr), '⭐ Sin cerrar: ≈ 6 pts de 2 personas, OT-2026-151');
    await foto(p, '0_frenados');
    await p.evaluate(() => { window.__abrio201 = ''; const f = window.abrirCierreOt; window.abrirCierreOt = function (id) { window.__abrio201 = id; return f && f.apply(this, arguments); }; });
    await p.click('#dd201Ov [data-ddcerrar]'); await p.waitForTimeout(800);
    c(await p.evaluate(() => window.__abrio201 === 'ot151' && !document.getElementById('dd201Ov')), '«Cerrar» abre el cierre de esa orden');
    await p.keyboard.press('Escape').catch(() => { }); await p.evaluate(() => { try { cerrarCuadroCierre && cerrarCuadroCierre(); } catch (e) { } });
    await p.evaluate(() => window.__dia201.abrir({ tab: 'rinde' })); await p.waitForTimeout(400);
    const rd = await txt(p, '#dd201Ov');
    c(/Pablo Picone[\s\S]*35 min/.test(rd) && /Pedro Gómez[\s\S]*55 min/.test(rd) && /no descuenta/.test(rd), '⏱ Rendimiento: Pablo 35 min · Pedro 55 min, solo para mirar');
    await foto(p, '0_rinde');
    await p.click('#dd201Ov [data-dd="x"]'); await p.waitForTimeout(300);
    const at = await p.evaluate(() => window.__dia201.atender().map((x) => x.t).join(' | '));
    c(/Sin novedades/.test(at), 'Inicio › Para atender: ' + at);
    const sup = await p.evaluate(() => (window.__supervisor ? window.__supervisor.hallazgos({ ahora: true }) : []).filter((x) => x.ir && x.ir.tipo === 'dia201').map((x) => x.t));
    c(sup.some((t) => /6 pts esperando/.test(t)), 'Supervisor: ' + sup.join(' | '));
    c(!errsJs(A).length, 'sin errores ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.page.close();
  }

  if (SOLO(1)) {
    const A = await sesion('lucia'); const p = A.page;
    const q = await p.evaluate(() => { const Q = window.__quincenas; return Q.qInfo(Q.qDe(fechaAISO(new Date()))); });
    const pr = p.evaluate((q) => window.__dia201.antesDeCerrar(q), q);
    await p.waitForSelector('#dd201Q', { timeout: 4000 });
    const t = await txt(p, '#dd201Q');
    c(/órdenes sin cerrar/.test(t) && /Cerrar igual/.test(t), 'antes de cerrar la quincena: ' + t.slice(0, 140).replace(/\n/g, ' '));
    await foto(p, '1_quincena');
    await p.click('#dd201Q [data-ddq2="ver"]');
    c((await pr) === false && await p.evaluate(() => !!document.getElementById('dd201Ov')), '«Revisar primero» no cierra y abre la revisión');
    await p.evaluate(() => window.__dia201.cerrar());
    const pr2 = p.evaluate((q) => window.__dia201.antesDeCerrar(q), q);
    await p.waitForSelector('#dd201Q'); await p.click('#dd201Q [data-ddq2="si"]');
    c((await pr2) === true, '«Cerrar igual» sigue');
    // el botón de cerrar la quincena pasa por la revisión
    await p.evaluate(() => mostrarVista('produccion')); await p.waitForTimeout(800);
    const btn = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Cerrar quincena|Cerrar la quincena/i.test(x.textContent) && x.offsetParent); if (b) { b.click(); return true; } return false; });
    if (btn) { const vio = await p.waitForSelector('#dd201Q', { timeout: 4000 }).then(() => true).catch(() => false); c(vio, 'Producción › «Cerrar quincena» muestra el cartel'); if (vio) { await p.click('#dd201Q [data-ddq2="no"]'); await p.waitForTimeout(500); const cerr = Object.keys((await db(p)).cierresQuincena || {}); c(!cerr.length, '✕ no cierra la quincena'); } }
    await A.page.close();
  }

  if (SOLO(2)) {
    const A = await sesion('juan', { cel: true }); const p = A.page;
    await p.evaluate(() => mostrarVista('inicio')); await p.waitForTimeout(1500);
    const mi = await txt(p, '#cdApp .dd-mi');
    c(/MI DÍA/.test(mi) && /≈ 4 pts/.test(mi) && /Zanjeo/.test(mi), '«Hoy»: MI DÍA ≈ 4 pts · ' + mi.slice(0, 120).replace(/\n/g, ' '));
    await foto(p, '2_hoy');
    await p.click('#cdApp [data-ddc="falta"]'); await p.waitForTimeout(400);
    await p.click('#cdApp [data-ddc="mandar"]'); await p.waitForTimeout(400);
    c(/Escribí qué falta/.test(await txt(p, '#cdApp .dd-mi')), 'vacío no deja');
    await p.fill('#dd201Falta', 'hice 25 m de zanja, no 20');
    await p.click('#cdApp [data-ddc="mandar"]'); await p.waitForTimeout(2500);
    let D = await db(p);
    const ok = (((D.ordenesTrabajo || {}).ot193 || {}).campo || {}).diaOk || {};
    c(ok['juan perez'] && ok['juan perez'].ok === false && /25 m/.test(ok['juan perez'].falta), 'campo.diaOk de Juan con lo que falta');
    const av = Object.values(D.avisosCuadrilla || {});
    c(av.some((a) => a.tipo === 'puntos' && /25 m/.test(a.texto)), 'aviso a la oficina (Para resolver, puntos)');
    c(/Avisaste que falta/.test(await txt(p, '#cdApp .dd-mi')), 'la tarjeta dice «Avisaste que falta»');
    await p.click('#cdApp [data-ddc="recibo"]'); await p.waitForTimeout(600);
    const rc = await txt(p, '#dd201Mi');
    c(/Hoy/.test(rc) && /Zanjeo/.test(rc) && /a confirmar/.test(rc) && /No estoy de acuerdo/.test(rc), 'Mi quincena día por día · ' + rc.slice(0, 120).replace(/\n/g, ' '));
    c(await scrollX(p) <= 1, 'sin scroll de costado (celu)');
    await foto(p, '2_recibo');
    await p.click('#dd201Mi [data-ddc="recl"]'); await p.waitForTimeout(300);
    await p.fill('#dd201Recl', 'ese día fueron 18 m');
    await p.click('#dd201Mi [data-ddc="reclMandar"]'); await p.waitForTimeout(2500);
    D = await db(p);
    c(Object.values(D.avisosCuadrilla || {}).some((a) => a.tipo === 'puntos' && /18 m/.test(a.texto)), 'reclamo «No estoy de acuerdo» mandado');
    c(/Le mandé tu reclamo/.test(await txt(p, '#dd201Mi')), 'cartel «Le mandé tu reclamo»');
    await p.click('#dd201Mi [data-ddc="cerrarRec"]');
    const B = await otra(A, 'mario', { cel: true }); const q = B.page;
    await q.evaluate(() => mostrarVista('inicio')); await q.waitForTimeout(1500);
    await q.click('#cdApp [data-ddc="ok"]'); await q.waitForTimeout(2000);
    D = await db(q);
    c(((D.ordenesTrabajo.ot193.campo || {}).diaOk || {})['mario diaz'] && D.ordenesTrabajo.ot193.campo.diaOk['mario diaz'].ok === true, 'Mario: «Sí, está bien»');
    c(/Confirmaste tu día/.test(await txt(q, '#cdApp .dd-mi')), 'Mario ve «Confirmaste tu día»');
    const L = await otra(A, 'lucia', { cel: false }); const l = L.page;
    await l.evaluate(() => window.__dia201.abrir({ tab: 'personas' })); await l.waitForTimeout(600);
    const h = await txt(l, '#dd201Ov');
    c(/falta: hice 25 m/.test(h) && /confirmó/.test(h), 'la oficina ve quién confirmó y quién dice que falta');
    c(!errsJs(A).length && !errsJs(B).length, 'sin errores');
    await L.page.close(); await B.page.close(); await A.page.close();
  }

  if (SOLO(3)) {
    const A = await sesion('lucia', { v201: false }); const p = A.page;
    await abrirMenu(p);
    c(await p.evaluate(() => !document.getElementById('menuDia201')), '__v201No: sin menú');
    const q = await p.evaluate(() => { const Q = window.__quincenas; return Q.qInfo(Q.qDe(fechaAISO(new Date()))); });
    c(await p.evaluate((q) => window.__dia201.antesDeCerrar(q), q) === true, '__v201No: la quincena cierra como antes');
    await A.page.close();
    const J = await sesion('juan', { v201: false, cel: true });
    await J.page.evaluate(() => mostrarVista('inicio')); await J.page.waitForTimeout(1500);
    c(await J.page.evaluate(() => !document.querySelector('#cdApp .dd-mi')), '__v201No: la cuadrilla sin «Mi día»');
    await J.page.close();
    const D = datos201(); D.cuentas['dir@' + DOM] = { pass: 'clave123', uid: 'uDir' }; D.db.usuarios.uDir = { email: 'dir@' + DOM, usuario: 'dir', nombre: 'Roberto Directo', rol: 'direccion', activo: true };
    const R = await sesion('dir', {}, D); const r = R.page;
    await r.evaluate(() => window.__dia201.abrir({ tab: 'frenados' })); await r.waitForTimeout(500);
    const t = await txt(r, '#dd201Ov');
    c(/OT-2026-151/.test(t) && !(await r.$('#dd201Ov [data-ddcerrar]')), 'Dirección mira sin «Cerrar»');
    await R.page.close();
  }
  await browser.close();
  c.fin();
})();
