// v222 · Ángel 17/12: «me preguntaste si en la OT uso mucho el historial: si lo uso, ponelo arriba».
//  0) Órdenes con «🗂 Historial» segunda pestaña; tocarla muestra el historial con las órdenes y el buscador; volver al tablero
//  1) Dirección también la ve (sin Cerrar ni Nueva orden)
//  2) __v222No: como la v218
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const TODO = {};
['mtNuevo', 'rsObra', 'lgPleg', 'pisoReal', 'porPartes', 'ofPasos', 'tarjetas', 'nav', 'inicio', 'iaPro', 'sugerida', 'supervisor'].forEach((k) => (TODO[k] = true));
for (let v = 145; v <= 221; v++) TODO['v' + v] = true;
(async () => {
  const c0 = prueba('v222' + (cel ? ' cel' : ''));
  const c = (b, t, x) => c0(!!b, t + (x !== undefined ? ' · ' + x : ''));
  let browser = null;
  const sesion = async (op) => { const A = await abrir(Object.assign({ sesion: 'admin', cel, datos: datos155({}), espera: 6000, browser }, TODO, op || {})); browser = A.browser; A.page.on('dialog', (d) => d.accept()); return A; };
  const tabs = (p) => p.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')].map((b) => b.textContent.trim()));
  try {
    {
      const A = await sesion({ v222: true }); const p = A.page;
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(1500);
      let t = await tabs(p);
      c(t[0] === '📋 Tablero' && t[1] === '🗂 Historial', 'Historial es la segunda pestaña', t.join(' | '));
      c(t.length === 8, 'las demás siguen', t.length);
      const alto = await p.evaluate(() => { const b = [...document.querySelectorAll('#subtabsOrdenes .subtab')].find((x) => /Historial/.test(x.textContent)); const t0 = document.querySelector('#subtabsOrdenes .subtab'); return [b.getBoundingClientRect().height, t0.getBoundingClientRect().height]; });
      c(alto[0] >= alto[1] - 1 && (!cel || alto[0] >= 40), 'del mismo tamaño que las otras (44 en el celu)', alto.map(Math.round).join(' / '));
      await p.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')].find((x) => /Historial/.test(x.textContent)).click()); await p.waitForTimeout(1200);
      const h = await p.evaluate(() => { const card = document.getElementById('otHistorialCard'); return { vis: !!(card && card.offsetParent), filas: document.querySelectorAll('#otBody tr').length, buscar: !!(document.getElementById('otHistBuscar') && document.getElementById('otHistBuscar').offsetParent), tb: !!(document.getElementById('otTablero') && document.getElementById('otTablero').offsetParent), act: (document.querySelector('#subtabsOrdenes .subtab.activo') || {}).textContent }; });
      c(h.vis && h.filas >= 3 && h.buscar, 'abre el historial con las órdenes y el buscador', JSON.stringify(h));
      c(!h.tb && /Historial/.test(h.act || ''), 'esconde el tablero y queda marcada');
      await p.fill('#otHistBuscar', 'OT-2026-110'); await p.waitForTimeout(800);
      const f = await p.evaluate(() => [...document.querySelectorAll('#otBody tr')].filter((r) => r.offsetParent).length);
      c(f >= 1, 'el buscador filtra', f);
      await p.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')][0].click()); await p.waitForTimeout(1000);
      c(await p.evaluate(() => !!document.getElementById('otTablero').offsetParent), 'vuelve al tablero');
      c(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sin scroll de costado');
      c((A.errores || []).filter((e) => !/permission|ERR_|Failed to fetch|aborted|prueba/i.test(e)).length === 0, 'sin errores', (A.errores || []).join(' | ').slice(0, 200));
      await A.browser.close(); browser = null;
    }
    {
      const A = await sesion({ v222: true, sesion: 'dir' }); const p = A.page;
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(1500);
      const t = await tabs(p);
      c(t[1] === '🗂 Historial' && !t.some((x) => /Cerrar|Nueva orden/.test(x)), 'Dirección también, sin Cerrar ni Nueva orden', t.join(' | '));
      await A.browser.close(); browser = null;
    }
    {
      const A = await sesion({}); const p = A.page;
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(1500);
      const t = await tabs(p);
      c(!t.some((x) => /Historial/.test(x)), '__v222No: como la v218', t.join(' | '));
      await A.browser.close(); browser = null;
    }
  } catch (e) { c(false, 'error: ' + e.message); }
  process.exit(c0.fin() ? 1 : 0);
})();
