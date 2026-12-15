"""v220 · «Avance de obra e itemizado» (Ángel 15/12: «avance de obra cambialo a avance de obra e itemizado el nombre, y
luego vi que hay otro ítem de itemizado, sacalo, solo vale el que está adentro de avance de obra, y todo lo que tenga
que ver con eso dejalo dentro de avance de obra»; eligió pasar también «Gantt» y «Certificación del mes»).
El menú: «Avance de obra e itemizado» (también arriba de la pantalla y en la pestaña de la compu), sin «Itemizado»,
«Gantt» ni «Certificación del mes»; adentro, junto a «Avance de obra · Itemizado 2026 · Itemizado de contratista»,
las pestañas «📅 Gantt» y «📑 Certificación del mes»; lo que abría el «Itemizado» del menú (también desde el Inicio)
lleva a «Itemizado 2026». Módulo `avance220`, bandera __v220No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 219."""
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
NOM = '(window.__v220No ? "Avance de obra" : "Avance de obra e itemizado")'
R('    { v: "avance", ico: "📊", txt: "Avance de obra" },',
  '    { v: "avance", ico: "📊", txt: ' + NOM + ' },   // v220')
R('      viewPlanificacion: "Planificación semanal",\n      viewAvance: "Avance de obra",\n      viewMapa: "Mapa de plazas",',
  '      viewPlanificacion: "Planificación semanal",\n      viewAvance: ' + NOM + ',   // v220\n      viewMapa: "Mapa de plazas",')
R('''<button type="button" class="tab-btn" id="tabBtnAvance" onclick="mostrarVista('avance')">📊 Avance de obra</button>''',
  '''<button type="button" class="tab-btn" id="tabBtnAvance" onclick="mostrarVista('avance')">📊 Avance de obra e itemizado</button>''')
# arriba de la pantalla, en la pestaña «Avance de obra» (el título sale de la pestaña activa)
R('''          `<button type="button" class="subtab${Te === r.id ? " activo" : ""}" data-sub="${r.id}">${r.label}</button>`,''',
  '''          `<button type="button" class="subtab${Te === r.id ? " activo" : ""}" data-sub="${r.id}"${r.id === "obra" && !window.__v220No ? ' data-hdr="Avance de obra e itemizado"' : ""}>${r.label}</button>`,   // v220''')
js = open(os.path.join(SRC, 'avance220.js'), encoding='utf-8').read()
css = open(os.path.join(SRC, 'avance220.css'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="avance220Css">\n' + css + '</style>\n<script id="avance220">\n' + js + '</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
