"""v211 · Tareas repetidas (Ángel 09/12/2026: «sacá las repetidas o ponelas con otro color para sacarlas, que queden las que
yo puse»): en Producción › Cuánto vale cada tarea, los grupos de tareas que se repiten marcados con color (rosa = de la app,
se puede sacar; verde = la que puso él, queda; amarillo = de la app que marca el avance o lo que se cobra, fijate), con
«Sacar» → «Sí» por el camino de la v190. Nada se saca solo. Módulo rep211. Sin reglas nuevas. Bandera __v211No.
BASE_SHA = el ORIGINAL 210."""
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
R('<style id="qz195Css">', '<style id="rep211Css">\n' + rd('rep211.css') + '</style>\n<script id="rep211">\n' + rd('rep211.js') + '</script>\n<style id="qz195Css">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
