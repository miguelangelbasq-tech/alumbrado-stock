// v196 · el nombre de la foto, el que quieran (Ángel 07/12). Juan en Modo obra y cámara C: «Caño roto vereda» y «col 9» (no está en el plano)
//  → la hoja dice «✓ Se guarda con este nombre» (sin ⚠ ni «no está en el plano»), la cámara «nombre libre · se guarda así» (nunca
//  «va a la orden sin tarea» ni «no figura»), la foto se guarda en la orden con ese nombre; «col 7» sigue atándose al pozo;
//  la oficina (cámara de la barra) igual. __v196No = los textos de la v195.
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
  const c = prueba('v196' + (CEL ? ' cel' : '') + (process.env.REGLAS ? ' reglas' : ''));
  const MOD = { crew: true, nav: true, mtNuevo: true, tarjetas: true, ofPasos: true, porPartes: true, https: true, inicio: true, sugerida: true, iaPro: true, obraGps: true, camaraB: true, v145: true, v146: true, v147: true, v150: true, v151: true, v152: true, v153: true, v154: true, v155: true, v156: true, v157: true, v158: true, v159: true, v160: true, v161: true, v163: true, v164: true, v165: true, v166: true, v167: true, v168: true, v169: true, v170: true, v171: true, v172: true, v173: true, v191: true, v195: true, v196: true, reglas: !!process.env.REGLAS, antes: camara };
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
  const ot = (p) => p.evaluate(() => JSON.parse(JSON.stringify(ordenesTrabajo.find((x) => x.id === 'ot165') || {})));
  const campoF = (o) => Object.entries((o.campo || {}).fotos || {}).filter(([, f]) => f && !f.borrada).map(([id, f]) => Object.assign({ id }, f));
  const modoObra = async (A, iniciar) => {
    const p = A.page; await p.evaluate(() => window.__cuadrillaDia.ir('obra')); await p.waitForTimeout(2500);
    await p.tap('#cdApp [data-cd="boton"]'); await p.waitForTimeout(900);
    if (iniciar) await p.tap('#viOv [data-vi="iniciar"]').catch(() => { });
    else if (!(await p.$('#emaCam')) && (await p.$('#cdApp [data-cd="boton"]'))) await p.tap('#cdApp [data-cd="boton"]').catch(() => { });
    await A.camLista(); await A.esperar(() => !!document.getElementById('nmBar'), null, 15000); await p.waitForTimeout(1200);
  };
  const MAL = /sin tarea|no figura|no está en el plano|no est[aá] en la orden|⚠/i;
  const sub = (p) => p.evaluate(() => { const b = document.getElementById('nmBar'); const s = [(b && (b.querySelector('.nm-nt i') || {}).textContent) || '']; document.querySelectorAll('#emaCam .fn-nt small, #emaCam .cb-nt small').forEach((x) => s.push(x.textContent)); return s.join(' | '); });
  if (SOLO(0)) {
    for (const modo of ['obra', 'c']) {
      const A = await sesion('juan', modo === 'obra' ? { v165: false, v166: false } : {}, true); const p = A.page;
      await modoObra(A, modo === 'c');
      for (const nom of ['Caño roto vereda', 'col 9']) {
        const rec = await escribir(p, nom);
        c(/Se guarda con este nombre/.test(rec) && !MAL.test(rec), modo + ': la hoja con «' + nom + '» dice que se guarda así · ' + rec);
        if (modo === 'obra' && nom === 'col 9') await foto(p, '0_hoja_col9');
        await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(600);
        const s = await sub(p);
        c(!MAL.test(s), modo + ': la cámara no dice «sin tarea» ni «no figura» · ' + s);
        const n0 = campoF(await ot(p)).length;
        await toque(p, '#emaCam [data-ec="disparar"]');
        const esp = nom === 'col 9' ? 'Col 9' : nom;
        const ok = await A.esperar((e) => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return Object.values(((o && o.campo) || {}).fotos || {}).some((f) => f && !f.borrada && (f.num === e || f.num === 'col 9')); }, esp, 25000);
        c(ok, modo + ': la foto «' + nom + '» queda guardada en la orden con su nombre');
        if (modo === 'c') { const tt = await p.evaluate(() => [...document.querySelectorAll('#emaCam *')].map((e) => e.children.length ? '' : e.textContent).filter((x) => / guardada · /.test(x)).join(' | ')); c(!tt || /«.*» guardada/.test(tt), 'c: el cartelito dice el nombre tal cual · ' + tt); }
        if (modo === 'obra') { await p.waitForTimeout(900); const t = await p.evaluate(() => document.body.innerText); c(!/Va a la orden sin tarea/.test(t), 'obra: «Foto guardada» sin «Va a la orden sin tarea»'); if (nom === 'col 9') await foto(p, '0_guardada'); if (!(await p.$('#emaCam'))) { await p.evaluate(() => { const b = document.querySelector('#cdApp [data-cd="boton"]'); b && b.click(); }); await A.camLista(); await A.esperar(() => !!document.getElementById('nmBar'), null, 15000); await p.waitForTimeout(1200); } }
      }
      await escribir(p, 'columna 7'); await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(500);
      await toque(p, '#emaCam [data-ec="disparar"]');
      const ok7 = await A.esperar(() => { const o = ordenesTrabajo.find((x) => x.id === 'ot165'); return Object.values(((o && o.campo) || {}).fotos || {}).some((f) => f && f.num === 'Col 7' && f.k === 'excavacion'); }, null, 25000);
      c(ok7, modo + ': «columna 7» sigue contando para el pozo Col 7' + (ok7 ? '' : ' · ' + JSON.stringify(campoF(await ot(p)).map((f) => [f.num, f.k, f.kx]))));
      c(errsJs(A).length === 0, modo + ': sin errores' + (errsJs(A).length ? ': ' + errsJs(A).slice(0, 2).join(' | ') : ''));
      c(await sinScroll(p), modo + ': sin scroll de costado');
      await A.ctx.close();
    }
  }
  if (SOLO(1)) {
    const A = await sesion('admin'); const p = A.page;
    await camB(A);
    const rec = await escribir(p, 'Medidor del vecino');
    c(/Se guarda con este nombre/.test(rec) && !MAL.test(rec), 'oficina: la hoja dice que se guarda así · ' + rec);
    await toque(p, '#nmOv [data-nm="usar"]'); await p.waitForTimeout(600);
    c(!MAL.test(await sub(p)), 'oficina: la cámara sin «sin tarea» · ' + (await sub(p)));
    c(await disparar(A) && (await fotosObra(p, 'Medidor del vecino')).length === 1, 'oficina: la foto «Medidor del vecino» guardada');
    await A.ctx.close();
  }
  if (SOLO(2)) {
    const A = await sesion('juan', { v165: false, v166: false, v196: false }, true); const p = A.page;
    await modoObra(A, false);
    const rec = await escribir(p, 'col 9');
    c(/no está en el plano/.test(rec), '__v196No: la hoja como la v195 · ' + rec);
    await A.ctx.close();
  }
  await browser.close(); process.exit(c.fin() ? 1 : 0);
})();
