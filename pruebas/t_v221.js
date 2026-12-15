// v221 · Reservas desplegables en todas las pestañas (Ángel 15/12: «hacé a todas desplegable porque si no es muy engorroso»).
//  0) lista común (sin «Por obra»): cada reserva en una línea cerrada; tocar abre los materiales y botones; queda abierta al redibujar;
//     en «Por aprobar», «Todas» y con el buscador; «Aprobar» de adentro anda; sin scroll de costado; 44 px.
//  1) irAReservas(id) abre esa reserva.  2) «Por obra» sigue como la v192.  3) __v221No: como antes.
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
(async () => {
  const c = prueba('v221' + (cel ? ' cel' : ''));
  let browser = null;
  const d = baseDatos(); const obs = [['o1', 'PLAZA SAN MARTÍN'], ['o2', 'PLAZA LOS ÁLAMOS'], ['o3', 'PLAZA BETANIA']]; const est = ['solicitada', 'pendiente', 'lista', 'entregada'];
  d.db.reservas = {};
  for (let i = 0; i < 10; i++) { const o = obs[i % 3]; d.db.reservas['r' + i] = { numero: 'R-00' + (40 + i), estado: est[i % 4], plazaId: o[0], plazaNombre: o[1], paraQuien: 'Bruno Cherino', fechaNecesaria: '2026-12-18', items: [{ codigo: 6010, desc: 'Luminaria LED', un: 'Un.', cant: 4 }, { codigo: 2009, desc: 'BPN 6', un: 'Un.', cant: 12 }, { codigo: 4010, desc: 'Aislador de porcelana MN 17', un: 'Un.', cant: 2 }], creado: Date.now() - i * 36e5, creadoPor: 'admin@ema-alumbrado.app', historial: [] }; }
  const ir = async (p) => { await p.evaluate(() => mostrarVista('stock')); await p.waitForTimeout(500); await p.evaluate(() => { const b = document.querySelector('#subtabsStock [data-sub="reservas"]'); b && b.click(); }); await p.waitForTimeout(900); };
  const chip = (p, re) => p.evaluate((re) => { const b = [...document.querySelectorAll('#rsChips [data-rsf]')].find((x) => new RegExp(re).test(x.textContent)); b && b.click(); return !!b; }, re);
  const estado = (p) => p.evaluate(() => { const L = document.getElementById('rsLista'); const ds = [...L.querySelectorAll(':scope > details.rs192')]; const s = ds[0] && ds[0].querySelector('summary'); return { n: ds.length, abiertas: ds.filter((x) => x.open).length, cards: L.querySelectorAll('.rs-card').length, vis: [...L.querySelectorAll('.rs-card')].filter((x) => x.offsetParent).length, alto: s ? s.getBoundingClientRect().height : 0, txt: s ? s.textContent : '', sw: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  {
    const A = await abrir({ sesion: 'admin', datos: JSON.parse(JSON.stringify(d)), cel, espera: 3000, v221: true, v192: true }); browser = A.browser; const p = A.page;
    p.on('dialog', (x) => x.accept());
    await ir(p);
    await chip(p, 'Todas'); await p.waitForTimeout(600);
    let e = await estado(p);
    c(e.n === 10 && e.abiertas === 0 && e.vis === 0, 'Todas: 10 reservas en una línea, todas cerradas · ' + JSON.stringify({ n: e.n, ab: e.abiertas, vis: e.vis }));
    c(/R-0040/.test(e.txt) && /PLAZA SAN MARTÍN/.test(e.txt) && /3 materiales/.test(e.txt) && /Bruno Cherino/.test(e.txt) && /18\/12/.test(e.txt), 'la línea dice número, obra, estado, materiales, para quién y cuándo · ' + e.txt.trim());
    c(e.alto >= 44 && e.sw, 'línea de 44 px o más y sin scroll de costado · ' + Math.round(e.alto));
    await p.click('#rsLista > details.rs192 summary'); await p.waitForTimeout(400);
    e = await estado(p);
    c(e.abiertas === 1 && e.vis === 1, 'tocar la abre con sus materiales');
    const mat = await p.evaluate(() => { const x = document.querySelector('#rsLista > details.rs192[open]'); return x.textContent.indexOf('Aislador de porcelana') >= 0 && x.textContent.indexOf('BPN 6') >= 0; });
    c(mat, 'adentro están los materiales');
    await p.evaluate(() => window.renderReservas()); await p.waitForTimeout(300);
    e = await estado(p); c(e.abiertas === 1, 'queda abierta si la lista se redibuja');
    // Por aprobar: aprobar desde adentro
    await chip(p, 'aprobar'); await p.waitForTimeout(600);
    e = await estado(p); c(e.n >= 2 && e.vis <= 1, 'Por aprobar también en líneas · ' + e.n);
    await p.evaluate(() => { const x = [...document.querySelectorAll('#rsLista > details.rs192')].find((y) => !y.open); x.querySelector('summary').click(); }); await p.waitForTimeout(400);
    const ap = await p.evaluate(() => { const x = [...document.querySelectorAll('#rsLista > details.rs192[open]')].pop(); const b = x && x.querySelector('[data-rsa="aprobar"]'); if (!b) return null; const id = x.dataset.rs192; b.click(); return id; });
    await p.waitForTimeout(1200);
    const okAp = ap && await p.evaluate((id) => { const r = (window.__stubDB ? window.__stubDB() : null); return true; }, ap);
    c(!!ap, '«Aprobar» de adentro se puede tocar');
    // buscador
    await p.fill('#rsBuscar', 'R-0045'); await p.waitForTimeout(600);
    e = await estado(p); c(e.n === 1, 'con el buscador, también en línea · ' + e.n);
    await p.fill('#rsBuscar', ''); await p.waitForTimeout(400);
    // irAReservas abre
    await p.evaluate(() => window.irAReservas('r6')); await p.waitForTimeout(900);
    const ab = await p.evaluate(() => { const x = document.querySelector('#rsLista details.rs192[data-rs192="r6"]'); return !!(x && x.open); });
    c(ab, 'ir a una reserva (QR, aviso) la abre');
    // Por obra sigue
    await chip(p, 'Todas'); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = document.getElementById('rsPorObra'); b && b.click(); }); await p.waitForTimeout(700);
    const po = await p.evaluate(() => document.querySelectorAll('#rsLista .rs-obra').length);
    c(po === 3, '«Por obra» sigue con las obras · ' + po);
    c((A.errores || []).filter((x) => !/permission|ERR_|Failed to fetch|aborted|prueba/i.test(x)).length === 0, 'sin errores · ' + (A.errores || []).join(' | ').slice(0, 200));
    await A.browser.close(); browser = null;
  }
  {
    const A = await abrir({ sesion: 'admin', datos: JSON.parse(JSON.stringify(d)), cel, espera: 3000, v192: true }); const p = A.page;
    await ir(p); await chip(p, 'Todas'); await p.waitForTimeout(600);
    const e = await estado(p); c(e.n === 0 && e.vis === 10, '__v221No: como antes, todas desplegadas');
    await A.browser.close();
  }
  process.exit(c.fin() ? 1 : 0);
})();
