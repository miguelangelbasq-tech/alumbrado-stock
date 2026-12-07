"""v194 · «👥 Repartir la obra» (pedido de Ángel 07/12/2026: «armar columnas, el tablero, acometida, vínculos… tiene que ser
por cada uno o por cada cuadrilla… la inspección… se tienen que repartir todas las cosas… entre todos… luego tienen la opción
de ayudarse»). La oficina arma la orden por persona (cada uno sus tareas y sus columnas, lo «de todos» junto) y emite UNA
orden por obra con quién hace qué. Módulo reparto194. Sin reglas nuevas. Bandera __v194No = como la v193.
BASE_SHA = el ORIGINAL 193.
Uso: python3 patch_v194.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v194No' not in t, 'ya tiene la v194'
CSS = open(os.path.join(SRC, 'reparto194.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'reparto194.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="reparto194Css">\n' + CSS.strip() + '\n</style>\n<script id="reparto194">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
