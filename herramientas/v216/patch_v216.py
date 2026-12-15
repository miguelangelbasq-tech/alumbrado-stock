"""v216 · barrio según su pliego (LP 21478, Zona V Oeste; Ángel 15/12: «el barrio tiene sus tipos constructivos, fijate en el
drive»): en las columnas subterráneas de la plaza del barrio el tablero de columna (BPN, portafusible, fusible, separador,
caja) NO va siempre: el ítem 1.38 no lo incluye y se cambia solo si la Inspección lo pide, por el ítem 14.02 (planos
AP-CC-014/015/016). Pasa a una casilla «Cambiar el tablero de columna» (de entrada apagada); la medición de PAT queda.
Bandera: la de la v215 (__v215No). Sin reglas nuevas. BASE_SHA = el ORIGINAL 215."""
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
R('''<label class="ex-chk"><input type="checkbox" id="b_csCol"> <span>Sumar al listado <b>las columnas</b> (si las pone EMA)</span></label>''',
  '''<label class="ex-chk"><input type="checkbox" id="b_csTab"> <span><b>Cambiar el tablero de columna</b> (BPN, portafusible y fusible por luminaria) — solo si lo pide la Inspección: ítem 14.02, planos AP-CC-014/015/016</span></label>
<label class="ex-chk"><input type="checkbox" id="b_csCol"> <span>Sumar al listado <b>las columnas</b> (si las pone EMA)</span></label>''')
old_ini = '''        window.__v215No ||
          (e.push(a(6002, "caja de conexión de la columna, una por columna (como la columna metálica de plaza · a confirmar para barrio)", Y, "u", "AP-CC-001/004")),'''
new_ini = '''        window.__v215No ||
          (v("b_csTab")
            ? (e.push(a(6002, "caja de conexión de la columna, una por columna (tablero de columna, ítem 14.02)", Y, "u", "AP-CC-014/015/016 · ítem 14.02")),'''
R(old_ini, new_ini)
R('''          e.push(a(2028, "salida del portafusible a la luminaria, una por luminaria", na, "u", "planilla EMA")),
          e.push(_("Medición de PAT de la columna", Y, "u", "14.14"))),   // v215''',
  '''          e.push(a(2028, "salida del portafusible a la luminaria, una por luminaria", na, "u", "planilla EMA")),
          e.push(_("Tablero de columna (cambio pedido por la Inspección)", Y, "u", "14.02")))
            : e.push(h("El tablero de columna no se cambia: el ítem 1.38 no lo incluye. Si la Inspección lo pide, tildá «Cambiar el tablero de columna» (ítem 14.02, AP-CC-014/015/016).")),
          e.push(_("Medición de PAT de la columna", Y, "u", "14.14"))),   // v215 · v216: el tablero según el pliego de barrio''')
R('''"2009, "fase, una por luminaria (a confirmar para barrio)"''', '''"2009, "fase, una por luminaria (a confirmar)"''', 0) if False else None
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
