const { abrir } = require('./h');
const { datos147 } = require('./datos147');
const OP = { crew: true, mtNuevo: true, tarjetas: true, nav: true, inicio: true, obraGps: true, camaraB: true, porPartes: true, sugerida: true, https: true, mov: true, iaPro: true, ofPasos: true, supervisor: true, guias: true };
for (let v = 145; v <= +(process.env.HASTA || 204); v++) OP['v' + v] = true;
(async () => {
  process.env.CPU = '4';
  const A = await abrir(Object.assign({ datos: datos147(), sesion: 'juan', cel: true, espera: 7000, antes: () => { window.__H = []; const ps = history.pushState, rs = history.replaceState, go = history.go; history.pushState = function () { window.__H.push('push'); return ps.apply(this, arguments); }; history.replaceState = function () { window.__H.push('rep'); return rs.apply(this, arguments); }; history.go = function (n) { window.__H.push('go' + n); return go.apply(this, arguments); }; } }, OP)); const p = A.page;
  await p.waitForTimeout(1500);
  for (const k of ['puntos', 'hoy', 'galeria', 'hoy', 'perfil', 'hoy']) { await p.evaluate(() => { window.__H = []; window.__u = 0; }); const b = await p.locator('#navN1 [data-n1="' + k + '"]').boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(1800); console.log(k, (await p.evaluate(() => window.__H)).join(','), await p.evaluate(() => history.length)); }
  await A.browser.close();
})();
