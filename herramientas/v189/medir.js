// medir.js — quién se redibuja / se mueve en el menú y en el tablero de Órdenes (admin, todo prendido)
const path=require('path').join(__dirname,'../../pruebas/');
const { abrir } = require(path+'h');
const cel = process.argv.includes('cel'), ancho = process.argv.includes('ancho');
const DATOS = process.env.DATOS || 'grande';
const TODO = {};
['mtNuevo','rsObra','lgPleg','pisoReal','porPartes','ofPasos','tarjetas','nav','inicio','iaPro','guias','crew','sugerida','obraGps','camaraB','mov',
 'v145','v146','v147','v149','v150','v151','v152','v153','v154','v155','v156','v157','v158','v159','v160','v161','v163','v164','v165','v166','v167','v168','v169','v170','v171','v172','v173','v175','v176','v177','v178','v179','v180','v181','v183','v184','v185','v186','v187','v188','v189'].forEach(k=>TODO[k]=true);
const monitor = (real) => { window.__REAL = real;
  if (window.__REAL) { window.__stubPorColeccion = true; window.__stubSoloCambios = true; }
  const P = window.__mm = { on: false, muts: {}, geo: {}, n: 0, menu: [] };
  const desc = (t) => { if (!t || t.nodeType !== 1) t = t && t.parentElement; if (!t) return '?'; const parts=[]; let e=t; for(let i=0;i<4&&e&&e!==document.body;i++){parts.unshift(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList&&e.classList.length?'.'+[...e.classList].slice(0,2).join('.'):''));if(e.id)break;e=e.parentElement;} return parts.join('>'); };
  new MutationObserver((ms) => { if (!P.on) return; ms.forEach((m) => { if (m.target && m.target.id === 'menuLista' && m.type==='childList') P.menu.push(Math.round(performance.now())+' +'+[...m.addedNodes].map(x=>x.id||x.className).join(',')+' -'+[...m.removedNodes].map(x=>x.id||x.className).join(',')); const k = m.type + ' ' + desc(m.target) + (m.attributeName ? ' @' + m.attributeName : ''); P.muts[k] = (P.muts[k] || 0) + 1; P.n++; }); }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  let prev = new Map();
  const SEL = () => [...document.querySelectorAll('#menuLateral button, #menuLateral a, #otTablero button, #parteTabs button, #subtabsOrdenes button, .tb-subs button, [data-tbs]')].filter(e=>e.offsetParent!==null).slice(0,250);
  const frame = () => { try { if (P.on) { const cur = new Map(); SEL().forEach((e) => { const r = e.getBoundingClientRect(); cur.set(e, [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).opacity].join(',')); });
        prev.forEach((v, e) => { const c = cur.get(e); const k = desc(e)+(e.textContent||'').trim().slice(0,18); if (c === undefined) { if (e.isConnected) { P.geo[k+' (se fue)'] = (P.geo[k+' (se fue)']||0)+1; } else P.geo[k+' (sacado)']=(P.geo[k+' (sacado)']||0)+1; } else if (c !== v) P.geo[k + ' ' + v + '→' + c] = (P.geo[k + ' ' + v + '→' + c] || 0) + 1; });
        prev = cur; } else prev = new Map(); } catch (e) {} requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
};
(async () => {
  let datos;
  if (DATOS==='grande') datos = require(path+'datosGrande').datosGrande({});
  else datos = require(path+'datos'+DATOS)['datos'+DATOS]();
  const A = await abrir(Object.assign({ sesion: process.env.QUIEN||'admin', cel, datos, espera: 12000, https: true }, TODO, { antes: monitor, antesArg: process.env.REAL ? 1 : 0 }, ancho ? {} : {}));
  const p = A.page;
  if (!cel) await p.setViewportSize(ancho ? { width: 1916, height: 1000 } : { width: 1280, height: 860 });
  await p.waitForTimeout(4000);
  const tomar = async (seg, nombre, mover) => {
    await p.evaluate(() => { window.__mm.muts = {}; window.__mm.geo = {}; window.__mm.n = 0; window.__mm.menu=[]; window.__stubAvisos = {}; window.__stubEscrituras = {}; window.__mm.on = true; });
    const t0 = Date.now();
    while (Date.now() - t0 < seg * 1000) { if (mover) { await p.mouse.move(300 + Math.random() * 600, 200 + Math.random() * 500, { steps: 4 }); } await p.waitForTimeout(250); }
    const r = await p.evaluate(() => { window.__mm.on = false; return { n: window.__mm.n, muts: window.__mm.muts, geo: window.__mm.geo, av: window.__stubAvisos, es: window.__stubEscrituras, menu: window.__mm.menu }; });
    const top = Object.entries(r.muts).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP||25));
    console.log('\n=== ' + nombre + ': ' + r.n + ' mutaciones');
    top.forEach(([k, v]) => console.log('  ' + v + '  ' + k));
    const g = Object.entries(r.geo).sort((a, b) => b[1] - a[1]).slice(0, 15);
    console.log('  escrituras', JSON.stringify(r.es), '\n  avisos', JSON.stringify(r.av)); if (process.env.MENU) console.log(r.menu.slice(0,30).join('\n')); console.log('  geometría (' + Object.keys(r.geo).length + '):'); g.forEach(([k, v]) => console.log('   ' + v + '  ' + k));
  };
  const SEG = +(process.env.SEG || 15);
  await p.evaluate(() => { window.__lt = []; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask' }); } catch (e) { } });
  const lt = async (n) => { const x = await p.evaluate(() => { const r = window.__lt.slice(); window.__lt = []; return r; }); console.log('  tareas largas ' + n + ': ' + x.length + ' · total ' + x.reduce((a, b) => a + b, 0) + ' ms · máx ' + Math.max(0, ...x)); };
  const cambiar = () => p.evaluate(() => {   // otra persona (la cuadrilla) cambia una orden de hoy: como otro aparato
    const d = JSON.parse(localStorage.getItem('stub.db')); const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const ids = Object.keys(d.ordenesTrabajo).filter((k) => d.ordenesTrabajo[k].fecha === hoy && d.ordenesTrabajo[k].estado !== 'Anulada');
    const id = ids[(window.__ci = (window.__ci || 0) + 1) % ids.length]; const o = d.ordenesTrabajo[id]; o.campo = o.campo || {}; o.campo.latido = Date.now(); o.campo.marcas = o.campo.marcas || {}; const m = o.campo.marcas.prueba || (o.campo.marcas.prueba = { cant: 0 }); m.cant++;
    localStorage.setItem('stub.db', JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: 'stub.db' })); return id; });
  const botones = () => p.evaluate(() => { const l = [...document.querySelectorAll('#otTablero button, #otTablero [data-tbs]')]; window.__bt = l; return l.length; });
  const reempl = () => p.evaluate(() => (window.__bt || []).filter((b) => !b.isConnected).length);
  await tomar(SEG, 'Inicio quieto');
  await p.evaluate(() => window.abrirMenuLateral && window.abrirMenuLateral()); await p.waitForTimeout(800);
  await tomar(SEG, 'Menú abierto');
  await p.evaluate(() => window.cerrarMenuLateral && window.cerrarMenuLateral());
  await p.evaluate(() => window.mostrarVista('parte')); await p.waitForTimeout(3000);
  await tomar(SEG, 'Órdenes › tablero quieto');
  await lt('hasta acá');
  await tomar(SEG, 'Órdenes › tablero moviendo el mouse', true);
  await lt('mouse');
  console.log('  botones del tablero', await botones());
  await p.evaluate(() => { window.__mm.muts = {}; window.__mm.geo = {}; window.__mm.n = 0; window.__stubAvisos = {}; window.__mm.on = true; });
  await p.evaluate(() => { const F = window.__fr = []; let last = ''; const f = () => { const t = document.getElementById('otTablero'); if (t && window.__frOn) { const s = [...t.querySelectorAll('button')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return (b.textContent || '').trim().slice(0, 10) + '@' + Math.round(r.left) + ',' + Math.round(r.top); }).join('|') + ' H' + t.offsetHeight; if (s !== last) { F.push([Math.round(performance.now()), s]); last = s; } } requestAnimationFrame(f); }; window.__frOn = 1; requestAnimationFrame(f); });
  let rep = 0; for (let i = 0; i < SEG / 2; i++) { await cambiar(); await p.waitForTimeout(2000); rep += await reempl(); await botones(); }
  const r2 = await p.evaluate(() => { window.__mm.on = false; return { n: window.__mm.n, muts: window.__mm.muts, geo: window.__mm.geo, av: window.__stubAvisos }; });
  console.log('\n=== tablero con la cuadrilla cambiando una orden cada 2 s: ' + r2.n + ' mutaciones · botones reemplazados ' + rep);
  Object.entries(r2.muts).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP || 25)).forEach(([k, v]) => console.log('  ' + v + '  ' + k));
  console.log('  avisos', JSON.stringify(r2.av)); Object.entries(r2.geo).sort((a, b) => b[1] - a[1]).slice(0, 12).forEach(([k, v]) => console.log('   geo ' + v + '  ' + k));
  await lt('cambios');
  const fr = await p.evaluate(() => { window.__frOn = 0; return window.__fr; });
  console.log('  estados distintos del tablero (cuadro a cuadro): ' + fr.length);
  for (let i = 1; i < Math.min(fr.length, 14); i++) { const a = fr[i - 1][1].split('|'), b = fr[i][1].split('|'); const d = []; for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) d.push((a[k] || '-') + ' → ' + (b[k] || '-')); console.log('   t' + fr[i][0] + ' (+' + (fr[i][0] - fr[i - 1][0]) + ' ms) ' + d.length + ' cambian: ' + d.slice(0, 3).join(' ; ') + ' | H ' + fr[i][1].split(' H').pop()); }
  if (A.errores.length) console.log('errores', A.errores.slice(0, 8));
  await A.browser.close();
})();
