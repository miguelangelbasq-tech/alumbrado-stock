// v218 · Ángel 15/12: «el ítem Cerrar OT tiene que estar dentro de Órdenes… uno solo para cerrar OT… todas las cosas
// que sean de OT dentro de este ítem… más fácil y entendible» (+ tablero de 4 pestañas, 2 botones, una sola forma de crear).
//  0) menú: sin Cerrar por tarea / Pedidos de ayuda / Planificación / Día a día; Órdenes con sus pestañas
//  1) tablero: Hoy · Para cerrar · Próximas · Cerradas (lo de días anteriores, la sugerida y las anuladas adentro)
//  2) cada orden: «✅ Cerrar» y «📸 Avance» a la vista, lo demás en «⋯ Más»
//  3) un solo cierre: ✅ Cerrar, «Cerrar con esto», abrirCierreOt de cualquier lado → «Cerrar por tarea»; cerrar de verdad anda
//  4) «＋ Nueva orden» con 3 caminos; pestañas Planificación / Día a día / Cerrar
//  5) __v218No: como antes
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const TODO = {};
['mtNuevo', 'rsObra', 'lgPleg', 'pisoReal', 'porPartes', 'ofPasos', 'tarjetas', 'nav', 'inicio', 'iaPro', 'sugerida', 'supervisor'].forEach((k) => (TODO[k] = true));
for (let v = 145; v <= 218; v++) TODO['v' + v] = true;
(async () => {
  const c0 = prueba('v218' + (cel ? ' cel' : ''));
  const c = (b, t, x) => c0(!!b, t + (x !== undefined ? ' · ' + x : ''));
  let browser = null;
  const sesion = async (op) => {
    const A = await abrir(Object.assign({ sesion: 'admin', cel, datos: datos155({}), espera: 6000, browser }, TODO, op || {}));
    browser = A.browser; if (!cel) await A.page.setViewportSize({ width: 1280, height: 860 });
    A.page.on('dialog', (d) => d.accept()); return A;
  };
  const vis = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden').length, sel);
  try {
    const A = await sesion(); const p = A.page;
    if (SOLO(0)) {
      await p.evaluate(() => abrirMenuLateral()); await p.waitForTimeout(1200);
      const m = await p.evaluate(() => [...document.querySelectorAll('#menuLateral button')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()));
      c(m.some((x) => /Órdenes de trabajo/.test(x)), 'el menú tiene «Órdenes de trabajo»');
      ['Cerrar por tarea', 'Pedidos de ayuda', 'Planificación semanal', 'Día a día del equipo'].forEach((x) => c(!m.some((y) => y.indexOf(x) >= 0), 'sin «' + x + '» suelto en el menú'));
      await p.evaluate(() => cerrarMenuLateral());
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(1500);
      const tabs = await p.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')].map((b) => b.textContent.trim()));
      c(tabs.join('|') === '📋 Tablero|✅ Cerrar|＋ Nueva orden|📌 Seguimiento|🗓 Planificación|📅 Día a día|🤝 Ayuda', 'pestañas de Órdenes', tabs.join(' | '));
      c((await vis(p, '#ct206Tb, #rp194Tb')) === 0, 'sin las tarjetas sueltas de arriba del tablero');
      c((await vis(p, '#otTablero [data-cv]')) === 0, 'sin «Cerrar el día por voz»');
      c(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'sin scroll de costado');
    }
    if (SOLO(1)) {
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(800);
      const tt = await p.evaluate(() => [...document.querySelectorAll('#otTablero [data-tbs]')].map((b) => b.dataset.tbs + ':' + b.textContent.trim()));
      c(tt.length === 4 && /^obra/.test(tt[0]) && /^revisar:🔔 Para cerrar/.test(tt[1]) && /^prox/.test(tt[2]) && /^cerr/.test(tt[3]), 'tablero con 4 pestañas', tt.join(' | '));
      await p.click('[data-tbs="revisar"]'); await p.waitForTimeout(600);
      const rev = await p.evaluate(() => document.querySelectorAll('#otTablero .ot-tb-card').length);
      c(rev >= 1, 'Para cerrar con órdenes', rev);
      await p.click('[data-tbs="prox"]'); await p.waitForTimeout(800);
      c(await p.evaluate(() => !!document.querySelector('#otTablero .ot218-man') && !!document.querySelector('#otTablero .tb-cal')), 'Próximas con la sugerida de mañana y el calendario');
      await p.click('[data-tbs="cerr"]'); await p.waitForTimeout(800);
      c(await p.evaluate(() => document.querySelectorAll('#otTablero .ot-tb-card').length >= 1 && !!document.querySelector('#otTablero [data-ot218hist]')), 'Cerradas con sus órdenes y «Buscar en el historial»');
      await p.click('#otTablero [data-ot218hist]'); await p.waitForTimeout(800);
      c(await p.evaluate(() => { const h = document.getElementById('otHistorialCard'); return h && h.offsetParent !== null; }), 'el historial completo se abre');
      await p.evaluate(() => irSubOrdenes('tablero')); await p.waitForTimeout(500);
      await p.evaluate(() => window.__tableroSub.ir('atras')); await p.waitForTimeout(500);
      c(await p.evaluate(() => (document.querySelector('#otTablero [data-tbs].on') || {}).dataset.tbs === 'revisar'), 'lo viejo «Sin cerrar» cae en «Para cerrar»');
    }
    if (SOLO(2)) {
      await p.evaluate(() => { mostrarVista('parte'); irSubOrdenes('tablero'); window.__tableroSub.ir('revisar'); }); await p.waitForTimeout(1200);
      const card = '#otTablero .ot-tb-card[data-otid="a120"]';
      const v1 = await p.evaluate((s) => [...document.querySelectorAll(s + ' > .acc > *')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()), card);
      c(v1.join('|') === '✅ Cerrar|📸 Avance|⋯ Más', 'la orden con 2 botones + Más', v1.join(' | '));
      if (cel) c(await p.evaluate((s) => [...document.querySelectorAll(s + ' > .acc > .ot218-v, ' + s + ' > .acc > .ot218-mas')].every((b) => b.getBoundingClientRect().height >= 44), card), 'botones de 44 px en el celu');
      await p.waitForFunction((s) => !!document.querySelector(s + ' .hv-chip'), card, { timeout: 8000 }).catch(() => {});
      c((await vis(p, card + ' .hv-acc')) === 0 && (await vis(p, card + ' .hv-chip')) === 1, 'la verificación se ve, sus botones en Más');
      await p.click(card + ' .ot218-mas'); await p.waitForTimeout(400);
      const v2 = await p.evaluate((s) => [...document.querySelectorAll(s + ' > .acc > *')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()), card);
      c(v2.indexOf('✏ Editar') >= 0 && v2.indexOf('👥 Repartir') >= 0 && v2.indexOf('▴ Menos') >= 0, '«Más» muestra el resto', v2.join(' | '));
      c((await vis(p, card + ' [data-hv="cerrar"]')) === 0 && (await vis(p, card + ' [data-hv="ok"]')) === 1, '«Está bien» en Más, sin «Cerrar con esto»');
      await p.evaluate(() => window.__tbB && window.__tbB()); await p.waitForTimeout(500);
      c((await vis(p, card + ' [data-ota="editar"]')) === 1, 'sigue abierta después de redibujar');
      await p.click(card + ' .ot218-mas'); await p.waitForTimeout(300);
      await p.click('[data-tbs="cerr"]'); await p.waitForTimeout(800);
      const v3 = await p.evaluate(() => { const k = document.querySelector('#otTablero .ot-tb-card'); return [...k.querySelectorAll(':scope > .acc > *')].filter((e) => e.offsetParent).map((e) => e.textContent.trim()); });
      c(v3[0] === '⭐ Puntos' && v3.indexOf('📸 Avance') >= 0 && v3.indexOf('⋯ Más') >= 0 && v3.length === 3, 'cerrada: Puntos y Avance + Más', v3.join(' | '));
    }
    if (SOLO(3)) {
      await p.evaluate(() => { mostrarVista('parte'); irSubOrdenes('tablero'); window.__tableroSub.ir('revisar'); }); await p.waitForTimeout(1200);
      await p.click('#otTablero .ot-tb-card[data-otid="a120"] [data-ota="cerrar"]'); await p.waitForTimeout(1200);
      c((await vis(p, '#ct206Ov')) === 1, '«✅ Cerrar» abre «Cerrar por tarea»');
      c((await vis(p, '#ct206Ov [data-c6="viejo"]')) === 0, 'sin «Abrir el cierre de antes»');
      await p.evaluate(() => window.__ct206.cerrar()); await p.waitForTimeout(400);
      await p.evaluate(() => window.abrirCierreOt('a120')); await p.waitForTimeout(1200);
      c((await vis(p, '#ct206Ov')) === 1 && (await vis(p, '#cierreOt')) === 0, 'abrirCierreOt de cualquier lado (Inicio, Día a día, seguís…) → «Cerrar por tarea»');
      await p.evaluate(() => window.__ct206.cerrar()); await p.waitForTimeout(400);
      // cerrar de verdad una orden por «Cerrar por tarea» (usa el cierre de antes por adentro)
      await p.evaluate(() => window.__ct206.abrir({ ot: 'a120' })); await p.waitForTimeout(1200);
      await p.evaluate(() => { const S = window.__ct206.estado(); });
      const r = await p.evaluate(async () => {
        const C = window.__ct206, o = ordenesTrabajo.find((x) => x.id === 'a120');
        C.armar(o).forEach((t) => t.U.forEach((u) => { const key = o.id + '§' + u.id; if (C.decidir(key, 'si', '', u.cant || 1)) C.decidir(key, 'no', 'faltó material', null); }));
        C.ir({ sel: '', t: '', ot: 'a120' }); C.pintar(); await new Promise((r) => setTimeout(r, 400));
        const falta = C.armar(o).some((t) => t.U.some((u) => !(C.estado().D[o.id] || {})[u.id]));
        if (falta) return { falta };
        const res = await C.cerrarOt('a120');
        return res;
      });
      c(r && r.ok, 'se cierra desde «Cerrar por tarea» (por adentro, con el cierre de siempre)', JSON.stringify(r));
      {
        let ok = false; for (let i = 0; i < 20 && !ok; i++) { await p.waitForTimeout(300); ok = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'a120'); return !!(o && o.cierre && o.cierre.cerradoTs); }); }
        c(ok, 'la orden quedó cerrada (por adentro, con el cierre de siempre)');
        c(await p.evaluate(() => window.__ot218.estado().redirigidas >= 1), 'la apertura se redirigió y el guardado por adentro no');
      }
    }
    if (SOLO(4)) {
      await p.evaluate(() => { const v = document.getElementById('ct206Ov'); v && window.__ct206.cerrar(); mostrarVista('parte'); irSubOrdenes('tablero'); }); await p.waitForTimeout(800);
      await p.click('#subtabsOrdenes [data-sub="nueva"]'); await p.waitForTimeout(600);
      const ops = await p.evaluate(() => [...document.querySelectorAll('#on218Ov [data-on218]')].map((b) => b.dataset.on218));
      c(ops.join(',') === 'x,simple,rep,man', '«＋ Nueva orden» con 3 caminos', ops.join(','));
      await p.click('#on218Ov [data-on218="simple"]'); await p.waitForTimeout(800);
      c(await p.evaluate(() => { const g = document.querySelector('#viewParteDiario > .grid'); return g && g.style.display !== 'none' && !document.getElementById('on218Ov'); }), '«Orden de una obra» abre el formulario');
      await p.click('#subtabsOrdenes [data-sub="nueva"]'); await p.waitForTimeout(500);
      c(!(await p.evaluate(() => !!document.getElementById('on218Ov'))), 'ya en el formulario, no vuelve a preguntar');
      await p.evaluate(() => irSubOrdenes('tablero')); await p.waitForTimeout(500);
      c((await vis(p, '#otTablero [data-ota="nueva"]')) === 0, 'una sola «＋ Nueva orden» (la pestaña; sin el botón suelto del tablero)');
      await p.click('#subtabsOrdenes [data-sub="nueva"]'); await p.waitForTimeout(500);
      await p.click('#on218Ov [data-on218="rep"]'); await p.waitForTimeout(900);
      c((await vis(p, '#rp194Ov')) === 1, '«Repartir la obra» abre el reparto');
      await p.evaluate(() => window.__rp194.cerrar()); await p.waitForTimeout(400);
      await p.click('#subtabsOrdenes [data-sub="nueva"]'); await p.waitForTimeout(400);
      await p.click('#on218Ov [data-on218="man"]'); await p.waitForTimeout(800);
      c(await p.evaluate(() => (document.querySelector('#otTablero [data-tbs].on') || {}).dataset.tbs === 'prox' && !!document.querySelector('#otTablero .ot218-man')), '«Traer la sugerida» lleva a Próximas › Mañana');
      await p.click('#subtabsOrdenes [data-sub="cerrar218"]'); await p.waitForTimeout(900);
      c((await vis(p, '#ct206Ov')) === 1, 'pestaña «✅ Cerrar» abre Cerrar por tarea');
      await p.evaluate(() => window.__ct206.cerrar()); await p.waitForTimeout(300);
      await p.click('#subtabsOrdenes [data-sub="dia218"]'); await p.waitForTimeout(900);
      c((await vis(p, '#dd201Ov')) === 1, 'pestaña «Día a día» abre el día a día');
      await p.evaluate(() => window.__dia201.cerrar()); await p.waitForTimeout(300);
      await p.click('#subtabsOrdenes [data-sub="ayuda218"]'); await p.waitForTimeout(900);
      c(await p.evaluate(() => [...document.querySelectorAll('.v7-ov, [role=dialog]')].some((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed') ), 'pestaña «Ayuda» abre los pedidos de ayuda');
      await p.evaluate(() => document.querySelectorAll('#ay193Of, #ay193Ov').forEach((e) => e.remove())); await p.waitForTimeout(300);
      await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(400);
      await p.click('#subtabsOrdenes [data-sub="plan218"]'); await p.waitForTimeout(1200);
      c(await p.evaluate(() => { const v = document.getElementById('viewPlanificacion'); return v && v.style.display !== 'none' && v.offsetParent !== null && !!document.getElementById('pl218'); }), 'pestaña «Planificación» abre el plan con «‹ Órdenes de trabajo»');
      await p.click('#pl218'); await p.waitForTimeout(800);
      c(await p.evaluate(() => document.getElementById('viewParteDiario').offsetParent !== null), '«‹ Órdenes de trabajo» vuelve');
    }
    await p.close();
    if (SOLO(5)) {
      const B = await sesion({ v218: false }); const q = B.page;
      await q.evaluate(() => mostrarVista('parte')); await q.waitForTimeout(1500);
      c(await q.evaluate(() => document.querySelectorAll('#otTablero [data-tbs]').length >= 6), '__v218No: el tablero de antes');
      c(await q.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')].some((b) => /Llenar orden/.test(b.textContent))), '__v218No: las pestañas de antes');
      await q.close();
    }
    if (SOLO(6)) {
      const C = await sesion({ sesion: 'dir' }); const q = C.page;
      await q.evaluate(() => mostrarVista('parte')); await q.waitForTimeout(1500);
      const tabs = await q.evaluate(() => [...document.querySelectorAll('#subtabsOrdenes .subtab')].map((b) => b.textContent.trim()));
      c(tabs.indexOf('✅ Cerrar') < 0 && tabs.indexOf('＋ Nueva orden') < 0, 'Dirección: sin Cerrar ni Nueva orden', tabs.join(' | '));
      await q.close();
    }
  } catch (e) { c(false, 'sin errores: ' + (e && e.stack || e)); }
  c0.fin(); try { browser && await browser.close(); } catch (e) { }
})();
