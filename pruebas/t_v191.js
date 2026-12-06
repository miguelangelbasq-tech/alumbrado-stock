// v191 · fotos con nombre libre (Ángel 06/12). datos191 (LOS ÁLAMOS Col 1–8 + OT-2026-165 de Juan y Pedro; SAN PABLO con plano
// «T1 · C1 · Col N»; fotos viejas «Col 4», «T1 · C1 · Col 4», «4», «Tablero», «la de la esquina», «Medidor»).
//  0) reconocer: 12 maneras de decir la Col 4 → la del plano; «la de la esquina» no; Col 9 que no está no se inventa.
//  1) cámara de la oficina (admin, la de la barra): «✎ Escribir» → «Cambio VPN tablero» → la foto con ese nombre; «col 4 vinculo»
//     → «Col 4 · vinculo»; chip rápido; ‹ › vuelve a la columna; 5 fotos seguidas sin frenar.
//  2) cámara de la cuadrilla (Juan, Modo obra): «col 7» → la foto cuenta para el pozo Col 7 (k, num, tiempo de la columna y
//     verificación); «la de la esquina» → suelta de la tarea (kx); el nombre sigue para la próxima.
//  3) 🖼 Galería con 3 fotos (con EXIF de fecha y lugar): nombre para todas + ✎ una → «Agregar las 3» → fotosObra con la marca,
//     el nombre, el lugar del EXIF y quién las agrega; en la orden (Juan) y en el legajo (oficina).
//  4) cambiar el nombre de una foto ya sacada (visor ✎ Nombre) → __moverFoto (campo.fotos y la ficha).
//  5) Mis tareas: «📷 Fotos de la tarea», la tarea con 1 foto se manda sin aviso, con 0 pide el porqué.
//  6) legajo › Fotos: Por columna (Col 4 y T1 · C1 · Col 4 juntas, Tablero, Otras, la naranja), Por tarea, Por día, el detalle
//     y ✎ en la naranja → Col 5.
//  7) __v191No = v190.
const fs = require('fs');
const { abrir, prueba } = require('./h');
const { datos191 } = require('./datos191');
const { datos154 } = require('./datos154');
const CAP = process.env.CAP || '';
const SOLO = (x) => !process.env.SOLO || process.env.SOLO.split(',').indexOf(String(x)) >= 0;
const CEL = process.argv[2] === 'cel';
const camara = () => {
  window.__stubPorColeccion = true;
  if (!navigator.mediaDevices) return;
  navigator.mediaDevices.enumerateDevices = async () => [{ kind: 'videoinput', deviceId: 'main', label: 'camera2 0, facing back', groupId: 'g', toJSON() { return this; } }];
  navigator.mediaDevices.getUserMedia = async () => {
    await new Promise((r) => setTimeout(r, 200));
    const c = document.createElement('canvas'); c.width = 1280; c.height = 960; const x = c.getContext('2d');
    const dib = () => { x.fillStyle = '#7fa8c9'; x.fillRect(0, 0, 1280, 960); x.fillStyle = '#5d6b4c'; x.fillRect(0, 600, 1280, 360); x.fillStyle = '#ddd'; x.fillRect(600, 130, 40, 600); };
    dib(); setInterval(dib, 300);
    const st = c.captureStream(8), t = st.getVideoTracks()[0];
    t.getCapabilities = () => ({}); t.applyConstraints = async () => { }; t.getSettings = () => ({ deviceId: 'main', width: 1280, height: 960 });
    return st;
  };
};
// un JPEG con EXIF (fecha y lugar) hecho a mano: SOI + APP1(Exif: IFD0 → ExifIFD(DateTimeOriginal) + GPS) + el resto de foto.jpg
function jpegExif(fecha, lat, lng) {
  const base = fs.readFileSync(__dirname + '/foto.jpg');
  const le = []; const u16 = (v) => le.push(v & 255, (v >> 8) & 255); const u32 = (v) => le.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255);
  // TIFF header
  le.push(0x49, 0x49); u16(42); u32(8);
  // IFD0 en 8: 2 entradas (ExifIFD 0x8769, GPS 0x8825)
  const ifd0 = 8, exifIfd = ifd0 + 2 + 2 * 12 + 4, gpsIfd = exifIfd + 2 + 12 + 4, datos = gpsIfd + 2 + 4 * 12 + 4;
  u16(2); u16(0x8769); u16(4); u32(1); u32(exifIfd); u16(0x8825); u16(4); u32(1); u32(gpsIfd); u32(0);
  // ExifIFD: DateTimeOriginal (ASCII 20) en datos
  u16(1); u16(0x9003); u16(2); u32(20); u32(datos); u32(0);
  const dms = (v) => { v = Math.abs(v); const d = Math.floor(v), m = Math.floor((v - d) * 60), s = Math.round(((v - d) * 60 - m) * 60 * 100); return [d, 1, m, 1, s, 100]; };
  const latOff = datos + 20, lngOff = latOff + 24;
  u16(4); u16(1); u16(2); u32(2); le.push(lat < 0 ? 83 : 78, 0, 0, 0); u16(2); u16(5); u32(3); u32(latOff); u16(3); u16(2); u32(2); le.push(lng < 0 ? 87 : 69, 0, 0, 0); u16(4); u16(5); u32(3); u32(lngOff); u32(0);
  const f = fecha + '\0'; for (let i = 0; i < 20; i++) le.push(i < f.length ? f.charCodeAt(i) : 0);
  dms(lat).forEach(u32); dms(lng).forEach(u32);
  const tiff = Buffer.from(le), exif = Buffer.concat([Buffer.from('Exif\0\0', 'binary'), tiff]);
  const app1 = Buffer.concat([Buffer.from([0xff, 0xe1, (exif.length + 2) >> 8, (exif.length + 2) & 255]), exif]);
  return Buffer.concat([base.slice(0, 2), app1, base.slice(2)]);
}
(async () => {
  const c = prueba('v191' + (CEL ? ' cel' : '') + (process.env.REGLAS ? ' reglas' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, sugerida: true, iaPro: true, obraGps: true, camaraB: true, v145: true, v146: true, v147: true, v150: true, v151: true, v152: true, v153: true, v154: true, v155: true, v156: true, v157: true, v158: true, v159: true, v160: true, v161: true, v163: true, v164: true, v165: true, v166: true, v167: true, v168: true, v169: true, v170: true, v171: true, v172: true, v173: true, v191: true, reglas: !!process.env.REGLAS, antes: camara };
  let browser = null;
  const sesion = async (quien, op, cel) => {
    const enCel = cel != null ? cel : CEL;
    const A = await abrir(Object.assign({ sesion: quien, datos: datos191(), browser, espera: 4500 }, MOD, { cel: enCel, dpr: 2 }, op || {})); browser = A.browser;
    const p = A.page; p.on('dialog', (x) => x.accept());
    await A.ctx.grantPermissions(['geolocation', 'camera'], { origin: 'https://app.test' }); await A.ctx.setGeolocation({ latitude: -31.4273, longitude: -64.1889, accuracy: 8 });
    await A.ctx.route(/ema-fotos\.mdiaz-60f\.workers\.dev/, (rq) => rq.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ ok: true, version: 'v2-fotos' }) }));
    await p.waitForTimeout(800);
    A.esperar = (fn, arg, ms) => p.waitForFunction(fn, arg, { timeout: ms || 20000, polling: 100 }).then(() => true, () => false);
    A.camLista = () => A.esperar(() => { const v = document.getElementById('ecVideo'); return !!v && v.videoWidth > 0; });
    return A;
  };
  const foto = async (p, n, sel) => { if (!CAP) return; fs.mkdirSync(CAP, { recursive: true }); await p.evaluate((sel) => { document.querySelectorAll('#avToast, #avisoApp, .av-toast').forEach((e) => { e.style.display = 'none'; }); if (sel) { const e = document.querySelector(sel); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); } } }, sel || ''); await p.waitForTimeout(500); await p.screenshot({ path: CAP + '/' + n + '.png' }); };
  const errsJs = (A) => (A.errores || []).filter((e) => !/Missing or insufficient permissions|permission-denied|ERR_|Failed to fetch|aborted|fetching the script|internetdisconnected|prueba|sin permiso|Sin permiso/i.test(e));
  const toque = (p, sel) => (CEL ? p.tap(sel) : p.click(sel));
  const camB = async (A) => { await A.page.evaluate(() => { const b = document.querySelector('#navN1 [data-n1="camara"]'); if (b) b.click(); else document.getElementById('menuCamara').click(); }); await A.camLista(); await A.esperar(() => !!document.getElementById('nmBar') || (window.__v191No && !!document.getElementById('cbPanel')), null, 15000); await A.page.waitForTimeout(900); };
  const fotosObra = (p, num) => p.evaluate((n) => Object.values(window.__stubDB().fotosObra || {}).filter((f) => f.num === n).map((f) => ({ cat: f.cat, k: f.k || '', otId: f.otId || '', num: f.num, plazaId: f.plazaId, por: f.por, lat: f.lat, lng: f.lng, sello: !!f.sello, origen: f.origen })), num);
  const cuantas = (p) => p.evaluate(() => Object.values(window.__stubDB().fotosObra || {}).length);
  const disparar = async (A) => { const p = A.page; const k = await cuantas(p); await toque(p, '#emaCam [data-ec="disparar"]'); return A.esperar((k) => Object.values(window.__stubDB().fotosObra || {}).length > k, k, 25000); };
  const barra = (p) => p.evaluate(() => { const b = document.getElementById('nmBar'); if (!b) return null; const r = b.getBoundingClientRect(); return { nom: (b.querySelector('.nm-nt b') || {}).textContent || '', sub: (b.querySelector('.nm-nt i') || {}).textContent || '', chips: [...b.querySelectorAll('[data-nmq]')].map((x) => x.textContent), gal: !!b.querySelector('[data-nmc="galeria"]'), esc: !!b.querySelector('[data-nmc="abrir"].nm-esc'), h: r.height, fila: getComputedStyle(document.getElementById('fnFila') || document.getElementById('cbPanel') || b).display, min: Math.min.apply(null, [...b.querySelectorAll('button')].map((x) => x.getBoundingClientRect().height)) }; });
  const escribir = async (p, txt) => { await toque(p, '#nmBar [data-nmc="abrir"].nm-esc'); await p.waitForSelector('#nmOv #nmIn'); await p.fill('#nmIn', txt); await p.waitForTimeout(250); const rec = await p.evaluate(() => document.getElementById('nmRec').textContent.replace(/\s+/g, ' ').trim()); return rec; };
  const sinScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

  // ================================================================= 0) reconocer
  if (SOLO(0)) {
    const A = await sesion('admin'); const p = A.page;
    const casos = [['col 4', 'p1'], ['Columna 4', 'p1'], ['columna4', 'p1'], ['c4', 'p1'], ['C 4', 'p1'], ['COL.4', 'p1'], ['T1 C1 Col 4', 'p3'], ['t1-c1-col4', 'p3'], ['T1·C1·Col 4', 'p3'], ['col 4', 'p3'], ['columna 4 vinculo', 'p3'], ['tablerito col 4', 'p3'], ['4', 'p1', { porColumna: true }]];
    const r = await p.evaluate((casos) => casos.map(([t, o, op]) => { const x = window.__nom191.reconocer(t, o, op); return [t, o, x.cat, x.num, x.detalle, x.conf, x.nombre]; }), casos);
    r.forEach(([t, o, cat, num, det, conf]) => { const esp = o === 'p3' ? 'T1 · C1 · Col 4' : 'Col 4'; c(num === esp && conf > 0, `reconocer «${t}» (${o === 'p3' ? 'plano T1 · C1' : 'plano Col N'}) → ${num} [${cat}${det ? ' · ' + det : ''}]`); });
    const v = r.find((x) => x[0] === 'columna 4 vinculo'); c(v && v[6] === 'T1 · C1 · Col 4 · vinculo', '«columna 4 vinculo» queda «T1 · C1 · Col 4 · vinculo» · ' + (v && v[6]));
    const tc = r.find((x) => x[0] === 'tablerito col 4'); c(tc && tc[2] === 'caja', '«tablerito col 4» es la caja de la Col 4');
    const o = await p.evaluate(() => ['la de la esquina', 'Cambio VPN tablero', 'tab T1', 'puesta a tierra T1', 'jabalina col 3', 'acometida', 'zanja frente', 'col 9', 'Medidor'].map((t) => { const x = window.__nom191.reconocer(t, t === 'col 9' ? 'p1' : 'p3'); return [t, x.cat, x.num, x.conf, x.nombre, x.noExiste]; }));
    const m = (t) => o.find((x) => x[0] === t);
    c(m('la de la esquina')[3] === 0 && m('la de la esquina')[4] === 'la de la esquina', '«la de la esquina» no se reconoce: queda tal cual');
    c(m('Cambio VPN tablero')[1] === 'tablero' && m('Cambio VPN tablero')[4] === 'Cambio VPN tablero', '«Cambio VPN tablero» → tablero, con el nombre como lo escribió · ' + m('Cambio VPN tablero')[4]);
    c(m('tab T1')[2] === 'Tablero T1', '«tab T1» → Tablero T1');
    c(m('puesta a tierra T1')[1] === 'pat' && m('puesta a tierra T1')[2] === 'PAT T1', '«puesta a tierra T1» → PAT T1');
    c(m('jabalina col 3')[1] === 'pat' && m('jabalina col 3')[2] === 'T1 · C1 · Col 3', '«jabalina col 3» → PAT de la T1 · C1 · Col 3');
    c(m('acometida')[2] === 'Acometida' && m('zanja frente')[1] === 'zanja' && m('zanja frente')[4] === 'zanja frente', '«acometida» → Acometida, «zanja frente» → zanja con el nombre como lo escribió');
    c(m('col 9')[3] === 0 && /no está en el plano/.test(m('col 9')[5]), 'Col 9 no está en el plano: no se inventa · ' + m('col 9')[5]);
    c(m('Medidor')[3] === 0, '«Medidor» queda tal cual');
    await A.ctx.close();
  }
  if (process.env.SOLO === '0') { await browser.close(); process.exit(c.fin() ? 1 : 0); }
  // ================================================================= 1) cámara de la oficina
  if (SOLO(1)) {
    const A = await sesion('admin'); const p = A.page;
    await camB(A);
    const b0 = await barra(p);
    c(b0 && b0.esc && b0.gal && b0.fila === 'none' && b0.min >= 40, 'oficina: la cámara tiene «Nombre de la foto · ✎ Escribir», nombres rápidos y «🖼 Galería» (la fila de antes escondida) · ' + JSON.stringify(b0));
    await foto(p, '1_cam_oficina');
    const rec = await escribir(p, 'Cambio VPN tablero');
    c(/Tablero/.test(rec), 'al escribir dice lo que entiende · ' + rec);
    await foto(p, '1_hoja_nombre');
    await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(500);
    const b1 = await barra(p);
    c(b1.nom === 'Tablero · Cambio VPN' || /Cambio VPN/.test(b1.nom), 'la barra muestra el nombre escrito · ' + b1.nom);
    c(await disparar(A), 'la foto sale');
    await p.waitForTimeout(800);
    let f = await p.evaluate(() => Object.values(window.__stubDB().fotosObra || {}).filter((x) => /Cambio VPN/.test(x.num)));
    c(f.length === 1 && f[0].cat === 'tablero' && f[0].plazaId === 'p1', 'la foto queda con el nombre escrito · ' + JSON.stringify(f.map((x) => [x.cat, x.num, x.plazaId])));
    c(await disparar(A), 'la siguiente también'); await p.waitForTimeout(600);
    f = await p.evaluate(() => Object.values(window.__stubDB().fotosObra || {}).filter((x) => /Cambio VPN/.test(x.num)));
    c(f.length === 2, 'el nombre sigue para la próxima foto (2)');
    await escribir(p, 'col 4 vinculo'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(400);
    c(await disparar(A), 'foto «col 4 vinculo»'); await p.waitForTimeout(600); if (process.env.DBG) console.log(await p.evaluate(() => Object.values(window.__stubDB().fotosObra).map((x) => x.cat + '/' + x.num + '/' + x.k)));
    f = await fotosObra(p, 'Col 4 · vinculo');
    c(f.length === 1 && f[0].cat === 'columna', '«col 4 vinculo» → «Col 4 · vinculo» (columna) · ' + JSON.stringify(f));
    // chip rápido
    const ch = await p.evaluate(() => [...document.querySelectorAll('#nmBar [data-nmq]')].map((x) => x.dataset.nmq));
    const t1 = ch.find((x) => /^Tablero/.test(x));
    await toque(p, '#nmBar [data-nmq="' + t1 + '"]'); await p.waitForTimeout(400);
    c((await barra(p)).nom === t1, 'tocar un nombre rápido lo elige · ' + t1);
    // ‹ › vuelve a lo de la cámara
    await toque(p, '#nmBar [data-nmc="next"]'); await p.waitForTimeout(700);
    const b2 = await barra(p);
    c(b2.nom !== t1 && !/sigue para las/.test(b2.sub), '‹ › deja el nombre escrito y pasa como antes · ' + b2.nom);
    // 5 seguidas
    const k0 = await cuantas(p), t0 = Date.now();
    for (let i = 0; i < 5; i++) { await toque(p, '#emaCam [data-ec="disparar"]'); await p.waitForTimeout(700); }
    const ok5 = await A.esperar((k) => Object.values(window.__stubDB().fotosObra || {}).length >= k + 5, k0, 30000);
    c(ok5, '5 fotos seguidas (tic, tic, tic): las 5 guardadas en ' + Math.round((Date.now() - t0) / 1000) + ' s');
    c(await sinScroll(p), 'sin scroll de costado');
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
  }
  const ot = (p) => p.evaluate(() => JSON.parse(JSON.stringify(ordenesTrabajo.find((x) => x.id === 'ot165') || {})));
  const campoF = (o) => Object.entries((o.campo || {}).fotos || {}).filter(([, f]) => f && !f.borrada).map(([id, f]) => Object.assign({ id }, f));
  const modoObra = async (A, iniciar) => {
    const p = A.page; await p.evaluate(() => window.__cuadrillaDia.ir('obra')); await p.waitForTimeout(2500);
    await p.tap('#cdApp [data-cd="boton"]'); await p.waitForTimeout(900);
    if (iniciar) await p.tap('#viOv [data-vi="iniciar"]').catch(() => { });
    else if (!(await p.$('#emaCam')) && (await p.$('#cdApp [data-cd="boton"]'))) await p.tap('#cdApp [data-cd="boton"]').catch(() => { });
    await A.camLista(); await A.esperar(() => !!document.getElementById('nmBar'), null, 15000); await p.waitForTimeout(1200);
  };
  // ================================================================= 2) cámara de la cuadrilla (Modo obra y C)
  if (SOLO(2)) {
    for (const modo of ['obra', 'c']) {
      const A = await sesion('juan', modo === 'obra' ? { v165: false, v166: false } : {}, true); const p = A.page;
      await modoObra(A, modo === 'c');
      const b0 = await barra(p);
      c(b0 && b0.esc && b0.gal && b0.fila === 'none', modo + ': la cámara de la cuadrilla tiene «✎ Escribir» y «🖼 Galería» · ' + JSON.stringify([b0 && b0.nom, b0 && b0.chips]));
      if (modo === 'obra') await foto(p, '2_cam_cuadrilla');
      await escribir(p, 'columna 7'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(500);
      c((await barra(p)).nom === 'Col 7', modo + ': «columna 7» → Col 7');
      const n0 = campoF(await ot(p)).length;
      await toque(p, '#emaCam [data-ec="disparar"]');
      const ok = await A.esperar((n0) => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return Object.values(((o && o.campo) || {}).fotos || {}).filter((f) => f && f.num === 'Col 7' && f.k === 'excavacion').length > 0; }, n0, 25000);
      const o = await ot(p);
      c(ok, modo + ': la foto «Col 7» cuenta para el pozo (campo.fotos k=excavacion, num=Col 7)');
      const po = ((o.campo || {}).pasosObra || {}).excavacion || {};
      c(Object.values(po).some((x) => x && x.num === 'Col 7'), modo + ': el tiempo de la Col 7 (pasosObra) sigue andando');
      if (modo === 'obra') {
        await p.waitForTimeout(800);
        if (!(await p.$('#emaCam'))) { await p.evaluate(() => { const b = document.querySelector('#cdApp [data-cd="boton"]'); b && b.click(); }); await A.camLista(); await A.esperar(() => !!document.getElementById('nmBar'), null, 15000); await p.waitForTimeout(800); }
        await escribir(p, 'la de la esquina'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(500);
        await toque(p, '#emaCam [data-ec="disparar"]');
        const ok2 = await A.esperar(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return Object.values(((o && o.campo) || {}).fotos || {}).some((f) => f && f.num === 'la de la esquina'); }, null, 25000);
        const f2 = campoF(await ot(p)).find((f) => f.num === 'la de la esquina');
        c(ok2 && f2 && !f2.k && f2.kx === 'excavacion', 'obra: «la de la esquina» va suelta pero de la tarea (kx=excavacion), sin inventar columna · ' + JSON.stringify(f2 && { k: f2.k, kx: f2.kx, cat: f2.cat }));
        const vt = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return window.__verifOt ? window.__verifOt.verifTarea(o, 'excavacion') : null; });
        c(vt && !/la de la esquina/.test(JSON.stringify(vt.si || vt.hechas || '')), 'obra: la verificación no la cuenta como columna');
      }
      c(errsJs(A).length === 0, modo + ': sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
      await A.ctx.close();
    }
  }
  // ================================================================= 3) 🖼 Galería
  if (SOLO(3)) {
    const A = await sesion('juan', { v165: false, v166: false }, true); const p = A.page;
    await p.evaluate(() => window.__mtVista && 0); await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    const hay = await p.evaluate(() => document.querySelectorAll('#mtApp .nm-tf [data-nm191="galeria"]').length);
    c(hay > 0, 'Mis tareas: cada tarea tiene «📷 Sacar» y «🖼 Galería» (' + hay + ')');
    const fs1 = [jpegExif('2026:12:05 09:40:00', -31.42715, -64.18893), jpegExif('2026:12:05 09:41:00', -31.42716, -64.18894), fs.readFileSync(__dirname + '/foto.jpg')];
    const [ch] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => { const b = document.querySelector('#mtApp .mt-tarea[data-k="excavacion"] [data-nm191="galeria"]') || document.querySelector('#mtApp [data-nm191="galeria"]'); b.click(); })]);
    await ch.setFiles(fs1.map((b, i) => ({ name: 'IMG_' + i + '.jpg', mimeType: 'image/jpeg', buffer: b })));
    await A.esperar(() => !!document.querySelector('#ngOv .ng-f'), null, 8000); await p.waitForTimeout(800);
    const g0 = await p.evaluate(() => ({ n: document.querySelectorAll('#ngOv .ng-f').length, txt: document.getElementById('ngOv').textContent.replace(/\s+/g, ' '), rol: document.getElementById('ngOv').getAttribute('role'), x: !!document.querySelector('#ngOv [aria-label="Cerrar"]') }));
    c(g0.n === 3 && g0.rol === 'dialog' && g0.x && /logo, obra, nombre/.test(g0.txt) && /sacada/.test(g0.txt) && /con lugar/.test(g0.txt), 'la hoja muestra las 3 fotos, la marca que se les pone, la fecha y el lugar del EXIF · ' + g0.txt.slice(0, 160));
    await toque(p, '#ngOv [data-ng="comun"]'); await p.waitForSelector('#nmOv #nmIn'); await p.fill('#nmIn', 'col 6'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(400);
    await toque(p, '#ngOv [data-ngi="2"]'); await p.waitForSelector('#nmOv #nmIn'); await p.fill('#nmIn', 'Medidor nuevo'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(400);
    await foto(p, '3_galeria');
    const tx3 = await p.evaluate(() => document.getElementById('ngOv').textContent.replace(/\s+/g, ' '));
    c(/col 6/.test(tx3) && /Medidor nuevo/.test(tx3) && /Agregar las 3 fotos/.test(tx3), 'nombre para todas + ✎ de una · ' + tx3.slice(0, 140));
    const k0 = await cuantas(p);
    await toque(p, '#ngOv [data-ng="agregar"]');
    const ok = await A.esperar((k) => Object.values(window.__stubDB().fotosObra || {}).length >= k + 3, k0, 40000);
    await p.waitForTimeout(1500);
    const nv = await p.evaluate(() => Object.values(window.__stubDB().fotosObra).filter((f) => f.origen === 'galeria').map((f) => ({ num: f.num, k: f.k, cat: f.cat, lat: f.lat, sello: !!f.sello, por: f.por, otId: f.otId })));
    c(ok && nv.length === 3 && nv.every((f) => f.sello && f.por === 'Juan Pérez' && f.otId === 'ot165'), 'las 3 agregadas con la marca (sello) y quién las agrega · ' + JSON.stringify(nv));
    c(nv.filter((f) => f.num === 'Col 6' && f.k === 'excavacion').length === 2, 'las 2 «col 6» van a la Col 6 del pozo');
    c(nv.some((f) => f.num === 'Medidor nuevo' && !f.k), '«Medidor nuevo» va suelta de la tarea');
    c(nv.filter((f) => f.lat && Math.abs(f.lat + 31.42715) < 0.00005).length === 2, 'el lugar del EXIF va en la ficha (las 2 que lo tenían)');
    const o = await ot(p); const cf = campoF(o).filter((f) => f.gal191);
    c(cf.length === 3 && cf.some((f) => f.kx === 'excavacion' && f.otra171), 'las 3 en la orden (campo.fotos), la suelta con kx de la tarea · ' + cf.map((f) => f.num + '/' + (f.k || 'kx:' + f.kx)).join(', '));
    const dlg = await p.evaluate(() => document.getElementById('ngOv').textContent);
    c(/✓ 3 fotos agregadas/.test(dlg), 'dice «✓ 3 fotos agregadas»');
    await toque(p, '#ngOv [data-ng="x"]'); await p.waitForTimeout(1200);
    const cnt = await p.evaluate(() => (document.querySelector('#mtApp .mt-tarea[data-k="excavacion"] .nm-tf-cab span') || {}).textContent || '');
    c(/3 fotos/.test(cnt), 'la tarea dice «3 fotos» · ' + cnt);
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
    // sin señal: la oficina desde el legajo, una foto queda en el celu
    const B = await sesion('admin'); const q = B.page;
    await q.evaluate(() => window.abrirLegajo('p1')); await q.waitForTimeout(2500);
    const [ch2] = await Promise.all([q.waitForEvent('filechooser'), q.evaluate(() => document.getElementById('lgArchivo').click())]);
    await ch2.setFiles([{ name: 'a.jpg', mimeType: 'image/jpeg', buffer: fs.readFileSync(__dirname + '/foto.jpg') }]);
    await B.esperar(() => !!document.querySelector('#ngOv .ng-f'), null, 8000);
    const hl = await q.evaluate(() => document.getElementById('ngOv').textContent.replace(/\s+/g, ' '));
    c(/1 foto/.test(hl) && /LOS ÁLAMOS|Los Álamos/i.test(hl), 'legajo: «Elegir o sacar fotos» pasa por la misma hoja · ' + hl.slice(0, 80));
    await toque(q, '#ngOv [data-ng="comun"]'); await q.waitForSelector('#nmOv #nmIn'); await q.fill('#nmIn', 'Antes de empezar'); await toque(q, '#nmOv [data-nm="usar"]'); await q.waitForTimeout(300);
    await q.evaluate(() => { window.__stubSinRed = true; });
    await toque(q, '#ngOv [data-ng="agregar"]'); await q.waitForTimeout(6000);
    const sr = await q.evaluate(() => ({ txt: document.getElementById('ngOv').textContent, band: window.__fotoBandeja ? window.__fotoBandeja.cantidad() : -1 }));
    c(/agregada|celu/.test(sr.txt), 'sin señal: no se pierde (queda en el celu) · ' + sr.txt.replace(/\s+/g, ' ').slice(-90) + ' · bandeja ' + JSON.stringify(sr.band));
    await q.evaluate(() => { window.__stubSinRed = false; });
    await B.ctx.close();
  }
  // ================================================================= 4) cambiar el nombre de una foto ya sacada
  if (SOLO(4)) {
    const A = await sesion('admin'); const p = A.page;
    await p.evaluate(() => window.abrirLegajo('p1')); await p.waitForTimeout(2500);
    await p.evaluate(() => { localStorage.setItem('ema.lg.fotos191', 'dia'); }); await p.evaluate(() => window.__lgFotosPintar && window.__lgFotosPintar());
    await p.evaluate(() => { const b = document.querySelector('#lgFotos [data-lgfoto="fv6"]'); b.click(); }); await p.waitForTimeout(1500);
    const vb = await p.evaluate(() => { const b = document.querySelector('[data-gp="nom191"]'); return b ? { hid: b.hidden, txt: b.textContent } : null; });
    c(vb && !vb.hid, 'visor: «✎ Nombre» a la vista · ' + JSON.stringify(vb));
    await foto(p, '4_visor');
    await p.evaluate(() => document.querySelector('[data-gp="nom191"]').click()); await p.waitForSelector('#nmOv #nmIn');
    const v0 = await p.inputValue('#nmIn'); c(v0 === 'Medidor', 'la hoja trae el nombre de ahora · ' + v0);
    await p.fill('#nmIn', 'col 5'); await p.evaluate(() => document.querySelector('#nmOv [data-nm="usar"]').click());
    const ok = await A.esperar(() => { const f = window.__stubDB().fotosObra.fv6; return f && f.num === 'Col 5'; }, null, 10000);
    const f = await p.evaluate(() => window.__stubDB().fotosObra.fv6);
    c(ok && f.cat === 'columna' && f.movidaDe && f.movidaDe.num === 'Medidor', 'la ficha queda «Col 5» (columna) con de dónde venía (v152) · ' + JSON.stringify({ num: f.num, cat: f.cat, de: f.movidaDe && f.movidaDe.num }));
    const aud = await p.evaluate(() => Object.values(window.__stubDB().auditoria || {}).some((a) => a.accion === 'foto_mover'));
    c(aud, 'queda en la auditoría (foto_mover)');
    await A.ctx.close();
    // la cuadrilla: solo las suyas de su orden abierta
    const B = await sesion('juan', { v165: false, v166: false }, true); const q = B.page;
    await q.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); o.campo.fotos = o.campo.fotos || {}; }); 
    const pv = await q.evaluate(() => [window.__nom191.puedeRenombrar('fv6'), window.__nom191.puedeRenombrar('fv1')]);
    c(!pv[0] && !pv[1], 'la cuadrilla no cambia el nombre de fotos que no son de su orden abierta');
    await B.ctx.close();
  }
  // ================================================================= 5) Mis tareas: al menos 1 foto
  if (SOLO(5)) {
    const A = await sesion('juan', { v165: false, v166: false }, true); const p = A.page;
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const b = document.querySelector('#mtApp .mt-tarea [data-mtcir].nm-tn-c') && [...document.querySelectorAll('#mtApp .mt-tarea.mtc-on .nm-tn-c')].find((x) => /Zanj/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(600);
    const t0 = await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea[data-k="zanjeo"]') || document.querySelector('#mtApp .mt-tarea[data-k]'); return t ? { k: t.dataset.k, cab: (t.querySelector('.nm-tf-cab') || {}).textContent || '', ay: !!t.querySelector('.nm-ideas'), viejo: !!t.querySelector('details.nm-ay'), sacar: (t.querySelector('[data-nm191="sacar"]') || {}).textContent || '', gal: !!t.querySelector('.nm-gal[data-nm191="galeria"]'), h: Math.round(((t.querySelector('[data-nm191="sacar"]') || { getBoundingClientRect: () => ({}) }).getBoundingClientRect().height) || 0) } : null; });
    c(t0 && /sin fotos/.test(t0.cab) && !/falta/.test(t0.cab) && t0.ay && !t0.viejo, 'la tarea sin fotos dice «sin fotos» (sin mínimo) y las ideas van en una línea «💡 Ideas» · ' + JSON.stringify(t0));
    c(t0 && /Sacar fotos/.test(t0.sacar) && t0.gal && t0.h >= 44, 'diseño A: «📷 Sacar fotos» grande y 🖼 al lado');
    await foto(p, '5_tarea', '#mtApp .mt-tarea.mtc-on .nm-tf');
    const r = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); const ts = window.__mtAPI.tareas(o); const ex = ts.find((x) => x.k === 'excavacion'); const z = ts.find((x) => x.k === 'zanjeo'); return [window.mtFotosFaltan(o, z, {}, []), window.mtFotosFaltan(o, ex, {}, [])]; });
    c(r[0] === 0, 'con 0 fotos no pide nada: sin mínimo (mtFotosFaltan = 0)');
    // una foto suelta de la zanja (de la tarea, sin toma) → ya no falta nada
    await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); window.__mtAPI.guardar(o, { 'campo.fotos.fz1': { por: 'Juan Pérez', ts: Date.now(), cat: 'zanja', num: 'Zanja frente', mini: '', otra171: 1, kx: 'zanjeo' } }); });
    await p.waitForTimeout(1500);
    const r2 = await p.evaluate(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); const z = window.__mtAPI.tareas(o).find((x) => x.k === 'zanjeo'); return window.mtFotosFaltan(o, z, {}, window.__mtAPI.fotos(o, 'zanjeo')); });
    c(r2 === 0, 'con 1 foto (cualquiera, con el nombre que sea) no pide más');
    const cab = await p.evaluate(() => (document.querySelector('#mtApp .mt-tarea[data-k="zanjeo"] .nm-tf-cab') || {}).textContent || '');
    c(/1 foto/.test(cab), 'la tarea dice «1 foto» · ' + cab);
    const tira = await p.evaluate(() => [...document.querySelectorAll('#mtApp .mt-tarea[data-k="zanjeo"] .nm-tira figure figcaption')].map((x) => x.textContent));
    c(tira.indexOf('Zanja frente') >= 0, 'la foto aparece en la tira con su nombre · ' + JSON.stringify(tira));
    // «📷 Sacar» abre la hoja del nombre y después la cámara
    await p.evaluate(() => { const b = document.querySelector('#mtApp .mt-tarea[data-k="zanjeo"] [data-nm191="sacar"]'); b && b.click(); });
    const hs = await A.esperar(() => !!document.getElementById('nmIn'), null, 5000);
    c(hs, '«📷 Sacar» pide el nombre (libre)');
    await p.fill('#nmIn', 'Cinta de peligro'); await p.evaluate(() => document.querySelector('#nmOv [data-nm="usar"]').click());
    const cam = await A.esperar(() => !!document.getElementById('emaCam'), null, 8000);
    c(cam, '… y abre la cámara');
    if (cam) { await A.camLista(); await p.waitForTimeout(800); await toque(p, '#emaCam [data-ec="disparar"]'); }
    const ok = await A.esperar(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return Object.values(((o && o.campo) || {}).fotos || {}).some((f) => f && f.num === 'Cinta de peligro' && f.kx === 'zanjeo'); }, null, 25000);
    c(ok, 'la foto «Cinta de peligro» queda en la tarea de la zanja');
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
  }
  // ================================================================= 8) pasar de tarea con los nombres + ‹ ›, Galería y la barra sin Pañol
  if (SOLO(8)) {
    const A = await sesion('juan', { v165: false, v166: false }, true); const p = A.page;
    const nav = await p.evaluate(() => [...document.querySelectorAll('#navN1 [data-n1]')].map((b) => b.dataset.n1));
    c(nav.join(',') === 'hoy,camara,puntos,galeria,perfil', 'la barra de la cuadrilla: Hoy · Cámara · Puntos · Galería · Perfil (sin Pañol) · ' + nav.join(','));
    const menu = await p.evaluate(() => { const m = document.querySelector('#menuLista .menu-item[data-vista="stock"]'); return m ? getComputedStyle(m).display : 'none'; });
    c(menu === 'none', 'el menú no muestra el Pañol');
    await p.evaluate(() => window.mostrarVista('mistareas')); await p.waitForTimeout(2500);
    const f0 = await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea.mtc-on'); if (!t) return null; const ch = [...t.querySelectorAll('.nm-tn .nm-tn-c')]; return { n: ch.length, on: ch.findIndex((x) => x.classList.contains('on')), txt: ch.map((x) => x.textContent.trim()), k: t.dataset.k, cnt: (t.querySelector('.nm-tn-cnt') || {}).textContent || '', dots: !!t.querySelector('.mtc-dots'), arr: t.querySelectorAll('.mtc-arr').length }; });
    c(f0 && f0.n >= 2 && f0.on >= 0 && !f0.dots && f0.arr === 2 && /TAREA \d+ DE \d+/.test(f0.cnt), 'arriba los nombres de las tareas con ‹ › · ' + JSON.stringify(f0));
    await foto(p, '8_tareas', '#mtApp .mt-tarea.mtc-on');
    await toque(p, '#mtApp .mt-tarea.mtc-on .mtc-arr[data-mtc="1"]'); await p.waitForTimeout(1200);
    const f1 = await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea.mtc-on'); const ch = [...t.querySelectorAll('.nm-tn .nm-tn-c')]; const f = t.querySelector('.nm-tn'), c = t.querySelector('.nm-tn-c.on'); const r = f.getBoundingClientRect(), q = c.getBoundingClientRect(); return { k: t.dataset.k, on: ch.findIndex((x) => x.classList.contains('on')), visible: q.left >= r.left - 1 && q.right <= r.right + 1, d: [f.scrollLeft, f.clientWidth, c.offsetLeft, c.offsetWidth, f.dataset.nmc, f.dataset.nmtn, Math.round(q.left), Math.round(r.left)], sc: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    c(f1.k !== f0.k && f1.on === f0.on + 1 && f1.visible && f1.sc, '› pasa a la siguiente y su nombre queda a la vista · ' + JSON.stringify(f1));
    await p.evaluate(() => { const t = document.querySelector('#mtApp .mt-tarea.mtc-on'); t.querySelector('.nm-tn-c[data-mtcir="0"]').click(); }); await p.waitForTimeout(600);
    const k2 = await p.evaluate(() => document.querySelector('#mtApp .mt-tarea.mtc-on').dataset.k);
    c(k2 === f0.k, 'tocar un nombre va directo a esa tarea');
    // Galería
    await toque(p, '#navN1 [data-n1="galeria"]');
    const g = await A.esperar(() => !!document.querySelector('#g191Ov .g9-alb'), null, 8000);
    const gl = await p.evaluate(() => ({ alb: [...document.querySelectorAll('#g191Ov .g9-alb .g9-nom')].map((x) => x.textContent), hoy: !!document.querySelector('#g191Ov .g9-alb .g9-hoy'), bar: document.body.classList.contains('n1-on'), on: !!document.querySelector('#navN1 [data-n1="galeria"].on'), hoyOn: !!document.querySelector('#navN1 [data-n1="hoy"].on'), sc: document.documentElement.scrollWidth <= innerWidth + 1 }));
    c(g && gl.alb.length >= 1 && gl.hoy && gl.bar && gl.on && !gl.hoyOn && gl.sc, 'Galería: un álbum por obra, la de hoy con «HOY», la barra a la vista con Galería marcada · ' + JSON.stringify(gl));
    await foto(p, '8_galeria');
    await p.evaluate(() => document.querySelector('#g191Ov .g9-alb').click());
    const al = await A.esperar(() => !!document.querySelector('#g191Ov .g9-tabs') && !document.querySelector('#g191Ov .g9-nada'), null, 10000);
    const ad = await p.evaluate(() => ({ tit: (document.querySelector('#g191Ov .g9-cab2 h2') || {}).textContent, gr: [...document.querySelectorAll('#g191Ov .g9-grc b')].map((x) => x.textContent), n: document.querySelectorAll('#g191Ov .g9-f').length }));
    c(al && ad.n >= 1, 'adentro del álbum, las fotos por columna · ' + JSON.stringify(ad));
    await foto(p, '8_album');
    await p.evaluate(() => document.querySelector('#g191Ov [data-g191t="dia"]').click()); await p.waitForTimeout(400);
    const dia = await p.evaluate(() => [...document.querySelectorAll('#g191Ov .g9-grc b')].map((x) => x.textContent));
    c(dia.length >= 1, 'Por día · ' + JSON.stringify(dia));
    await p.evaluate(() => document.querySelector('#g191Ov .g9-f').click());
    const vis = await A.esperar(() => window.emaGaleria && window.emaGaleria.abierta(), null, 5000);
    c(vis, 'tocar una foto la abre grande');
    await p.evaluate(() => window.emaGaleria.cerrar()); await p.waitForTimeout(300);
    await p.goBack().catch(() => { }); await p.waitForTimeout(500);
    const atras = await p.evaluate(() => ({ ov: !!document.getElementById('g191Ov'), lista: !!document.querySelector('#g191Ov .g9-busca') }));
    c(atras.ov && atras.lista, '«atrás» vuelve de la obra a la lista de álbumes · ' + JSON.stringify(atras));
    await toque(p, '#navN1 [data-n1="hoy"]'); await p.waitForTimeout(500);
    c(!(await p.evaluate(() => !!document.getElementById('g191Ov'))), 'tocar «Hoy» cierra la galería');
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
    // la oficina sigue con su barra y el pañol
    const B = await sesion('admin', {}, true); const q = B.page;
    const nb = await q.evaluate(() => [...document.querySelectorAll('#navN1 [data-n1]')].map((b) => b.dataset.n1));
    c(nb.indexOf('panol') >= 0 && nb.indexOf('galeria') < 0, 'la oficina sigue con Pañol · ' + nb.join(','));
    await B.ctx.close();
  }
  // ================================================================= 9) los puntos de la cuadrilla: Inicio y barra
  if (SOLO(9)) {
    const A = await sesion('juan', { v165: false, v166: false, v154: true, pisoReal: true, datos: datos154() }, true); const p = A.page;
    await p.evaluate(() => window.__cuadrillaDia && window.__cuadrillaDia.ir('hoy')); await p.waitForTimeout(1500);
    const esp = await p.evaluate(() => { const Q = window.__quincenas; const q = Q.qInfo(Q.qDe(fechaAISO(new Date()))); const pe = (Q.calcular(q.desde, q.hasta).personas || []).find((x) => /juan p/i.test(x.nombre)); return { apr: pe ? pe.pts : 0, d: window.__pt191.datos(false) }; });
    const ini = await p.evaluate(() => { const c = document.querySelector('#cdApp .pt9-card'); return c ? { big: c.querySelector('.pt9-big').textContent, dias: [...c.querySelectorAll('.pt9-dia b')].map((x) => x.textContent), primero: c === document.querySelector('#cdApp .cd-cu').firstElementChild } : null; });
    c(ini && ini.primero && /pts/.test(ini.big), 'el Inicio «Hoy» arranca con «Tus puntos» · ' + JSON.stringify(ini));
    c(esp.d && Math.abs(esp.d.tA - esp.apr) < 0.05, 'lo aprobado es lo mismo que cuenta Producción (' + esp.apr + ' = ' + (esp.d && esp.d.tA) + ')');
    c(ini && ini.dias.length >= 1, 'abajo, los últimos días con su obra · ' + JSON.stringify(ini && ini.dias));
    await foto(p, '9_inicio', '#cdApp .pt9-card');
    await toque(p, '#navN1 [data-n1="puntos"]');
    const ok = await A.esperar(() => !!document.querySelector('#pt191Ov .pt9-ob'), null, 8000);
    const li = await p.evaluate(() => ({ obras: [...document.querySelectorAll('#pt191Ov .pt9-ob .pt9-obh b')].map((x) => x.textContent), on: !!document.querySelector('#navN1 [data-n1="puntos"].on'), hoyOn: !!document.querySelector('#navN1 [data-n1="hoy"].on'), sc: document.documentElement.scrollWidth <= innerWidth + 1 }));
    c(ok && li.obras.some((x) => /LOS PINOS/i.test(x)) && li.on && !li.hoyOn && li.sc, '«Puntos» en la barra: por obra · ' + JSON.stringify(li));
    await foto(p, '9_puntos');
    await p.evaluate(() => [...document.querySelectorAll('#pt191Ov .pt9-ob')].find((x) => /LOS PINOS/i.test(x.textContent)).click()); await p.waitForTimeout(500);
    const de = await p.evaluate(() => [...document.querySelectorAll('#pt191Ov .pt9-ta')].map((x) => x.innerText.replace(/\s+/g, ' ')));
    c(de.some((x) => /Zanjeo troncal/.test(x) && /hiciste 20 de 30/.test(x) && /aprobado/.test(x) && /\b8\b/.test(x)), 'cada tarea con la cuenta: «Zanjeo troncal … hiciste 20 de 30 → 8 · ✓ aprobado» · ' + JSON.stringify(de.slice(0, 3)));
    c(de.every((x) => !/\$/.test(x)), 'sin plata');
    c(await p.evaluate(() => !!document.querySelector('#pt191Ov [data-pt191="reclamo"]')), '«¿Te falta algo? Avisale a la oficina»');
    await foto(p, '9_obra');
    await p.evaluate(() => document.querySelector('#pt191Ov [data-pt191q]') ? null : document.querySelector('#pt191Ov [data-pt191="volver"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#pt191Ov [data-pt191q="1"]').click()); await p.waitForTimeout(400);
    c(await p.evaluate(() => /anterior/i.test((document.querySelector('#pt191Ov .subtab.activo') || {}).textContent || '')), 'la quincena anterior');
    await toque(p, '#navN1 [data-n1="galeria"]'); await p.waitForTimeout(500);
    const gc = await p.evaluate(() => ({ pt: !!document.getElementById('pt191Ov'), g: !!document.getElementById('g191Ov'), est: window.__pt191.estado(), ga: window.__gal191.estado(), nav: [...document.querySelectorAll('#navN1 [data-n1]')].map((b) => b.dataset.n1 + (b.classList.contains('on') ? '*' : '')).join(',') })); c(!gc.pt && gc.g, 'Galería cierra los puntos · ' + JSON.stringify(gc));
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
  }
  // ================================================================= 6) legajo ordenado
  if (SOLO(6)) {
    const A = await sesion('admin'); const p = A.page;
    await p.evaluate(() => { localStorage.removeItem('ema.lg.fotos191'); }); await p.evaluate(() => window.abrirLegajo('p1')); await p.waitForTimeout(3000);
    await p.evaluate(() => window.__lgFotosPintar && window.__lgFotosPintar()); await p.waitForTimeout(400);
    const L = await p.evaluate(() => ({ ids4: [...document.querySelectorAll('#lgFotos [data-nmlgg="c|col 4"] + .nm-lgs [data-lgfoto]')].map((x) => x.dataset.lgfoto), tabs: [...document.querySelectorAll('#lgFotos [data-nmlg]')].map((x) => x.textContent + (x.classList.contains('activo') ? '*' : '')), g: [...document.querySelectorAll('#lgFotos .nm-lgg')].map((x) => [x.querySelector('.nm-lggh b').textContent, x.querySelectorAll('[data-lgfoto]').length]), av: (document.querySelector('#lgFotos .nm-lgav') || {}).textContent || '', malo: [...document.querySelectorAll('#lgFotos .nm-malo[data-lgfoto]')].map((x) => x.dataset.lgfoto) }));
    c(L.tabs.join('|') === 'Por columna*|Por tarea|Por día', 'pestañas Por columna · Por tarea · Por día · ' + L.tabs.join('|'));
    const g4 = L.g.find((x) => x[0] === 'Col 4');
    c(g4 && ['fv1', 'fv2', 'fv3'].every((x) => L.ids4.indexOf(x) >= 0), '«Col 4», «T1 · C1 · Col 4» y la luminaria «4» van juntas en «Col 4» (con las de las órdenes viejas) · ' + JSON.stringify(L.g));
    c(L.g.some((x) => x[0] === 'Tablero') && L.g.some((x) => x[0] === 'Otras de la obra'), 'Tablero y «Otras de la obra»');
    c(/no se reconoce/.test(L.av) && /la de la esquina/.test(L.av) && L.malo.indexOf('fv5') >= 0, 'la de nombre que no se reconoce, en naranja con el aviso · ' + L.av);
    await foto(p, '6_legajo_columna', '#lgFotosSec');
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlgg="c|col 4"]').click()); await p.waitForTimeout(400);
    const D = await p.evaluate(() => ({ tit: (document.querySelector('#lgFotos .nm-lgd h4') || {}).textContent || '', filas: [...document.querySelectorAll('#lgFotos .nm-lgr')].map((x) => x.querySelector('.nm-lgtx').textContent.replace(/\s+/g, ' ')), ren: document.querySelectorAll('#lgFotos [data-nmren]').length }));
    c(/Col 4 · \d fotos/.test(D.tit) && D.filas.length >= 3 && D.ren === D.filas.length && D.filas.some((x) => /^Excavación/.test(x) && /Juan/.test(x)) && D.filas.some((x) => /^Montaje/.test(x) && /Pedro/.test(x)), 'tocar «Col 4»: cada foto con tarea · quién · fecha y ✎ · ' + JSON.stringify(D));
    await foto(p, '6_legajo_col4', '#lgFotosSec');
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlgv]').click()); await p.waitForTimeout(300);
    // elegir fotos sigue andando
    const el = await p.evaluate(() => { const b = document.querySelector('#lgFotosSec [data-fg="elegir"]'); return !!b && !b.disabled; });
    c(el, '«☑ Elegir fotos» sigue');
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlg="tarea"]').click()); await p.waitForTimeout(300);
    const T = await p.evaluate(() => [...document.querySelectorAll('#lgFotos .nm-lggh b')].map((x) => x.textContent));
    c(T.some((x) => /Excavación/.test(x)) && T.some((x) => /Sin tarea/.test(x)), 'Por tarea · ' + T.join(', '));
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlg="dia"]').click()); await p.waitForTimeout(300);
    const Dd = await p.evaluate(() => [...document.querySelectorAll('#lgFotos .nm-lggh b')].map((x) => x.textContent));
    c(Dd.length >= 3, 'Por día · ' + Dd.join(', '));
    // la naranja → Col 5
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlg="col"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmlgg="o|"]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#lgFotos [data-nmren="fv5"]').click()); await p.waitForSelector('#nmOv #nmIn');
    await p.fill('#nmIn', 'Col 5'); await p.evaluate(() => document.querySelector('#nmOv [data-nm="usar"]').click());
    const ok = await A.esperar(() => window.__stubDB().fotosObra.fv5.num === 'Col 5', null, 10000);
    c(ok, 'la naranja → ✎ «Col 5» (por ↔ Mover de la v152)');
    c(await sinScroll(p), 'sin scroll de costado');
    c(errsJs(A).length === 0, 'sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
    await A.ctx.close();
  }
  // ================================================================= 7) __v191No
  if (SOLO(7)) {
    const A = await sesion('admin', { v191: false }); const p = A.page;
    await camB(A).catch(() => { });
    await A.camLista(); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => ({ bar: !!document.getElementById('nmBar'), panel: !!document.getElementById('cbPanel') && getComputedStyle(document.getElementById('cbPanel')).display !== 'none', html: document.documentElement.classList.contains('v191') }));
    c(!r.bar && r.panel && !r.html, '__v191No: la cámara como la v190 (la fila de botones, sin la barra nueva) · ' + JSON.stringify(r));
    await A.ctx.close();
  }
  await browser.close(); process.exit(c.fin() ? 1 : 0);
})();
