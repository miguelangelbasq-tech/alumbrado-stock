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
      lab: [...document.querySelectorAll('#mtApp .mt-hl3 > span')].map((s) => s.textContent), ini: !!document.querySelector('#mtApp .mt-horas .mt-hini'), fin: !!document.querySelector('#mtApp .mt-horas .mt-hfin'),
      sw: document.documentElement.scrollWidth - innerWidth }));
    c(!r.mp, 'Mis tareas sin «Tus puntos»');
    c(!r.hola, 'sin «Hola, Juan»');
    c(!r.herr, 'sin «Herramientas a tu cargo»');
    c(r.lab.join(',') === 'Inicio,Fin' && r.ini && r.fin, '«Mis horas» con «Inicio» y «Fin» y sus campos (' + r.lab.join(',') + ')');
    c(r.sw <= 1, 'sin scroll de costado');
    // cambiar la hora sigue andando
    const h = await p.evaluate(() => { const i = document.querySelector('#mtApp .mt-hini'); const lb = i.closest('label').getBoundingClientRect(), ib = i.getBoundingClientRect(); return { h: ib.height, dentro: ib.top >= lb.top }; });
    c(h.h >= 40 && h.dentro, 'el campo de inicio a la vista (' + Math.round(h.h) + ' px)');
    // nombre de la tarea, «Te tocan…» y botones sin encimarse
    const s = await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea.mtc-on'); const g = (q) => { const e = t && t.querySelector(q); return e ? e.getBoundingClientRect() : null; }; const a = g(':scope>.t'), b = g(':scope>.d'), d = g('.mt-dos'); return { ok: !!a && (!b || b.top >= a.bottom - 1) && (!d || !b || d.top >= b.bottom - 1) }; });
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
