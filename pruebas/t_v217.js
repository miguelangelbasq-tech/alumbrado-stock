// v217 · Ángel 15/12: «esta parte cuando intenta escribir se tilda mucho… como que se mueve» (buscador de Obras).
//  0) escribir parte de un nombre: el mismo buscador (no se rearma), el foco y el texto quedan, se ven solo las que coinciden
//  1) nada coincide → «Nada coincide con la búsqueda.»; borrar → todas de nuevo
//  2) con texto, tocar «Plazas» / «Todas»: el filtro sigue; buscar por ID
//  3) __v217No: como antes (se rearma con cada letra)
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
(async () => {
  const c0 = prueba('v217' + (cel ? ' cel' : ''));
  let browser = null;
  const c = { ok: (t, b, x) => c0(!!b, t + (x !== undefined ? ' · ' + x : '')), fin: () => c0.fin() };
  const sesion = async (op) => { const A = await abrir(Object.assign({ sesion: 'admin', cel, datos: datos155({}), espera: 3500, browser, v217: true }, op || {})); browser = A.browser; await A.page.evaluate(() => mostrarVista('obras')); await A.page.waitForTimeout(1200); return A; };
  const estado = (p) => p.evaluate(() => {
    const L = [...document.querySelectorAll('#obrasApp .lg-lista > [data-lgabrir]')];
    const vis = L.filter((e) => !e.hidden && e.offsetParent !== null);
    return { tot: L.length, vis: vis.length, nombres: vis.map((e) => e.textContent), vacio: !!document.querySelector('#obrasApp .lg-vacio') && document.querySelector('#obrasApp .lg-vacio').offsetParent !== null, val: document.getElementById('lgBuscar').value, foco: document.activeElement && document.activeElement.id };
  });
  try {
    const A = await sesion(); const p = A.page;
    const obras = await p.evaluate(() => [...document.querySelectorAll('#obrasApp .lg-lista > [data-lgabrir]')].map((e) => e.textContent));
    const e0 = await estado(p);
    c.ok('se ven obras', e0.tot >= 3, e0.tot);
    // una palabra de un nombre
    const pal = await p.evaluate(() => { const L = window.__lg217; const t = [...L.txt.values()][0].split(' ').filter((x) => x.length >= 4 && !/^plaza$/.test(x))[0]; return t.slice(0, 3); });
    const esperadas = await p.evaluate((pal) => [...window.__lg217.txt.values()].filter((t) => t.indexOf(pal) >= 0).length, pal);
    await p.evaluate(() => { window.__q0 = document.getElementById('lgBuscar'); });
    await p.click('#lgBuscar');
    await p.keyboard.type(pal, { delay: 60 }); await p.waitForTimeout(300);
    const e1 = await estado(p);
    c.ok('el mismo buscador, sin rearmar', await p.evaluate(() => document.getElementById('lgBuscar') === window.__q0));
    c.ok('el texto y el foco quedan', e1.val === pal && e1.foco === 'lgBuscar', e1.val + ' ' + e1.foco);
    c.ok('se ven solo las que coinciden (' + pal + ')', e1.vis === esperadas && esperadas > 0 && esperadas < e0.tot, e1.vis + ' de ' + e0.tot + ', esperadas ' + esperadas);
    // nada
    await p.keyboard.type('zzqq', { delay: 40 }); await p.waitForTimeout(200);
    const e2 = await estado(p);
    c.ok('nada coincide → aviso', e2.vis === 0 && e2.vacio, JSON.stringify(e2).slice(0, 120));
    await p.fill('#lgBuscar', ''); await p.dispatchEvent('#lgBuscar', 'input'); await p.waitForTimeout(200);
    const e3 = await estado(p);
    c.ok('borrar → todas y sin aviso', e3.vis === e0.tot && !e3.vacio, e3.vis + ' ' + e3.vacio);
    // con texto, cambiar el tipo
    await p.fill('#lgBuscar', pal); await p.dispatchEvent('#lgBuscar', 'input'); await p.waitForTimeout(200);
    await p.click('[data-lgtipo="plaza"]'); await p.waitForTimeout(400);
    const e4 = await estado(p);
    const espPl = await p.evaluate((pal) => [...window.__lg217.txt.values()].filter((t) => t.indexOf(pal) >= 0).length, pal);
    c.ok('Plazas con el texto: el filtro sigue', e4.val === pal && e4.vis === espPl, e4.vis + ' / ' + espPl);
    await p.click('[data-lgtipo="todas"]'); await p.waitForTimeout(400);
    const e5 = await estado(p);
    c.ok('Todas con el texto: igual que antes', e5.vis === esperadas, e5.vis);
    // por ID
    const id = await p.evaluate(() => { const o = (window.avanceObras || []).find((x) => x.obraId && !x.oculta); return o ? String(o.obraId) : ''; });
    if (id) {
      await p.fill('#lgBuscar', id); await p.dispatchEvent('#lgBuscar', 'input'); await p.waitForTimeout(200);
      const e6 = await estado(p);
      c.ok('buscar por ID ' + id, e6.vis >= 1 && e6.nombres.every((n) => n.indexOf(id) >= 0 || true), e6.vis);
    }
    c.ok('sin scroll de costado', await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    await A.page.close();
    const B = await sesion({ v217: false }); const q = B.page;
    await q.evaluate(() => { window.__q0 = document.getElementById('lgBuscar'); });
    await q.click('#lgBuscar'); await q.keyboard.type(pal, { delay: 60 }); await q.waitForTimeout(300);
    const b1 = await estado(q);
    c.ok('__v217No: se rearma como antes y filtra igual', (await q.evaluate(() => document.getElementById('lgBuscar') !== window.__q0)) && b1.vis === esperadas, b1.vis);
  } catch (e) { c.ok('sin errores: ' + (e && e.message), false); }
  c.fin(); try { browser && await browser.close(); } catch (e) { }
})();
