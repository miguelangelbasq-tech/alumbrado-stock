// v190 · Una sola tarea de cada cosa (Ángel 06/12: «tengo 2 acometidas… deja uno solo… crear rápido la tarea y sea exacto
//  los puntos»).
//  0) las viejas reemplazadas (acometida, tablero, fundaciones…) no se ofrecen: Llenar orden, la tabla de puntos (bloque
//     plegado «Tareas retiradas», solo lectura), la sugerida (DICC_VIEJAS) y «Darla hoy».
//  1) las órdenes que ya las tienen siguen andando: la abierta se ve, se edita con «⚠ Tarea vieja: cambiala por…» y se cierra
//     con sus puntos de siempre; la cerrada guarda sus puntos.
//  2) «🔁 Tareas repetidas»: la propia «Acometida» con «Acometida aérea / subterránea»; «Quedarme con esta» → «Sí» → de baja,
//     historial y auditoría; ya no está en Llenar orden; «↶ Volver a activar».
//  3) Elegir en 3 toques: Rubro → Acometida → Aérea tilda la misma casilla y la orden sale igual que tildándola en la lista.
//  4) «¿Ya existe?» al escribir «acometid»; «Usar esta»; «📋 Como esta, pero…» copia todo menos el nombre y los puntos salen
//     de la fórmula (HH × D).
//  5) «🎤 Tarea nueva» abre el asistente; proponer_tarea_nueva con un nombre que ya existe no la arma (parecidas_existentes);
//     proponer_orden con una tarea vieja dice por cuáles cambiarla.
//  6) puntos según el tiempo medido: la propuesta y con «Sí» por aplicarValor (v154).
//  7) cuadrilla, «solo mirar», Dirección y pañol no ven nada de editar.
//  8) __v190No = como la v189.
const { abrir, prueba, DOM } = require('./h');
const { datos190 } = require('./datos190');
const cel = process.argv[2] === 'cel';
const CAP = process.env.CAP || '';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const W = 'https://ema-ia.mdiaz-60f.workers.dev';
(async () => {
  const c = prueba('v190' + (cel ? ' cel' : ''));
  const MOD = { cel, espera: 5000, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, sugerida: true, iaPro: true, v145: true, v146: true, v147: true, v150: true, v151: true, v152: true, v153: true, v154: true, v155: true, v156: true, v157: true, v158: true, v159: true, v165: true, v189: true, v190: true, reglas: !!process.env.REGLAS, antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; window.__cvSinMic = true; } };
  let browser = null;
  const sesion = async (quien, op, dop) => { const A = await abrir(Object.assign({ sesion: quien, datos: datos190(dop || {}), browser }, MOD, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(1500); return A; };
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const scrollX = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const foto = async (p, nombre, sel) => { if (!CAP) return; await p.evaluate((s) => { if (s) { const e = document.querySelector(s); e && e.scrollIntoView({ block: 'start' }); } }, sel); await p.waitForTimeout(350); await p.screenshot({ path: CAP + '/' + nombre + '_' + (cel ? 'cel' : 'pc') + '.png' }); };
  const errsJs = (A) => (A.errores || []).filter((e) => !/Missing or insufficient permissions|permission-denied|ERR_|Failed to fetch|aborted|fetching the script|prueba|sin permiso|Sin permiso/i.test(e));
  const tx = (p, s) => p.evaluate((x) => { const e = document.querySelector(x); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, s);
  const esperar = async (p, fn, arg, ms) => { for (let i = 0; i < (ms || 40); i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const llenar = async (p) => { await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(500); await p.click('#subtabsOrdenes .subtab[data-sub="nueva"]'); await p.waitForTimeout(1500); await p.evaluate(() => { const b = document.querySelector('#ofPasos .of-paso[data-of-ir="3"]'); b && b.click(); }); await p.waitForTimeout(1700); };
  const produccion = async (p) => { await p.evaluate(() => mostrarVista('produccion')); await p.waitForTimeout(600); await p.evaluate(() => { const b = [...document.querySelectorAll('#subtabsProd .subtab')].find((x) => /vale/i.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(2200); };
  const visibleTarea = (p, k) => p.evaluate((k) => { const x = document.querySelector('#otActividades .ot-act-check[value="' + k + '"]'); const t = x && x.closest('.ot-tarea'); return !!t && getComputedStyle(t).display !== 'none'; }, k);
  let n = 0;
  const usa = (name, input) => ({ id: 'msg_' + (++n), type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text: 'Miro.' }, { type: 'tool_use', id: 'tu_' + n, name, input }], stop_reason: 'tool_use', usage: { input_tokens: 900, output_tokens: 40 }, ema: { costoUsd: 0.01, version: 'v5-ia' } });
  const fin = (text) => ({ id: 'msg_' + (++n), type: 'message', role: 'assistant', model: 'claude-opus-5-5', content: [{ type: 'text', text }], stop_reason: 'end_turn', usage: { input_tokens: 1000, output_tokens: 60 }, ema: { costoUsd: 0.02, version: 'v5-ia' } });
  async function worker(p) {
    const st = { pedidos: [], cola: [] };
    await p.route(W + '/ia', async (rt) => { let b = null; try { b = JSON.parse(rt.request().postData() || 'null'); } catch (e) { } st.pedidos.push(b); const f = st.cola.shift(); const x = typeof f === 'function' ? f(b) : f; return rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(x || fin('Listo.')) }); });
    await p.route(W + '/mio', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, version: 'v5-ia', habilitado: true, quedanPreguntas: 30, topePreguntas: 30 }) }));
    await p.route(W + '/uso', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, version: 'v5-ia', gastoMes: 12.4, tope: 100, partes: {} }) }));
    await p.route(W + '/salud', (rt) => rt.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, version: 'v5-ia' }) }));
    return st;
  }
  const esperarIa = async (p) => { for (let i = 0; i < 120; i++) { await p.waitForTimeout(150); if (await p.evaluate(() => { const b = document.getElementById('iaEnviar'); return !!b && !b.disabled; })) return; } };
  const decir = async (p, sw, frase, guion) => { sw.cola.push(...guion); const n0 = sw.pedidos.length; await p.fill('#iaTxt', frase); await p.click('#iaEnviar'); await p.waitForTimeout(300); await esperarIa(p); await p.waitForTimeout(400); return sw.pedidos.slice(n0); };
  const resultado = (ped, i) => { const m = (ped[i] || {}).messages || []; const u = m[m.length - 1] || {}; const b = (u.content || []).find((x) => x.type === 'tool_result'); if (!b) return ''; const x = b.content; return typeof x === 'string' ? x : Array.isArray(x) ? x.map((y) => (y && y.type === 'text' ? y.text : JSON.stringify(y))).join(' ') : JSON.stringify(x); };
  const VIEJAS = ['acometida', 'tablero', 'fundaciones', 'galpon_prep', 'vinculo_luminaria', 'bpn', 'limpieza_pintura', 'verificacion', 'inspeccion_pruebas', 'cierre_documentacion'];

  // ================================================================= 0) las viejas no se ofrecen para trabajo nuevo
  if (SOLO(0)) {
    const A = await sesion('lucia'); const p = A.page;
    const m = await p.evaluate(() => ({ ret: Object.keys(window.__v190.mapa()).sort(), viejas: (window.DICC_VIEJAS || []).slice().sort(), pat: !!window.__v190.retirada('medicion_pat'), fus: !!window.__v190.retirada('fusibles_borneras') }));
    c(VIEJAS.every((k) => m.ret.indexOf(k) >= 0) && VIEJAS.every((k) => m.viejas.indexOf(k) >= 0) && !m.pat && !m.fus, 'las 10 viejas quedan retiradas (también para la sugerida y el asistente); la medición de PAT (ítem 81) y los fusibles no · ' + m.ret.join(','));
    await llenar(p);
    const vis = []; for (const k of VIEJAS) vis.push(await visibleTarea(p, k));
    c(vis.every((x) => !x) && (await visibleTarea(p, 'acometida_aerea')) && (await visibleTarea(p, 'armado_tablero')), 'Llenar orden: las viejas no aparecen; «Acometida aérea» y «Armado del tablero» sí');
    const fv = await p.evaluate(() => [...document.querySelectorAll('#otActividades .ot-fase')].filter((f) => getComputedStyle(f).display !== 'none').map((f) => f.querySelector('.ot-fase-tit').textContent));
    c(!fv.some((x) => /Tareas viejas/.test(x)), 'Llenar orden: sin el bloque «Tareas viejas (para órdenes de antes)» · ' + fv.length + ' rubros');
    await produccion(p);
    const t = await p.evaluate(() => { const rows = [...document.querySelectorAll('#baremoBody tr[data-k]')]; const ret = rows.filter((r) => r.classList.contains('v190-retrow')); return { ret: ret.map((r) => r.dataset.k), oc: ret.every((r) => getComputedStyle(r).display === 'none'), fila: (document.querySelector('#baremoBody .v190-retf') || {}).textContent || '', act: rows.filter((r) => !r.classList.contains('v190-retrow') && getComputedStyle(r).display !== 'none').length, ultima: (rows.pop() || {}).classList.contains('v190-retrow') }; });
    c(t.ret.length === 10 && t.oc && /Tareas retiradas \(órdenes de antes\) · 10/.test(t.fila) && t.act > 40 && t.ultima, '«Cuánto vale cada tarea»: las 10 retiradas en un bloque plegado al final · ' + t.fila.slice(0, 80));
    await p.click('#baremoBody [data-v190="verret"]'); await p.waitForTimeout(300);
    const t2 = await p.evaluate(() => { const r = document.querySelector('#baremoBody tr[data-k="acometida"]'); const i = r.querySelector('.bar-pts'); return { ve: getComputedStyle(r).display !== 'none', pe: getComputedStyle(i).pointerEvents, ahora: (r.querySelector('.v190-ahora') || {}).textContent || '' }; });
    c(t2.ve && t2.pe === 'none' && /Acometida aérea al tablero o Acometida subterránea al tablero/.test(t2.ahora), 'se despliega, solo lectura, con «→ ahora: …» · ' + t2.ahora);
    await foto(p, 'retiradas', '#baremoBody .v190-retf');
    const sg = await p.evaluate((V) => { const f = new Date(); f.setDate(f.getDate() + 2); if (f.getDay() === 0) f.setDate(f.getDate() + 1); const iso = f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0'); const d = window.__sugerida.armar(iso); const ks = []; (d.ordenes || []).forEach((o) => (o.tareas || []).forEach((t) => ks.push(t.k))); return { ks, mal: ks.filter((k) => V.indexOf(k) >= 0) }; }, VIEJAS);
    c(!sg.mal.length && sg.ks.length > 0, 'la orden sugerida no propone ninguna vieja · ' + sg.ks.join(','));
    c((await scrollX(p)) <= 0, 'sin scroll de costado');
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 1) las órdenes de antes siguen andando
  if (SOLO(1)) {
    const A = await sesion('lucia'); const p = A.page;
    await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(500);
    await p.click('#subtabsOrdenes .subtab[data-sub="tablero"]'); await p.waitForTimeout(2000);
    const tb = await tx(p, '#otTablero');
    c(/OT-2026-390/.test(tb), 'la orden abierta con tareas viejas está en el tablero');
    const pr = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'o391'); const z = window.puntosDeOrden(o, true); return { t: z.total, s: o.cierre.puntos.total }; });
    c(Math.abs(pr.t - 6) < 0.01 && pr.s === 6, 'la cerrada con «Acometida EPEC → tablero» guarda sus 6 puntos · ' + JSON.stringify(pr));
    await p.evaluate(() => window.editarOrdenTrabajo('o390')); await p.waitForTimeout(1800);
    await p.evaluate(() => { const b = document.querySelector('#ofPasos .of-paso[data-of-ir="3"]'); b && b.click(); }); await p.waitForTimeout(1700);
    const ed = await p.evaluate(() => { const r = {}; ['acometida', 'tablero'].forEach((k) => { const x = document.querySelector('#otActividades .ot-act-check[value="' + k + '"]'); const t = x && x.closest('.ot-tarea'); r[k] = { on: !!x && x.checked, ve: !!t && getComputedStyle(t).display !== 'none', hint: t ? (t.querySelector('.v190-hint') || {}).textContent || '' : '' }; }); return r; });
    c(ed.acometida.on && ed.acometida.ve && /Tarea vieja: cambiala por «Acometida aérea al tablero» o «Acometida subterránea al tablero»/.test(ed.acometida.hint) && ed.tablero.on && ed.tablero.ve && /Armado (y conexionado del tablero general|del tablero en galpón)/.test(ed.tablero.hint), 'al editarla, las viejas se ven tildadas con «⚠ Tarea vieja: cambiala por…» · ' + ed.acometida.hint);
    await foto(p, 'editar_vieja', '#otActividades .v190-vieja');
    await p.evaluate(() => { try { window.__salirEdicionOt && window.__salirEdicionOt(); } catch (e) { } });
    await p.evaluate(() => mostrarVista('parte')); await p.waitForTimeout(400);
    await p.evaluate(() => window.abrirCierreOt('o390')); await p.waitForTimeout(1500);
    await p.fill('#cierreCuerpo .cierre-qty[data-k="acometida"]', '1').catch(() => { });
    await p.fill('#cierreCuerpo .cierre-qty[data-k="tablero"]', '1').catch(() => { });
    await p.waitForTimeout(400);
    await p.evaluate(async () => { const x = document.querySelector('input[name="coCierreResp"][value="no"]'); x && (x.checked = true); await guardarCierreOt(); }); await p.waitForTimeout(2500);
    const d = await db(p), ci = (d.ordenesTrabajo.o390 || {}).cierre || {};
    c(!!ci.cerradoTs && ci.puntos && Math.abs(ci.puntos.total - 14) < 0.01, 'se cierra con sus puntos de siempre (acometida 6 + tablero 8 = 14) · ' + JSON.stringify(ci.puntos && ci.puntos.total));
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 2) «🔁 Tareas repetidas»
  if (SOLO(2)) {
    const A = await sesion('lucia'); const p = A.page;
    await produccion(p);
    const top = await tx(p, '#v190Top');
    c(/🎤 Tarea nueva/.test(top) && /🔁 Tareas repetidas 1/.test(top), 'arriba de la tabla: «🎤 Tarea nueva» y «🔁 Tareas repetidas 1» · ' + top.slice(0, 80));
    await p.click('[data-v190="rep"]'); await p.waitForTimeout(500);
    const h = await p.evaluate(() => ({ dlg: (document.getElementById('v190Rep') || {}).getAttribute && document.getElementById('v190Rep').getAttribute('role'), x: !!document.querySelector('#v190Rep .v7-x[aria-label="Cerrar"]'), g: [...document.querySelectorAll('#v190Rep .v190-g')].map((g) => [...g.querySelectorAll('.v190-gt b')].map((b) => b.textContent)) }));
    c(h.dlg === 'dialog' && h.x && h.g.length === 1 && h.g[0].indexOf('Acometida') >= 0 && h.g[0].indexOf('Acometida aérea al tablero') >= 0 && h.g[0].indexOf('Acometida subterránea al tablero') >= 0, 'la hoja junta «Acometida» (propia) con la aérea y la subterránea · ' + JSON.stringify(h.g));
    await foto(p, 'repetidas', '#v190Rep');
    await p.evaluate(() => { const b = [...document.querySelectorAll('#v190Rep [data-v190keep]')].find((x) => x.dataset.k === 'acometida_aerea'); b.click(); }); await p.waitForTimeout(300);
    const cf = await p.evaluate(() => ({ q: [...document.querySelectorAll('#v190Rep [data-v190q]')].map((x) => x.dataset.v190q + ':' + x.checked), mot: (document.getElementById('v190Mot') || {}).value }));
    c(cf.q.join() === 'propia_acometida1:true' && /repetida/.test(cf.mot || ''), 'quedarme con la aérea: deja de usar solo «Acometida» (la subterránea es otra cosa) · ' + cf.q.join());
    let d = await db(p);
    c(!((d.configEquipo.baremo.tareasPropias || [])[0] || {}).bajaUnida, 'antes del «Sí» no se escribe nada');
    await p.click('#v190Rep [data-v190="si"]'); await p.waitForTimeout(1800);
    d = await db(p);
    const pr = (d.configEquipo.baremo.tareasPropias || []).find((x) => x.id === 'propia_acometida1') || {}, hi = (d.configEquipo.baremo.hist || []).filter((x) => x.k === 'propia_acometida1');
    c(pr.bajaUnida && pr.bajaUnida.en === 'acometida_aerea' && /repetida/.test(pr.bajaUnida.motivo) && hi.some((x) => x.tipo === 'unificar' && x.en === 'acometida_aerea'), 'con «Sí»: la propia queda unificada en la aérea, con el historial · ' + JSON.stringify(pr.bajaUnida || {}).slice(0, 120));
    c(Object.values(d.auditoria || {}).some((x) => x.accion === 'tarea_unificar'), 'auditoría «tarea_unificar»');
    c(/Ya unificadas \(1\)/.test(await tx(p, '#v190Rep')) && /Queda «Acometida aérea al tablero»/.test(await tx(p, '#v190Rep .v190-msg')), 'la hoja lo dice y la muestra en «Ya unificadas»');
    await p.click('#v190Rep .v7-x'); await p.waitForTimeout(300);
    c(/🔁 Tareas repetidas$/.test((await tx(p, '#v190Top')).replace(/⏱.*$/, '').trim()) || !/Tareas repetidas 1/.test(await tx(p, '#v190Top')), 'ya no quedan repetidas');
    await llenar(p);
    c(!(await visibleTarea(p, 'propia_acometida1')) && (await visibleTarea(p, 'acometida_aerea')), 'en Llenar orden ya no está la propia «Acometida»');
    await produccion(p);
    await p.click('[data-v190="rep"]'); await p.waitForTimeout(400);
    await p.click('#v190Rep [data-v190act="propia_acometida1"]'); await p.waitForTimeout(300);
    await p.click('#v190Rep [data-v190="siact"]'); await p.waitForTimeout(400);
    c(/Falta el motivo/.test(await tx(p, '#v190Rep .v190-msg')), '«Volver a activar» pide el motivo');
    await p.fill('#v190Mot', 'Era otra cosa'); await p.click('#v190Rep [data-v190="siact"]'); await p.waitForTimeout(1800);
    d = await db(p);
    const pr2 = (d.configEquipo.baremo.tareasPropias || []).find((x) => x.id === 'propia_acometida1') || {};
    c(!pr2.bajaUnida && (pr2.bajaUnidaHist || []).length === 1 && (d.configEquipo.baremo.hist || []).some((x) => x.k === 'propia_acometida1' && x.tipo === 'reactivar'), '«↶ Volver a activar»: vuelve, con el historial');
    await p.click('#v190Rep .v7-x'); await p.waitForTimeout(200);
    await llenar(p);
    c(await visibleTarea(p, 'propia_acometida1'), 'y vuelve a aparecer en Llenar orden');
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 3) elegir en 3 toques
  if (SOLO(3)) {
    const A = await sesion('lucia'); const p = A.page;
    await llenar(p);
    await p.evaluate(() => { const b = document.querySelector('#ofObrasRec [data-of-obra="b1"]'); b && b.click(); }); await p.waitForTimeout(1200);
    await p.evaluate(() => { const x = document.getElementById('otCuadrilla'); x && (x.value = 'Juan y Pedro'); const b = document.querySelector('#ofPasos .of-paso[data-of-ir="3"]'); b && b.click(); }); await p.waitForTimeout(800);
    c(await p.evaluate(() => { const k = document.getElementById('v190Pk'); return !!k && k.nextElementSibling === document.getElementById('otActividades'); }), 'arriba de la lista: «🧭 Elegir la tarea en 3 toques»');
    await p.evaluate(() => { [...document.querySelectorAll('#v190Pk [data-v190pkr]')].find((x) => /^Tablero, acometida/.test(x.textContent)).click(); }); await p.waitForTimeout(200);
    await p.click('#v190Pk [data-v190pkq="acometida"]'); await p.waitForTimeout(200);
    const vs = await p.evaluate(() => [...document.querySelectorAll('#v190Pk [data-v190pkv]')].map((b) => b.dataset.v190pkv));
    c(vs.join() === 'acometida_aerea,acometida_subterranea,propia_acometida1' || vs.join() === 'acometida_aerea,acometida_subterranea', '«Tablero, acometida y PAT» → «Acometida» → las variantes · ' + vs.join());
    const tam = await p.evaluate(() => [...document.querySelectorAll('#v190Pk button')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect().height));
    c(tam.every((h) => h >= 43.5), 'todos los botones de 44 px o más');
    await foto(p, 'tres_toques', '#v190Pk');
    await p.click('#v190Pk [data-v190pkv="acometida_aerea"]'); await p.waitForTimeout(400);
    const r1 = await p.evaluate(() => ({ on: document.querySelector('#otActividades .ot-act-check[value="acometida_aerea"]').checked, cl: document.querySelector('#otActividades .ot-act-check[value="acometida_aerea"]').closest('.ot-tarea').classList.contains('on'), act: (() => { const d = datosOtDesdeFormulario(); return d ? { a: d.actividades, p: d.previsto, plaza: d.plazaId } : null; })(), msg: (document.querySelector('#v190Pk .v190-pk-msg') || {}).textContent }));
    c(r1.on && r1.cl && r1.act && JSON.stringify(r1.act.a) === '["acometida_aerea"]' && /Tildaste «Acometida aérea al tablero»/.test(r1.msg), 'tildó la misma casilla de la lista · ' + JSON.stringify(r1));
    await p.click('#v190Pk [data-v190pkv="acometida_aerea"]'); await p.waitForTimeout(300);
    const r0 = await p.evaluate(() => document.querySelector('#otActividades .ot-act-check[value="acometida_aerea"]').checked);
    await p.evaluate(() => document.querySelector('#otActividades .ot-act-check[value="acometida_aerea"]').click()); await p.waitForTimeout(300);
    const r2 = await p.evaluate(() => ({ act: (() => { const d = datosOtDesdeFormulario(); return d ? { a: d.actividades, p: d.previsto, plaza: d.plazaId } : null; })(), v: !!document.querySelector('#v190Pk [data-v190pkv="acometida_aerea"].on') }));
    c(!r0 && JSON.stringify(r2.act) === JSON.stringify(r1.act) && r2.v, 'tocar otra vez la saca; tildada en la lista da la misma orden y el botón se marca solo');
    await p.evaluate(() => { [...document.querySelectorAll('#v190Pk [data-v190pkr]')].find((x) => /^Galpón/.test(x.textContent)).click(); }); await p.waitForTimeout(200);
    await p.click('#v190Pk [data-v190pkq="luminaria"]'); await p.waitForTimeout(300);
    c(await p.evaluate(() => document.querySelector('#otActividades .ot-act-check[value="armado_luminaria"]').checked), 'una sola en «Qué» se tilda con dos toques (Galpón → Luminaria)');
    await p.evaluate(() => { document.querySelector('#v190Pk [data-v190pkr="__top"]').click(); }); await p.waitForTimeout(300);
    const top = await p.evaluate(() => [...document.querySelectorAll('#v190Pk [data-v190pkv]')].map((b) => b.dataset.v190pkv));
    c(top.length > 0 && top.length <= 10 && top.indexOf('excavacion') >= 0, '«⭐ Las que más usás» (60 días) · ' + top.join(','));
    c((await scrollX(p)) <= 0, 'sin scroll de costado');
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 4) «¿Ya existe?» y «📋 Como esta, pero…»
  if (SOLO(4)) {
    const A = await sesion('lucia'); const p = A.page;
    await produccion(p);
    await p.evaluate(() => window.__tareaNueva2.poner()); await p.waitForTimeout(300);
    await p.fill('#tn2Nom', 'acometid'); await p.waitForTimeout(600);
    const ya = await p.evaluate(() => ({ t: (document.getElementById('v190Ya') || {}).textContent || '', ks: [...document.querySelectorAll('#v190Ya [data-v190usar]')].map((b) => b.dataset.v190usar) }));
    c(/¿Ya existe\?/.test(ya.t) && ya.ks.indexOf('acometida_aerea') >= 0 && ya.ks.length <= 3 && ya.ks.indexOf('acometida') < 0, '«🔎 ¿Ya existe?» con «acometid»: la aérea (las viejas no) · ' + ya.ks.join(','));
    await foto(p, 'ya_existe', '#tnCard');
    await p.click('#v190Ya [data-v190usar="acometida_aerea"]'); await p.waitForTimeout(400);
    c((await p.inputValue('#tn2Nom')) === '' && /No hace falta crearla: usá «Acometida aérea al tablero»/.test(await tx(p, '#v190Ya')), '«Usar esta»: no la crea y dice cuál usar');
    await p.fill('#tn2Nom', 'acometida para farola'); await p.waitForTimeout(500);
    await p.click('#v190Ya [data-v190="esotra"]'); await p.waitForTimeout(300);
    c((await tx(p, '#v190Ya')) === '', '«Es otra, sigo» esconde las parecidas');
    await p.fill('#tn2Nom', ''); await p.waitForTimeout(200);
    c(await p.evaluate(() => !!document.querySelector('#baremoBody tr[data-k="montaje_vinculo"] [data-v190cop]')), 'cada tarea de la tabla tiene «📋 Como esta, pero…»');
    await p.click('#baremoBody tr[data-k="montaje_vinculo"] [data-v190cop]'); await p.waitForTimeout(600);
    const cp = await p.evaluate(() => { const T = window.__tareaNueva2.leer(); const d = window.__DICC_ID.montaje_vinculo; return { T, hh: d.hh, f: d.f, modo: document.getElementById('tn2Modo').textContent }; });
    c(cp.T.nombre === '' && cp.T.unidad === 'vínculo' && cp.T.hh === cp.hh && JSON.stringify(cp.T.factores) === JSON.stringify(Object.assign({ alt: false, pes: false, rie: false, ofi: false }, cp.f)) && /Copiada de «Montaje del vínculo en la columna»/.test(cp.modo), 'copia la unidad, las horas y la dificultad; el nombre vacío · ' + JSON.stringify({ un: cp.T.unidad, hh: cp.T.hh, f: cp.T.factores }));
    await p.fill('#tn2Nom', 'Montaje de vínculo doble'); await p.waitForTimeout(600);
    const pt = await p.evaluate(() => { const T = window.__tareaNueva2.proponer(window.__tareaNueva2.leer()); const d = window.__DICC_ID.montaje_vinculo; return { pts: T.pts, esp: Math.round(d.hh * window.__diccDif(d.f) * 100) / 100, cuenta: T.cuenta }; });
    c(pt.pts === pt.esp && pt.pts > 0, 'los puntos salen de la fórmula (HH × D) · ' + pt.cuenta);
    await foto(p, 'como_esta', '#tnCard');
    c((await scrollX(p)) <= 0, 'sin scroll de costado');
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 5) asistente
  if (SOLO(5)) {
    const A = await sesion('lucia'); const p = A.page;
    await esperar(p, () => typeof window.__asistenteAbrir === 'function', null, 80); const sw = await worker(p);
    await produccion(p);
    await p.click('[data-v190="voz"]'); await p.waitForTimeout(900);
    const ab = await p.evaluate(() => ({ abierto: !!document.getElementById('iaPanel') && !document.getElementById('iaPanel').hidden, txt: (document.getElementById('iaTxt') || {}).value || '' }));
    c(ab.abierto && /^Quiero crear una tarea nueva/.test(ab.txt), '«🎤 Tarea nueva» abre el asistente listo para dictarla · ' + ab.txt);
    let ped = await decir(p, sw, 'Quiero crear una tarea nueva: acometida aérea, media hora por metro', [usa('proponer_tarea_nueva', { nombre: 'Acometida aérea', unidad: 'metro', minutos_por_unidad: 30, personas: 1 }), fin('Ya existe: usá Acometida aérea al tablero.')]);
    const r1 = resultado(ped, 1), tl = ((ped[0] || {}).tools || []).find((x) => x.name === 'proponer_tarea_nueva') || {};
    c(/yaExiste/.test(r1) && /Acometida aérea al tablero/.test(r1) && /parecidas_existentes/.test(r1) && !/pendiente_de_confirmacion/.test(r1), 'proponer_tarea_nueva con un nombre que ya existe no arma la tarjeta: propone usar esa · ' + r1.slice(0, 200));
    c(tl.input_schema && tl.input_schema.properties && tl.input_schema.properties.es_otra && /UNA SOLA TAREA DE CADA COSA \(v190\)/.test(JSON.stringify((ped[0] || {}).system || '')), 'la herramienta tiene es_otra y el SISTEMA lo explica');
    ped = await decir(p, sw, 'hacé una orden para mañana en Bulevares con Juan y Pedro: acometida EPEC → tablero 1', [usa('proponer_orden', { obra: 'Bulevares', fecha: 'mañana', personas: ['Juan Pérez', 'Pedro Gómez'], tareas: [{ tarea: 'Acometida EPEC → tablero', cantidad: 1 }] }), fin('¿Aérea o subterránea?')]);
    const r2 = resultado(ped, 1);
    c(/ya no se usa para órdenes nuevas/.test(r2) && /Acometida aérea al tablero/.test(r2) && /Acometida subterránea al tablero/.test(r2), 'proponer_orden con la vieja: «ya no se usa… ¿aérea o subterránea?» · ' + r2.slice(0, 200));
    ped = await decir(p, sw, 'orden con armado y colocación de tablero 1', [usa('proponer_orden', { obra: 'Bulevares', fecha: 'mañana', personas: ['Juan Pérez'], tareas: [{ tarea: 'Conexionado de bornera BPN', cantidad: 2 }] }), fin('Listo.')]);
    const r3 = resultado(ped, 1);
    c(/pendiente_de_confirmacion/.test(r3) && /Conexionado del tablerito en la columna/.test(r3), 'una vieja con un solo reemplazo pasa sola a la nueva (BPN → Conexionado del tablerito) · ' + r3.slice(0, 160));
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 6) puntos según el tiempo medido
  if (SOLO(6)) {
    const A = await sesion('lucia'); const p = A.page;
    await p.evaluate(() => { const o = window.__tiempoCol.medidos; window.__tiempoCol.medidos = () => Object.assign({}, o(), { armado_luminaria: { porHH: 1, n: 4, porUnidad: true, txtN: '4 luminarias medidas, mediana 30 min por luminaria' } }); });
    await produccion(p); await p.waitForTimeout(1600);
    const aj = await p.evaluate(() => (window.__v190.ajustes().find((x) => x.k === 'armado_luminaria')) || null);
    c(aj && aj.pts === 0.6 && aj.nuevo === 1.2 && aj.real === 1 && !aj.demas, 'propone: «Armado de luminaria» paga de menos 0,6 → 1,2 (1 HH medido × D 1,2) · ' + JSON.stringify(aj));
    c(/Armado de luminaria \(artefacto listo para montar\) paga de menos: 0,6 → 1,2 pts/.test(await tx(p, '#v190Top')), 'se ve en Producción con «¿Ajustar?»');
    let d = await db(p);
    const antes = ((d.configEquipo.baremo || {}).baremo || {}).armado_luminaria;
    await p.click('#v190Top [data-v190aj="armado_luminaria"]'); await p.waitForTimeout(500);
    c(/¿Ajustar los puntos\?/.test(await tx(p, '#v190Aj')) && /Ajuste por tiempo medido/.test(await p.inputValue('#v190AjMot')), 'la hoja con antes → después y el motivo precargado');
    await foto(p, 'ajuste', '#v190Aj');
    await p.click('#v190Aj [data-v190="siaj"]'); await p.waitForTimeout(1800);
    d = await db(p);
    const b = d.configEquipo.baremo || {}, h = (b.hist || []).filter((x) => x.k === 'armado_luminaria').pop() || {};
    c(!antes && b.baremo && b.baremo.armado_luminaria && b.baremo.armado_luminaria.pts === 1.2 && h.antes === 0.6 && h.despues === 1.2 && /Ajuste por tiempo medido/.test(h.motivo) && Object.values(d.auditoria || {}).some((x) => x.accion === 'baremo_valor'), 'con «Sí» va por aplicarValor (v154): 1,2 pts, historial y auditoría · ' + JSON.stringify(h).slice(0, 160));
    const ap = await p.evaluate(() => window.__tiempoCol && window.__tiempoCol.aprendeHtml ? window.__tiempoCol.aprendeHtml() : '');
    const apA = ap.split('Puntos según el tiempo medido')[1] || '';
    c(/Minutos por columna/.test(ap) && /Montaje de columna PRFV<\/b> paga de más/.test(apA) && !/Armado de luminaria/.test(apA), '«🧠 Lo que aprende la app › ⏱» lleva las propuestas que quedan (la ajustada ya no)');
    c(!errsJs(A).length, 'sin errores de JS ' + JSON.stringify(errsJs(A).slice(0, 3)));
    await A.ctx.close();
  }

  // ================================================================= 7) los que no editan no ven nada de esto
  if (SOLO(7)) {
    for (const quien of ['juan', 'mir', 'dir', 'pan']) {
      const A = await sesion(quien, quien === 'juan' ? { cel: true } : {}); const p = A.page;
      await p.waitForTimeout(800);
      const r = await p.evaluate(() => { try { mostrarVista('produccion'); } catch (e) { } return { puede: window.__v190 ? window.__v190.puede() : null, top: (document.getElementById('v190Top') || {}).innerHTML || '', cop: document.querySelectorAll('[data-v190cop]').length, rep: window.__v190 ? window.__v190.abrirRep() : null }; });
      await p.waitForTimeout(1700);
      const r2 = await p.evaluate(() => ({ top: (document.getElementById('v190Top') || {}).innerHTML || '', cop: document.querySelectorAll('[data-v190cop]').length, hoja: !!document.getElementById('v190Rep') }));
      c(r.puede === false && !r2.top && !r2.cop && !r2.hoja && r.rep === false, quien + ': no puede unificar ni ve «🎤 / 🔁 / 📋»');
      await A.ctx.close();
    }
  }

  // ================================================================= 8) __v190No = como la v189
  if (SOLO(8)) {
    const A = await sesion('lucia', { v190: false }); const p = A.page;
    await llenar(p);
    const r = await p.evaluate(() => ({ v: !!window.__v190, pk: !!document.getElementById('v190Pk'), viejas: (window.DICC_VIEJAS || []).length }));
    c(!r.v && !r.pk && r.viejas === 9 && (await visibleTarea(p, 'acometida')), '__v190No: sin el módulo, la vieja «acometida» se ofrece como antes y DICC_VIEJAS como la v189');
    await A.ctx.close();
  }
  c.fin ? c.fin() : null;
  browser && await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
