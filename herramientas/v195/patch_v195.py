"""v195 · Puntos por quincena por sector (Ángel 07/12/2026: «en producción de personal solo necesito saber la quincena de la
gente de alumbrado o agregamos un filtro: civil, alumbrado, oficina, y saber sus quincenas»). Pestañas por sector arriba de
Por quincena y de Total (las de Personal del equipo v179, de entrada Alumbrado, se recuerda); filtran la pantalla, la planilla,
los recibos y el Excel. Cerrar la quincena sigue cerrando a todos. Módulo qz195. Sin reglas nuevas. Bandera __v195No.
BASE_SHA = el ORIGINAL 194.
Uso: python3 patch_v195.py ENTRADA.html SALIDA.html [--otra-base]"""
import sys, os, re, hashlib, datetime
SRC = os.path.dirname(os.path.abspath(__file__))
BASE_SHA = open(os.path.join(SRC, 'BASE_SHA')).read().strip()
args = [a for a in sys.argv[1:] if not a.startswith('--')]
ent, sal = args[0], args[1]
t = open(ent, encoding='utf-8').read()
if '--otra-base' not in sys.argv:
    assert hashlib.sha256(t.encode()).hexdigest() == BASE_SHA, 'no es el ORIGINAL de entrada (usá --otra-base si sabés lo que hacés)'
def R(a, b, n=1):
    global t
    c = t.count(a); assert c == n, (a[:90], c); t = t.replace(a, b)
assert '__v195No' not in t, 'ya tiene la v195'
Q = '(window.__qz195 ? window.__qz195'
R('  window.renderQuincenas = function (t) {',
  '  const Q195 = (s) => (window.__qz195 ? window.__qz195.filtrar(s) : s);\n  window.renderQuincenas = function (t) {')
R('s = m === "r" ? { ...E(e.desde, e.hasta), fija: !1, cambios: [] } : R(e),',
  's = Q195(m === "r" ? { ...E(e.desde, e.hasta), fija: !1, cambios: [] } : R(e)),')
R('<div class="inf-tiles qz-tiles">', '${window.__qz195 ? window.__qz195.barra() : ""}\n<div class="inf-tiles qz-tiles">')
R('const i = m === "r" ? { ...E(r.desde, r.hasta), fija: !1, cambios: [] } : R(r),',
  'const i = Q195(m === "r" ? { ...E(r.desde, r.hasta), fija: !1, cambios: [] } : R(r)),')
R('et(`Puntos · ${m === "q" ? r.label : "del " + r.rango}`',
  'et(`Puntos · ${m === "q" ? r.label : "del " + r.rango}${window.__qz195 ? window.__qz195.sufijo() : ""}`')
R('et(`Recibos de puntos · ${r.rango}`', 'et(`Recibos de puntos · ${r.rango}${window.__qz195 ? window.__qz195.sufijo() : ""}`')
R('"Puntos · total desde el inicio",', '"Puntos · total desde el inicio" + (window.__qz195 ? window.__qz195.sufijo() : ""),')
R('personas: [...e.values()].sort(', 'personas: (window.__qz195 ? window.__qz195.filtrarTodo([...e.values()]) : [...e.values()]).sort(')
R('t.innerHTML = `<div class="card qz-cab"><div class="qz-tot-cab">',
  't.innerHTML = `${window.__qz195 ? window.__qz195.barra() : ""}<div class="card qz-cab"><div class="qz-tot-cab">')
CSS = open(os.path.join(SRC, 'qz195.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'qz195.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="qz195Css">\n' + CSS.strip() + '\n</style>\n<script id="qz195">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
