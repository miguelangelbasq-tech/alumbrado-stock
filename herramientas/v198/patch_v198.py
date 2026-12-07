"""v198 · Los puntos de la orden por las tareas, no por las horas (Ángel 07/12/2026: «cuando cierro las OT me tira el
horario y me descuenta… que sea solo por tareas por ahora… seguimos midiendo la velocidad»). En el reparto de los puntos
(lo de toda la cuadrilla, «Elegir quiénes», equipos) cada uno cuenta la jornada entera con el peso de su rol: las horas que
carga la cuadrilla o el horario de la orden ya no achican ni agrandan los puntos (0 horas / «No fue» sigue siendo 0).
Las horas se siguen guardando (Gastos de obra, tiempos, la orden sugerida). Lo ya cerrado no cambia (puntos fijados).
El auditor de puntos cuenta igual. Además «🖨 Imprimir» en Producción › Cuánto vale cada tarea (imprimir198). Bandera __v198No. BASE_SHA = el ORIGINAL 197.
Uso: python3 patch_v198.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v198No' not in t, 'ya tiene la v198'
# 1) puntosDeOrden: el peso de cada uno = su rol (las horas solo dicen si fue o no)
R('b = (g) => u(M[g.rol], 0.6) * (h > 0 ? f(g) / h : 1),',
  'b = (g) => u(M[g.rol], 0.6) * (h > 0 ? (window.__v198No ? f(g) / h : f(g) > 0 ? 1 : 0) : 1),')
# 2) el auditor de puntos (v154) hace la misma cuenta y la explica igual
R('const peso = (r) => m0(P[r.rol], 0.6) * (hj > 0 ? hde(r) / hj : 1);',
  'const hde198 = (r) => (window.__v198No ? hde(r) : hde(r) > 0 ? hj : 0);\n    const peso = (r) => m0(P[r.rol], 0.6) * (hj > 0 ? hde198(r) / hj : 1);')
R('× ${fN(hde(n[j]))} h/${fN(hj)} h', '× ${fN(hde198(n[j]))} h/${fN(hj)} h')
R('× ${fN(hde(r))} h/${fN(hj)} h', '× ${fN(hde198(r))} h/${fN(hj)} h', 2)
for a in ['adentro por rol × horas (peso', 'por rol × horas (${n[j].rol', 'por rol × horas (tu peso', 'por rol × horas: ${r.rol']:
    c = t.count(a); assert c >= 1, a
    t = t.replace(a, a.replace('por rol × horas', 'por rol${window.__v198No ? " × horas" : " (las horas no cuentan)"}'))
# 3) «🖨 Imprimir» en Cuánto vale cada tarea
R('onclick="usarSugeridosBaremo()" title="Copia los puntos sugeridos por el pliego en todas las tareas (después hay que Guardar)">⚖ Usar todos los sugeridos</button>',
  'onclick="usarSugeridosBaremo()" title="Copia los puntos sugeridos por el pliego en todas las tareas (después hay que Guardar)">⚖ Usar todos los sugeridos</button>\n<button type="button" id="imp198Btn" class="btn-ghost no-print" style="width:auto; margin:0; padding:9px 14px; font-size:13px; min-height:44px;" onclick="window.__imp198 &amp;&amp; window.__imp198.imprimir()" title="Imprimir la lista de tareas con sus puntos">🖨 Imprimir</button>')
MOD = open(os.path.join(SRC, 'imprimir198.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="imprimir198Css">\nhtml.v198no #imp198Btn{display:none!important}\n</style>\n<script id="imprimir198">\nif (window.__v198No) document.documentElement.classList.add("v198no");\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')
# 4) el cartel del cierre lo dice
R('Van a Gastos de obra por el valor hora de cada persona.</div>`),',
  'Van a Gastos de obra por el valor hora de cada persona.${window.__v198No ? "" : " <b>Los puntos no dependen de las horas</b>: cuenta lo que se hizo, con el peso de cada rol (las horas se guardan para medir los tiempos)."}</div>`),')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
