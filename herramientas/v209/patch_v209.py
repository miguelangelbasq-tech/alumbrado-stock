"""v209 · El paso a paso nuevo de cada tarea (el documento «Paso a paso de cada tarea — Alumbrado», Ángel 09/12/2026),
el checklist de cada tarea en Mis tareas (lo que falta → nota para la oficina) y las inspecciones a 15 puntos (con «Sí»).
Módulos pasos209 + check209 + un reemplazo en cerrar206 (el checklist en «Cerrar por tarea»). Sin reglas nuevas.
Bandera __v209No. BASE_SHA = el ORIGINAL 208."""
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
R('<style id="qz195Css">', '<script id="pasos209">\n' + rd('pasos209.js') + '</script>\n<style id="check209Css">\n' + rd('check209.css') + '</style>\n<script id="check209">\n' + rd('check209.js') + '</script>\n<style id="qz195Css">')
# «Cerrar por tarea» (v206): lo que tildó la cuadrilla, debajo de la cuenta de la tarea
# v209 · Ángel 09/12: el cable 3×1,5 a la luminaria en columna de 7 m es de 5 m (antes 4 m)
R('{ h: 7, b: 0.4, m: 4 },', '{ h: 7, b: 0.4, m: 5 },')
R('uno por artefacto: 4 m en columna de 7 m con brazo de 0,40 m', 'uno por artefacto: 5 m en columna de 7 m con brazo de 0,40 m')
R('"Regla EMA 19/11/2026: 4 m (7 m · brazo 0,4) · 7,5 m (10 m · brazo 1 m)"', '"Regla EMA 09/12/2026: 5 m (7 m · brazo 0,4) · 7,5 m (10 m · brazo 1 m)"')
R('regla de EMA del 19/11/2026: 4 m por artefacto en columna de 7 m', 'regla de EMA del 09/12/2026: 5 m por artefacto en columna de 7 m')
R('regla de la calculadora: 4 m (7 m, brazo 0,4)', 'regla de la calculadora: 5 m (7 m, brazo 0,4)')
R('(regla de EMA, Ángel 19/11/2026): <b>4 m</b> en columna de', '(regla de EMA, Ángel 09/12/2026): <b>5 m</b> en columna de')
R('subLum: (window.__v183No ? 7 : 4),', 'subLum: (window.__v183No ? 7 : 5),')
R('<div class="c6-cnt">${cntHtml(c)}</div>${us.map((u) => unidadHtml(o, u, t)).join("")}',
  '<div class="c6-cnt">${cntHtml(c)}</div>${window.__ch209 && !window.__v209No ? window.__ch209.oficinaHtml(o, t.k) : ""}${us.map((u) => unidadHtml(o, u, t)).join("")}')
# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
