// v202 · «mirá cómo se ve todo esto» (Ángel 07/12, dos capturas).
//  0) Guardián › 📜 Historial de cambios: cada renglón con su altura (≥ 44 px), legible, sin quedar aplastado
//     (otro módulo usa la misma clase `.rc-lista` como lista flex de alto fijo).
//  1) Día a día › ⭐ Sin cerrar: «Cerrar» al costado y chico (no encima del texto); las órdenes viejas sin nada
//     marcado ni mandado van en un desplegable aparte y no cuentan en el número de arriba; «Cerrar» sigue andando.
const fs = require('fs');
const { abrir, prueba } = require('./h');
const { datos181 } = require('./datos181');
const { datos201 } = require('./datos201');
const CAP = process.env.CAP || '';
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
(async () => {
  const c = prueba('v202');
  let browser = null;
  const foto = async (p, n) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.screenshot({ path: CAP + '/' + n + (cel ? '_cel' : '') + '.png' }); };
  if (SOLO(0)) {
    const A = await abrir({ sesion: 'admin', datos: datos181(), espera: 5000, v181: true, v176: true, v201: true, cel }); browser = A.browser; const p = A.page;
    if (!cel) await p.setViewportSize({ width: 1132, height: 745 });
    await p.evaluate(async () => { for (let i = 0; i < 12; i++) await firebase.firestore().collection('gastosObra').doc('x' + i).set({ monto: 1000 + i, desc: 'Gasto de prueba ' + i, plazaId: 'p1' }); });
    await p.evaluate(() => window.__regCambios.flush && window.__regCambios.flush()); await p.waitForTimeout(1500);
    await p.evaluate(() => window.__regCambios.abrir()); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => { const L = [...document.querySelectorAll('#rcOv .rc-e')]; return { n: L.length, min: Math.min(...L.map((e) => e.getBoundingClientRect().height)), txt: L[0] ? L[0].innerText : '', sw: document.documentElement.scrollWidth - innerWidth,
      corta: L.some((e) => { const r = e.querySelector('.rc-r'); return r && r.scrollHeight > r.clientHeight + 2; }) }; });
    c(r.n >= 1, 'el historial muestra cambios (' + r.n + ')');
    c(r.min >= 44, 'cada renglón con su altura (mínimo ' + Math.round(r.min) + ' px)');
    c(/Gasto|gasto/.test(r.txt), 'el texto del cambio se lee');
    c(!r.corta, 'el resumen no queda cortado');
    c(r.sw <= 1, 'sin scroll de costado');
    // se puede llegar al último bajando
    const ult = await p.evaluate(() => { const L = [...document.querySelectorAll('#rcOv .rc-e')]; const e = L[L.length - 1]; e.scrollIntoView(); const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1; });
    c(ult, 'el último cambio se alcanza bajando');
    await foto(p, 'rc');
    await A.page.close();
  }
  if (SOLO(1)) {
    const d = datos201(); const ot = d.db.ordenesTrabajo;
    for (let i = 0; i < 6; i++) ot['vj' + i] = { numero: 'OT-2026-0' + (20 + i), fecha: '2026-09-0' + (i + 1), plazaId: 'p2', plazaNombre: 'Plaza Las Acacias', personal: [{ nombre: 'Juan Pérez', rol: 'Oficial' }], personalNombres: ['juan perez'], actividades: ['zanjeo'], previsto: { zanjeo: 10 }, estado: 'Emitida', campo: {} };
    const A = await abrir({ sesion: 'lucia', datos: d, browser, espera: 4500, cel, crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, v173: true, v191: true, v193: true, v201: true, v155: true,
      antes: () => { window.__pmPausa = true; window.__hvPausa = true; window.__isNoAuto = true; window.__aaPausa = true; } }); browser = A.browser; const p = A.page;
    p.on('dialog', (x) => x.accept()); await p.waitForTimeout(1200);
    if (!cel) await p.setViewportSize({ width: 1132, height: 745 });
    await p.evaluate(() => window.__dia201.abrir({ tab: 'frenados' })); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const F = [...document.querySelectorAll('#dd201Ov .dd-fr')].filter((e) => e.offsetParent);
      return { n: F.length, big: (document.querySelector('#dd201Ov .dd-big') || {}).innerText || '', viejas: (document.querySelector('#dd201Ov .dd-viejas summary') || {}).innerText || '', abierta: !!(document.querySelector('#dd201Ov .dd-viejas') || {}).open,
        filas: F.map((f) => { const s = f.querySelector('span').getBoundingClientRect(), b = f.querySelector('.btn-primary'); const bb = b ? b.getBoundingClientRect() : null;
          return { sw: s.width, fw: f.getBoundingClientRect().width, bw: bb ? bb.width : 0, bh: bb ? bb.height : 0, choca: bb ? !(bb.left >= s.right - 1 || bb.top >= s.bottom - 1) : false }; }) }; });
    c(r.n >= 1, 'hay órdenes esperando el cierre (' + r.n + ' a la vista)');
    c(/esperando que se cierren 1 orden\b/.test(r.big), 'el número de arriba cuenta solo la que tiene algo (' + r.big.replace(/\n/g, ' ') + ')');
    c(/6 órdenes viejas sin nada marcado/.test(r.viejas) && !r.abierta, 'las 6 viejas juntas en un desplegable cerrado');
    c(r.filas.every((f) => !f.choca), 'el botón «Cerrar» no queda encima del texto');
    c(r.filas.every((f) => f.bw < f.fw * 0.4 && f.bh >= 44), 'el botón chico al costado (≥ 44 px de alto)');
    c(r.filas.every((f) => f.sw > f.fw * 0.5), 'el texto usa el ancho');
    await foto(p, 'dd');
    await p.click('#dd201Ov .dd-viejas summary'); await p.waitForTimeout(400);
    const v = await p.evaluate(() => [...document.querySelectorAll('#dd201Ov .dd-viejas .dd-fr')].filter((e) => e.offsetParent).length);
    c(v === 6, 'al abrirlo se ven las 6 con su «Cerrar»');
    await foto(p, 'dd_viejas');
    await p.click('#dd201Ov .dd-fr:not(.dd-viejas .dd-fr) [data-ddcerrar]'); await p.waitForTimeout(1500);
    const ci = await p.evaluate(() => { const e = document.querySelector('.cierre-qty'); return !!(e && e.offsetParent); });
    c(ci, '«Cerrar» abre el cierre de la orden');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); c(sw <= 1, 'sin scroll de costado');
  }
  c.fin(); if (browser) await browser.close();
})();
