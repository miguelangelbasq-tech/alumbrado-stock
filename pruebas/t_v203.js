// v203 · la cuadrilla, más liviana (Ángel 08/12: «está muy lenta… el celu de la cuadrilla, muy lento para moverse»)
// y Mis tareas sin lo que marcó en las fotos.
//  0) Juan en el celu: Mis tareas sin «Tus puntos», sin «Hola, …», sin «Herramientas a tu cargo»; «Mis horas» con
//     «Inicio» y «Fin» escritos y los mismos campos; el nombre de la tarea y «Te tocan…» sin encimarse.
//  1) Lo de por atrás: la lista de «Hechas» del Itemizado no se arma (la página ≥ 10.000 elementos menos) y se arma
//     si se abre Avance; los vigías siguen andando con lo nuevo (inputmode, «Más info», campos con lista).
//  2) La oficina: el Itemizado con su lista de «Hechas» como siempre; con __v203No todo como antes.
//  3) Moverse por la barra (CPU ×4): menos trabajo que con __v203No.
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= 203; v++) OP['v' + v] = true;
const datos = () => { const d = datos147(); d.db.herramientas = Object.assign({}, d.db.herramientas, { h9: { codigo: 'H-270', nombre: 'Alicate', asignada: { persona: 'Juan Pérez', desde: '2026-11-12' }, estado: 'asignada' } }); return d; };
(async () => {
  const c = prueba('v203');
  const juan = async (op) => { const A = await abrir(Object.assign({ datos: datos(), sesion: 'juan', cel: true, espera: 6000 }, OP, op || {})); return A; };
  if (SOLO(0)) {
    const A = await juan(); const p = A.page;
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ mp: !!document.getElementById('mpCard'), hola: !!document.querySelector('#mtApp .mt-hola'), herr: !!document.getElementById('mtHerr'),
      lab: [...document.querySelectorAll('#mtApp .mt-hl3 > span')].map((s) => s.textContent), res: (document.querySelector('#mtApp .mt-hres') || {}).innerText || '', ini: !!document.querySelector('#mtApp .mt-horas .mt-hini'), fin: !!document.querySelector('#mtApp .mt-horas .mt-hfin'),
      sw: document.documentElement.scrollWidth - innerWidth }));
    c(!r.mp, 'Mis tareas sin «Tus puntos»');
    c(!r.hola, 'sin «Hola, Juan»');
    c(!r.herr, 'sin «Herramientas a tu cargo»');
    c(/Empezaste\s*07:30[\s\S]*terminaste\s*\S+/i.test(r.res) && r.ini && r.fin, '«Mis horas» como «Empezaste 07:30 · terminaste …» (' + r.res.replace(/\s+/g, ' ') + ' · ' + r.ini + r.fin + ')');
    await p.click('#mtApp [data-a3h]'); await p.waitForTimeout(700);
    c(r.sw <= 1, 'sin scroll de costado');
    // cambiar la hora sigue andando
    const h = await p.evaluate(() => { const i = document.querySelector('#mtApp .mt-hini'); const lb = i.closest('label').getBoundingClientRect(), ib = i.getBoundingClientRect(); return { h: ib.height, dentro: ib.top >= lb.top }; });
    c(h.h >= 40 && h.dentro, 'el campo de inicio a la vista (' + Math.round(h.h) + ' px)');
    // nombre de la tarea, «Te tocan…» y botones sin encimarse
    const s = await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea.mtc-on'); const g = (q) => { const e = t && t.querySelector(q); return e ? e.getBoundingClientRect() : null; }; const a = g(':scope>.t'), b = g(':scope>.d'), d0 = g('.mt-dos'), d = d0 && d0.height > 2 ? d0 : g('.a3'); return { ok: !!a && (!b || b.top >= a.bottom - 1) && (!d || !b || d.top >= b.bottom - 1) }; });
    c(s.ok, 'el nombre de la tarea, la línea de abajo y «Se hizo» no se enciman');
    await A.browser.close();
    // con __v203No, como antes
    const B = await juan({ v203: false }); const q = B.page;
    await q.evaluate(() => window.mostrarVista('mistareas')); await q.waitForTimeout(2500);
    const v = await q.evaluate(() => ({ hola: !!document.querySelector('#mtApp .mt-hola'), lab: document.querySelectorAll('#mtApp .mt-hl3').length }));
    c(v.hola && !v.lab, 'con __v203No, Mis tareas como antes');
    await B.browser.close();
  }
  if (SOLO(1)) {
    const A = await juan(); const p = A.page;
    const r = await p.evaluate(() => ({ n: document.getElementsByTagName('*').length, hech: (document.getElementById('hechasLista') || {}).childElementCount, pend: window.__ua203 || 0 }));
    c(r.hech === 0 && r.pend > 0, 'la lista de «Hechas» del Itemizado no se arma en el celu de la cuadrilla (pendiente ' + r.pend + ')');
    const B = await juan({ v203: false });
    const n0 = await B.page.evaluate(() => document.getElementsByTagName('*').length); await B.browser.close();
    c(r.n < n0 - 10000, 'la página con muchos menos elementos (' + r.n + ' contra ' + n0 + ')');
    // lo nuevo igual pasa por los vigías
    await p.evaluate(() => { window.__sugForzar = true; const d = document.createElement('div'); d.className = 'card'; d.id = 'v203x'; d.innerHTML = '<p>' + 'Texto largo de ayuda para probar que el vigía todavía ve lo que se agrega a la página después de la versión 203. '.repeat(3) + '</p><input type="number" id="v203n"><input list="x" id="v203l">'; document.getElementById('cdApp').appendChild(d); });
    await p.waitForTimeout(1800);
    const w = await p.evaluate(() => ({ im: document.getElementById('v203n').getAttribute('inputmode'), ay: !!document.querySelector('#v203x .ayuda-btn'), sl: document.getElementById('v203l').dataset.sugList, li: document.getElementById('v203l').getAttribute('list') }));
    c(w.im === 'decimal', 'un número agregado después sale con teclado numérico');
    c(w.ay, 'un texto largo agregado después lleva «Más info»');
    c(w.sl === 'x' && !w.li, 'un campo con lista agregado después usa las sugerencias de la app');
    await A.browser.close();
  }
  if (SOLO(2)) {
    const A = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 6000 }, OP)); const p = A.page;
    // v214: la oficina también la arma recién al abrir Avance (antes, siempre)
    if (!(await p.evaluate(() => !!window.__v214No))) { await p.evaluate(() => window.mostrarVista('avance')); await p.waitForTimeout(1200); }
    const n = await p.evaluate(() => (document.getElementById('hechasLista') || {}).childElementCount || 0);
    c(n > 0, 'la oficina tiene la lista de «Hechas» del Itemizado (' + n + ')');
    await A.browser.close();
  }
  if (SOLO(3)) {
    const medir = async (op) => {
      process.env.CPU = '4'; const A = await juan(op); delete process.env.CPU; const p = A.page;
      await p.evaluate(() => { window.__LT3 = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__LT3.push(e.duration))).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
      await p.waitForTimeout(1500); await p.evaluate(() => { window.__LT3 = []; });
      for (const k of ['puntos', 'hoy', 'galeria', 'hoy', 'perfil', 'hoy']) { const b = await p.locator('#navN1 [data-n1="' + k + '"]').boundingBox(); if (b) await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(1800); }
      const t = await p.evaluate(() => Math.round(window.__LT3.reduce((a, x) => a + x, 0))); await A.browser.close(); return t;
    };
    const a = await medir({ v203: false }), b = await medir();
    console.log('  tareas largas moviéndose por la barra: antes ' + a + ' ms · ahora ' + b + ' ms');
    c(b < a, 'menos trabajo al moverse (' + b + ' contra ' + a + ' ms)');
  }
  if (SOLO(5)) {
    const FOTO = require('path').join(__dirname, 'foto.jpg');
    const A = await juan(); const p = A.page; p.on('dialog', (x) => x.accept());
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    for (const q of ['[data-seg="epp"][data-v="true"]', '[data-seg="baliza"][data-v="true"]', '[data-seg="herram"][data-v="true"]', '[data-seg="corte"][data-v="no"]']) { await p.evaluate((q) => { const b = document.querySelector('#mtApp ' + q); b && b.click(); }, q); await p.waitForTimeout(500); }
    const T = '#mtApp .mt-tarea.mtc-on[data-k="montaje_prfv"]';
    const r = await p.evaluate((T) => { const t = document.querySelector(T); const vis = (q) => { const e = t.querySelector(q); return !!e && e.offsetParent !== null; }; const tt = t.querySelector(':scope>.t').getBoundingClientRect(), vi = t.querySelector(':scope>.vim-cab').getBoundingClientRect();
      return { slots: [...t.querySelectorAll('.a3-slot')].map((x) => x.textContent.trim()), dos: (() => { const e = t.querySelector('.mt-dos'); return !!e && e.getBoundingClientRect().height > 2; })(), listo: vis('[data-a3="listo"]'), no: vis('[data-a3="no"]'), orden: vi.top > tt.top, h: Math.min(...[...t.querySelectorAll('.a3-slot')].map((x) => x.getBoundingClientRect().height)) }; }, T);
    c(r.slots.length === 4 && /Col 1/.test(r.slots[0]), 'un cuadro por columna (' + r.slots.join(' | ') + ')');
    c(!r.dos && r.listo && r.no, 'sin «Se hizo / No se hizo»; con «📤 Listo, mandar» y «✗ No se pudo hacer»');
    c(r.orden, '«Voy a iniciar» debajo del nombre de la tarea');
    c(r.h >= 44, 'los cuadros se tocan bien (' + Math.round(r.h) + ' px)');
    // tocar un cuadro: el «▶ Voy a iniciar» de siempre
    await p.click(T + ' .a3-slot[data-a3i="0"]'); await p.waitForTimeout(800);
    c(!!(await p.$('#viOv')), 'tocar un cuadro sin arrancar pide «▶ Voy a iniciar»');
    await p.evaluate(() => { const b = document.querySelector('#viOv .vi-no') || document.querySelector('#viOv [data-vi="x"]'); b && b.click(); }); await p.waitForTimeout(500);
    await p.waitForTimeout(800); await p.evaluate(() => { const v = document.getElementById('viOv'); v && v.remove(); try { window.camaraApp && window.camaraApp.abierta && window.camaraApp.abierta() && window.camaraApp.cerrar(); } catch (e) {} }); await p.waitForTimeout(600);
    // la foto de la Col 1 (por el campo de siempre)
    await p.evaluate((T) => { const x = [...document.querySelectorAll(T + ' .nm-viejo input.mt-foto-t')].find((y) => y.dataset.fln === 'Col 1'); x.id = 'a3In'; }, T);
    await p.setInputFiles('#a3In', FOTO); await p.waitForTimeout(3000);
    const r2 = await p.evaluate((T) => { const t = document.querySelector(T); return { ok: t.querySelectorAll('.a3-slot.ok').length, img: !!t.querySelector('.a3-slot.ok img'), prog: (t.querySelector('.a3-prog') || {}).textContent || '' }; }, T);
    c(r2.ok === 1 && r2.img && /1 de 4/.test(r2.prog), 'con la foto, la Col 1 queda hecha (' + r2.prog + ')');
    // «Listo, mandar»: se hizo, cantidad = 1, se manda
    await require('./tildar209')(p, T);   // v209
    await p.click(T + ' [data-a3="listo"]'); await p.waitForTimeout(1200);
    if (await p.$('#viOv')) { await p.evaluate(() => { const b = document.querySelector('#viOv .vi-no') || document.querySelector('#viOv [data-vi="iniciar"]'); b && b.click(); }); await p.waitForTimeout(1500); }
    for (let i = 0; i < 20 && !(await p.$('#etPop')); i++) await p.waitForTimeout(300);
    if (process.env.DBG) console.log(await p.evaluate((T) => { const t = document.querySelector(T); return JSON.stringify({ cls: t && t.className, vi: !!document.getElementById('viOv'), cam: !!document.getElementById('emaCam'), et: !!(t && t.querySelector('[data-et]')), pops: [...document.querySelectorAll('[role=dialog]')].map((x) => x.id) }); }, T));
    const pop = await p.$('#etPop');
    if (pop) { await p.evaluate(() => { const b = document.querySelector('#etPop [data-etp="enviar"]'); b && b.click(); }); await p.waitForTimeout(2000); }
    const m = await p.evaluate(async () => { const o = (await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {}; const c = o.campo || {}; return { marca: (c.marcas || {}).montaje_prfv || null, env: JSON.stringify((c.tareaEnv || {}).montaje_prfv || null) }; });
    c(!!pop, 'aparece el «Listo, enviar» de siempre');
    c(m.marca && m.marca.hecho && +m.marca.cant === 1, 'queda «Se hizo» con 1 columna (' + JSON.stringify(m.marca) + ')');
    c(/si|ts/.test(m.env), 'la tarea queda mandada');
    // la otra tarea sin foto: «No se pudo hacer» = el «No se hizo» de siempre
    await p.evaluate(() => { const b = document.querySelector('#mtApp [data-mtcir="1"]'); b && b.click(); }); await p.waitForTimeout(900);
    const T2 = '#mtApp .mt-tarea.mtc-on[data-k="hormigonado"]';
    if (process.env.DBG) console.log(await p.evaluate((T) => { const t = document.querySelector(T); const b = t.querySelector('[data-a3="no"]'); const n = t.querySelector('.mt-dos [data-m="no"]'); return JSON.stringify({ b: b && b.outerHTML, n: !!n, box: !!(b && b.closest('[data-a3k]')) }); }, T2));
    await p.click(T2 + ' [data-a3="no"]'); await p.waitForTimeout(900);
    if (await p.$('#viOv')) { await p.evaluate(() => { const b = document.querySelector('#viOv .vi-no'); b && b.click(); }); await p.waitForTimeout(900); }
    await p.waitForTimeout(1500);
    if (process.env.DBG) console.log(await p.evaluate(async () => JSON.stringify((((await firebase.firestore().collection('ordenesTrabajo').doc('ot1').get()).data() || {}).campo || {}).marcas)));
    if (process.env.DBG) console.log(await p.evaluate((T) => { const t = document.querySelector(T); return JSON.stringify({ t: !!t, cls: t && t.className, vi: !!document.getElementById('viOv'), mot: !!(t && t.querySelector('.mt-motivos')), act: (document.querySelector('#mtApp .mt-tarea.mtc-on') || {}).dataset }); }, T2));
    const r3 = await p.evaluate(() => { const e = document.getElementById('etPop'); return e ? e.innerText : ''; });
    c(/Por qué no se hizo/.test(r3), '«✗ No se pudo hacer» pide el porqué (el «No se hizo» de siempre)');
    await A.browser.close();
  }
  if (SOLO(4)) {
    const d = datos(); d.db.usuarios.uJuan.ajustes = null;   // sin ajustes: lo que da el rol
    const A = await abrir(Object.assign({ datos: d, sesion: 'juan', cel: true, espera: 6000 }, OP)); const p = A.page;
    await p.evaluate(() => window.abrirMenuLateral && window.abrirMenuLateral()); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { const v = (k) => { const b = document.querySelector('#menuLista .menu-item[data-vista="' + k + '"]'); return !!b && getComputedStyle(b).display !== 'none'; }; const h = document.getElementById('menuHerr203');
      return { perm: ['tablero', 'normas', 'plan', 'calc'].map((k) => PERMISOS.permiso(k)), vis: ['tablero', 'normas', 'plan', 'calc'].filter(v), mt: PERMISOS.permiso('mistareas'), mapa: PERMISOS.permiso('mapa'), herr: !!h && getComputedStyle(h).display !== 'none' && h.textContent, calcLink: !!document.querySelector('#cdApp [data-cd="calc"]') }; });
    c(r.perm.every((x) => x === 'oculto') && !r.vis.length, 'la cuadrilla sin Mi tablero, Normas, Planificación ni Cálculos rápidos (' + r.perm.join(',') + ' · a la vista: ' + r.vis.join(',') + ')');
    c(r.mt === 'editar' && r.mapa === 'ver', 'Mis tareas y el Mapa siguen');
    c(!r.calcLink, 'el Inicio «Hoy» sin «Cálculos rápidos»');
    c(/Mis herramientas \(1\)/.test(r.herr || ''), 'en el menú «🧰 Mis herramientas (1)» (' + r.herr + ')');
    await p.click('#menuHerr203'); await p.waitForTimeout(700);
    const h = await p.evaluate(() => { const o = document.getElementById('mh203Ov'); return o ? o.innerText : ''; });
    c(/H-270/.test(h) && /Alicate/.test(h), 'la hoja muestra sus herramientas');
    await p.click('#mh203Ov [data-mh="x"]'); await p.waitForTimeout(300);
    c(!(await p.$('#mh203Ov')), 'se cierra con ✕');
    await A.browser.close();
    const B = await abrir(Object.assign({ datos: datos147(), sesion: 'admin', cel, espera: 6000 }, OP));
    const o = await B.page.evaluate(() => ({ p: ['tablero', 'normas', 'plan', 'calc'].map((k) => PERMISOS.permiso(k)), h: !!document.getElementById('menuHerr203') && getComputedStyle(document.getElementById('menuHerr203')).display !== 'none' }));
    c(o.p.every((x) => x === 'editar') && !o.h, 'la oficina igual que siempre');
    await B.browser.close();
  }
  c.fin();
})();
