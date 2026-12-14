// v214 · la app de la oficina sin tildarse: lo escondido no se redibuja con cada cambio (historial de órdenes y etapas), «Hechas» del Itemizado se arma al abrir Avance y las obras repetidas solo con Obras a la vista.
//  0) Órdenes › tablero: un cambio de una orden NO redibuja el historial escondido; al abrir esa subpestaña está completo.
//  1) La tabla de etapas escondida → pendiente; al abrir Avance, se dibuja.
//  2) Avance: «Hechas» vacía mientras Avance está escondido; al abrirlo se llena.
//  3) Obras repetidas: no se buscan en el Inicio; en Obras aparece la tarjeta «Posibles duplicadas».
//  5) Equipos habituales: «Propuesta de Ángel sin guardar» a la vista (desde la v203 quedaba detrás de «Más info»).
//  4) __v214No: como antes (el historial se dibuja aunque esté escondido).
const { abrir, prueba } = require('./h');
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const cel = process.argv.includes('cel');
const OP = { mtNuevo: true, rsObra: true, lgPleg: true, porPartes: true, ofPasos: true, tarjetas: true, nav: true, inicio: true, iaPro: true, guias: true, sugerida: true, https: true };
for (let v = 145; v <= 214; v++) OP['v' + v] = true;
const cambiar = (p) => p.evaluate(() => { const d = JSON.parse(localStorage.getItem('stub.db')); const id = Object.keys(d.ordenesTrabajo)[0]; const o = d.ordenesTrabajo[id]; o.campo = o.campo || {}; o.campo.latido = Date.now(); localStorage.setItem('stub.db', JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: 'stub.db' })); });
(async () => {
  const c = prueba('v214' + (cel ? ' cel' : ''));
  const entrar = async (datos, op) => { const A = await abrir(Object.assign({ sesion: 'admin', cel, datos, espera: 9000 }, OP, op || {})); A.page.on('dialog', (x) => x.accept()); return A; };
  if (SOLO(0) || SOLO(1) || SOLO(2)) {
    const A = await entrar(require('./datos155').datos155()); const p = A.page;
    const hechas0 = await p.evaluate(() => (document.getElementById('hechasLista') || {}).children?.length || 0);   // recién entrado, Avance escondido
        if (SOLO(0)) {
      await p.evaluate(() => window.mostrarVista('parte')); await p.waitForTimeout(1500);
      const tbs = await p.evaluate(() => (document.querySelector('[data-tbs].on') || {}).dataset?.tbs);
      c(!!tbs, 'Órdenes abre en el tablero (' + tbs + ')');
      await p.evaluate(() => { document.getElementById('otBody').innerHTML = '<tr id="marca214"></tr>'; });
      await cambiar(p); await p.waitForTimeout(2000);
      const r = await p.evaluate(() => ({ marca: !!document.getElementById('marca214'), est: window.__rapido214 && window.__rapido214.estado() }));
      c(r.marca && r.est && r.est.pend.includes('renderOt'), 'con el tablero a la vista, un cambio de una orden no redibuja el historial escondido (' + JSON.stringify(r.est) + ')');
      const nOt = await p.evaluate(async () => (await firebase.firestore().collection('ordenesTrabajo').get()).size);
      const t0 = Date.now(); await p.click('#viewParteDiario .subtab[data-sub="historial"]');
      await p.waitForFunction((n) => document.querySelectorAll('#otBody tr').length === n, nOt, { timeout: 3000 }).catch(() => {});
      const filas = await p.evaluate(() => document.querySelectorAll('#otBody tr').length), ms = Date.now() - t0;
      c(filas === nOt && ms < 1500, 'al abrir «🗂 Historial» el historial está completo al toque (' + filas + ' de ' + nOt + ' órdenes, ' + ms + ' ms)');
      const tb = await p.evaluate(() => { const t = document.querySelector('#viewParteDiario .subtab[data-sub="tablero"]'); t && t.click(); return !!t; }); await p.waitForTimeout(600);
      const t2 = await p.evaluate(() => document.querySelectorAll('#otTablero .ot-tb-card').length);
      c(tb && t2 > 0, 'el tablero sigue con sus tarjetas (' + t2 + ')');
    }
    if (SOLO(1)) {   // la tabla de etapas (Avance › Itemizado): escondida no se redibuja
      await p.evaluate(() => window.mostrarVista('inicio')); await p.waitForTimeout(500);
      await p.evaluate(() => { const e = document.getElementById('historialEtapasBody'); if (e) e.innerHTML = '<tr id="marcaEt"></tr>'; });
      await cambiar(p); await p.waitForTimeout(1500);
      const a = await p.evaluate(() => !!document.getElementById('marcaEt'));
      c(a, 'la tabla de etapas escondida no se redibuja con cada cambio');
      await p.evaluate(() => window.mostrarVista('avance')); await p.waitForTimeout(900);
      const b = await p.evaluate(() => !!document.getElementById('marcaEt'));
      c(!b, 'al abrir Avance la tabla de etapas se dibuja al toque');
    }
    if (SOLO(2)) {
      const v = hechas0;
      c(v === 0, '«Hechas» del Itemizado no se arma con Avance escondido (' + v + ' elementos)');
      await p.evaluate(() => window.mostrarVista('avance')); await p.waitForTimeout(1200);
      const w = await p.evaluate(() => (document.getElementById('hechasLista') || {}).innerHTML.length);
      c(w > 0, 'al abrir Avance se arma (' + w + ' letras)');
    }
    c(!A.errores.length, 'sin errores (' + A.errores.slice(0, 3).join(' | ') + ')');
    await A.browser.close();
  }
  if (SOLO(3)) {
    const A = await entrar(require('./datos180').datos180({}), { v180: true }); const p = A.page;
    await p.waitForTimeout(3000);
    const a = await p.evaluate(() => !!document.getElementById('cpDupCard'));
    c(!a, 'en el Inicio no se buscan obras repetidas (sin tarjeta)');
    await p.evaluate(() => window.mostrarVista('obras')); await p.waitForTimeout(2500);
    const b = await p.evaluate(() => { const e = document.getElementById('cpDupCard'); return e ? e.textContent.replace(/\s+/g, ' ').slice(0, 80) : ''; });
    c(/Posibles duplicadas/.test(b), 'en Obras aparece «Posibles duplicadas» (' + b + ')');
    const d = await p.evaluate(() => window.__carpetas && window.__carpetas.duplicadas().length);
    c(d >= 1, 'la búsqueda encuentra la repetida (' + d + ')');
    await A.browser.close();
  }
  if (SOLO(5)) {   // Equipos habituales: el aviso de la propuesta sin guardar se ve (no queda detrás de «Más info»)
    const A = await entrar(require('./datos155').datos155(), { v145: true }); const p = A.page;
    await p.evaluate(() => { window.mostrarVista('produccion'); }); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = document.querySelector('#subtabsProd [data-sub="personal"]'); b && b.click(); }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const c = document.getElementById('ehCard'); if (!c) return 'sin tarjeta'; const h = c.querySelector('.hint'); return (h && !h.classList.contains('ayuda-larga') ? 'visible: ' : 'escondido: ') + (c.innerText || '').replace(/\s+/g, ' ').slice(0, 200); });
    c(/^visible: .*Propuesta de Ángel/.test(r), '«Propuesta de Ángel sin guardar» se ve sin tocar «Más info» (' + r.slice(0, 140) + ')');
    await A.browser.close();
  }
  if (SOLO(4)) {
    const A = await entrar(require('./datos155').datos155(), { v214: false }); const p = A.page;
    await p.evaluate(() => window.mostrarVista('parte')); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.getElementById('otBody').innerHTML = '<tr id="marca214"></tr>'; });
    await cambiar(p); await p.waitForTimeout(2000);
    const m = await p.evaluate(() => !!document.getElementById('marca214') || !!window.__rapido214);
    c(!m, 'con __v214No el historial se redibuja como antes');
    await A.browser.close();
  }
  c.fin ? c.fin() : null;
})();
