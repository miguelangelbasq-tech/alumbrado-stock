// v195 · Producción › Por quincena y Total con pestañas por sector (Ángel 07/12: «solo necesito saber la quincena de la gente de
//  alumbrado o agregamos un filtro: civil, alumbrado, oficina»).
//  0) admin: de entrada Alumbrado (Mainini, Víctor; sin Ramón, Vizgarra ni Lucía), las pestañas con su cantidad, Civil = Ramón +
//     Víctor (equipo civil), Oficina = Lucía, Todos = los 5; la pestaña se recuerda; planilla y Excel solo con el sector;
//     cerrar la quincena guarda a TODOS.
//  1) Total desde el inicio con el mismo filtro.
//  2) celu: sin scroll de costado, botones de 44 px.
//  3) __v195No: como antes (todos, sin pestañas).
const { abrir, prueba, DOM } = require('./h');
const { datos179 } = require('./datos179');
const cel = process.argv[2] === 'cel';
const REGLAS = !!process.env.REGLAS;
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
function datos() {
  const d = datos179();
  const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const P = [['Mauricio Mainini', 'Oficial'], ['Víctor Exequiel Franco', 'Ayudante'], ['Ramón Paredes', 'Oficial'], ['Vizgarra Alfredo', 'Chofer'], ['Lucía Oficina', 'Capataz']];
  const cl = (n) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  d.db.ordenesTrabajo.q195 = { numero: 'OT-2026-195', fecha: hoy, plazaId: 'p1', plazaNombre: 'Plaza San Martín', horaInicio: '07:30', horaFin: '15:30', cuadrilla: 'Mainini',
    personal: P.map(([n, r]) => ({ nombre: n, rol: r })), personalNombres: P.map(([n]) => cl(n)), actividades: ['zanjeo'], previsto: { zanjeo: 50 }, estado: 'Terminada',
    cierre: { fecha: hoy, cantidades: { zanjeo: 50 }, horasPersona: Object.fromEntries(P.map(([n]) => [n, 8])), horasPersonaV: 2, cerradoTs: Date.now() - 36e5, cerradoPor: 'admin@' + DOM } };
  return d;
}
(async () => {
  const c = prueba('v195' + (cel ? ' cel' : '') + (REGLAS ? ' REGLAS' : ''));
  let browser = null;
  const MOD = { cel, espera: 3500, https: true, reglas: REGLAS, v195: true, antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; window.__cvSinMic = true; window.__gdEspera = 1e9; } };
  const sesion = async (quien, op) => { const A = await abrir(Object.assign({ sesion: quien, datos: datos(), browser }, MOD, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(800); return A; };
  const esperar = async (p, fn, arg, ms) => { for (let i = 0; i < (ms || 40); i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const ir = async (p, sub) => { await p.evaluate(() => mostrarVista('produccion')); await p.waitForTimeout(400); await p.click(`#subtabsProd [data-sub="${sub || 'quincena'}"]`); await esperar(p, () => !!window.__personalCargado, null, 40); await p.waitForTimeout(1200); await p.evaluate((s) => window.renderQuincenas(s === 'total' ? 'total' : undefined), sub); await p.waitForTimeout(300); };
  const filas = (p) => p.evaluate(() => [...document.querySelectorAll('#prodPanelQuincena .qz-fila')].map((f) => f.dataset.qzp).sort());
  const tabs = (p, pan) => p.evaluate((x) => [...document.querySelectorAll(`#${x} [data-qzs]`)].map((b) => ({ k: b.dataset.qzs, t: b.textContent.replace(/\s+/g, ' ').trim(), on: b.classList.contains('activo') })), pan || 'prodPanelQuincena');
  const tab = async (p, k, pan) => { await p.click(`#${pan || 'prodPanelQuincena'} [data-qzs="${k}"]`); await p.waitForTimeout(300); };
  try {
    if (SOLO(0)) {
      const A = await sesion('admin'); const p = A.page;
      await ir(p);
      let T = await tabs(p);
      c(T.length && T.find((x) => x.on).k === 'alumbrado', 'de entrada «Alumbrado» · ' + T.map((x) => x.t).join(' | '));
      let f = await filas(p);
      c(f.join(',') === ['Mauricio Mainini', 'Víctor Exequiel Franco'].sort().join(','), 'Alumbrado: Mainini y Víctor · ' + f.join(', '));
      const n = (k) => +(((T.find((x) => x.k === k) || {}).t || '').match(/(\d+)\s*$/) || [0, -1])[1];
      c(n('todos') === 5 && n('alumbrado') === 2 && n('civil') === 2 && n('ilicitos') === 1 && n('oficina') === 1, 'cantidades: Todos 5 · Alumbrado 2 · Civil 2 · Ilícitos 1 · Oficina 1');
      c(!T.some((x) => x.k === 'panol' || x.k === 'direccion' || x.k === 'contratista'), 'no aparecen los sectores sin puntos');
      c(/Mostrando solo Alumbrado: 2 de 5/.test(await p.evaluate(() => document.querySelector('.qz195-nota').textContent)) , 'dice «Mostrando solo Alumbrado: 2 de 5» y que cerrar cierra a todos');
      const tile = await p.evaluate(() => document.querySelectorAll('#prodPanelQuincena .inf-tile .inf-num')[1].textContent.trim());
      c(tile === '2', 'el número de personas es 2');
      await tab(p, 'civil'); f = await filas(p);
      c(f.join(',') === ['Ramón Paredes', 'Víctor Exequiel Franco'].sort().join(','), 'Civil: Ramón y Víctor (equipo civil) · ' + f.join(', '));
      await tab(p, 'oficina'); f = await filas(p);
      c(f.join(',') === 'Lucía Oficina', 'Oficina: Lucía');
      await tab(p, 'todos'); f = await filas(p);
      c(f.length === 5 && !(await p.evaluate(() => !!document.querySelector('.qz195-nota'))), 'Todos: los 5 y sin la nota');
      await tab(p, 'alumbrado');
      c((await p.evaluate(() => localStorage.getItem('ema.qz.sector'))) === 'alumbrado', 'se recuerda (ema.qz.sector)');
      // Excel
      await p.evaluate(() => { window.__ultimoCsv = null; document.querySelector('#prodPanelQuincena [data-qz="excel"]').click(); });
      await p.waitForTimeout(400);
      const csv = await p.evaluate(() => (window.__ultimoCsv || {}).txt || '');
      c(/Mauricio Mainini/.test(csv) && /Víctor/.test(csv) && !/Ramón|Vizgarra|Lucía/.test(csv), 'el Excel sale solo con Alumbrado');
      // planilla
      await p.evaluate(() => document.querySelector('#prodPanelQuincena [data-qz="planilla"]').click());
      await p.waitForTimeout(3000);
      let hoja = await p.evaluate(() => { const h = document.getElementById('hojaOv'); return h ? h.textContent + [...h.querySelectorAll('iframe')].map((f) => { try { return f.contentDocument.body.textContent; } catch (e) { return ''; } }).join(' ') : ''; });
      c(/Alumbrado/.test(hoja) && /Mainini/.test(hoja) && !/Ramón Paredes|Lucía Oficina/.test(hoja), 'la planilla dice «Alumbrado» y sale solo con ellos');
      await p.evaluate(() => { const b = document.querySelector('#hojaOv [aria-label="Cerrar"], #hojaOv .hj-cerrar'); b && b.click(); });
      await p.waitForTimeout(400);
      // cerrar la quincena: guarda a todos
      await p.reload(); await p.waitForTimeout(2500); await ir(p);
      c((await tabs(p)).find((x) => x.on).k === 'alumbrado', 'al volver a entrar sigue en Alumbrado');
      await p.evaluate(() => document.querySelector('#prodPanelQuincena [data-qz="cerrar"]').click());
      if (await p.waitForSelector('#dd201Q', { timeout: 2500 }).catch(() => null)) await p.click('#dd201Q [data-ddq2="si"]');   // v201: el repaso antes de cerrar
      await esperar(p, () => /cerrada/.test((document.querySelector('#prodPanelQuincena .qz-msg') || {}).textContent || ''), null, 40);
      const db = await p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
      const cq = Object.values(db.cierresQuincena || {}).sort((a, b) => (b.cerradoTs || 0) - (a.cerradoTs || 0))[0] || {};
      c((cq.personas || []).length === 5, 'cerrar la quincena guardó a las 5 personas (no solo Alumbrado) · ' + (cq.personas || []).length);
      f = await filas(p);
      c(f.length === 2, 'cerrada, sigue mostrando solo Alumbrado');
      // 1) total
      if (SOLO(1)) {
        await ir(p, 'total');
        const T2 = await tabs(p, 'prodPanelTotal');
        c(T2.length && T2.find((x) => x.on).k === 'alumbrado', 'Total también con pestañas, en Alumbrado');
        const ft = await p.evaluate(() => [...document.querySelectorAll('#prodPanelTotal tbody tr td:first-child b')].map((b) => b.textContent).sort());
        c(ft.length === 2 && ft.indexOf('Mauricio Mainini') >= 0, 'Total: solo Alumbrado · ' + ft.join(', '));
        await tab(p, 'todos', 'prodPanelTotal');
        const ft2 = await p.evaluate(() => document.querySelectorAll('#prodPanelTotal tbody tr').length);
        c(ft2 === 5, 'Total › Todos: los 5');
        await tab(p, 'alumbrado', 'prodPanelTotal');
      }
      if (SOLO(2) && cel) {
        await ir(p);
        c(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'celu: sin scroll de costado');
        const hs = await p.evaluate(() => [...document.querySelectorAll('#prodPanelQuincena [data-qzs]')].map((b) => b.getBoundingClientRect().height));
        c(hs.every((h) => h >= 44), 'celu: pestañas de 44 px o más');
      }
      await A.close && A.close();
    }
    if (SOLO(3)) {
      const A = await sesion('admin', { v195: false }); const p = A.page;
      await ir(p);
      const f = await filas(p);
      c(f.length === 5 && !(await p.evaluate(() => !!document.querySelector('[data-qzs]'))), '__v195No: todos y sin pestañas');
    }
  } catch (e) { c(false, 'error: ' + (e && e.stack || e)); }
  c.fin && c.fin(); if (browser) await browser.close(); process.exit(0);
})();
