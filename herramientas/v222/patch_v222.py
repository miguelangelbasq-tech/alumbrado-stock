"""v222 · «🗂 Historial» arriba en Órdenes (Ángel 17/12: «me preguntaste si en la OT uso mucho el historial: si lo uso,
ponelo arriba»). Desde la v218 el historial de órdenes solo se abría desde Cerradas › «Buscar en el historial completo»;
ahora vuelve a ser una pestaña de Órdenes, la segunda (después de Tablero). El botón de Cerradas sigue. Bandera
__v222No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 221."""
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
R('''    const L = [["tablero", lab("tablero") || "📋 Tablero"]];''',
  '''    const L = [["tablero", lab("tablero") || "📋 Tablero"]];
    if (!window.__v222No) L.push(["historial", lab("historial") || "🗂 Historial"]);   // v222: el historial arriba''')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
