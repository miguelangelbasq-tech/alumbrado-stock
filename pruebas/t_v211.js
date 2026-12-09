// v211 · tareas repetidas marcadas con color en Producción › Cuánto vale cada tarea, «Sacar» → «Sí» (camino v190).
// Datos: datos190 + propias «Armado de vínculo triple / doble / simple», «Reparar artefacto», «Reparación de luminaria en obra»,
// «Revisión de funcionamiento». Grupos: 0) admin ve la tarjeta y las filas con color; saca «Armado del vínculo con sus brazos»
// con «Sí» (queda retirada, historial); 1) «Sacar las N en rosa»; 2) la cuadrilla no la ve; 3) __v211No.
const { abrir, prueba } = require('./h');
const { datos190 } = require('./datos190');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
function datos() {
  const d = datos190({});
  const b = d.db.configEquipo.baremo;
  const P = [['propia_vt', 'Armado de vínculo triple', 'vínculo', 1], ['propia_vd', 'Armado de vínculo doble', 'vínculo', 0.9], ['propia_vs', 'Armado de vínculo simple', 'vínculo', 0.8],
    ['propia_rep', 'Reparar artefacto', 'unidad', 3], ['propia_rlum', 'Reparación de luminaria en obra', 'luminaria', 2], ['propia_rev', 'Revisión de funcionamiento', 'unidad', 0.9]];
  P.forEach(([id, label, un, pts]) => { b.tareasPropias.push({ id, label, un, pts, pasos: '', fase: 'Varios' }); b.baremo[id] = { un, pts }; });
  return d;
}
(async () => {
  const c = prueba('v211' + (cel ? ' cel' : ''));
  const MOD = { cel, espera: 5000, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v154: true, v158: true, v159: true, v189: true, v190: true, v209: true, v210: true, v211: true, antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } };
  let browser = null;
  const sesion = async (quien, op) => { const A = await abrir(Object.assign({ sesion: quien, datos: datos(), browser }, MOD, op || {})); browser = A.browser; await A.page.waitForTimeout(1500); return A; };
  const db = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('stub.db') || '{}'));
  const produccion = async (p) => { await p.evaluate(() => mostrarVista('produccion')); await p.waitForTimeout(600); await p.evaluate(() => { const b = [...document.querySelectorAll('#subtabsProd .subtab')].find((x) => /vale/i.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(2500); };
  const fila = (p, k) => p.evaluate((k) => { const tr = document.querySelector('#baremoBody tr[data-k="' + k + '"]'); return tr ? tr.className : null; }, k);

  if (SOLO(0)) {
    const A = await sesion('admin'); const p = A.page; await produccion(p);
    const t = await p.evaluate(() => { const e = document.getElementById('r211'); return e ? { txt: e.textContent, alto: Math.round(e.getBoundingClientRect().height) } : null; });
    c(!!t && /Tareas repetidas/.test(t.txt) && /Armado del vínculo con sus brazos/.test(t.txt) && /Revisión de funcionamiento/.test(t.txt), 'la tarjeta de repetidas con los grupos');
    c(/r211-saca/.test(await fila(p, 'armado_vinculo')) && /r211-queda/.test(await fila(p, 'propia_vt')) && /r211-saca/.test(await fila(p, 'prueba_encendido')) && /r211-ojo/.test(await fila(p, 'montaje_luminaria')), 'filas: la de la app en rosa, la propia en verde, dos de la app en amarillo');
    c(/r211-queda/.test(await fila(p, 'propia_rep')) && /r211-queda/.test(await fila(p, 'propia_rlum')), 'dos propias parecidas: las dos quedan');
    const chico = await p.evaluate(() => [...document.querySelectorAll('#r211 button')].every((b) => b.getBoundingClientRect().height >= 44));
    c(chico, 'botones de 44 px o más');
    c(await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, 'sin scroll de costado');
    await p.click('#r211 [data-r211="q:armado_vinculo"]'); await p.waitForTimeout(300);
    c(/Queda «Armado de vínculo triple»/.test(await p.evaluate(() => document.getElementById('r211').textContent)), 'pregunta qué queda');
    await p.click('#r211 [data-r211="si"]'); await p.waitForTimeout(2500);
    const d = await db(p); const b = d.configEquipo.baremo;
    const ret = (b.retiradas || []).find((x) => x.id === 'armado_vinculo');
    c(!!ret && ret.estado === 'retirada' && (ret.en || [])[0] === 'propia_vt' && (b.hist || []).some((h) => h.k === 'armado_vinculo' && h.tipo === 'unificar'), 'queda retirada con historial y motivo');
    c(/sacada/.test(await p.evaluate(() => document.getElementById('r211').textContent)), 'dice «sacada»');
    await p.waitForTimeout(1800); await produccion(p);
    c(!/r211-/.test((await fila(p, 'propia_vt')) || ''), 'el grupo del vínculo ya no se marca');
  }
  if (SOLO(1)) {
    const A = await sesion('admin'); const p = A.page; await produccion(p);
    const n = await p.evaluate(() => (window.__rep211.grupos().flatMap((g) => g.ts).filter((t) => t.e === 'saca')).length);
    await p.click('#r211 [data-r211="todas"]'); await p.waitForTimeout(300); await p.click('#r211 [data-r211="sitodas"]'); await p.waitForTimeout(3000);
    const d = await db(p); const ids = (d.configEquipo.baremo.retiradas || []).map((x) => x.id);
    c(n >= 1 && ids.indexOf('armado_vinculo') >= 0 && ids.indexOf('prueba_encendido') >= 0 && ids.indexOf('montaje_luminaria') < 0, 'saca las rosas y no las amarillas (' + n + ')');
  }
  if (SOLO(2)) {
    const A = await sesion('juan'); const p = A.page; await p.waitForTimeout(2000);
    c(!(await p.evaluate(() => !!document.getElementById('r211'))), 'la cuadrilla no la ve');
  }
  if (SOLO(3)) {
    const A = await sesion('admin', { v211: false }); const p = A.page; await produccion(p);
    c(!(await p.evaluate(() => !!document.getElementById('r211') || !!document.querySelector('#baremoBody tr.r211-saca'))), '__v211No: como antes');
  }
  c.fin(); browser && await browser.close();
})();
