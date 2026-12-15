// v220 · Ángel 15/12: «avance de obra cambialo a avance de obra e itemizado… hay otro ítem de itemizado, sacalo, solo
// vale el que está adentro de avance de obra… todo lo que tenga que ver con eso dejalo dentro de avance de obra»
// (eligió pasar también Gantt y Certificación del mes).
//  0) menú: «Avance de obra e itemizado», sin «Itemizado», «Gantt» ni «Certificación del mes»
//  1) adentro: el título, las pestañas de siempre + «📅 Gantt» y «📑 Certificación del mes», que abren sus hojas
//  2) lo que abría el «Itemizado» del menú (también el Inicio) lleva a «Itemizado 2026»
//  3) Dirección: lo mismo, solo mirando
//  4) __v220No: como antes
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const TODO = {};
['mtNuevo', 'tarjetas', 'nav', 'inicio', 'porPartes', 'sugerida', 'iaPro', 'ofPasos', 'supervisor', 'guias'].forEach((k) => (TODO[k] = true));
for (let v = 145; v <= 220; v++) TODO['v' + v] = true;
(async () => {
  const c0 = prueba('v220' + (cel ? ' cel' : ''));
  const c = (b, t, x) => c0(!!b, t + (x !== undefined ? ' · ' + x : ''));
  let browser = null;
  const sesion = async (op) => {
    const A = await abrir(Object.assign({ sesion: 'admin', cel, datos: datos155({}), espera: 7000, browser }, TODO, op || {}));
    browser = A.browser; if (!cel) await A.page.setViewportSize({ width: 1280, height: 860 });
    return A;
  };
  const menu = (p) => p.evaluate(async () => { abrirMenuLateral(); await new Promise((r) => setTimeout(r, 900)); const m = [...document.querySelectorAll('#menuLista > *')].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim().replace(/\s+/g, ' ')); cerrarMenuLateral(); return m; });
  const visible = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none'; }, sel);
  try {
    if (SOLO(0) || SOLO(1) || SOLO(2)) {
      const A = await sesion(); const p = A.page;
      if (SOLO(0)) {
        const m = await menu(p);
        c(m.some((x) => /Avance de obra e itemizado/.test(x)), 'el menú dice «Avance de obra e itemizado»');
        c(!m.some((x) => /^📋\s*Itemizado$/.test(x)), 'sin «Itemizado» suelto en el menú', m.filter((x) => /Itemizado/.test(x)).join(' | '));
        c(!m.some((x) => /^📅\s*Gantt$/.test(x)), 'sin «Gantt» en el menú');
        c(!m.some((x) => /Certificación del mes/.test(x)), 'sin «Certificación del mes» en el menú');
        c(m.some((x) => /Órdenes de trabajo/.test(x)) && m.some((x) => /Informes/.test(x)), 'lo demás sigue igual');
      }
      if (SOLO(1)) {
        await p.evaluate(() => mostrarVista('avance')); await p.waitForTimeout(2600);
        const tit = await p.evaluate(() => (document.getElementById('hdrHoja') || {}).textContent || '');
        c(/Avance de obra e itemizado/.test(tit), 'arriba de la pantalla', tit);
        const tabs = await p.evaluate(() => [...document.querySelectorAll('#subtabsAvance .subtab')].map((b) => b.textContent.trim()));
        c(tabs.join('|') === 'Avance de obra|Itemizado 2026|Itemizado de contratista|📅 Gantt|📑 Certificación del mes', 'pestañas adentro', tabs.join(' | '));
        await p.click('#subtabsAvance [data-av220="gantt"]'); await p.waitForTimeout(1200);
        c(await visible(p, '#gt186Ov'), '«📅 Gantt» abre el Gantt');
        await p.evaluate(() => window.__gt186.cerrar()); await p.waitForTimeout(600);
        const act = await p.evaluate(() => (document.querySelector('#subtabsAvance .subtab.activo') || {}).textContent || '');
        c(act === 'Avance de obra', 'la pestaña de la pantalla no cambió', act);
        await p.click('#subtabsAvance [data-av220="cert"]'); await p.waitForTimeout(1500);
        c(await visible(p, '#certOv'), '«📑 Certificación del mes» abre la certificación');
        await p.evaluate(() => window.__certMensual.cerrar()); await p.waitForTimeout(600);
        await p.click('#subtabsAvance .subtab[data-sub="epec"]'); await p.waitForTimeout(1200);
        c(await visible(p, '#avPanelEpec') && !(await visible(p, '#avPanelObra')), 'las pestañas de siempre andan (Itemizado 2026)');
        await p.click('#subtabsAvance .subtab[data-sub="obra"]'); await p.waitForTimeout(1200);
        const n = await p.evaluate(() => document.querySelectorAll('#subtabsAvance [data-av220]').length);
        c(n === 2, 'después de cambiar de pestaña siguen las dos nuevas', n);
        c(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'sin scroll de costado');
      }
      if (SOLO(2)) {
        await p.evaluate(() => mostrarVista('inicio')); await p.waitForTimeout(1200);
        await p.evaluate(() => window.__iz186.abrir({})); await p.waitForTimeout(1800);
        const r = await p.evaluate(() => ({ v: document.body.dataset.vista, act: (document.querySelector('#subtabsAvance .subtab.activo') || {}).textContent || '', hoja: !!document.querySelector('#iz186Ov') && getComputedStyle(document.querySelector('#iz186Ov')).display !== 'none' }));
        c(r.v === 'avance' && r.act === 'Itemizado 2026' && !r.hoja, 'el «Itemizado» de antes lleva al de adentro', JSON.stringify(r));
      }
      c(A.errores.length === 0, 'sin errores', A.errores.slice(0, 3).join(' | '));
      await p.close();
    }
    if (SOLO(3)) {
      const A = await sesion({ sesion: 'dir' }); const p = A.page;
      const m = await menu(p);
      c(m.some((x) => /Avance de obra e itemizado/.test(x)) && !m.some((x) => /^📅\s*Gantt$/.test(x)), 'Dirección: el menú igual');
      await p.evaluate(() => mostrarVista('avance')); await p.waitForTimeout(2600);
      const tabs = await p.evaluate(() => [...document.querySelectorAll('#subtabsAvance [data-av220]')].map((b) => b.dataset.av220));
      c(tabs.indexOf('gantt') >= 0, 'Dirección: el Gantt adentro (solo mira)', tabs.join(','));
      await p.close();
    }
    if (SOLO(4)) {
      const A = await sesion({ v220: false }); const p = A.page;
      const m = await menu(p);
      c(m.some((x) => /^📊\s*Avance de obra▸?$/.test(x)) && m.some((x) => /Itemizado$/.test(x)) && m.some((x) => /Gantt$/.test(x)), '__v220No: el menú de antes', m.filter((x) => /Avance|Itemizado|Gantt/.test(x)).join(' | '));
      await p.evaluate(() => mostrarVista('avance')); await p.waitForTimeout(2000);
      c(await p.evaluate(() => document.querySelectorAll('#subtabsAvance [data-av220]').length === 0), '__v220No: sin pestañas nuevas');
      await p.close();
    }
  } catch (e) {
    c0(false, 'error: ' + (e && e.stack || e));
  }
  const mal = c0.fin(); if (browser) await browser.close(); process.exit(mal ? 1 : 0);
})();
