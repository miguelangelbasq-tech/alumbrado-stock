// v219 · Ángel 15/12: «hay reportes de que lo andan lento, por ejemplo a Pablo… revisá la velocidad de la app, para
// sacar fotos, para escribir, para que le aparezcan las cosas» → «arreglá todo».
//  0) barra de abajo: se arma, se esconde con una hoja que tapa la pantalla y vuelve; el globito se pone al día solo
//  1) «atrás»: cierra la hoja de arriba y vuelve de pantalla
//  2) el celu de la cuadrilla arranca liviano: lo de la oficina se lee después de «Hoy», sin errores; abrir Guías lo lee antes
//  3) la oficina: todo corre en su lugar, como siempre (nada queda para después)
//  4) en un celu que era de la cuadrilla entra la oficina: se vuelve a abrir completa una vez
//  5) las tablas del pañol con la pantalla escondida se arman al abrir el pañol
//  6) __v219No: como antes
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const TODO = {};
['mtNuevo', 'tarjetas', 'nav', 'inicio', 'crew', 'obraGps', 'camaraB', 'porPartes', 'sugerida', 'https', 'iaPro', 'ofPasos', 'supervisor', 'guias'].forEach((k) => (TODO[k] = true));
for (let v = 145; v <= 219; v++) TODO['v' + v] = true;
(async () => {
  const c0 = prueba('v219' + (cel ? ' cel' : ''));
  const c = (b, t, x) => c0(!!b, t + (x !== undefined ? ' · ' + x : ''));
  let browser = null;
  const sesion = async (op) => {
    const A = await abrir(Object.assign({ sesion: 'juan', cel: true, datos: datos147(), espera: 7000, browser }, TODO, op || {}));
    browser = A.browser; if (!cel && !(op && op.cel)) await A.page.setViewportSize({ width: 1280, height: 860 });
    return A;
  };
  try {
    if (SOLO(0) || SOLO(1)) {
      const A = await sesion({ cel: true }); const p = A.page;
      const barra = () => p.evaluate(() => document.body.classList.contains('n1-on') && document.querySelectorAll('#navN1 [data-n1]').length);
      if (SOLO(0)) {
        c((await barra()) >= 4, 'la barra de abajo está', await barra());
        await p.evaluate(() => { const d = document.createElement('div'); d.id = 'tapa219'; d.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:50;background:#fff'; document.body.appendChild(d); });
        await p.waitForTimeout(1200);
        c(!(await p.evaluate(() => document.body.classList.contains('n1-on'))), 'una hoja que tapa todo esconde la barra (sin tocar nada, < 1,2 s)');
        await p.evaluate(() => document.getElementById('tapa219').remove()); await p.waitForTimeout(1200);
        c(await barra(), 'al irse la hoja, vuelve');
        // quieta: cuenta cuántas veces se revisa en 6 s
        await p.evaluate(() => { window.__n219 = 0; const s = document.body.classList; const o = s.toggle.bind(s); s.toggle = function (k) { k === 'n1-on' && window.__n219++; return o.apply(null, arguments); }; });
        await p.waitForTimeout(6000);
        const q = await p.evaluate(() => window.__n219);
        c(q <= 4, 'quieta revisa cada 2,5 s (antes cada 0,7 s)', q + ' veces en 6 s');
        // el globito se pone al día solo
        await p.evaluate(() => { window.__v135.misTareasHoy = () => 7; });
        await p.waitForTimeout(3200);
        const bd = await p.evaluate(() => (document.querySelector('#navN1 [data-n1="hoy"] .n1-bd') || {}).textContent || '');
        c(bd === '7', 'el globito de «Hoy» se pone al día sin tocar nada', bd);
      }
      if (SOLO(1)) {
        await p.evaluate(() => mostrarVista('mapa')); await p.waitForTimeout(1500);
        await p.goBack(); await p.waitForTimeout(1500);
        const v = await p.evaluate(() => document.body.dataset.vista || '');
        c(v === 'inicio' || v === '', '«atrás» vuelve de Mapa al Inicio', v);
        await p.evaluate(() => mostrarVista('perfil')); await p.waitForTimeout(1200);
        const tocar = await p.locator('#navN1 [data-n1="hoy"]').first().boundingBox();
        await p.mouse.click(tocar.x + tocar.width / 2, tocar.y + tocar.height / 2); await p.waitForTimeout(1500);
        c(await p.evaluate(() => (window.__atras.estado().vista || 'inicio') === 'inicio'), '«atrás» sabe en qué pantalla está después de un toque');
      }
      await A.page.close();
    }
    if (SOLO(2)) {
      const A = await sesion({ cel: true, l219: true }); const p = A.page;
      const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
      const e0 = await p.evaluate(() => window.__l219.estado());
      c(e0.lazy && e0.motivo === 'forzado', 'la cuadrilla arranca liviana');
      await p.waitForTimeout(9000);
      const e1 = await p.evaluate(() => window.__l219.estado());
      c(e1.pendientes.length === 0 && e1.hechos.length === 27, 'después de «Hoy» se leyó todo lo de la oficina por atrás', e1.hechos.length + ' · empezó a los ' + e1.inicio + ' ms');
      c(await p.evaluate(() => !!(window.__sugerida && window.GUIAS_OBRA && window.__supervisor && window.NORMAS_FICHAS && window.__ct206)), 'quedaron todas las piezas');
      c(errs.length === 0 && A.errores.length === 0, 'sin errores', errs.concat(A.errores).slice(0, 3).join(' | '));
      c(await p.evaluate(() => (document.getElementById('cdApp') || {}).textContent.length > 50), '«Hoy» de la cuadrilla se ve');
      await p.close();
      // abrir Guías antes de que termine: se lee todo antes de mostrarlo
      const B = await sesion({ cel: true, l219: true, espera: 900 }); const q = B.page;
      const ant = await q.evaluate(() => window.__l219.pendientes().length);
      await q.evaluate(() => mostrarVista('guias'));
      const des = await q.evaluate(() => ({ p: window.__l219.pendientes().length, g: !!window.GUIAS_OBRA }));
      c(ant > 0 && des.p === 0 && des.g, 'abrir Guías lee todo lo que faltaba antes de mostrarla', ant + ' → ' + des.p);
      await q.close();
    }
    if (SOLO(3)) {
      const A = await sesion({ sesion: 'admin', cel: false, espera: 6000 }); const p = A.page;
      const e = await p.evaluate(() => window.__l219.estado());
      c(!e.lazy && e.hechos.length === 27 && e.pendientes.length === 0 && e.inicio === 0, 'la oficina corre todo en su lugar, como siempre', e.motivo);
      c(await p.evaluate(() => !!(window.__sugerida && window.__inicioDir && window.__gt186)), 'la oficina tiene todo desde el principio');
      await p.close();
    }
    if (SOLO(4)) {
      const A = await sesion({ sesion: 'admin', cel: true, espera: 9000, antes: () => { if (!sessionStorage.getItem('t219')) { sessionStorage.setItem('t219', '1'); localStorage.setItem('ema.ultimoUid', 'uidCuadrilla'); localStorage.setItem('ema.perfil.uidCuadrilla', JSON.stringify({ rol: 'cuadrilla', personaClave: 'juan perez', activo: true, ajustes: {} })); } } });
      const p = A.page;
      await p.waitForTimeout(4000);
      const e = await p.evaluate(() => ({ e: window.__l219.estado(), r: sessionStorage.getItem('ema.l219.no') }));
      c(e.r === '1' && !e.e.lazy && e.e.motivo === 'recargado' && e.e.hechos.length === 27, 'era el celu de la cuadrilla y entró la oficina: se abrió completa', JSON.stringify(e.e.motivo));
      c(await p.evaluate(() => !!(window.__sugerida && window.__inicioDir)), 'la oficina tiene todo');
      await p.close();
    }
    if (SOLO(5)) {
      const A = await sesion({ sesion: 'admin', cel: false, espera: 6000 }); const p = A.page;
      const a = await p.evaluate(() => ({ pend: window.__ocultos219.pendientes(), filas: document.querySelectorAll('#stockTablaBody tr').length }));
      c(a.pend.indexOf('stock') >= 0 && a.filas === 0, 'con el pañol escondido la tabla no se arma al abrir', JSON.stringify(a));
      await p.evaluate(() => mostrarVista('stock')); await p.waitForTimeout(1500);
      const b = await p.evaluate(() => ({ pend: window.__ocultos219.pendientes(), filas: document.querySelectorAll('#stockTablaBody tr').length }));
      c(b.pend.indexOf('stock') < 0 && b.filas > 0, 'al abrir el pañol, la tabla está', b.filas + ' filas');
      await p.close();
    }
    if (SOLO(6)) {
      const A = await sesion({ sesion: 'juan', cel: true, v219: false, l219: true }); const p = A.page;
      const e = await p.evaluate(() => window.__l219.estado());
      c(!e.lazy && e.motivo === 'apagado' && e.hechos.length === 27, '__v219No: como antes (todo al abrir)');
      c(await p.evaluate(() => window.__ocultos219.pendientes().length === 0), '__v219No: las tablas se arman como antes');
      await p.close();
    }
  } catch (e) {
    c0(false, 'error: ' + (e && e.stack || e));
  }
  const mal = c0.fin(); if (browser) await browser.close(); process.exit(mal ? 1 : 0);
})();
