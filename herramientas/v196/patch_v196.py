"""v196 · El nombre de la foto, el que quieran (Ángel 07/12/2026: «los chicos de cuadrilla quieren poner el nombre a la foto,
les sale como que no figura en la orden; te dije que puedan poner el nombre que ellos quieran»). La foto se guardaba igual
(v191: suelta en la orden si no es una unidad de la tarea), pero la cámara decía «va a la orden sin tarea» y la hoja del nombre
«⚠ Col N no está en el plano de esta obra»: parecía un error. Ahora: «nombre libre · se guarda así» y «✓ Se guarda con este
nombre». Lo que la app reconoce sigue atando la foto a su tarea y columna; la oficina sigue viendo en el legajo las que no
reconoce (naranja, v191). Solo textos. Sin reglas nuevas. Bandera __v196No. BASE_SHA = el ORIGINAL 195.
Uso: python3 patch_v196.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v196No' not in t, 'ya tiene la v196'
# la cámara (Modo obra, cámara C y la de la barra): el renglón chico debajo del nombre
R('"va a la orden sin tarea"', '(window.__v196No ? "va a la orden sin tarea" : "nombre libre · se guarda así")', 3)
# la hoja «Foto guardada» de Modo obra
R('"Va a la orden sin tarea: la oficina la ve y la puede mover"',
  '(window.__v196No ? "Va a la orden sin tarea: la oficina la ve y la puede mover" : "✓ Guardada con este nombre")')
# el cartelito de la cámara después de cada foto: el nombre tal cual («✓ Caño roto vereda · Caño guardada» quedaba raro)
R('(e.textContent = "✓ " + [t.num, t.tarea].filter(Boolean).join(" · ") + " guardada · subiendo…")',
  '(e.textContent = window.__v196No ? "✓ " + [t.num, t.tarea].filter(Boolean).join(" · ") + " guardada · subiendo…" : "✓ «" + (t.num || t.tarea || "Foto") + "» guardada · subiendo…")')
# la hoja «Nombre de la foto»: sin «⚠ no está en el plano»
R('    return `<div class="nm-r ${r.noExiste ? "am" : "gris"}">',
  '    if (!window.__v196No) return `<div class="nm-r ok">✓ Se guarda con este nombre</div><div class="nm-q">«${esc(r.nombre)}»</div>`;\n'
  '    return `<div class="nm-r ${r.noExiste ? "am" : "gris"}">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
