"""v199 · Remitos y facturas a la vista (Ángel 07/12/2026: «tiene que quedar registrado esa factura, la foto o el PDF…
cuando entrás al material y te sale el precio, ver el remito, los últimos… que te lleve a la galería, al álbum… para
oficina también tiene que estar una galería así como hicimos para cuadrillas, con los álbumes»).
Módulo remitos199 (miniatura y códigos al guardar el remito, «🧾 Remitos y facturas» en la ficha del material, álbum
«Remitos y facturas» en la Galería) + la Galería v191 también para Administración, Oficina, Pañol y Dirección (menú).
Bandera __v199No. BASE_SHA = el ORIGINAL 198 (con el arreglo del imprimir).
Uso: python3 patch_v199.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v199No' not in t, 'ya tiene la v199'
G = '(window.__g199 && !window.__v199No)'
# --- remitoFoto: completar un remito con SOLO precios también guarda la foto / el PDF
R('const f = r.length ? await he(t) : { fotoIds: [] },',
  'const f = r.length || (i.length && !window.__v199No) ? await he(t) : { fotoIds: [] },')
# al completar un resumen que ya estaba: los códigos y las miniaturas nuevas
R('        fotoIds: (m.fotoIds || []).concat(r || []),\n',
  '        fotoIds: (m.fotoIds || []).concat(r || []),\n        ...(window.__rm199cod && !window.__v199No ? { codigos: window.__rm199cod(o.slice(0, 200), m.codigos), minis: window.__rm199minis((m.fotoIds || []).concat(r || []), m.minis) } : {}),\n')
# --- nombres191: la Galería también para la oficina (la clase g191-crew sigue siendo solo de la cuadrilla)
R('const galOn = () => !off() && esCrew();',
  'const galOn = () => !off() && (esCrew() || !!(' + G + ' && window.__g199.on()));')
R('toggle("g191-crew", galOn())', 'toggle("g191-crew", !off() && esCrew())', 2)
R('    const q = nk(GA.q), L = albumes().filter((a) => !q || nk(a.nombre).indexOf(q) >= 0);',
  '    const q = nk(GA.q), L = (' + G + ' ? window.__g199.extra(GA.q) : []).concat(albumes().filter((a) => !q || nk(a.nombre).indexOf(q) >= 0));')
R('<small>${a.n ? a.n + " foto"', '<small>${a.sub ? esc(a.sub) : a.n ? a.n + " foto"')
R('    if (!forzar && c && Date.now() - c.t < 180000) return;',
  '    if (obraId === "__remitos") { if (' + G + ') window.__g199.cargar(forzar).then(() => { if (GA.abierta) pintarGa(); }); return; }\n    if (!forzar && c && Date.now() - c.t < 180000) return;')
R('    const o = obraDe(obraId), nom = nomObra(o || {})',
  '    if (obraId === "__remitos" && ' + G + ') return window.__g199.albumHtml();\n    const o = obraDe(obraId), nom = nomObra(o || {})')
R('window.__gal191 = { on: galOn, abrir: abrirGa, cerrar: cerrarGa,', 'window.__gal191 = { on: galOn, abrir: abrirGa, cerrar: cerrarGa, pintar: pintarGa,')
CSS = open(os.path.join(SRC, 'remitos199.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'remitos199.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="remitos199Css">\n' + CSS.strip() + '\n</style>\n<script id="remitos199">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
