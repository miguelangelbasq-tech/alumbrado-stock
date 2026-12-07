// v197 · «📤 Compartir» de una obra en el Mapa desde la compu (Ángel 07/12). datos155 (PLAZA LOS ÁLAMOS con ubicación).
//  0) compu: Mapa → tocar el pin → «📤 Compartir» → la hoja con WhatsApp (wa.me con el nombre, la dirección y el link),
//     Copiar el link / Copiar todo (al portapapeles), Google Maps y Mail; ✕ cierra; también la oficina.
//  1) celu: sigue con el menú del aparato (navigator.share simulado), sin la hoja.
//  2) __v197No: en la compu como antes (sin la hoja).
const { abrir, prueba } = require('./h');
const { datos155 } = require('./datos155');
const cel = process.argv[2] === 'cel';
const CAP = process.env.CAP || '';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
(async () => {
  const c = prueba('v197' + (cel ? ' cel' : ''));
  let browser = null;
  const sesion = async (quien, op) => {
    const A = await abrir(Object.assign({ sesion: quien, datos: datos155(), browser, espera: 4000, leaflet: true, https: true, v197: true, antes: () => { window.__compartido = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__compartido.push(d); } }); } }, op || {}));
    browser = A.browser; A.page.on('dialog', (x) => x.accept());
    try { await A.ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'https://app.test' }); } catch (e) { }
    return A;
  };
  const compartir = async (p) => {
    await p.evaluate(() => window.mostrarVista('mapa')); await p.waitForTimeout(2500);
    const ics = await p.$$('.leaflet-marker-icon');
    for (const ic of ics) { try { await ic.click({ force: true }); } catch (e) { } await p.waitForTimeout(400); if (await p.evaluate(() => /LOS [ÁA]LAMOS/i.test((document.querySelector('.leaflet-popup') || {}).textContent || ''))) break; }
    await p.waitForTimeout(600);
    const b = await p.$('.leaflet-popup .mapa-popup-btn:has-text("Compartir")');
    if (b) await b.click(); else await p.evaluate(() => window.compartirUbicacionPlaza('p1'));
    await p.waitForTimeout(500);
    return !!b;
  };
  if (SOLO(0) && !cel) {
    for (const quien of ['admin', 'lucia']) {
      const A = await sesion(quien); const p = A.page;
      const porPin = await compartir(p);
      const h = await p.evaluate(() => { const v = document.getElementById('cm197Ov'); if (!v) return null; const wa = v.querySelector('[data-cm197="wa"]'); return { rol: v.getAttribute('role'), txt: v.querySelector('.cm197-txt').textContent, wa: wa && wa.getAttribute('href'), target: wa && wa.getAttribute('target'), maps: [...v.querySelectorAll('a')].map((a) => a.getAttribute('href')), btn: [...v.querySelectorAll('button,a')].map((b) => b.textContent.trim()), min: Math.min(...[...v.querySelectorAll('.cm197-acc > *')].map((b) => b.getBoundingClientRect().height)) }; });
      c(!!h && h.rol === 'dialog', quien + ': «📤 Compartir» ' + (porPin ? 'del pin' : '(directo)') + ' abre la hoja en la compu');
      if (!h) { await A.ctx.close(); continue; }
      c(/LOS [ÁA]LAMOS/.test(h.txt) && /Los Álamos y Pje\. 12/.test(h.txt) && /google\.com\/maps\/search\/\?api=1&query=-31\.4271,-64\.1889/.test(h.txt), quien + ': el texto con el nombre, la dirección y el link · ' + h.txt.replace(/\n/g, ' | '));
      c(/^https:\/\/wa\.me\/\?text=/.test(h.wa) && h.target === '_blank' && decodeURIComponent(h.wa.split('text=')[1]) === h.txt, quien + ': WhatsApp abre wa.me con el mensaje listo en otra pestaña');
      c(h.maps.some((u) => /google\.com\/maps/.test(u)) && h.maps.some((u) => /^mailto:/.test(u)) && h.btn.some((t) => /Más opciones/.test(t)), quien + ': Google Maps, Mail y «Más opciones»');
      c(h.min >= 44, quien + ': botones de 44 px o más (' + h.min + ')');
      await p.click('#cm197Ov [data-cm197="link"]'); await p.waitForTimeout(300);
      const cl = await p.evaluate(async () => { try { return await navigator.clipboard.readText(); } catch (e) { return 'ERR ' + e; } });
      const m1 = await p.evaluate(() => document.getElementById('cm197Msg').textContent);
      c(/^https:\/\/www\.google\.com\/maps\/search/.test(cl) && /Link copiado/.test(m1), quien + ': «Copiar el link» → al portapapeles · ' + cl);
      await p.click('#cm197Ov [data-cm197="todo"]'); await p.waitForTimeout(300);
      const cl2 = await p.evaluate(async () => { try { return await navigator.clipboard.readText(); } catch (e) { return 'ERR'; } });
      c(/LOS [ÁA]LAMOS/.test(cl2) && /maps/.test(cl2), quien + ': «Copiar todo» con el nombre y el link');
      if (CAP && quien === 'admin') await p.screenshot({ path: CAP + '/v197_pc.png' });
      await p.click('#cm197Ov [data-cm197="mas"]'); await p.waitForTimeout(300);
      const sh = await p.evaluate(() => window.__compartido.length);
      c(sh === 1 && !(await p.$('#cm197Ov')), quien + ': «Más opciones» abre el menú de la compu y cierra la hoja');
      await p.evaluate(() => window.compartirUbicacionPlaza('p1')); await p.waitForTimeout(300);
      await p.click('#cm197Ov [data-cm197="x"]'); await p.waitForTimeout(200);
      c(!(await p.$('#cm197Ov')), quien + ': ✕ cierra');
      c(!(A.errores || []).filter((e) => !/tile|permission|ERR_|Failed to fetch|aborted|prueba|open-meteo/i.test(e)).length, quien + ': sin errores');
      await A.ctx.close();
    }
  }
  if (SOLO(1) && cel) {
    const A = await sesion('admin', { cel: true }); const p = A.page;
    await compartir(p);
    const r = await p.evaluate(() => ({ hoja: !!document.getElementById('cm197Ov'), n: window.__compartido.length, txt: (window.__compartido[0] || {}).text || '' }));
    c(!r.hoja && r.n === 1 && /maps/.test(r.txt), 'celu: el menú del aparato como siempre (sin la hoja) · ' + JSON.stringify(r));
    await A.ctx.close();
  }
  if (SOLO(2) && !cel) {
    const A = await sesion('admin', { v197: false }); const p = A.page;
    await p.evaluate(() => window.compartirUbicacionPlaza('p1')); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ hoja: !!document.getElementById('cm197Ov'), n: window.__compartido.length }));
    c(!r.hoja && r.n === 1, '__v197No: como antes (el menú del aparato, sin la hoja)');
    await A.ctx.close();
  }
  await browser.close(); process.exit(c.fin() ? 1 : 0);
})();
