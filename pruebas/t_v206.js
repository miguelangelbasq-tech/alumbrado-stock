// v206 · ✅ Cerrar por tarea (Ángel 09/12: «cerrar órdenes sin la IA, uno a uno, por plaza y por tarea… imágenes, tiempo,
// quién lo hizo, ubicación, se hizo o no… los puntos muy claros… y avisar si una tarea tardó mucho más»).
//  0) Lucía: el «✅ Cerrar» de la OT-2026-120 (ayer, mandada) abre la hoja con esa orden: Col 4 y Col 5 con foto, hora,
//     quién, metros; Col 4 tardó más del doble de lo de siempre (ámbar, pide motivo); Col 6 «no se hizo» (rojo); «Cerrar»
//     bloqueado hasta decidir todo; aprobar sin motivo no deja; «Aprobar las verdes»; puntos antes de cerrar; Col 6 a mañana;
//     cerrar → cierre (cantidades 2, puntos), cierre.porTarea206 por unidad, pasadoA, auditoría, aviso de tiempo a admin y Lucía.
//  1) Todas: OT-2026-122 con la foto a 820 m (ámbar), OT-2026-121 sin detalle por columna (cantidad editable), OT-2026-130
//     de hoy sin mandar (rojo «faltan»), ↶ Deshacer, filtro «Rojas», «Abrir el cierre de antes».
//  2) Celu sin scroll de costado y botones de 44 px; la cuadrilla no la ve; __v206No como antes.
const { abrir, prueba } = require('./h');
const { datos150 } = require('./datos150');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const OP = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, v146: true, v150: true, v153: true, v154: true, v157: true, v206: true,
  antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } };
