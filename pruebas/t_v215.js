// v215 · Ángel 14/12: «hicimos cálculo y faltaba BPN, la jabalina… ponía columnas metálicas y de repente no le salían
// las BPN ni las jabalinas… el barrio está incompleto» + «que no vuelva a tildarse».
//  0) plaza metálica de 8: 9 jabalinas siempre (también con «Tablero» apagado = 8, con «Columnas» apagado = 9), PRFV con
//     «Tablero» apagado igual lleva las de fin de circuito; «Vínculos» apagado → aviso de las BPN.
//  1) cambiar el tipo en Columnas (a mano) cambia Vínculos y Obra civil si estaban iguales.
//  2) barrio: columnas subterráneas con caja, BPN, portafusible, fusible y medición de PAT.
//  3) tildes: una trabada se anota con la pantalla, viaja en el latido y el Supervisor avisa.
//  4) __v215No: como antes (con «Tablero» apagado no hay jabalinas; barrio sin caja).
const { abrir, prueba, baseDatos } = require('./h');
const cel = process.argv[2] === 'cel';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
(async () => {
  const c = prueba('v215' + (cel ? ' cel' : ''));
  let browser = null;
  const sesion = async (op) => { const A = await abrir(Object.assign({ sesion: 'admin', cel, datos: baseDatos(), espera: 3500, browser, https: true, v183: true, v185: true, v215: true }, op || {})); browser = A.browser; A.page.on('dialog', (x) => x.accept()); await A.page.waitForTimeout(800); return A; };
  const plaza = (p, k) => p.evaluate((k) => {
    mostrarVista('calc'); try { calcModoPoner('plaza'); } catch (e) { }
    document.getElementById('obraNombre').value = 'Plaza San Martín'; document.getElementById('obraId').value = '1234';
    document.getElementById('colTipo').value = k.tipo; document.getElementById('vincTipoCol').value = k.tipo;
    columnaGrupos.length = 0; columnaGrupos.push({ id: 1, altura: 7, columnas: 8 }); renderColumnaGrupos();
    vinculoGrupos.length = 0; vinculoGrupos.push({ id: 1, tipo: 'simple_400', columnas: 8, sobre: 'nueva' }); try { renderVinculoGrupos(); } catch (e) { }
    document.getElementById('vincCantCol').value = '8';
    ['toggleColumnas', 'toggleVinculos', 'toggleTablero', 'toggleCivil'].forEach((id) => { const e = document.getElementById(id); e.checked = (k.off || []).indexOf(id) < 0; e.dispatchEvent(new Event('change', { bubbles: true })); });
    const r = calcular(); const it = []; (r && r.secciones || []).forEach((s) => (s.items || []).forEach((x) => it.push({ d: String(x.desc || ''), c: x.cant, cod: x.cod })));
    const q = (cod) => it.filter((x) => x.cod === cod).reduce((a, x) => a + (+x.c || 0), 0);
    return { jab: q(7015), gris: q(2009), al: (r && r.alertas || []).join(' ') };
  }, k);
  try {
    if (SOLO(0) || SOLO(1) || SOLO(2) || SOLO(3)) {
      const A = await sesion(); const p = A.page;
      if (SOLO(0)) {
        let r = await plaza(p, { tipo: 'Metálica' });
        c(r.jab === 9 && r.gris === 8, 'metálica de 8 columnas: 9 jabalinas (8 + tablero) y 8 BPN de fase · ' + JSON.stringify(r).slice(0, 80));
        r = await plaza(p, { tipo: 'Metálica', off: ['toggleTablero'] });
        c(r.jab === 8, 'con «Tablero» apagado las 8 columnas metálicas igual llevan su jabalina (antes 0) · ' + r.jab);
        r = await plaza(p, { tipo: 'Metálica', off: ['toggleColumnas'] });
        c(r.jab === 9 && r.gris === 8, 'con «Columnas» apagado (las pone EPEC) siguen las 9 jabalinas por los vínculos (antes 2) · ' + r.jab);
        r = await plaza(p, { tipo: 'PRFV', off: ['toggleTablero'] });
        c(r.jab >= 1, 'PRFV con «Tablero» apagado: la jabalina de fin de circuito sale igual (antes 0) · ' + r.jab);
        r = await plaza(p, { tipo: 'Metálica', off: ['toggleVinculos'] });
        c(/Vínculos y luminarias» está apagado/.test(r.al) && r.jab === 9, 'con «Vínculos» apagado avisa que no salen las BPN · ' + r.al.slice(0, 80));
      }
      if (SOLO(1)) {
        await p.evaluate(() => { mostrarVista('calc'); ['colTipo', 'vincTipoCol', 'civilTipoCol'].forEach((i) => { document.getElementById(i).value = 'PRFV'; }); try { window.__calc185 && window.__calc185.ir('col'); } catch (e) { } });
        await p.waitForTimeout(400);
        await p.evaluate(() => { const e = document.getElementById('colTipo'); e.scrollIntoView(); e.blur(); });
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'Metálica', { force: true });
        await p.waitForTimeout(300);
        let r = await p.evaluate(() => [document.getElementById('vincTipoCol').value, document.getElementById('civilTipoCol').value]);
        c(r[0] === 'Metálica' && r[1] === 'Metálica', 'cambiar Columnas a Metálica cambia Vínculos y Obra civil · ' + r);
        await p.evaluate(() => { document.getElementById('vincTipoCol').value = 'PRFV'; });
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'PRFV', { force: true }); await p.waitForTimeout(200);
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'Metálica', { force: true }); await p.waitForTimeout(200);
        r = await p.evaluate(() => document.getElementById('vincTipoCol').value);
        c(r === 'Metálica', 'vuelve a seguir cuando quedaron iguales · ' + r);
        await p.evaluate(() => { document.getElementById('vincTipoCol').value = 'PRFV'; });
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'PRFV', { force: true }); await p.waitForTimeout(200);
        await p.evaluate(() => { document.getElementById('vincTipoCol').value = 'Metálica'; });
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'Metálica', { force: true }); await p.waitForTimeout(100);
        await p.evaluate(() => { document.getElementById('vincTipoCol').value = 'PRFV'; });
        await p.focus('#colTipo'); await p.selectOption('#colTipo', 'PRFV', { force: true }); await p.waitForTimeout(200);
        r = await p.evaluate(() => { const v = document.getElementById('vincTipoCol'); return v.value; });
        c(r === 'PRFV', 'un tipo distinto puesto a propósito no se pisa · ' + r);
      }
      if (SOLO(2)) {
        const barrio = (tab) => p.evaluate((tab) => {
          mostrarVista('calc'); try { calcModoPoner('barrio'); } catch (e) { }
          const set = (id, v) => { const e = document.getElementById(id); if (e.type === 'checkbox') e.checked = !!v; else e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); };
          document.getElementById('obraNombre').value = 'Barrio Prueba';
          set('b_tgCs', true); set('b_csDob', 2); set('b_csTri', 1); set('b_csTab', tab);
          const res = calcularBarrio(); const it = []; (res && res.secciones || []).forEach((s) => (s.items || []).forEach((x) => /SUBTERR/.test(s.titulo) && it.push(x)));
          const q = (cod) => it.filter((x) => x.cod === cod).reduce((a, x) => a + (+x.cant || 0), 0);
          return { caja: q(6002), pf: q(3053), fus: q(3017), gris: q(2009), cel: q(2008), ver: q(2010), jab: q(7015), med: it.filter((x) => /Medición de PAT/.test(x.desc || '')).length, aviso: it.some((x) => /no se cambia: el ítem 1.38/.test(x.desc || '')) };
        }, tab);
        let r = await barrio(true);
        c(r.caja === 3 && r.pf === 7 && r.fus === 7 && r.gris === 7 && r.cel === 7 && r.ver === 3 && r.jab === 3 && r.med === 1, 'barrio con «Cambiar el tablero de columna» (ítem 14.02): caja 3, portafusible y fusible 7, BPN 7/7/3, jabalina 3 y medición · ' + JSON.stringify(r));
        r = await barrio(false);
        c(r.caja === 0 && r.gris === 0 && r.pf === 0 && r.jab === 3 && r.med === 1 && r.aviso, 'barrio sin tildar (como dice el pliego, ítem 1.38): sin tablero de columna, con jabalina, medición y el aviso · ' + JSON.stringify(r));
      }
      if (SOLO(3)) {
        await p.evaluate(() => { mostrarVista('parte'); const t0 = performance.now(); while (performance.now() - t0 < 700) { } });
        await p.waitForTimeout(800);
        let r = await p.evaluate(() => { const x = window.__dispExtra ? window.__dispExtra() : {}; return x.tildes || null; });
        c(r && r.n >= 1 && r.peor >= 600 && r.peorDonde === 'Órdenes' && /Órdenes/.test(r.top), 'una trabada de 0,7 s se anota con la pantalla (Órdenes) y viaja en el latido · ' + JSON.stringify(r));
        r = await p.evaluate(() => { const d = window.__tildes215.resumen(); window.__presenciaDatos = { u1: { nombre: 'Juan Pérez', ts: Date.now(), disp: { modelo: 'moto g24', tildes: Object.assign({}, d, { n: 40, ms: 45000, peor: 3200, peorDonde: 'Mis tareas', top: 'Mis tareas 30 · 40,0 s' }) } }, u2: { nombre: 'Lucía', ts: Date.now(), disp: { tildes: Object.assign({}, d, { n: 2, ms: 500, peor: 300 }) } } }; return window.__tildes215.supHallazgos(); });
        c(r.length === 1 && /1 aparato/.test(r[0].t) && /Juan Pérez \(moto g24\): 40 veces/.test(r[0].s) && /Mis tareas/.test(r[0].s) && !/Lucía/.test(r[0].s), 'el Supervisor avisa del celu de Juan con la pantalla (Lucía, con poco, no) · ' + JSON.stringify(r).slice(0, 160));
        r = await p.evaluate(() => { try { return (window.__supervisor.hallazgos({ ahora: true }) || []).some((h) => /se trabó/.test(h.t)); } catch (e) { return 'err ' + e.message; } });
        c(r === true, 'aparece en la lista del Supervisor · ' + r);
      }
      c(!(A.errores || []).filter((e) => !/permission|ERR_|Failed to fetch|aborted|ResizeObserver|error occurred when fetching/i.test(e)).length, 'sin errores de JS · ' + JSON.stringify((A.errores || []).slice(0, 3)));
    }
    if (SOLO(4)) {
      const A = await sesion({ v215: false }); const p = A.page;
      const r = await plaza(p, { tipo: 'Metálica', off: ['toggleTablero'] });
      c(r.jab === 0, '__v215No: como antes (con «Tablero» apagado no hay jabalinas) · ' + r.jab);
      const t = await p.evaluate(() => !!window.__tildes215);
      c(!t, '__v215No: sin medir trabadas');
    }
  } catch (e) { c(false, 'error: ' + (e && e.stack || e)); }
  if (browser) await browser.close();
  c.fin();
})();
