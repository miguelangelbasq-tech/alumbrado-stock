"""v214 · la app de la oficina sin tildarse (Ángel 14/12: «en el tablero de OT se está tildando», «la cuadrilla también le
anduvo lenta»): lo escondido no se redibuja con cada cambio de una orden (historial de órdenes y tabla de
etapas), la lista de «Hechas» del Itemizado se arma al abrir Avance (como la cuadrilla desde la v203) y la búsqueda de
obras repetidas (v180) corre solo con Obras a la vista y no se recalcula cada 20 s. Módulo rapido214, bandera __v214No.
Sin reglas nuevas. BASE_SHA = el ORIGINAL 213."""
import sys, os, re, hashlib, datetime
SRC = os.path.dirname(os.path.abspath(__file__))
BASE_SHA = open(os.path.join(SRC, 'BASE_SHA')).read().strip()
args = [a for a in sys.argv[1:] if not a.startswith('--')]
ent, sal = args[0], args[1]
t = open(ent, encoding='utf-8').read()
if '--otra-base' not in sys.argv:
    assert hashlib.sha256(t.encode()).hexdigest() == BASE_SHA, 'no es el ORIGINAL de entrada'
def R(a, b, n=1):
    global t
    c = t.count(a); assert c == n, (a[:90], c); t = t.replace(a, b)
rd = lambda f: open(os.path.join(SRC, f), encoding='utf-8').read()
# --- Itemizado › Hechas: también la oficina la arma recién al abrir Avance (v203 lo hacía solo con la cuadrilla)
R('if (!window.__v203No && document.body && document.body.classList.contains("inicio-crew")) {   // v203: pendiente hasta que se abra',
  'if (!window.__v203No && document.body && (document.body.classList.contains("inicio-crew") || !window.__v214No)) {   // v203: pendiente hasta que se abra · v214: también la oficina')
R('if (!ua.__p3) { ua.__p3 = setInterval(() => { const v = document.getElementById("viewAvance"); if (v && getComputedStyle(v).display !== "none") { clearInterval(ua.__p3); ua.__p3 = 0; ua(); } }, 1500); }',
  'if (!ua.__p3) { ua.__p3 = setInterval(() => { const v = document.getElementById("viewAvance"); if (v && getComputedStyle(v).display !== "none") { clearInterval(ua.__p3); ua.__p3 = 0; ua(); } }, window.__v214No ? 1500 : 400); }')
# --- obras repetidas (v180): las órdenes contadas una vez, el resultado guardado mientras no cambien las obras ni las órdenes
R('''  function peso(o) {
    let p = mem.ordenesTrabajo().filter((t) => t && String(t.plazaId || "") === String(o.id)).length * 3;''',
  '''  function peso(o, C) {
    let p = (C ? C[String(o.id)] || 0 : mem.ordenesTrabajo().filter((t) => t && String(t.plazaId || "") === String(o.id)).length) * 3;''')
R('''    if (cacheDup && cacheDup.f === firma && Date.now() - cacheDup.t < 20000) return cacheDup.r;
    const r = [];''',
  '''    const otsD = mem.ordenesTrabajo(), firma2 = firma + "#" + otsD.length;   // v214: se vuelve a calcular solo si cambió algo
    if (cacheDup && cacheDup.f === firma2 && (!window.__v214No || Date.now() - cacheDup.t < 20000)) return cacheDup.r;
    const C = {}; otsD.forEach((t) => { if (t) { const k = String(t.plazaId || ""); C[k] = (C[k] || 0) + 1; } });
    const r = [];''')
R('      const pa = peso(a), pb = peso(b), dst =', '      const pa = peso(a, C), pb = peso(b, C), dst =')
R('    cacheDup = { f: firma, t: Date.now(), r };', '    cacheDup = { f: firma2, t: Date.now(), r };')
R('''  const nNom = (s) => nk(s).replace(/^(plaza|plazoleta|barrio|b|bo|parque|espacio verde|obra)\\s+/, "").trim();''',
  '''  const nNomC = new Map();   // v214: el nombre normalizado de cada obra se calcula una vez
  const nNom = (s) => { const k = String(s || ""); let v = nNomC.get(k); if (v === undefined) { v = nk(k).replace(/^(plaza|plazoleta|barrio|b|bo|parque|espacio verde|obra)\\s+/, "").trim(); if (nNomC.size > 5000) nNomC.clear(); nNomC.set(k, v); } return v; };''')
R('''  function tarjetaObras() {
    const app = $("obrasApp"); let c = $("cpDupCard");''',
  '''  function tarjetaObras() {
    const app = $("obrasApp"); let c = $("cpDupCard");
    if (!window.__v214No && app && app.offsetParent === null) return;   // v214: solo con Obras a la vista''')
# --- Equipos habituales: el aviso «Propuesta de Ángel sin guardar» no se esconde detrás de «Más info» (v203 lo achicaba)
R('<div class="hint" style="margin-top:3px;">No son fijos: la orden sugerida', '<div class="hint"${B.guardado || window.__v214No ? "" : \' data-ayuda="1"\'} style="margin-top:3px;">No son fijos: la orden sugerida')
R('<style id="qz195Css">', '<script id="rapido214">\n' + rd('rapido214.js') + '</script>\n<style id="qz195Css">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
