// v207 · El Inicio al instante (Ángel 09/12: «entrás y tarda un rato en ver todo… debería ser al instante»).
//  0) Administración entra dos veces: la segunda, la foto del Inicio aparece apenas hay sesión (antes de que termine de
//     leerse la app), con el contador y «Actualizando…», la pantalla de «Entrando…» se corre, y el Inicio de verdad la
//     reemplaza (un solo #ini186, sin la foto ni su estilo); no lee nada de la base.
//  1) Los datos llegan tarde (17 s): el Inicio se pone al día en menos de 4 s (antes ≈ 9 s).
//  3) Llenar orden: «Tocá para sumar o sacar a alguien» solo con Alumbrado y Civil; «Ver otros sectores (N)».
//  2) Otra persona (la cuadrilla) en el mismo aparato no ve la foto; __v207No: sin foto.
const { abrir, otraPagina, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, iaPro: true, ofPasos: true, supervisor: true, leaflet: true };
for (let v = 145; v <= 207; v++) OP['v' + v] = true;
const marcar = () => {
  window.__T = {}; const m = (k) => { if (!window.__T[k]) window.__T[k] = Math.round(performance.now()); };
  const iv = setInterval(() => {
    const e = document.getElementById('ini186'), pt = document.getElementById('portada');
    const ve = e && e.offsetParent && !(pt && pt.style.visibility !== 'hidden');
    if (ve && e.dataset.foto) { m('foto'); if (/Actualizando/.test(e.textContent)) m('actualizando'); if (/\d/.test((e.querySelector('[data-cd="d"]') || {}).textContent || '')) m('contador'); }
    if (ve && !e.dataset.foto) m('real');
    if (e && !e.dataset.foto && document.getElementById('iniFoto207Css')) m('estiloQueda');
    if (document.querySelectorAll('#ini186').length > 1) m('dos');
    if (pt && pt.style.visibility === 'hidden') m('portadaCorrida');
    try { if (typeof ordenesTrabajo != 'undefined' && ordenesTrabajo.length) m('ordenes'); } catch (x) {}
    const hl = document.querySelector('#i186HoyL:not([data-x])'); if (hl && hl.querySelectorAll('.i6-pl').length >= 2 && e && !e.dataset.foto) m('plazas');
  }, 40);
  setTimeout(() => clearInterval(iv), 60000);
};
(async () => {
  const c = prueba('v207');
  let browser = null;
  if (SOLO(0)) {
    const A = await abrir(Object.assign({ sesion: 'admin', datos: datos155(), espera: 9000, cel, antes: marcar }, OP)); browser = A.browser;
    await A.page.waitForTimeout(4000);
    const g = await A.page.evaluate(() => ({ f: !!localStorage.getItem('ema.ini.foto.uAdmin'), css: (localStorage.getItem('ema.ini.fotoCss') || '').length, T: window.__T }));
    c(g.f && g.css > 1000, 'la primera vez guarda la foto del Inicio en el aparato (estilo ' + Math.round(g.css / 1024) + ' KB)');
    c(!g.T.foto, 'la primera vez no hay foto (no había nada guardado)');
    let lecturas = 0;
    const B = await otraPagina(A, Object.assign({ sesion: 'admin', cel, espera: 9000 }, OP, { antes: marcar }));
    await A.page.close(); const p = B.page;
    await p.waitForTimeout(3000);
    const T = await p.evaluate(() => window.__T);
    c(T.foto && T.real && T.foto < T.real, 'la segunda vez la foto aparece antes que el Inicio de verdad (' + T.foto + ' → ' + T.real + ' ms)');
    c(T.actualizando && T.contador, 'con «Actualizando…» y el contador');
    c(T.portadaCorrida && T.portadaCorrida <= T.foto + 300, 'la pantalla de «Entrando…» se corre con la foto');
    c(!T.dos && !T.estiloQueda, 'el Inicio de verdad la reemplaza: un solo Inicio, sin la foto ni su estilo');
    const r = await p.evaluate(() => ({ foto: !!document.querySelector('#ini186[data-foto]'), n: document.querySelectorAll('#ini186').length, ok: !!document.querySelector('#ini186 #i186Hero') && !!document.querySelector('#i186Mapa .leaflet-container, #i186Mapa.leaflet-container') }));
    c(!r.foto && r.n === 1 && r.ok, 'queda el Inicio de verdad con su mapa');
    await p.evaluate(() => document.querySelector('#ini186 [data-i186="at"]').click()); await p.waitForTimeout(400);
    c(await p.evaluate(() => (document.getElementById('i186AtL') || {}).textContent.length > 10), 'y se toca («Para atender» se despliega)');
    await B.page.close();
  }
  if (SOLO(1)) {
    const A = await abrir(Object.assign({ sesion: 'admin', datos: datos155(), espera: 30000, cel, browser, antes: marcar, demora: { ordenesTrabajo: 14000, avanceObras: 14000 } }, OP)); browser = A.browser;
    const T = await A.page.evaluate(() => window.__T);
    c(T.ordenes && T.plazas && T.plazas - T.ordenes < 4000, 'los datos llegan tarde y el Inicio se pone al día enseguida (' + (T.plazas - T.ordenes) + ' ms)');
    await A.page.close();
  }
  if (SOLO(2)) {
    const A = await abrir(Object.assign({ sesion: 'admin', datos: datos155(), espera: 9000, cel, browser }, OP)); browser = A.browser;
    await A.page.waitForTimeout(4000);
    const B = await otraPagina(A, Object.assign({ sesion: 'juan', cel, espera: 9000 }, OP, { antes: marcar }));
    await A.page.close();
    c(!(await B.page.evaluate(() => window.__T.foto)), 'la cuadrilla en el mismo aparato no ve la foto de Administración');
    const C = await otraPagina(B, Object.assign({ sesion: 'admin', cel, espera: 9000 }, OP, { v207: false, antes: marcar }));
    await B.page.close();
    c(!(await C.page.evaluate(() => window.__T.foto)) && await C.page.evaluate(() => !!(window.__T.real)), '__v207No: sin foto, el Inicio de siempre');
    await C.page.close();
  }
  if (SOLO(3)) {
    const { datos179 } = require('./datos179');
    const A = await abrir(Object.assign({ sesion: 'admin', datos: datos179(), espera: 9000, cel, browser }, OP, { v207: true })); browser = A.browser; const p = A.page;
    await p.evaluate(() => { window.mostrarVista('parte'); }); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = document.querySelector('#subtabsParte [data-sub="llenar"], .subtab[data-sub="llenar"]'); b && b.click(); }); await p.waitForTimeout(1500);
    const g = () => p.evaluate(() => [...document.querySelectorAll('#ofGenteRap [data-of-gente]')].map((b) => b.textContent));
    let L = await g();
    c(L.length && L.some((x) => /Mainini/.test(x)) && L.some((x) => /Ramón Paredes/.test(x)) && !L.some((x) => /Vizgarra|Lucía Oficina|Roberto|Pablo Pañol|Carlos Tercero/.test(x)), 'solo Alumbrado y Civil (' + L.length + ')');
    c(await p.evaluate(() => /Ver otros sectores \(5\)/.test((document.querySelector('[data-of-otros]') || {}).textContent || '')), '«Ver otros sectores (5)»');
    await p.evaluate(() => document.querySelector('[data-of-otros]').click()); await p.waitForTimeout(300);
    L = await g();
    c(L.some((x) => /Vizgarra/.test(x)), 'al tocarlo aparecen los demás');
    await p.evaluate(() => [...document.querySelectorAll('#ofGenteRap [data-of-gente]')].find((b) => /Vizgarra/.test(b.textContent)).click()); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('[data-of-otros]').click()); await p.waitForTimeout(300);
    L = await g();
    c(L.some((x) => /✓ Vizgarra/.test(x)) && !L.some((x) => /Lucía Oficina/.test(x)), 'el que ya está en la orden sigue a la vista aunque sea de otro sector');
    await A.page.close();
  }
  c.fin(); if (browser) await browser.close();
})();
