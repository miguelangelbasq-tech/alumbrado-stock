"""v201 · 📅 Día a día (Ángel 07/12/2026: «ideas para seguir muy bien lo que hace cada uno, los puntos, para llevar
exactamente el día a día» → «me gustan todas, hacelas todas»). Módulo dia201 + estilo, ganchos en el Supervisor,
el Inicio («Para atender») y el cierre de la quincena (la revisión antes de cerrar). Bandera __v201No.
BASE_SHA = el ORIGINAL 200. Uso: python3 patch_v201.py ENTRADA.html SALIDA.html [--otra-base]"""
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
# Supervisor: las líneas del día a día
R('''          .concat(window.__carpetas && !window.__v180No ? window.__carpetas.supHallazgos() : []);''',
  '''          .concat(window.__carpetas && !window.__v180No ? window.__carpetas.supHallazgos() : [])
          .concat(window.__dia201 && !window.__v201No ? window.__dia201.supHallazgos() : []);   // v201''')
R('''    else if (t.tipo === "guardian")
      try {''',
  '''    else if (t.tipo === "dia201")
      try {
        window.__dia201.abrir({ tab: t.tab || "personas" });   // v201
      } catch {}
    else if (t.tipo === "guardian")
      try {''')
# Inicio › Para atender
R('''      (window.__guardian && !window.__v176No ? window.__guardian.atender() : []).forEach((i) => a.unshift(i));
    } catch {}''',
  '''      (window.__guardian && !window.__v176No ? window.__guardian.atender() : []).forEach((i) => a.unshift(i));
    } catch {}
    try {
      (window.__dia201 && !window.__v201No ? window.__dia201.atender() : []).forEach((i) => a.push(i));   // v201
    } catch {}''')
R('''    if (a === "guardian") return window.__guardian && window.__guardian.abrir();''',
  '''    if (a === "guardian") return window.__guardian && window.__guardian.abrir();
    if (a === "dia201") return window.__dia201 && window.__dia201.abrir({ tab: "frenados" });   // v201
    if (a === "dia201hoy") return window.__dia201 && window.__dia201.abrir({ tab: "personas" });   // v201''')
# cerrar la quincena: antes, la revisión del día a día (órdenes sin cerrar, auditor, reclamos)
R('''        (a === "cerrar" ? await bt(r) : await pt(r)) &&''',
  '''        (a === "cerrar" && window.__dia201 && !window.__v201No && !(await window.__dia201.antesDeCerrar(r)) ? false : a === "cerrar" ? await bt(r) : await pt(r)) &&   // v201''')
css = open(os.path.join(SRC, 'dia201.css'), encoding='utf-8').read()
js = open(os.path.join(SRC, 'dia201.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', f'<style id="dia201Css">\n{css}</style>\n<script id="dia201">\n{js}</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
