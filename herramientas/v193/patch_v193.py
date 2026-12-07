"""v193 · «🤝 Ayudar» (pedido de Ángel 06/12/2026: «la ayuda la acepta el compañero… el que tiene la tarea… En caso de
que no tenga el celular… lo pueda aceptar alguien más como yo o cualquiera de la oficina, con una notificación»).
La cuadrilla ayuda a un compañero aunque no haya terminado lo suyo (dice por qué deja su tarea), elige a quién (en su obra,
cerca, otras obras de hoy), le pide; acepta el que tiene la tarea o la oficina; la app lo suma a la orden y los puntos se
reparten como siempre. Módulo ayuda193. REGLAS NUEVAS Reglas_Firestore_v193 (colección ayudas + sumar al ayudante).
Bandera __v193No = como la v192. BASE_SHA = el ORIGINAL 192.
Uso: python3 patch_v193.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v193No' not in t, 'ya tiene la v193'

# Mis tareas: las tareas de cualquier persona (para ver de quién es cada tarea) y todas las de la orden
R('''    tareas: (t) => M(t, z()),
    marca: (t, e) => L(t, e),''', '''    tareas: (t) => M(t, z()),
    tareasDe: (t, e) => M(t, e),   // v193
    todas: (t) => S(t),   // v193
    marca: (t, e) => L(t, e),''')
# «Hoy» de la cuadrilla: «🤝 Ayudar a un compañero» y los pedidos
R('''      window.__pt191 && !window.__v191No && (u.pant || "hoy") === "hoy" && (d = window.__pt191.enHoy(d));   // v191''',
  '''      window.__pt191 && !window.__v191No && (u.pant || "hoy") === "hoy" && (d = window.__pt191.enHoy(d));   // v191
      window.__ay193 && !window.__v193No && (u.pant || "hoy") === "hoy" && (d = window.__ay193.enHoy(d));   // v193''')
CSS = open(os.path.join(SRC, 'ayuda193.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'ayuda193.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="ayuda193Css">\n' + CSS.strip() + '\n</style>\n<script id="ayuda193">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')

ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
