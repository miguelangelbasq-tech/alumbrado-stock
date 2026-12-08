// v205 · el menú: «Ubicación activa» y «Sesión iniciada» al final (Ángel 08/12, captura del menú de Marcos).
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const CAP = process.env.CAP;
(async () => {
  const c = prueba('v205m' + (cel ? ' cel' : ''));
  const OP = { crew: true, nav: true, inicio: true, mtNuevo: true, tarjetas: true, https: true, cel };
  for (let v = 145; v <= 205; v++) OP['v' + v] = true;
  for (const [ses, viejo] of [['juan', false], ['lucia', false], ['juan', true]]) {
    const op = Object.assign({ datos: datos147(), sesion: ses, espera: 7000 }, OP); if (viejo) op.v205 = false;
    const A = await abrir(op), p = A.page;
    // la línea de ubicación: simulada como la arma el módulo de ubicación (si no hay horario, la ponemos a mano para Juan)
    await p.evaluate(() => { if (!document.getElementById('uvMenuLinea') && window.__ubicacionVivo) { try { window.__ubicacionVivo.tic && window.__ubicacionVivo.tic(); } catch (e) {} } });
    await p.evaluate(() => abrirMenuLateral()); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { const L = document.getElementById('menuLista'); const ch = [...L.children]; const i = (id) => ch.findIndex((e) => e.id === id); const items = ch.filter((e) => e.classList.contains('menu-item')); return { n: ch.length, ses: i('menuSesion'), uv: i('uvMenuLinea'), uvPanel: !!document.querySelector('#menuLateral .menu-panel > #uvMenuLinea'), primero: (items[0] || {}).textContent, ultItem: ch.indexOf(items[items.length - 1]), salir: !!document.getElementById('sesSalir'), ancho: document.documentElement.scrollWidth <= innerWidth }; });
    const tag = (viejo ? '[antes] ' : '') + ses + ': ';
    if (viejo) c(r.ses === 0, tag + 'la sesión arriba de todo, como antes · ' + JSON.stringify(r));
    else {
      c(r.ses === r.n - 1 && r.ses > r.ultItem, tag + '«Sesión iniciada» al final del menú · ' + JSON.stringify(r));
      c(r.uv === -1 && !r.uvPanel || (r.uv === r.n - 2), tag + '«Ubicación activa» al final (antes de la sesión) si está');
      c(/Perfil|Inicio|Mis tareas/.test(r.primero || ''), tag + 'el menú empieza por las pantallas: ' + (r.primero || '').trim());
      c(r.salir && r.ancho, tag + '«Cerrar sesión» sigue y sin scroll de costado');
      // se vuelve a armar el menú (v189) → siguen abajo
      await p.evaluate(() => { const L = document.getElementById('menuLista'); L.__h189 = ''; }); await p.evaluate(() => { cerrarMenuLateral(); abrirMenuLateral(); }); await p.waitForTimeout(800);
      const r2 = await p.evaluate(() => { const L = document.getElementById('menuLista'); return [...L.children].map((e) => e.id).lastIndexOf('menuSesion') === L.children.length - 1; });
      c(r2, tag + 'al volver a abrir sigue al final');
      if (CAP && ses === 'juan') { await p.evaluate(() => { const L = document.getElementById('menuLista'); L.scrollTop = 1e5; }); await p.waitForTimeout(300); await p.screenshot({ path: CAP + '/menu205_' + (cel ? 'cel' : 'pc') + '.png' }); }
    }
    c(!(A.errores || []).filter((e) => !/favicon/.test(e)).length, tag + 'sin errores');
    await A.browser.close();
  }
  c.fin();
})();
