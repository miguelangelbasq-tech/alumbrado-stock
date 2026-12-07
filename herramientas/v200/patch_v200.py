"""v200 · El menú que marcaba varios como elegidos (Ángel 07/12/2026: «mira por qué se marcan todas así»).
Tocar en el menú un botón que no es una pantalla (Itemizado, Gantt, Certificación del mes, Lo que aprende la app,
Galería, Cámara…) llamaba a mostrarVista(undefined) y el menú marcaba como elegidos TODOS los botones sin pantalla
(data-vista vacío === undefined). Ahora esos botones no cambian de pantalla y solo se marca el de la pantalla abierta.
Sin bandera (arreglo). BASE_SHA = el ORIGINAL 199.
Uso: python3 patch_v200.py ENTRADA.html SALIDA.html [--otra-base]"""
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
# el clic del menú: un botón sin pantalla (lo maneja su propio módulo) no llama a mostrarVista(undefined)
R('        (cerrarMenuLateral(), mostrarVista(t.dataset.vista));',
  '        (cerrarMenuLateral(), t.dataset.vista && mostrarVista(t.dataset.vista)); // v200: sin pantalla no cambia de vista')
# marcar el elegido: solo los botones que son una pantalla
R('''      document.querySelectorAll("#menuLista .menu-item").forEach((t) => {
        t.classList.toggle("activo", t.dataset.vista === a);''',
  '''      document.querySelectorAll("#menuLista .menu-item").forEach((t) => {
        t.classList.toggle("activo", !!a && t.dataset.vista === a); // v200''')
R('''    (document.querySelectorAll("#navAbajo .nav-item").forEach((t) => {
      t.classList.toggle("activo", t.dataset.vista === a);''',
  '''    (document.querySelectorAll("#navAbajo .nav-item").forEach((t) => {
      t.classList.toggle("activo", !!a && t.dataset.vista === a);''')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
