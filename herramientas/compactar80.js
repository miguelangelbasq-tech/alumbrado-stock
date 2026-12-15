#!/usr/bin/env node
// compactar80.js — ORIGINAL legible → index.html publicado (CLAUDE.md §4).
// Minifica con esbuild cada <script> y <style> en línea de primer nivel (target chrome80, para los celulares viejos).
// No toca <script src="…"> ni <script type="text/plain"> (asistenteIaCod, proyectistaCod, laminasEMA, html2canvas…):
// esos se escriben a mano compatibles con Chrome 80. El resto del HTML queda igual.
// Uso: node herramientas/compactar80.js ORIGINAL.html index.html
// esbuild: `npm i esbuild` (en cualquier carpeta) y, si no está a mano, ESBUILD=/ruta/a/node_modules/esbuild.
// Rehecho el 06/12/2026 (el de antes se perdió con el contenedor): mismas opciones; probado contra la v188 publicada
// (los módulos con su fuente legible en herramientas/vNNN/ dan exactamente el mismo texto).
'use strict';
const fs = require('fs');
let esbuild;
try { esbuild = require(process.env.ESBUILD || 'esbuild'); } catch (e) { console.error('Falta esbuild: npm i esbuild (o ESBUILD=/ruta/node_modules/esbuild)'); process.exit(2); }

function bloques(h) {   // <script>/<style> de primer nivel, saltando comentarios HTML
  const out = [], re = /<!--|<script\b|<style\b/gi, low = h.toLowerCase();
  let i = 0;
  for (;;) {
    re.lastIndex = i; const m = re.exec(h); if (!m) break;
    if (m[0] === '<!--') { const e = h.indexOf('-->', m.index + 4); i = e < 0 ? h.length : e + 3; continue; }
    const tag = m[0].slice(1).toLowerCase(), oe = h.indexOf('>', m.index), open = h.slice(m.index, oe + 1);
    const ce = low.indexOf('</' + tag, oe + 1); if (ce < 0) throw new Error('sin cierre: ' + open.slice(0, 80));
    const tipo = (open.match(/\btype\s*=\s*["']([^"']*)["']/i) || [])[1] || '';
    // v219: los <script type="text/plain" data-l219> son código que la cuadrilla lee después: se compactan igual que los demás
    const salta = /\bsrc\s*=/i.test(open) || (tag === 'script' && tipo && !/\bdata-l219\b/.test(open) && !/^(text|application)\/(java|ecma)script$|^module$/i.test(tipo));
    out.push({ tag, open, start: oe + 1, end: ce, salta, id: (open.match(/\bid="([^"]*)"/) || [])[1] || '' });
    i = h.indexOf('>', ce) + 1;
  }
  return out;
}

function compactar(h) {
  let out = '', pos = 0, n = 0;
  for (const b of bloques(h)) {
    if (b.salta) continue;
    const cuerpo = h.slice(b.start, b.end);
    if (!cuerpo.trim()) continue;
    let r;
    try { r = esbuild.transformSync(cuerpo, { minify: true, target: 'chrome80', loader: b.tag === 'style' ? 'css' : 'js', charset: 'utf8' }).code.trim(); }
    catch (e) { throw new Error('esbuild en <' + b.tag + (b.id ? ' id="' + b.id + '"' : '') + '>: ' + e.message); }
    if (new RegExp('</' + b.tag, 'i').test(r)) throw new Error('el resultado de <' + b.tag + ' id="' + b.id + '"> tiene </' + b.tag);
    out += h.slice(pos, b.start) + r; pos = b.end; n++;
  }
  return { html: out + h.slice(pos), n };
}

module.exports = { bloques, compactar };
if (require.main === module) {
  const [ent, sal] = process.argv.slice(2);
  if (!ent || !sal) { console.error('Uso: node compactar80.js ORIGINAL.html index.html'); process.exit(1); }
  const { html, n } = compactar(fs.readFileSync(ent, 'utf8'));
  fs.writeFileSync(sal, html);
  console.log('OK', sal, n, 'bloques,', (Buffer.byteLength(html) / 1048576).toFixed(2), 'MB');
}
