// v192 · La orden sugerida y «gente sin tarea» solo con la gente de Alumbrado (Ángel 06/12: «solo hacemos tareas para la gente de
//  alumbrado… te dice "mañana no tiene tareas las personas de ilícitos", y no»). datos179 (la nómina con Vizgarra en Ilícitos,
//  Ramón Paredes en Civil, Víctor con equipo civil, y Contratista / Oficina / Dirección / Pañol).
//  1) con la v192: Ilícitos fuera de gente sin tarea, de la orden sugerida (libres) y de lo que lee el asistente; Alumbrado y Civil siguen.
//  2) a mano en una orden sigue estando (Llenar orden › gente rápida).
//  3) __v192No: como la v191 (Ilícitos adentro).
const { abrir, prueba } = require('./h');
const { datos179 } = require('./datos179');
const cel = process.argv[2] === 'cel';
const REGLAS = !!process.env.REGLAS;
(async () => {
  const c = prueba('v192' + (cel ? ' cel' : '') + (REGLAS ? ' REGLAS' : ''));
  let browser = null;
  const MOD = { cel, espera: 3500, https: true, reglas: REGLAS, v179: true, v145: true, sugerida: true, ofPasos: true, antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; window.__cvSinMic = true; } };
  const sesion = async (op) => { const A = await abrir(Object.assign({ sesion: 'admin', datos: datos179(), browser }, MOD, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(800); return A; };
  const esperar = async (p, fn, ms) => { for (let i = 0; i < (ms || 40); i++) { if (await p.evaluate(fn)) return true; await p.waitForTimeout(250); } return false; };
  const leer = (p) => p.evaluate(() => { const f = window.__sinTarea.manana(); const sug = window.__sugerida.armar(f); const ia = (() => { try { return JSON.stringify(window.__sinTarea.paraIa(f)); } catch (e) { return ''; } })(); return { per: window.__sinTarea.personal().map((x) => x.nombre + (x.civil ? '*' : '')), sin: window.__sinTarea.sinTarea(f).map((x) => x.nombre), lib: (sug.libres || []).map((x) => x.nombre), ia }; });
  // 1) con la v192
  {
    const A = await sesion({ v192: true }); const p = A.page;
    await esperar(p, () => !!window.__sinTarea && !!window.__personalCargado);
    const r = await leer(p);
    c(r.per.indexOf('Vizgarra Alfredo') < 0 && r.sin.indexOf('Vizgarra Alfredo') < 0, 'gente sin tarea: sin la gente de Ilícitos · ' + r.per.length);
    c(r.lib.indexOf('Vizgarra Alfredo') < 0, 'orden sugerida: Ilícitos no aparece como libre');
    c(r.ia.indexOf('Vizgarra') < 0, 'lo que lee el asistente tampoco lo nombra');
    c(r.per.indexOf('Ramón Paredes*') >= 0 && r.per.indexOf('Víctor Exequiel Franco*') >= 0 && r.per.filter((x) => !/\*$/.test(x)).length >= 3, 'Alumbrado y su equipo Civil siguen · ' + r.per.join(', '));
    c(['Carlos Tercero', 'Lucía Oficina', 'Roberto Dirección', 'Pablo Pañol'].every((x) => r.per.join('|').indexOf(x) < 0), 'Contratista, Oficina, Dirección y Pañol siguen afuera');
    // la pestaña de Personal del equipo lo dice
    await p.evaluate(() => { mostrarVista('produccion'); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const s = document.querySelector('#subtabsProd [data-sub="personal"]'); s && s.click(); }); await p.waitForTimeout(800);
    const h = await p.evaluate(() => document.body.textContent.indexOf('solo Alumbrado (con su equipo Civil)') >= 0);
    c(h, 'Personal del equipo dice «entran en la orden sugerida: solo Alumbrado (con su equipo Civil)»');
    // 2) a mano en una orden sigue estando
    await p.evaluate(() => { mostrarVista('parte'); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#subtabsOrdenes [data-sub="nueva"]'); b && b.click(); }); await p.waitForTimeout(1200);
    const g = await p.evaluate(() => [...document.querySelectorAll('[data-of-gente]')].map((x) => x.dataset.ofGente));
    c(g.length === 0 || g.indexOf('Vizgarra Alfredo') >= 0 || await p.evaluate(() => [...document.querySelectorAll('datalist option, select option')].some((o) => /Vizgarra/.test(o.value || o.textContent))), 'a mano en una orden se lo puede poner igual');
    c((A.errores || []).filter((e) => !/permission|ERR_|Failed to fetch|aborted|prueba/i.test(e)).length === 0, 'sin errores');
    await A.browser.close(); browser = null;
  }
  // 3) __v192No
  {
    const A = await sesion({}); const p = A.page;
    await esperar(p, () => !!window.__sinTarea && !!window.__personalCargado);
    const r = await leer(p);
    c(r.per.indexOf('Vizgarra Alfredo') >= 0, '__v192No: como la v191 (Ilícitos adentro)');
    await A.browser.close(); browser = null;
  }
  // 4) Reservas › Por obra desplegable
  {
    const d = require('./h').baseDatos(); const obs = [['o1', 'PLAZA SAN MARTÍN'], ['o2', 'PLAZA LOS ÁLAMOS'], ['o3', 'PLAZA LAS ACACIAS'], ['o4', 'BULEVARES']]; const est = ['pendiente', 'alistando', 'lista', 'solicitada', 'entregada']; d.db.reservas = {};
    for (let i = 0; i < 14; i++) { const o = obs[i % 4]; d.db.reservas['r' + i] = { numero: 'R-00' + (10 + i), estado: est[i % 5], plazaId: o[0], plazaNombre: o[1], paraQuien: 'Juan Pérez', fechaNecesaria: '2026-12-09', items: [{ codigo: 6010, desc: 'Luminaria LED', un: 'Un.', cant: 4 }, { codigo: 2009, desc: 'BPN 6', un: 'Un.', cant: 12 }], creado: Date.now() - i * 36e5, creadoPor: 'admin@ema-alumbrado.app', historial: [] }; }
    for (const v192 of [true, false]) {
      const A = await abrir(Object.assign({ sesion: 'admin', datos: JSON.parse(JSON.stringify(d)), browser }, MOD, { rsObra: true, v192 })); browser = A.browser; const p = A.page;
      await p.evaluate(() => window.irAReservas ? window.irAReservas() : mostrarVista('stock')); await p.waitForTimeout(600);
      await p.evaluate(() => { const b = document.querySelector('#subtabsStock [data-sub="reservas"]'); b && b.click(); }); await p.waitForTimeout(1000);
      // con un solo estado (Por aprobar, todas de una obra distinta) y con «Todas»
      await p.evaluate(() => { const b = [...document.querySelectorAll('#rsChips button, #rsChips [data-rsf]')].find((x) => /Todas/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(700);
      const a = await p.evaluate(() => ({ obras: document.querySelectorAll('.rs-obra').length, abiertas: document.querySelectorAll('.rs-obra-cards').length, sw: document.documentElement.scrollWidth <= innerWidth + 1 }));
      if (!v192) { c(a.obras === 4, '__v192No: la lista por obra de antes'); await A.browser.close(); browser = null; continue; }
      c(a.obras === 4 && a.abiertas === 0 && a.sw, 'Reservas: solo los nombres de las obras, todas cerradas · ' + JSON.stringify(a));
      await p.evaluate(() => [...document.querySelectorAll('.rs-obra')].find((x) => /ÁLAMOS/.test(x.textContent)).click()); await p.waitForTimeout(700);
      const b = await p.evaluate(() => ({ det: document.querySelectorAll('details.rs192').length, ab: document.querySelectorAll('details.rs192[open]').length, h: Math.max(...[...document.querySelectorAll('details.rs192 > .rs-card')].map((x) => x.getBoundingClientRect().height)), linea: (document.querySelector('details.rs192 summary') || {}).textContent || '', sw: document.documentElement.scrollWidth <= innerWidth + 1, ancho: (() => { const l = document.getElementById('rsLista').getBoundingClientRect(), o = document.querySelector('.rs-obras').getBoundingClientRect(); return o.right <= l.right + 1; })() }));
      c(b.det === 4 && b.ab === 0 && b.h === 0 && /R-00\d\d/.test(b.linea) && /materiales/.test(b.linea) && b.sw && b.ancho, 'al tocar una obra: sus reservas en una línea cada una, cerradas · ' + JSON.stringify(b));
      await p.evaluate(() => document.querySelector('details.rs192 summary').click()); await p.waitForTimeout(500);
      const e = await p.evaluate(() => { const d = document.querySelector('details.rs192[open]'); return d ? { h: d.querySelector('.rs-card').getBoundingClientRect().height, bot: d.querySelectorAll('.rs-card button').length } : null; });
      c(e && e.h > 100 && e.bot > 0, 'tocar la línea abre la reserva con sus materiales y botones · ' + JSON.stringify(e));
      await p.evaluate(() => window.renderReservas && window.renderReservas()); await p.waitForTimeout(400);
      c(await p.evaluate(() => document.querySelectorAll('details.rs192[open]').length === 1), 'queda abierta aunque la lista se vuelva a dibujar');
      await p.evaluate(() => [...document.querySelectorAll('.rs-obra')].find((x) => /ÁLAMOS/.test(x.textContent)).click()); await p.waitForTimeout(500);
      c(await p.evaluate(() => document.querySelectorAll('.rs-obra-cards').length === 0), 'tocar la obra otra vez la cierra');
      c((A.errores || []).filter((x) => !/permission|ERR_|Failed to fetch|aborted|prueba/i.test(x)).length === 0, 'sin errores (reservas)');
      await A.browser.close(); browser = null;
    }
  }
  process.exit(c.fin() ? 1 : 0);
})();
