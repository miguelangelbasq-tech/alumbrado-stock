// v194 · «👥 Repartir la obra» (Ángel 07/12): la oficina arma la orden por persona; lo «de todos» junto.
//  0) Lucía (oficina, celu): tablero › «Repartir la obra» → PLAZA LOS ÁLAMOS mañana → suma a Pablo, Pedro y Juan → a Pablo el
//     montaje PRFV (3) → a Pedro el mismo: «Cada uno su parte» (2 + 1, columnas seguidas) + hormigonado → a Juan el armado del
//     vínculo → «＋ Inspección con la Municipalidad» a todos → «Cómo queda» (Pedro hasta 14:00) → «Emitir» → la orden con
//     asignada / reparto con columnas / columnas / sin dueño la inspección / horario. Pablo (otra página) ve en su orden solo lo
//     suyo + la inspección; no el vínculo de Juan.
//  1) Una orden que ya existe (OT-2026-193, Las Acacias, hoy): «👥 Repartir» de la tarjeta del tablero → muestra lo que tiene
//     (zanjeo de los dos, tablero de Mario) → el tablero también a Juan «Juntos» → «Guardar cambios» → equipoTarea, el número no
//     cambia, la gente es la misma.
//  2) ⚡ Repartir solo (cada tarea entera a uno, parejo), «🔁 Como la última orden» (OT-2026-173: Pablo y Pedro), «＋ Otra tarea».
//  3) ⚙ «Qué tareas son de todos»: sacar «Prueba de encendido» → baremo.deTodos en la base; vuelve a la lista por persona.
//  4) Cuadrilla, Dirección y «solo mirar»: sin botón; __v194No: nada. Celu: ≥ 44 px y sin scroll de costado.
const fs = require('fs');
const { abrir, prueba, DOM } = require('./h');
const { datos193 } = require('./datos193');
const CAP = process.env.CAP || '';
const REGLAS = !!process.env.REGLAS;
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const datos = () => {
  const d = datos193();
  d.db.usuarios.uDir = { email: 'dir@' + DOM, usuario: 'dir', nombre: 'Roberto Dirección', rol: 'direccion', activo: true };
  d.cuentas['dir@' + DOM] = { pass: 'clave123', uid: 'uDir' };
  return d;
};
(async () => {
  const c = prueba('v194' + (REGLAS ? ' REGLAS' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v173: true, v191: true, v192: true, v193: true, v194: true, reglas: REGLAS,
    antes: () => { window.__pmPausa = true; window.__cvSinMic = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } };
  let browser = null;
  const sesion = async (quien, op, d) => {
    const A = await abrir(Object.assign({ sesion: quien, datos: d || datos(), browser, espera: 4500 }, MOD, { cel: !process.env.PC }, op || {})); browser = A.browser;
    A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(900); return A;
  };
  const otra = async (A, quien, op) => { const B = await abrir(Object.assign({ sesion: quien, browser: A.browser, ctx: A.ctx, espera: 4500 }, MOD, { cel: !process.env.PC }, op || {})); B.page.on('dialog', (x) => x.accept()); await B.page.waitForTimeout(900); return B; };
  const foto = async (p, n) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + '.png' }); };
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const ordenes = async (p) => Object.entries((await db(p)).ordenesTrabajo || {}).map(([id, o]) => Object.assign({ id }, o));
  const tablero = async (p) => { await p.evaluate(() => { mostrarVista('parte'); irSubOrdenes('tablero'); }); await p.waitForTimeout(1800); };
  const t = (p, s) => p.locator('#rp194Ov ' + s).first().click();
  const sumar = async (p, n) => { await t(p, '[data-rp194="sumar"]'); await p.fill('#rp194Q', n); await p.waitForTimeout(150); await t(p, '[data-rp194s]'); await p.waitForTimeout(120); };
  const manana = (p) => p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 1); return fechaAISO(d); });
  const scrollX = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const chicos = (p) => p.evaluate(() => [...document.querySelectorAll('#rp194Ov button, #rp194Ov select')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44 && !b.classList.contains('rp9-atras')).map((b) => (b.textContent || b.className).trim().slice(0, 30)));

  // ================================================================= 0) repartir y emitir una orden nueva
  if (SOLO(0)) {
    const A = await sesion('lucia'); const p = A.page;
    await tablero(p);
    c(await p.isVisible('#rp194Tb button'), 'tablero: «👥 Repartir la obra» arriba');
    await p.click('#rp194Tb button'); await p.waitForTimeout(400);
    const f = await manana(p);
    c((await p.inputValue('#rp194Fecha')) === f, 'desde el tablero arranca en el día de la sugerida (mañana) · ' + (await p.inputValue('#rp194Fecha')));
    await p.selectOption('#rp194Obra', 'p1'); await p.waitForTimeout(300);
    c(!(await p.$('#rp194Ov .rp9-ed')), 'mañana no hay orden de Los Álamos: es una nueva');
    for (const n of ['Pablo', 'Pedro', 'Juan']) await sumar(p, n);
    c((await p.evaluate(() => __rp194.estado().gente)).join() === 'Pablo Picone,Pedro Gómez,Juan Pérez', 'la gente en chips (de la nómina)');
    await t(p, '[data-rp194p^="Pablo"]'); await t(p, '[data-rp194t="montaje_prfv"]');
    for (let i = 0; i < 7; i++) await t(p, '[data-rp194menos="montaje_prfv"]');
    const s1 = await p.evaluate(() => document.querySelector('#rp194Ov [data-rp194k="montaje_prfv"]').innerText);
    c(/Col 1 a Col 3|Col 1 · Col 2 · Col 3|Col 1, Col 2/.test(s1) && /Pablo ✓/.test(s1), 'a Pablo el montaje: 3, con las columnas que siguen · ' + s1.replace(/\n/g, ' | '));
    await t(p, '[data-rp194p^="Pedro"]'); await t(p, '[data-rp194t="montaje_prfv"]');
    c(/ya es de Pablo/.test(await p.evaluate(() => (document.querySelector('#rp194Ov .rp9-eleg') || {}).innerText || '')), 'la misma tarea a otro pregunta: cada uno su parte / juntos / pasársela');
    await t(p, '[data-rp194d="parte"]'); await t(p, '[data-rp194t="hormigonado"]');
    await t(p, '[data-rp194p^="Juan"]'); await t(p, '[data-rp194t="armado_vinculo"]');
    await t(p, '[data-rp194td="inspeccion"]');
    const td = await p.evaluate(() => (document.querySelector('#rp194Ov .rp9-td.mia') || {}).innerText || '');
    c(/Inspección/.test(td) && /Todos ✓/.test(td), '«＋ Inspección…» va a todos con un toque · ' + td.replace(/\n/g, ' | '));
    c((await chicos(p)).length === 0 && (await scrollX(p)) <= 0, 'celu: todo ≥ 44 px y sin scroll de costado · ' + JSON.stringify(await chicos(p)));
    await foto(p, '0_repartir');
    await t(p, '[data-rp194="ver"]'); await p.waitForTimeout(300);
    await p.locator('#rp194Ov select[data-rp194h^="Pedro"]').selectOption('14:00'); await p.waitForTimeout(200);
    const res = await p.locator('#rp194Ov').innerText();
    c(/Pablo Picone[\s\S]*Montaje de columna PRFV Col 1 y Col 2[\s\S]*Inspección/.test(res) && /Pedro Gómez[\s\S]*Hormigonado[\s\S]*Col 3/.test(res) && /Juan Pérez[\s\S]*Armado del vínculo/.test(res), '«Cómo queda»: cada uno con lo suyo y la inspección con todos');
    await foto(p, '0_comoqueda');
    await t(p, '[data-rp194="emitir"]');
    await p.waitForFunction(() => __rp194.estado().paso === 'ok' || /⚠/.test(__rp194.estado().msg || ''), null, { timeout: 15000 }).catch(() => { });
    c(/OT-2026-\d+ emitida/.test(await p.locator('#rp194Ov').innerText()), 'emitida: «✓ OT-… emitida»');
    await foto(p, '0_ok');
    const o = (await ordenes(p)).find((x) => x.plazaId === 'p1' && x.fecha === f);
    c(!!o, 'la orden está en la base (Los Álamos, mañana)');
    if (o) {
      c(o.asignada && o.asignada.armado_vinculo === 'Juan Pérez' && o.asignada.hormigonado === 'Pedro Gómez', 'asignada: vínculo de Juan, hormigonado de Pedro · ' + JSON.stringify(o.asignada));
      const r = (o.reparto || {}).montaje_prfv || [];
      c(r.length === 2 && r[0].nombre === 'Pablo Picone' && r[0].cant === 2 && r[1].cant === 1 && r[0].cols.join() === 'Col 1,Col 2' && r[1].cols.join() === 'Col 3', 'el montaje repartido: Pablo Col 1–2, Pedro Col 3 · ' + JSON.stringify(r));
      c(o.actividades.indexOf('inspeccion') >= 0 && !(o.asignada || {}).inspeccion && !(o.equipoTarea || {}).inspeccion && !(o.reparto || {}).inspeccion, 'la inspección sin dueño (toda la cuadrilla)');
      c((o.columnas || {}).montaje_prfv && o.columnas.montaje_prfv.join() === 'Col 1,Col 2,Col 3', 'columnas de la orden: Col 1–3 del montaje');
      c(o.horario && o.horario['Pedro Gómez'] && o.horario['Pedro Gómez'].hasta === '14:00' && !o.horario['Pablo Picone'], 'horario: Pedro hasta 14:00 · ' + JSON.stringify(o.horario));
      c(['pablo picone', 'pedro gomez', 'juan perez'].every((k) => (o.personalNombres || []).indexOf(k) >= 0) && o.numero && o.estado === 'Emitida', 'personalNombres, número y estado de siempre');
      c((await db(p)).auditoria && Object.values((await db(p)).auditoria).some((a) => a.accion === 'orden_repartir'), 'auditoría orden_repartir');
      // Pablo ve lo suyo
      const B = await otra(A, 'pablo'); const q = B.page;
      await q.waitForTimeout(1500);
      const mias = await q.evaluate((id) => { const o = ordenesTrabajo.find((x) => x.id === id); return o ? __mtAPI.tareas(o).map((x) => x.k) : null; }, o.id);
      c(mias && mias.indexOf('montaje_prfv') >= 0 && mias.indexOf('inspeccion') >= 0 && mias.indexOf('armado_vinculo') < 0 && mias.indexOf('hormigonado') < 0, 'Pablo ve en su orden el montaje y la inspección, no lo de Juan ni lo de Pedro · ' + JSON.stringify(mias));
      c(!(await q.$('#rp194Tb')) && !(await q.$('#rp194Ent')), 'la cuadrilla no ve «Repartir la obra»');
      await q.close();
    }
    await p.close();
  }

  // ================================================================= 1) repartir una orden que ya existe
  if (SOLO(1)) {
    const A = await sesion('lucia'); const p = A.page;
    await tablero(p);
    const b = p.locator('.ot-tb-card[data-otid="ot193"] .rp9-tbc');
    c(await b.count() === 1, 'la tarjeta de la OT-2026-193 tiene «👥 Repartir»');
    await b.click(); await p.waitForTimeout(500);
    const h = await p.locator('#rp194Ov').innerText();
    c(/Ya está la OT-2026-193/.test(h) && (await p.evaluate(() => __rp194.estado().gente.join())) === 'Juan Pérez,Mario Díaz', 'abre la orden con su gente · ' + h.slice(0, 120).replace(/\n/g, ' | '));
    await t(p, '[data-rp194p^="Juan"]');
    const z = await p.evaluate(() => { const e = document.querySelector('#rp194Ov .rp9-td.mia [data-rp194td="zanjeo"]'); return e ? e.innerText : ''; });
    c(/Zanjeo/.test(z) && /Todos ✓/.test(z), 'el zanjeo sin dueño = de todos (toda la cuadrilla) · ' + z.replace(/\n/g, ' | '));
    const tb = await p.evaluate(() => document.querySelector('#rp194Ov [data-rp194k="armado_tablero"]').innerText);
    c(/Mario/.test(tb) && !/Juan ✓/.test(tb), 'el tablero es de Mario · ' + tb.replace(/\n/g, ' | '));
    await t(p, '[data-rp194t="armado_tablero"]'); await t(p, '[data-rp194d="juntos"]');
    await t(p, '[data-rp194="ver"]'); await p.waitForTimeout(200);
    c(/Guardar cambios en OT-2026-193/.test(await p.locator('#rp194Ov').innerText()), '«Guardar cambios en OT-2026-193»');
    await t(p, '[data-rp194="emitir"]');
    await p.waitForFunction(() => __rp194.estado().paso === 'ok' || /⚠/.test(__rp194.estado().msg || ''), null, { timeout: 15000 }).catch(() => { });
    const o = (await ordenes(p)).find((x) => x.id === 'ot193');
    c(o && (o.equipoTarea || {}).armado_tablero && o.equipoTarea.armado_tablero.join() === 'Juan Pérez,Mario Díaz' && !(o.asignada || {}).armado_tablero, 'el tablero queda de los dos juntos · ' + JSON.stringify(o && o.equipoTarea));
    c(o && o.numero === 'OT-2026-193' && (o.personalNombres || []).join() === 'juan perez,mario diaz' && !(o.asignada || {}).zanjeo && !(o.reparto || {}).zanjeo && !(o.equipoTarea || {}).zanjeo && o.previsto.zanjeo === 20, 'el número, la gente y el zanjeo (de todos, 20 m) no cambian');
    c((await ordenes(p)).filter((x) => x.plazaId === 'p2' && x.estado !== 'Anulada').length === 1, 'no se hizo otra orden de Las Acacias');
    await p.close();
  }

  // ================================================================= 2) atajos
  if (SOLO(2)) {
    const A = await sesion('lucia'); const p = A.page;
    await tablero(p); await p.click('#rp194Tb button'); await p.waitForTimeout(300);
    await p.selectOption('#rp194Obra', 'p1'); await p.waitForTimeout(200);
    await t(p, '[data-rp194="ultima"]'); await p.waitForTimeout(200);
    const st = await p.evaluate(() => __rp194.estado());
    c(st.gente.join() === 'Pablo Picone,Pedro Gómez' && /Copié el reparto de OT-2026-173/.test(st.msg), '«🔁 Como la última orden»: la gente de la OT-2026-173 · ' + st.msg);
    await sumar(p, 'Juan');
    await t(p, '[data-rp194="solo"]'); await p.waitForTimeout(200);
    const pl = await p.evaluate(() => { const P = __rp194.plan(); return { pp: Object.fromEntries(Object.entries(P.pp).map(([n, x]) => [n, Math.round(x.pts)])), rep: Object.keys(P.F.reparto).length, as: Object.keys(P.F.asignada).length }; });
    const v = Object.values(pl.pp);
    c(v.every((x) => x > 0) && pl.as > 0 && pl.rep === 0, '⚡ Repartir solo: cada tarea entera a uno y todos con algo · ' + JSON.stringify(pl));
    c(Math.max(...v) - Math.min(...v) <= Math.max(...v) * 0.75, '⚡ parejo en puntos (aprox.) · ' + JSON.stringify(pl.pp));
    await t(p, '[data-rp194p^="Juan"]'); await t(p, '[data-rp194="otra1"]'); await p.fill('#rp194Otra', 'zanj'); await p.waitForTimeout(200);
    await t(p, '[data-rp194ot2="zanjeo"]'); await p.waitForTimeout(150);
    c(await p.evaluate(() => { const x = __rp194.estado().T.zanjeo; return !!(x && x.por['Juan Pérez'] > 0); }), '«＋ Otra tarea»: Zanjeo troncal a Juan');
    await p.close();
  }

  // ================================================================= 3) ⚙ qué tareas son de todos
  if (SOLO(3)) {
    const A = await sesion('lucia'); const p = A.page;
    await tablero(p); await p.click('#rp194Tb button'); await p.waitForTimeout(300);
    await p.selectOption('#rp194Obra', 'p1'); await p.waitForTimeout(200); await sumar(p, 'Juan');
    c(await p.isVisible('#rp194Ov [data-rp194td="prueba_encendido"]'), '«＋ Prueba de encendido» está en «de todos»');
    await t(p, '[data-rp194="cfg"]'); await p.waitForTimeout(200);
    await p.locator('#rp194Ov [data-rp194cfg="prueba_encendido"]').uncheck(); await p.waitForTimeout(700);
    const b = ((await db(p)).configEquipo || {}).baremo || {};
    c(b.deTodos && b.deTodos.prueba_encendido === false, 'baremo.deTodos en la base · ' + JSON.stringify(b.deTodos));
    await t(p, '[data-rp194="atras"]'); await p.waitForTimeout(200);
    c(!(await p.$('#rp194Ov [data-rp194td="prueba_encendido"]')), 'ya no está en «de todos»');
    await p.close();
  }

  // ================================================================= 4) roles y __v194No
  if (SOLO(4)) {
    for (const q of ['dir', 'pablo']) {
      const A = await sesion(q); const p = A.page;
      await p.evaluate(() => { try { mostrarVista('parte'); irSubOrdenes('tablero'); } catch (e) { } }); await p.waitForTimeout(1800);
      c(!(await p.$('#rp194Tb')) && !(await p.$('.rp9-tbc')) && !(await p.evaluate(() => window.__rp194 && __rp194.puede())), q + ': sin «Repartir la obra»');
      await p.close();
    }
    const A = await sesion('lucia', { v194: false }); const p = A.page;
    await tablero(p);
    c(!(await p.$('#rp194Tb')) && !(await p.$('.rp9-tbc')), '__v194No: nada');
    await p.evaluate(() => { irSubOrdenes('nueva'); }); await p.waitForTimeout(800);
    c(!(await p.$('#rp194Ent')), '__v194No: «Llenar orden» como antes');
    await p.close();
    const B = await sesion('lucia'); const q = B.page;
    await q.evaluate(() => { mostrarVista('parte'); irSubOrdenes('nueva'); }); await q.waitForTimeout(2000);
    c(await q.isVisible('#rp194Ent button'), '«Llenar orden»: «👥 Repartir la obra por persona» arriba de los pasos');
    await q.close();
  }
  if (browser) await browser.close();
  process.exit(c.fin() ? 1 : 0);
})();
