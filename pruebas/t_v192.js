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
  process.exit(c.fin() ? 1 : 0);
})();
