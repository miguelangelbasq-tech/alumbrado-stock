// v200 · El menú marcaba como elegidos todos los botones que no son una pantalla (Itemizado, Gantt, Certificación del
// mes, Lo que aprende la app, Galería…) apenas se tocaba uno de ellos: el clic llamaba a mostrarVista(undefined).
// Uso: APP=index.html node t_v200.js [cel]
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
(async () => {
  const c = prueba('v200');
  const A = await abrir({ sesion: 'admin', datos: baseDatos(), cel, espera: 5000, v191: true, v199: true, sugerida: true, v145: true, v186: true });
  const p = A.page;
  const marcados = () => p.evaluate(() => [...document.querySelectorAll('#menuLista .menu-item.activo, #navAbajo .nav-item.activo')].map((b) => b.dataset.vista || b.id || b.textContent.trim()).filter((x, i, a) => a.indexOf(x) === i));
  const cerrarTodo = () => p.evaluate(() => { document.querySelectorAll('.g6-ov,.v7-ov,[role=dialog]').forEach((o) => { const x = o.querySelector('[aria-label="Cerrar"]'); if (x && o.offsetParent !== null) x.click(); }); window.cerrarMenuLateral && cerrarMenuLateral(); });
  const tocar = async (sel) => { await p.evaluate(() => window.abrirMenuLateral && abrirMenuLateral()); await p.waitForFunction((s) => !!document.querySelector(s), sel, { timeout: 12000 }).catch(() => {}); await p.evaluate((s) => { const b = document.querySelector(s); b && b.click(); }, sel); await p.waitForTimeout(900); };
  await p.evaluate(() => mostrarVista('avance')); await p.waitForTimeout(500);
  let m = await marcados();
  c(m.join() === 'avance', 'en Avance de obra solo «avance» está marcado (' + m.join() + ')');
  for (const [id, nom] of [['#menuItemizado186', 'Itemizado'], ['#menuGantt186', 'Gantt'], ['#menuCert', 'Certificación del mes'], ['#menuAprende', 'Lo que aprende la app'], ['#menuGaleria199', 'Galería']]) {
    await p.evaluate(() => window.abrirMenuLateral && abrirMenuLateral()); await p.waitForTimeout(400);
    const hay = await p.waitForFunction((s) => !!document.querySelector(s), id, { timeout: 12000 }).then(() => true, () => false);
    if (!hay) { c(false, nom + ' está en el menú'); await cerrarTodo(); continue; }
    await cerrarTodo(); await p.evaluate(() => mostrarVista('avance')); await p.waitForTimeout(300);
    await tocar(id);
    m = await marcados();
    c(m.length <= 1 && (!m.length || m[0] === 'avance'), 'tocar «' + nom + '» no marca a los demás (' + (m.join() || 'nada') + ')');
    await cerrarTodo(); await p.waitForTimeout(400);
  }
  await tocar('#menuItemizado186');
  c(await p.evaluate(() => { const o = document.getElementById('iz186Ov'); return !!o && !o.hidden; }), 'la hoja del Itemizado se abre igual');
  await cerrarTodo();
  await p.evaluate(() => mostrarVista(undefined)); await p.waitForTimeout(300);
  m = await marcados(); c(!m.length, 'mostrarVista(undefined) no marca nada (' + (m.join() || 'nada') + ')');
  await p.evaluate(() => mostrarVista('obras')); await p.waitForTimeout(400);
  m = await marcados(); c(m.length && !m.filter((x) => x !== 'obras').length, 'ir a Obras marca solo «obras» (' + m.join() + ')');
  const mal = c.fin(); await A.browser.close(); process.exit(mal ? 1 : 0);
})();
