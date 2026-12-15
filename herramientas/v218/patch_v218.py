"""v218 · «Órdenes de trabajo» ordenado (Ángel 15/12: el ítem Cerrar OT dentro de Órdenes, un solo cierre, todo lo de OT
adentro, más fácil y entendible; eligió también el tablero con 4 pestañas, 2 botones por orden y una sola forma de crear).
Menú sin «Cerrar por tarea», «Pedidos de ayuda», «Planificación» ni «Día a día» (pasan a pestañas de Órdenes); todo lo
que abría el cierre de antes abre «Cerrar por tarea»; tablero Hoy · Para cerrar · Próximas · Cerradas; cada orden con
«✅ Cerrar» y «📸 Avance» y lo demás en «⋯ Más»; «＋ Nueva orden» con 3 caminos. Módulo `ot218`, bandera __v218No.
Sin reglas nuevas. BASE_SHA = el ORIGINAL 217."""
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
# 1) pestañas de Órdenes
R('''    ((f("subtabsOrdenes").innerHTML = _a
      .map(''',
  '''    ((f("subtabsOrdenes").innerHTML = (!window.__v218No && window.__ot218Tabs ? window.__ot218Tabs(_a) : _a)   // v218
      .map(''')
R('''          const d = s.target.closest(".subtab");
          d && ct(d.dataset.sub);''',
  '''          const d = s.target.closest(".subtab");
          d && !(!window.__v218No && window.__ot218Clic && window.__ot218Clic(d.dataset.sub, dt)) && ct(d.dataset.sub);   // v218''')
# 2) tablero en 4 pestañas
R('''  window.__tbSubHtml = function (t, n) {
    const l = !!(window.__man186 && window.__man186.ve());''',
  '''  window.__tbSubHtml = function (t, n) {
    if (!window.__v218No && window.__ot218Tb) return window.__ot218Tb(t, n, a, D, m, w);   // v218: Hoy · Para cerrar · Próximas · Cerradas
    const l = !!(window.__man186 && window.__man186.ve());''')
# 3) el módulo
js = open(os.path.join(SRC, 'ot218.js'), encoding='utf-8').read()
css = open(os.path.join(SRC, 'ot218.css'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="ot218Css">\n' + css + '</style>\n<script id="ot218">\n' + js + '</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
