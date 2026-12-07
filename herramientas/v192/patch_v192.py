"""v192 · La orden sugerida y «gente sin tarea» solo con la gente de Alumbrado (pedido de Ángel 06/12/2026: «solo hacemos
tareas para la gente de alumbrado… te dice "mañana no tiene tareas las personas de ilícitos", y no»).
Desde la v179 «de obra» era Alumbrado, Civil e Ilícitos; ahora Alumbrado y Civil (Civil = el equipo civil de Alumbrado:
pozos, hormigón, zanja). Ilícitos (y Contratista, Oficina, Dirección, Pañol) ya no entran en la orden sugerida, en
«👷 Gente sin tarea» (Inicio, aviso de las 17:00, cartel al emitir), en lo que lee el asistente ni en el informe semanal.
Se pueden seguir poniendo a mano en una orden.
Y Reservas › Por obra desplegable: las obras arrancan cerradas y adentro cada reserva es una línea que se abre al tocarla
(módulo reservas192). Bandera __v192No = como la v191. Sin reglas nuevas.
BASE_SHA = el ORIGINAL 191.
Uso: python3 patch_v192.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v192No' not in t, 'ya tiene la v192'

R('''  const OBRA = ["alumbrado", "civil", "ilicitos"];''',
  '''  const OBRA = window.__v192No ? ["alumbrado", "civil", "ilicitos"] : ["alumbrado", "civil"];   // v192: Ilícitos no entra en la orden sugerida ni en «gente sin tarea»''')
R('''Tienen tarea cada día y entran en la orden sugerida: Alumbrado, Civil e Ilícitos.</div>`;''',
  '''Tienen tarea cada día y entran en la orden sugerida: ${window.__v192No ? "Alumbrado, Civil e Ilícitos" : "solo Alumbrado (con su equipo Civil)"}.</div>`;''')

# ---------------------------------------------------------------- Reservas por obra: obras cerradas y cada reserva en una línea que se abre
R('''      n.length === 1 && (p.abierta = n[0].k);''', '''      window.__v192No && n.length === 1 && (p.abierta = n[0].k);   // v192: arrancan cerradas''')
R('''u && (i += `<div class="rs-obra-cards">${t.items.slice(0, 80).map(s).join("")}</div>`));''',
  '''u && (i += `<div class="rs-obra-cards">${t.items.slice(0, 80).map((f) => (window.__rs192 ? window.__rs192(f, s) : s(f))).join("")}</div>`));   // v192: cada reserva en una línea''')
CSS = open(os.path.join(SRC, 'reservas192.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'reservas192.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="reservas192Css">\n' + CSS.strip() + '\n</style>\n<script id="reservas192">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')

ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
