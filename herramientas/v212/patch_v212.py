"""v212 · fotos por columna en Mis tareas (Ángel 09/12/2026): todas las columnas de la tarea con su cuadro («Columna 1…
Columna 12», nombre sugerido, no impuesto), «✎ Nombre» en cada cuadro y «📷 +» para varias fotos por columna.
Módulo fotosCol212. Sin reglas nuevas. Bandera __v212No. BASE_SHA = el ORIGINAL 211."""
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
# la lista de fotos de la tarea: todas las filas (no solo 4), el nombre sugerido y el nombre elegido a mano a la vista
R('const H = {};\n  let ct = {};', 'const H = (window.__flH = {});\n  let ct = {};')
R('((m = L[T] || (O ? Z(O) : "")), L[T] && T++);', '((m = L[T] || (window.__v212Def ? window.__v212Def(n, o, O, Z) : O ? Z(O) : "")), L[T] && T++);')
R('X = ct[l] || g.length <= v + 1,', 'X = ct[l] || !window.__v212No || g.length <= v + 1,')
# la tarjeta A: los cuadros nuevos
R('return { ok, n: String(nom).replace(/^✅\\s*/, "").trim(), img: img ? img.outerHTML : "" };',
  'return { ok, n: String(nom).replace(/^✅\\s*/, "").trim(), img: img ? img.outerHTML : "", ids: [].slice.call(f.querySelectorAll("img.fl-mini")).map((x) => x.dataset.ver || x.dataset.adj || "").filter(Boolean) };')
R('      s += `<div class="a3-slots">', '      if (window.__f212 && !window.__v212No) s += window.__f212.slots(R, o, a); else s += `<div class="a3-slots">')
R('<style id="qz195Css">', '<style id="fotosCol212Css">\n' + rd('fotosCol212.css') + '</style>\n<script id="fotosCol212">\n' + rd('fotosCol212.js') + '</script>\n<style id="qz195Css">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
