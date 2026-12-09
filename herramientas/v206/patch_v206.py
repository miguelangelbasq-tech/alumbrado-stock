"""v206 · ✅ Cerrar por tarea (Ángel 09/12/2026: «cerrar órdenes sin la IA… uno a uno… por plaza y por tarea… las imágenes,
el tiempo, quién lo hizo, cómo se cerró, se hizo o no se hizo… los puntos muy claros… y avisar si una tarea tardó mucho más»).
Una hoja con cada unidad (columna, caja, cantidad) con foto, hora, minutos contra lo de siempre, ubicación y si ya se cobró;
semáforo sin IA, aprobar / a mañana / no va con motivo, puntos antes de cerrar, cierre por el camino de siempre y
cierre.porTarea206 con lo decidido. El «✅ Cerrar» del tablero abre esta hoja. Bandera __v206No. BASE_SHA = el ORIGINAL 205."""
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
MOD = open(os.path.join(SRC, 'cerrar206.html'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', MOD + '\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
