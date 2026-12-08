// v205 · el menú: «Ubicación activa» pasa a Perfil y «Sesión iniciada» sale del menú (Ángel 08/12, captura del menú de Marcos:
// «es mejor si se puede poner dentro de Perfil»).
const { abrir, prueba } = require('./h');
const { datos147 } = require('./datos147');
const cel = process.argv[2] === 'cel';
const CAP = process.env.CAP;
(async () => {
  const c = prueba('v205m' + (cel ? ' cel' : ''));
  const OP = { crew: true, nav: true, inicio: true, mtNuevo: true, tarjetas: true, https: true, cel, dpr: CAP ? 2 : 1 };
  for (let v = 145; v <= 205; v++) OP['v' + v] = true;
  for (const [ses, viejo] of [['juan', false], ['lucia', false], ['juan', true]]) {
    const d = datos147(); d.db.configEquipo = d.db.configEquipo || {}; d.db.configEquipo.ubicacion = { activo: true, desde: '00:00', hasta: '23:59', dias: [0, 1, 2, 3, 4, 5, 6], cadaSeg: 60 };
    const op = Object.assign({ datos: d, sesion: ses, espera: 7000 }, OP); if (viejo) op.v205 = false;
    const A = await abrir(op), p = A.page;
    await A.ctx.grantPermissions(['geolocation'], { origin: 'https://app.test' }).catch(() => {}); await A.ctx.setGeolocation({ latitude: -31.4, longitude: -64.2, accuracy: 10 }); await p.waitForTimeout(4000);
    await p.evaluate(() => abrirMenuLateral()); await p.waitForTimeout(1200);
    const vis = (sel) => { const e = document.querySelector(sel); return !!(e && e.offsetParent !== null && e.getBoundingClientRect().height > 0); };
    const r = await p.evaluate((vs) => { const vis = new Function('sel', 'return (' + vs + ')(sel)'); const L = document.getElementById('menuLista'); const items = [...L.children].filter((e) => e.classList.contains('menu-item')); return { ses: vis('#menuSesion .ses-caja'), uv: vis('#menuLateral #uvMenuLinea'), hayUv: !!document.getElementById('uvMenuLinea'), primero: (items[0] || {}).textContent, ancho: document.documentElement.scrollWidth <= innerWidth }; }, vis.toString());
    const tag = (viejo ? '[antes] ' : '') + ses + ': ';
    if (viejo) c(r.ses, tag + 'la sesión en el menú, como antes · ' + JSON.stringify(r));
    else {
      c(!r.ses && !r.uv, tag + 'el menú ya no muestra «Sesión iniciada» ni «Ubicación» · ' + JSON.stringify(r));
      c(/Perfil|Inicio|Mis tareas/.test(r.primero || ''), tag + 'el menú empieza por las pantallas: ' + (r.primero || '').trim());
      if (CAP && ses === 'juan') await p.screenshot({ path: CAP + '/menu205_' + (cel ? 'cel' : 'pc') + '.png' });
      await p.click('#menuPerfil'); await p.waitForTimeout(1500);
      const f = await p.evaluate((vs) => { const vis = new Function('sel', 'return (' + vs + ')(sel)'); const u = document.querySelector('#viewPerfil #uvMenuLinea'); return { uv: !!u && vis('#viewPerfil #uvMenuLinea'), txt: u ? u.textContent.replace(/\s+/g, ' ').slice(0, 80) : '', salir: vis('#viewPerfil [data-pf="salir"]'), ancho: document.documentElement.scrollWidth <= innerWidth }; }, vis.toString());
      if (ses === 'juan') c(f.uv, tag + 'en Perfil está la línea de la ubicación · ' + f.txt);
      else c(!f.uv, tag + 'la oficina no tiene ubicación en vivo: Perfil sin la línea');
      c(f.salir && f.ancho, tag + 'Perfil con «Cerrar sesión» y sin scroll de costado');
      if (ses === 'juan') {
        // Perfil se redibuja: la línea sigue ahí; y tocarla abre lo de la ubicación
        await p.evaluate(() => { const v = document.getElementById('viewPerfil'); v.innerHTML = v.innerHTML; }); await p.waitForTimeout(500);
        c(await p.evaluate(() => !!document.querySelector('#viewPerfil #uv205 #uvMenuLinea')), tag + 'si Perfil se vuelve a dibujar, la línea vuelve a su lugar');
        if (CAP) await p.screenshot({ path: CAP + '/perfil205_' + (cel ? 'cel' : 'pc') + '.png' });
      }
    }
    c(!(A.errores || []).filter((e) => !/favicon/.test(e)).length, tag + 'sin errores');
    await A.browser.close();
  }
  c.fin();
})();