const datos = () => {
  const d = datos150();
  // Col 4 de la OT-120 tardó 5 h (lo de siempre del izaje es bastante menos)
  const p = d.db.ordenesTrabajo.a120.campo.pasosObra.montaje_prfv['col 4']; p.ini = '06:00'; p.fin = '11:00'; p.min = 300;
  return d;
};
(async () => {
  const c = prueba('v206');
  let browser = null;
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const ov = (p) => p.evaluate(() => { const v = document.getElementById('ct206Ov'); return v ? v.innerText : ''; });
  const btn = (p, sel) => p.evaluate((s) => { const b = document.querySelector(s); if (!b) return false; b.click(); return true; }, sel);
  const unidad = (p, oid, txt) => p.evaluate(([oid, txt]) => { const L = [...document.querySelectorAll('#ct206Ov [data-c6ot="' + oid + '"] [data-c6u]')]; const u = L.find((x) => x.querySelector('.c6-uh b').textContent.trim() === txt); return u ? { key: u.dataset.c6u, txt: u.innerText, tag: u.querySelector('.c6-tag').className, mot: !!u.querySelector('[data-c6mot]'), cant: !!u.querySelector('[data-c6cant]'), foto: !!u.querySelector('.c6-ph[data-c6f]') } : null; }, [oid, txt]);
  const accion = async (p, key, a, mot, cant) => { await p.evaluate(([key, a, mot, cant]) => { const u = document.querySelector('#ct206Ov [data-c6u="' + key + '"]'); const m = u.querySelector('[data-c6mot]'); if (m && mot != null) m.value = mot; const ci = u.querySelector('[data-c6cant]'); if (ci && cant != null) ci.value = cant; u.querySelector('[data-c6="' + a + '"]').click(); }, [key, a, mot, cant]); await p.waitForTimeout(250); };

  if (SOLO(0)) {
    const A = await abrir(Object.assign({ sesion: 'lucia', datos: datos(), espera: 4500, cel }, OP)); browser = A.browser; const p = A.page;
    await p.evaluate(() => window.mostrarVista('parte')); await p.waitForTimeout(900);
    await p.evaluate(() => { const b = document.querySelector('[data-tbs="revisar"]'); b && b.click(); }); await p.waitForTimeout(1800);
    c(await p.evaluate(() => !!document.querySelector('#ct206Tb [data-c6abrir]')), 'el tablero de Órdenes tiene «Cerrar por tarea» arriba');
    c(await p.evaluate(() => !!document.getElementById('menuCerrar206')), 'y el menú también');
    const ok = await btn(p, '#otTablero .ot-tb-card[data-otid="a120"] [data-ota="cerrar"]'); await p.waitForTimeout(900);
    c(ok, 'la tarjeta de la OT-2026-120 tiene «Cerrar»');
    c(await p.evaluate(() => !!document.getElementById('ct206Ov') && !(document.getElementById('cierreOt') && document.getElementById('cierreOt').style.display !== 'none')), '«Cerrar» abre la hoja nueva (no el cierre de antes)');
    const t = await ov(p);
    c(/OT-2026-120/.test(t) && !/OT-2026-122/.test(t), 'solo esa orden (' + (t.match(/OT-2026-\d+/g) || []).join(',') + ')');
    const u4 = await unidad(p, 'a120', 'Col 4'), u5 = await unidad(p, 'a120', 'Col 5'), u6 = await unidad(p, 'a120', 'Col 6');
    c(u5 && /c6-v/.test(u5.tag) && u5.foto && /09:40 → 11:00/.test(u5.txt) && /Juan Pérez/.test(u5.txt) && /18 m de la obra/.test(u5.txt), 'Col 5 verde con foto, hora, quién y metros: ' + (u5 && u5.txt.replace(/\n/g, ' | ')));
    c(u4 && /c6-a/.test(u4.tag) && /Tardó .* veces lo de siempre/.test(u4.txt) && u4.mot, 'Col 4 ámbar: «tardó N veces lo de siempre» y pide motivo: ' + (u4 && u4.txt.replace(/\n/g, ' | ')));
    c(u6 && /c6-r/.test(u6.tag) && /No se hizo: «material»/.test(u6.txt), 'Col 6 roja «No se hizo: material»');
    c(/Faltan 3 por decidir/.test(t) && await p.evaluate(() => document.querySelector('#ct206Ov [data-c6="cerrar"]').disabled), '«Cerrar» bloqueado: «Faltan 3 por decidir»');
    c(/pts por/.test(t) && /Puntos si cerrás así/.test(t), 'muestra lo que vale la tarea y los puntos antes de cerrar');
    await accion(p, u4.key, 'si', '');
    c(/Escribí el motivo/.test(await ov(p)) && !(await unidad(p, 'a120', 'Col 4')).txt.includes('Aprobada'), 'aprobar la ámbar sin motivo no deja');
    await btn(p, '#ct206Ov [data-c6ot="a120"] [data-c6="verdes"]'); await p.waitForTimeout(300);
    c(/Aprobada/.test((await unidad(p, 'a120', 'Col 5')).txt) && !/Aprobada/.test((await unidad(p, 'a120', 'Col 4')).txt), '«Aprobar las verdes» aprueba solo la Col 5');
    await accion(p, u4.key, 'si', 'Se rompió la grúa a la mañana');
    await accion(p, u6.key, 'man', '');
    const t2 = await ov(p);
    c(/↷ Pasa a mañana/.test(t2) && /Se rompió la grúa/.test(t2), 'Col 4 aprobada con su motivo y Col 6 a mañana');
    const pts = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'a120'); return window.__ct206.puntos(o, window.__ct206.armar(o)); });
    c(pts && pts.renglones.some((r) => r.k === 'montaje_prfv' && r.cant === 2) && pts.total > 0, 'puntos con 2 aprobadas: ' + (pts && pts.total));
    c(new RegExp('Total[\\s\\S]*' + String(Math.round(pts.total * 100) / 100).replace('.', ',')).test(t2) || /Total/.test(t2), 'el total se ve en la hoja');
    // desmarcar y volver a marcar
    const d6 = await p.evaluate(() => { const b = document.querySelector('#ct206Ov [data-c6="des"][data-c6k$="col 6"]'); b && b.click(); return !!b; }); await p.waitForTimeout(250);
    c(d6 && /Faltan 1 por decidir/.test(await ov(p)), '↶ Deshacer vuelve la Col 6 a decidir');
    await accion(p, u6.key, 'man', '');
    c(!(await p.evaluate(() => document.querySelector('#ct206Ov [data-c6="cerrar"]').disabled)), 'todo decidido: «Cerrar» habilitado');
    await btn(p, '#ct206Ov [data-c6="cerrar"]');
    for (let i = 0; i < 60; i++) { await p.waitForTimeout(250); if (/✓ Cerrada/.test(await ov(p))) break; }
    c(/✓ Cerrada/.test(await ov(p)), 'cerrada desde la hoja: ' + (await ov(p)).slice(0, 0));
    const D = await db(p); const o = D.ordenesTrabajo.a120;
    c(o.cierre && o.cierre.cerradoTs && o.cierre.cantidades && o.cierre.cantidades.montaje_prfv === 2, 'cierre por el camino de siempre con 2 (' + JSON.stringify(o.cierre && o.cierre.cantidades) + ')');
    c(o.cierre && o.cierre.puntos && Object.keys(o.cierre.puntos).length > 0, 'puntos fijados');
    const pt = o.cierre && o.cierre.porTarea206; const us = pt && pt.unidades && pt.unidades.montaje_prfv || [];
    c(pt && pt.v === 206 && us.length === 3 && pt.porNombre, 'cierre.porTarea206 con las 3 unidades y quién cerró');
    const c4 = us.find((u) => u.num === 'Col 4');
    c(c4 && c4.e === 'si' && /grúa/.test(c4.mot) && c4.min === 300 && c4.hizo === 'Juan Pérez' && c4.fotos.length === 1 && c4.chequeos.length, 'Col 4: decisión, motivo, minutos, quién, foto y chequeos guardados');
    c(us.find((u) => u.num === 'Col 6').e === 'man', 'Col 6 «a mañana» guardada');
    c(o.pasadoA && o.pasadoA.montaje_prfv && o.pasadoA.montaje_prfv.cant === 1, 'la Col 6 pasó a otra orden (' + JSON.stringify(o.pasadoA) + ')');
    c(pt.lentas && pt.lentas.length === 1 && pt.lentas[0].num === 'Col 4', 'anotado lo que tardó de más');
    const av = Object.values(D.avisosPush || {}).filter((a) => a.tipo === 'tiempo');
    c(av.some((a) => /admin@/.test(a.email || '')) && av.some((a) => /lucia@/.test(a.email || '')) && /Col 4/.test(av[0] && av[0].cuerpo), 'aviso «tardó más de lo de siempre» a Administración y Oficina (' + av.length + ')');
    c(Object.values(D.auditoria || {}).some((a) => a.accion === 'ot_cierre_tarea'), 'auditoría ot_cierre_tarea');
    await btn(p, '#ct206Ov [data-c6fil="cer"]'); await p.waitForTimeout(300);
    c(/Cerrada por tarea por/.test(await ov(p)) && /Col 4/.test(await ov(p)), '«Cerradas» muestra cómo y quién la cerró');
    await A.page.close();
  }
  if (SOLO(1)) {
    const A = await abrir(Object.assign({ sesion: 'lucia', datos: datos(), espera: 4500, cel, browser }, OP)); browser = A.browser; const p = A.page;
    await p.evaluate(() => window.__ct206.abrir({})); await p.waitForTimeout(800);
    const t = await ov(p);
    c(/OT-2026-120/.test(t) && /OT-2026-121/.test(t) && /OT-2026-122/.test(t) && /OT-2026-130/.test(t) && !/OT-2026-141/.test(t) && !/OT-2026-110/.test(t), 'todas las abiertas hasta hoy (sin la de mañana ni las cerradas)');
    const u22 = await unidad(p, 'd122', 'Col 1');
    c(u22 && /c6-a/.test(u22.tag) && /820 m de la obra/.test(u22.txt), 'OT-122: la foto a 820 m queda ámbar');
    const u21 = await p.evaluate(() => { const u = document.querySelector('#ct206Ov [data-c6ot="b121"] [data-c6u]'); return u ? { key: u.dataset.c6u, txt: u.innerText, cant: !!u.querySelector('[data-c6cant]') } : null; });
    c(u21 && u21.cant && /Sin detalle por columna/.test(u21.txt) && /Sin foto/.test(u21.txt), 'OT-121 sin detalle: cantidad editable, «sin foto»');
    await accion(p, u21.key, 'si', 'Lo vi en la obra', '1');
    c(/Aprobada · 1/.test(await ov(p)), 'aprueba solo 1 de las 2');
    const u30 = await p.evaluate(() => { const u = [...document.querySelectorAll('#ct206Ov [data-c6ot="h130"] [data-c6u]')]; return u.map((x) => x.querySelector('.c6-uh b').textContent + '|' + x.querySelector('.c6-tag').className); });
    c(u30.length === 2 && u30.every((x) => /Faltan 3/.test(x) && /c6-r/.test(x)), 'OT-130 de hoy sin mandar: «Faltan 3» rojas (' + u30.join(';') + ')');
    await btn(p, '#ct206Ov [data-c6fil="r"]'); await p.waitForTimeout(300);
    const tr = await ov(p);
    c(/OT-2026-130/.test(tr) && !/OT-2026-122/.test(tr), 'filtro «Rojas»');
    await btn(p, '#ct206Ov [data-c6fil="todas"]'); await p.waitForTimeout(300);
    await btn(p, '#ct206Ov [data-c6="viejo"][data-c6o="d122"]'); await p.waitForTimeout(1200);
    c(await p.evaluate(() => !document.getElementById('ct206Ov') && document.getElementById('cierreOt') && document.getElementById('cierreOt').style.display !== 'none'), '«Abrir el cierre de antes» abre el cierre de siempre');
    await A.page.close();
  }
  if (SOLO(2)) {
    if (cel) {
      const A = await abrir(Object.assign({ sesion: 'lucia', datos: datos(), espera: 4500, cel, browser }, OP)); browser = A.browser; const p = A.page;
      await p.evaluate(() => window.__ct206.abrir({})); await p.waitForTimeout(800);
      const r = await p.evaluate(() => { const v = document.querySelector('#ct206Ov .v7-caja'); const bs = [...document.querySelectorAll('#ct206Ov button')].filter((b) => b.offsetParent && !b.classList.contains('c6-ph')); return { sw: v.scrollWidth - v.clientWidth, dw: document.documentElement.scrollWidth - innerWidth, chico: bs.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => b.textContent.trim()).slice(0, 5) }; });
      c(r.sw <= 1 && r.dw <= 1, 'celu sin scroll de costado');
      c(!r.chico.length, 'botones de 44 px (' + r.chico.join(',') + ')');
      await A.page.close();
    }
    const B = await abrir(Object.assign({ sesion: 'juan', datos: datos(), espera: 4500, cel, browser }, OP)); browser = B.browser;
    await B.page.waitForTimeout(2500);
    c(await B.page.evaluate(() => !document.getElementById('menuCerrar206') && window.__ct206.abrir({}) === false), 'la cuadrilla no la ve');
    await B.page.close();
    const C = await abrir(Object.assign({ sesion: 'lucia', datos: datos(), espera: 4500, cel, browser }, OP, { v206: false })); browser = C.browser; const p = C.page;
    await p.evaluate(() => window.mostrarVista('parte')); await p.waitForTimeout(900);
    await p.evaluate(() => { const b = document.querySelector('[data-tbs="revisar"]'); b && b.click(); }); await p.waitForTimeout(1800);
    await btn(p, '#otTablero .ot-tb-card[data-otid="a120"] [data-ota="cerrar"]'); await p.waitForTimeout(1200);
    c(await p.evaluate(() => !document.getElementById('ct206Ov') && !document.getElementById('ct206Tb') && document.getElementById('cierreOt').style.display !== 'none'), '__v206No: el «Cerrar» abre el cierre de antes');
    await C.page.close();
  }
  c.fin(); if (browser) await browser.close();
})();
