"""v210 · Los puntos de cada tarea (Ángel 09/12/2026) con «Sí», los extras que se tildan en «☑ Antes de mandar»
(racks, cable de alimentación, pozo sucio, telgopor, acometida cavada, columnas sin cable −3), la acometida a 9 por
acometida, la espuma de poliuretano pendiente (la oficina la pasa a mañana con un toque) y la tarea nueva «Conexión del
tablero en el poste» (el armado pasa a llamarse «Armado del tablero en galpón»). Módulo extras210. Sin reglas nuevas.
Bandera __v210No. BASE_SHA = el ORIGINAL 209."""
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
# el diccionario: el armado del tablero es el del galpón y la conexión en el poste es otra tarea
R('''      o("armado_tablero", "Armado y conexionado del tablero general", t, "tablero", 4, a, a, e, e, {
        grupos: [{ items: ["9", "10"], pct: { 9: 0.6, 10: 0.4 } }],
        etapas: ["tableroConexion"],
      }),
''', '''      o("armado_tablero", window.__v210No ? "Armado y conexionado del tablero general" : "Armado del tablero en galpón", t, "tablero", 4, a, a, e, e, {
        grupos: [{ items: ["9", "10"], pct: { 9: 0.6, 10: 0.4 } }],
        etapas: ["tableroConexion"],
      }),
      ...(window.__v210No ? [] : [o("conexion_tablero_poste", "Conexión del tablero en el poste", t, "tablero", 5, e, a, e, e, { noAvanza: !0, etapas: ["tableroConexion"] })]),
''')
# puntos de la orden: los extras se suman a esa tarea y se reparten como ella
R('f = l * u(h.pts);', 'f0 = l * u(h.pts),\n        f = f0 + (window.__ex210 && !window.__v210No ? +window.__ex210(e, d, l, f0) || 0 : 0);')
R('n.push({ k: d, tarea: c ? d.slice(2) : Z(d), cant: l, un: h.un, ptsUnit: u(h.pts), pts: f })',
  'n.push({ k: d, tarea: c ? d.slice(2) : Z(d), cant: l, un: h.un, ptsUnit: u(h.pts), pts: f, extra: f - f0 })')
# el auditor de puntos hace la misma cuenta
R('out.renglones.push({ k, label: labelDe(k), cant: c, un, ptsUnit: pu, pts: c * pu }); out.total += c * pu;',
  'const x210 = window.__ex210 && !window.__v210No ? +window.__ex210(o, k, c, c * pu) || 0 : 0; out.renglones.push({ k, label: labelDe(k), cant: c, un, ptsUnit: pu, pts: c * pu + x210, extra: x210 }); out.total += c * pu + x210;')
# checklist v209: «No» en la espuma cuenta como sin hacer (pide el porqué)
R('return it.t === "c" ? v.s === 1 : it.t === "n" ? v.v != null && v.v !== "" && isFinite(+v.v) : !!v.v;',
  'return it.t === "c" ? v.s === 1 : it.t === "n" ? v.v != null && v.v !== "" && isFinite(+v.v) : !!v.v && !(it.malSi && v.v === it.malSi && !window.__v210No);')
R('    if (R.C.D.falta) s += `<div class="c9-of-fa">',
  '    if (window.__ex210 && window.__ex210.html && !window.__v210No) s += window.__ex210.html(o, k);\n    if (R.C.D.falta) s += `<div class="c9-of-fa">')
# la tarjeta de las inspecciones (v209) queda adentro de la de la v210
R('const AP = window.__auditPuntos, ok = !OFF() && AP && AP.puedeBaremo', 'const AP = window.__auditPuntos, ok = !OFF() && window.__v210No && AP && AP.puedeBaremo')
R('<style id="qz195Css">', '<style id="extras210Css">\n' + rd('extras210.css') + '</style>\n<script id="extras210">\n' + rd('extras210.js') + '</script>\n<style id="qz195Css">')
# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
