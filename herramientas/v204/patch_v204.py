"""v204 · la cuadrilla, más rápida (Ángel 08/12/2026: «revisá cómo mejorar la velocidad de todo lo de la cuadrilla…
no puede ser tan lento, trabarse, tildarse, o que tarde mucho en verse la foto»).
(1) Mis tareas: la foto se ve en el cuadro de la columna al instante (antes, recién cuando terminaba de subir);
(2) la lengüeta del Asistente ya no mide los bordes del celu cada 5 s (agregaba y sacaba un elemento y obligaba a
rearmar la pantalla): una vez y al girar; (3) el movimiento entre pantallas lee el ancho una vez (y al girar);
(4) la Galería se dibuja una vez cuando llegan juntos los álbumes de varias obras (antes, una vez por obra).
Bandera __v204No. BASE_SHA = el ORIGINAL 203."""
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

# (1) tarjeta A: lo que se sacó y todavía sube cuenta como hecho
R('const R = unidades ? filas(h) : [];', 'const R = unidades ? (window.__a204 ? window.__a204.pend(o, a.k, filas(h)) : filas(h)) : [];   // v204: la foto que sube, ya a la vista')
R('r.ok ? `<div class="a3-slot ok">', 'r.ok ? `<div class="a3-slot ok${r.sub ? " a3-sub" : ""}">')
# (2) navBarra: los bordes del celu, una vez y al girar
R('Date.now() - q > 5e3 &&', '(window.__v204No ? Date.now() - q > 5e3 : !q || Date.now() - q > 6e5) &&')
R('''  let j = 0,
    T = 0,
    q = 0;''', '''  let j = 0,
    T = 0,
    q = 0;
  window.addEventListener("resize", () => (q = 0));   // v204: al girar el celu se vuelven a medir''')
# (3) movPantallas: el ancho, guardado
R('function esPc() { return (window.innerWidth || 0) > 900; }',
  'var anchoV204 = 0; window.addEventListener("resize", function () { anchoV204 = 0; });\n  function esPc() { if (window.__v204No || !anchoV204) anchoV204 = window.innerWidth || 0; return anchoV204 > 900; }   // v204: sin leer el ancho cada vez')
# (4) Galería: un solo dibujo cuando llegan varios álbumes
R('''    GA.cargando[obraId] = 0;
    if (GA.abierta) pintarGa();''', '''    GA.cargando[obraId] = 0;
    if (GA.abierta) { if (window.__v204No) pintarGa(); else { clearTimeout(GA.t204); GA.t204 = setTimeout(() => GA.abierta && pintarGa(), 120); } }   // v204''')

MOD = open(os.path.join(SRC, 'rapido204.html'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', MOD + '\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
