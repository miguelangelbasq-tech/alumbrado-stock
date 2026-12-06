// Pruebas v189 · La app que titila (pedido de Ángel 06/12/2026: «las partes del menú empiezan a titilar… en el tablero de
// órdenes empieza a titilar, tenés que perseguir el botón con el mouse»). Administración con todo lo nuevo prendido.
//  0) MENÚ: quieto 15 s con el menú abierto (y con los subíndices de «Avance» desplegados): ni una vuelta de «Itemizado» /
//     «Gantt» ni cajas de subíndices nuevas, ningún botón cambia de lugar cuadro a cuadro, «Itemizado» va después de los
//     subíndices de «Avance», la caja de la sesión no se reescribe; abrir el menú otra vez no rearma nada (ni aparece nada
//     de a poco); el primer menú ya trae Itemizado, Gantt y el Guardián al abrirlo.
//  1) TABLERO: la cuadrilla cambia una orden (otro aparato) cada 2 s durante 14 s mientras el mouse se mueve: cuadro a cuadro
//     los botones del tablero no se mueven, no se reemplazan si la tarjeta no cambió; un clic que empieza antes de un cambio
//     y termina después sigue andando («📸 Avance» se abre); si la tarjeta cambia (una marca nueva), el bloque de la
//     verificación está en el mismo cuadro (no hay un cuadro sin él). Cerradas: «⭐ Puntos» y «✏ Corregir cierre» al toque.
//  2) Planificación escondida no se redibuja con cada cambio y al abrirla ya está al día.
//  3) El Inicio no tarda más en aparecer (contra __v189No en la misma máquina) y el menú queda armado escondido.
//  4) __v189No: como la v188 (vuelve el ida y vuelta de «Itemizado»).
// ANTES=1 (APP = la v188 publicada): reproduce el problema (los grupos 0 y 1 fallan).
// Uso: APP=…/index.html node t_v189.js [cel]   (SOLO=0..4)
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const ANTES = !!process.env.ANTES, SOLO = process.env.SOLO;
const corre = (g) => SOLO === undefined || String(SOLO).split(',').includes(String(g));
const MOD = { cel, espera: 6000, v145: true, v146: true, v147: true, v150: true, v151: true, v152: true, v153: true, v154: true, v155: true, v156: true, v157: true, v158: true, v159: true, v160: true, v161: true, v163: true, v165: true, v176: true, v181: true, v184: true, v186: true, v187: true, v188: true, v189: true, ofPasos: true, sugerida: true, inicio: true, nav: true, iaPro: true, https: true };
// monitor cuadro a cuadro: la «firma» de los botones visibles de una parte (texto y lugar) y los nodos reemplazados
const monitor = () => {
  window.__stubPorColeccion = true; window.__stubSoloCambios = true; window.__pmPausa = true; window.__cvSinMic = true; window.__hvPausa = true; window.__isNoAuto = true;
  const M = (window.__m189 = { on: false, sel: '', est: [], muts: 0, mutsTxt: {}, menuMut: [] });
  let ult = '';
  const firma = () => [...document.querySelectorAll(M.sel)].filter((b) => b.offsetParent !== null).map((b) => { const r = b.getBoundingClientRect(), pn = M.rel && b.closest(M.rel), o = pn ? pn.getBoundingClientRect() : { left: 0, top: 0 }; r.left0 = r.left - o.left; r.top0 = r.top - o.top; return (b.textContent || '').trim().slice(0, 14) + '@' + Math.round(r.left0) + ',' + Math.round(r.top0) + ',' + Math.round(r.height); }).join('|');
  const f = () => { if (M.on && M.sel) { const s = firma(); if (s !== ult) { M.est.push([Math.round(performance.now()), s]); ult = s; } } else ult = ''; requestAnimationFrame(f); };
  requestAnimationFrame(f);
  new MutationObserver((ms) => { if (!M.on) return; ms.forEach((m) => { const t = m.target; if (t && t.id === 'menuLista' && m.type === 'childList') M.menuMut.push(Math.round(performance.now())); const z = t && t.closest && t.closest(M.zona || '#nada'); if (z) { M.muts++; const k = (t.id || t.className || t.tagName) + ''; M.mutsTxt[k] = (M.mutsTxt[k] || 0) + 1; } }); }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
};
const empezar = (p, sel, zona, rel) => p.evaluate(([s, z, rl]) => { const M = window.__m189; M.sel = s; M.zona = z; M.rel = rl || ''; M.est = []; M.muts = 0; M.mutsTxt = {}; M.menuMut = []; M.on = true; }, [sel, zona, rel]);
const terminar = (p) => p.evaluate(() => { const M = window.__m189; M.on = false; return { est: M.est, muts: M.muts, mutsTxt: M.mutsTxt, menuMut: M.menuMut }; });
const saltos = (est) => est.length <= 1 ? [] : est.slice(1).map((x, i) => { const a = est[i][1].split('|'), b = x[1].split('|'); const d = []; for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) d.push((a[k] || '-') + ' → ' + (b[k] || '-')); return '+' + (x[0] - est[i][0]) + ' ms: ' + d.slice(0, 2).join(' ; '); });
// otro aparato (la cuadrilla) cambia una orden de hoy: como Firestore entre dos aparatos (evento storage)
const cambiar = (p, marca) => p.evaluate((mc) => {
  const d = JSON.parse(localStorage.getItem('stub.db')), o = d.ordenesTrabajo.h130;
  o.campo = o.campo || {}; o.campo.latido = Date.now();
  if (mc) { o.campo.marcas = o.campo.marcas || {}; const x = o.campo.marcas.sellado_base || (o.campo.marcas.sellado_base = { k: 'sellado_base', hecho: true, cant: 0, por: 'Juan Pérez' }); x.cant = (x.cant || 0) + 1; x.ts = Date.now(); }
  localStorage.setItem('stub.db', JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: 'stub.db' }));
}, !!marca);
(async () => {
  const c = prueba('v189' + (cel ? ' cel' : '') + (ANTES ? ' (ANTES)' : ''));
  let browser;
  const sesion = async (op, datos) => { const A = await abrir(Object.assign({ sesion: 'admin', datos: datos || datos155(), browser }, MOD, { antes: monitor }, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); return A; };
  const prep = async (A) => { if (!cel) await A.page.setViewportSize({ width: 1280, height: 860 }); await A.page.waitForTimeout(800); await A.page.evaluate(() => ['avisoApp', 'avToast'].forEach((k) => { const a = document.getElementById(k); if (a) a.style.display = 'none'; })); };
  const ev = (p, f, a) => p.evaluate(f, a);

  // ------------------------------------------------------------------ 0) menú
  if (corre(0)) {
    const A = await sesion(); const p = A.page; await prep(A);
    let r = await ev(p, () => { const L = document.getElementById('menuLista'); return { hijos: L ? L.children.length : 0, it: !!document.getElementById('menuItemizado186') }; });
    if (!ANTES) c(r.hijos > 10 && r.it, 'el menú ya está armado antes de abrirlo (con «Itemizado» puesto) · ' + JSON.stringify(r));
    await ev(p, () => window.abrirMenuLateral()); await p.waitForTimeout(40);
    r = await ev(p, () => ['menuItemizado186', 'menuGantt186', 'menuGuardian'].filter((id) => !document.getElementById(id)));
    c(!r.length, 'al abrir el menú ya están «Itemizado», «Gantt» y el Guardián (no aparecen de a uno) · faltan ' + JSON.stringify(r));
    await p.waitForTimeout(1500);
    await empezar(p, '#menuLista button', '#menuLista, #menuSesion');
    await p.waitForTimeout(15000);
    let m = await terminar(p);
    c(m.menuMut.length === 0, `menú abierto 15 s quieto: el menú no se reacomoda (${m.menuMut.length} cambios en la lista; la v188: «Itemizado» y «Gantt» van y vuelven cada 2,5 s)`);
    c(m.est.length <= 1, `ningún botón del menú se mueve cuadro a cuadro (${Math.max(0, m.est.length - 1)} saltos) ` + saltos(m.est).slice(0, 2).join(' | '));
    c(m.muts <= 4, `el menú y la caja de la sesión no se reescriben (${m.muts} cambios: ${JSON.stringify(m.mutsTxt).slice(0, 160)})`);
    r = await ev(p, () => { const L = [...document.getElementById('menuLista').children]; const i = L.findIndex((x) => x.dataset && x.dataset.vista === 'avance'); return { subs: document.querySelectorAll('#menuLista .menu-subs').length, tras: L.slice(i, i + 4).map((x) => x.id || x.dataset.vista || x.className), gantt: (document.getElementById('menuGantt186') || {}).className }; });
    c(r.subs <= 4 && r.tras.join() === 'avance,menu-subs,menuItemizado186,menuGantt186' && !/con-subs/.test(r.gantt || ''), '«Itemizado» y «Gantt» van después de los subíndices de «Avance», sin cajas de más · ' + JSON.stringify(r));
    // con los subíndices de «Avance» desplegados (lo que titilaba a la vista)
    await ev(p, () => { const ch = document.querySelector('#menuLista .menu-item[data-vista="avance"] .menu-chev'); ch && ch.click(); });
    await p.waitForTimeout(800);
    await empezar(p, '#menuLista button', '#menuLista');
    await p.waitForTimeout(8000);
    m = await terminar(p);
    r = await ev(p, () => [...document.querySelectorAll('#menuLista .menu-subs.abierto [data-avtipo]')].filter((b) => b.offsetParent).length);
    c(r === 3 && m.est.length <= 1, `con «Plazas · Barrios · Otras» de Avance desplegados: se ven los 3 y nada salta (${Math.max(0, m.est.length - 1)} saltos) ` + saltos(m.est).slice(0, 1).join(''));
    // cerrar y volver a abrir: no se rearma
    await ev(p, () => window.cerrarMenuLateral()); await p.waitForTimeout(500);
    await empezar(p, '#menuLista button', '#menuLista', '.menu-panel');
    await ev(p, () => window.abrirMenuLateral()); await p.waitForTimeout(1500);
    m = await terminar(p);
    c(m.menuMut.length === 0 && m.est.length <= 2, `abrir el menú otra vez no lo rearma (${m.menuMut.length} cambios en la lista, ${m.est.length} estados)`);
    // los botones del menú siguen andando
    await ev(p, () => document.getElementById('menuItemizado186').click()); await p.waitForTimeout(900);
    r = await ev(p, () => !!document.getElementById('iz186Ov'));
    c(r, '«📋 Itemizado» del menú abre la hoja');
    await ev(p, () => { const x = document.querySelector('#iz186Ov [aria-label="Cerrar"]'); x && x.click(); });
    c(!A.errores.length, 'sin errores' + (A.errores.length ? ': ' + A.errores.slice(0, 3).join(' | ') : ''));
    await A.page.close();
  }

  // ------------------------------------------------------------------ 1) tablero de órdenes
  if (corre(1)) {
    const A = await sesion(); const p = A.page; await prep(A);
    await ev(p, () => window.mostrarVista('parte')); await p.waitForTimeout(1500);
    await ev(p, () => { const b = document.querySelector('#subtabsOrdenes .subtab[data-sub="tablero"]'); b && b.click(); }); await p.waitForTimeout(1200);
    await ev(p, () => { const b = document.querySelector('#otTablero [data-tbs="obra"]'); b && b.click(); }); await p.waitForTimeout(1500);
    let r = await ev(p, () => ({ hv: !!document.querySelector('#otTablero .ot-tb-card[data-otid="h130"] .hv-tbw'), n: document.querySelectorAll('#otTablero button').length }));
    c(r.hv && r.n > 5, 'tablero «Hoy» con la OT-2026-130 y su verificación · ' + JSON.stringify(r));
    await ev(p, () => { window.__bt189 = [...document.querySelectorAll('#otTablero button')]; });
    await empezar(p, '#otTablero button', '#otTablero');
    const mover = async (ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { await p.mouse.move(200 + Math.random() * 700, 250 + Math.random() * 450, { steps: 3 }); await p.waitForTimeout(120); } };
    for (let i = 0; i < 7; i++) { await cambiar(p, false); await mover(2000); }
    let m = await terminar(p);
    r = await ev(p, () => (window.__bt189 || []).filter((b) => !b.isConnected).length);
    c(m.est.length <= 1, `7 cambios de la cuadrilla en 14 s moviendo el mouse: los botones del tablero no se mueven (${Math.max(0, m.est.length - 1)} saltos; la v188: suben y bajan 200 px con cada cambio) ` + saltos(m.est).slice(0, 2).join(' | '));
    c(r === 0, `los botones del tablero son los mismos (no se rearman si la tarjeta no cambió): ${r} reemplazados`);
    // un clic que empieza antes del cambio y termina después
    const b = await p.$('#otTablero .ot-tb-card[data-otid="h130"] [data-ota="avance"]');
    if (b) { await b.evaluate((x) => x.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); }
    const bb = b && await b.boundingBox();
    if (bb) {
      await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down();
      await cambiar(p, false); await p.waitForTimeout(400);
      await p.mouse.up(); await p.waitForTimeout(900);
    }
    r = await ev(p, () => !!document.getElementById('avOt'));
    c(!!bb && r, '«📸 Avance»: un clic que empieza antes de un cambio y termina después se abre igual (la v188: el botón ya era otro y el clic se perdía)');
    await ev(p, () => { window.__avanceOrden && window.__avanceOrden.cerrar(); }); await p.waitForTimeout(600);
    // una tarjeta que cambia de verdad: el bloque de la verificación en el mismo cuadro
    await ev(p, () => { const M = window.__m189; window.__sinHv = 0; const f = () => { if (!M.fin) { const c0 = document.querySelector('#otTablero .ot-tb-card[data-otid="h130"]'); if (c0 && !c0.querySelector('.hv-tbw')) window.__sinHv++; requestAnimationFrame(f); } }; M.fin = false; requestAnimationFrame(f); });
    for (let i = 0; i < 3; i++) { await cambiar(p, true); await p.waitForTimeout(1800); }
    r = await ev(p, () => { window.__m189.fin = true; return { sin: window.__sinHv, txt: ((document.querySelector('#otTablero .ot-tb-card[data-otid="h130"] .meta:last-of-type') || {}).textContent || '').trim(), hv: !!document.querySelector('#otTablero .ot-tb-card[data-otid="h130"] .hv-tbw') }; });
    c(r.sin === 0 && r.hv, `la tarjeta que cambia se redibuja con la verificación en el mismo cuadro (cuadros sin ella: ${r.sin}; la v188: 80–400 ms cada vez)`);
    // cerradas: ⭐ Puntos y ✏ Corregir cierre al toque
    await ev(p, () => { const b = document.querySelector('#otTablero [data-tbs="cerr"]'); b && b.click(); }); await p.waitForTimeout(1500);
    await ev(p, () => { const b = document.querySelector('#otTablero [data-tbs="obra"]'); b && b.click(); }); await p.waitForTimeout(400);
    await ev(p, () => { window.__sinPe = 0; window.__peFin = false; const f = () => { if (!window.__peFin) { document.querySelectorAll('#otTablero .ot-tb-card[data-otid] .acc').forEach((a) => { if (!a.querySelector('.pe-btn')) window.__sinPe++; }); requestAnimationFrame(f); } }; requestAnimationFrame(f); });
    await ev(p, () => { const b = document.querySelector('#otTablero [data-tbs="cerr"]'); b && b.click(); }); await p.waitForTimeout(1500);
    r = await ev(p, () => { window.__peFin = true; return { sin: window.__sinPe, pe: document.querySelectorAll('#otTablero .pe-btn').length, cc: document.querySelectorAll('#otTablero .cc-btn').length }; });
    c(r.pe > 0 && r.sin === 0, `Cerradas: «⭐ Puntos» está desde el primer cuadro (${r.pe} tarjetas, cuadros sin él: ${r.sin}; «✏ Corregir cierre»: ${r.cc})`);
    await ev(p, () => { const b = document.querySelector('#otTablero [data-tbs="obra"]'); b && b.click(); }); await p.waitForTimeout(800);
    // el buscador del tablero sigue andando (no se pierde lo escrito)
    await p.fill('#otTbBuscar', 'ÁLAMOS'); await p.waitForTimeout(600); await cambiar(p, false); await p.waitForTimeout(1200);
    r = await ev(p, () => ({ v: document.getElementById('otTbBuscar').value, n: document.querySelectorAll('#otTablero .ot-tb-card').length }));
    c(r.v === 'ÁLAMOS', 'el buscador del tablero conserva lo escrito con los cambios · ' + JSON.stringify(r));
    await p.fill('#otTbBuscar', ''); await p.waitForTimeout(500);
    c(!A.errores.length, 'sin errores' + (A.errores.length ? ': ' + A.errores.slice(0, 3).join(' | ') : ''));
    await A.page.close();
  }

  // ------------------------------------------------------------------ 2) Planificación escondida
  if (corre(2) && !ANTES) {
    const A = await sesion(); const p = A.page; await prep(A);
    await ev(p, () => window.mostrarVista('parte')); await p.waitForTimeout(1500);
    const s0 = await ev(p, () => ((window.__pl187 && window.__pl187.estado().saltos) || {}).renderPlanGrid || 0);
    for (let i = 0; i < 3; i++) { await cambiar(p, false); await p.waitForTimeout(1200); }
    const s1 = await ev(p, () => ((window.__pl187 && window.__pl187.estado().saltos) || {}).renderPlanGrid || 0);
    c(s1 > s0, `con Planificación escondida, cada cambio de una orden no la redibuja (pendiente: ${s1 - s0} veces)`);
    const r = await ev(p, () => { window.mostrarVista('plan'); return { pend: window.__pl187.estado().pend, n: document.querySelectorAll('#planGrid .plan-day').length }; });
    c(!r.pend.length && r.n > 0, 'al abrir Planificación se dibuja en el mismo toque (nada pendiente) · ' + JSON.stringify(r));
    c(!A.errores.length, 'sin errores' + (A.errores.length ? ': ' + A.errores.slice(0, 3).join(' | ') : ''));
    await A.page.close();
  }

  // ------------------------------------------------------------------ 3) el Inicio no tarda más
  if (corre(3) && !ANTES) {
    const medir = async (no) => {
      const A = await sesion({ v189: !no, espera: 200, antes: () => { window.__t0189 = performance.now(); new MutationObserver(function () { if (!window.__tIni && document.querySelector('#ini186 .i6-pl, #ini186 #i186Hero')) window.__tIni = Math.round(performance.now()); }).observe(document, { subtree: true, childList: true }); } });
      await A.page.waitForFunction(() => window.__tIni, null, { timeout: 30000 }).catch(() => { });
      const t = await A.page.evaluate(() => window.__tIni || 99999); await A.page.close(); return t;
    };
    const tN = [], tV = [];
    for (let i = 0; i < 2; i++) { tV.push(await medir(true)); tN.push(await medir(false)); }
    const mn = (l) => Math.min.apply(null, l);
    c(mn(tN) <= mn(tV) * 1.25 + 300, `el Inicio aparece igual de rápido: v189 ${tN.join(' / ')} ms · como antes ${tV.join(' / ')} ms`);
  }

  // ------------------------------------------------------------------ 4) __v189No
  if (corre(4) && !ANTES) {
    const A = await sesion({ v189: false }); const p = A.page; await prep(A);
    await ev(p, () => window.abrirMenuLateral()); await p.waitForTimeout(1500);
    await empezar(p, '#menuLista button', '#menuLista'); await p.waitForTimeout(6000);
    const m = await terminar(p);
    c(m.menuMut.length > 0, `con __v189No, como la v188 (el menú se reacomoda: ${m.menuMut.length} cambios en 6 s)`);
    await A.page.close();
  }
  await browser.close();
  process.exit(c.fin() ? 1 : 0);
})().catch((e) => { console.error('ERROR', e); process.exit(2); });
