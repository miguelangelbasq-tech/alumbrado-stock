"""v190 · Una sola tarea de cada cosa (pedido de Ángel 06/12/2026: «Hay varias cosas repetidas, como acometidas, tengo 2
acometidas… no tendría que tener 2 tareas que son de acometida y diferentes puntajes. Deja uno solo… que te quede uno solo de
cada tarea. Luego ver cómo mejoramos ese sistema… es complicado, tengo que buscar acometida. Cuando hago nuevas tareas es
complicado… Crear rápido la tarea y sea exacto los puntos.» — «Arranca con todo lo que decís»).

Lo que se encontró: el catálogo junta las 22 tareas de la v001 con las 60 del diccionario v108 (que ya las reemplazaba: las
viejas solo pasaban a la fase «Tareas viejas (para órdenes de antes)», pero se seguían ofreciendo con sus propios puntos) y las
propias del equipo. «Acometida EPEC → tablero» (6 pts por acometida) convivía con «Acometida aérea / subterránea al tablero»
(por metro), «Armado y colocación de tablero» con «Armado…» y «Colocación del tablero…», y así 10 pares.
Arreglo (módulo tareasUnicas190; bandera __v190No = todo como la v189):
 1) Las viejas reemplazadas quedan «retiradas»: no se ofrecen para trabajo nuevo (Llenar orden, la tabla de puntos —van a un
    bloque plegado «Tareas retiradas (órdenes de antes)», solo lectura—, la sugerida, «Darla hoy», el asistente); las órdenes
    que ya las tienen siguen andando igual (se ven, se cierran, sus puntos y su avance). Una orden abierta que tiene una vieja
    la muestra con «⚠ Tarea vieja: cambiala por…».
 2) «🔁 Tareas repetidas» en Producción › Cuánto vale cada tarea (Administración y Oficina): las parecidas entre todas las
    activas (también las propias), «Quedarme con esta» → «Sí» con motivo (baremo.retiradas[] / tareasPropias[].bajaUnida,
    historial, auditoría tarea_unificar), «↶ Volver a activar», «No son la misma».
 3) Llenar orden: «🧭 Elegir la tarea en 3 toques» (Rubro → Qué → Cuál) y «⭐ Las que más usás»: tilda la misma casilla.
 4) «🔎 ¿Ya existe?» al escribir el nombre en la calculadora de tareas (v159) y en el asistente (parecidas_existentes).
 5) «📋 Como esta, pero…»: la calculadora con todo de una parecida y el nombre vacío (puntos = HH × D, la misma fórmula).
 6) «🎤 Tarea nueva»: abre el asistente para dictarla (si no hay asistente, la calculadora).
 7) «⏱ Puntos según el tiempo medido»: con ≥ 3 mediciones buenas (v157) propone ajustar si paga 1,5× de más o de menos
    (a confirmar); con «Sí» va por el auditor v154 (aplicarValor), solo para adelante.
Sin reglas nuevas.
BASE_SHA = el ORIGINAL 189.
Uso: python3 patch_v190.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v190No' not in t, 'ya tiene la v190'

# ---------------------------------------------------------------- Producción › Cuánto vale cada tarea
# las retiradas van a un bloque plegado al final, solo lectura, con «→ ahora: …»; las activas con «📋 Como esta, pero…»
R('''      const c = n(l.id);''', '''      const c = window.__v190Fase ? window.__v190Fase(l.id, n(l.id)) : n(l.id);   // v190: las retiradas, aparte''')
R('''(o.concat([...i.keys()].filter((l) => !o.includes(l))).forEach((l) => {''',
  '''(o.concat([...i.keys()].filter((l) => !o.includes(l)).sort((x, y) => (x === window.__v190RetF) - (y === window.__v190RetF))).forEach((l) => {''')
R('''        ((s += `<tr class="bar-fase"><td colspan="6">${m(l)}</td></tr>`),''',
  '''        ((s += window.__v190 && l === window.__v190RetF ? window.__v190.filaRet(i.get(l).length) : `<tr class="bar-fase"><td colspan="6">${m(l)}</td></tr>`),''')
R('''s += `<tr data-k="${m(c.id)}">''', '''s += `<tr data-k="${m(c.id)}"${window.__v190 && window.__v190.retirada(c.id) ? ' class="v190-retrow"' : ""}>''')
R('''<td><b>${m(c.label)}</b>${v ?''', '''<td><b>${m(c.label)}</b>${window.__v190 ? window.__v190.hintBar(c.id) : ""}${v ?''')
R('''<td class="no-print" style="text-align:center;"><button type="button" class="btn-ghost" style="padding:4px 9px; font-size:12px;" onclick="abrirEditorTarea(${jsArg(c.id)})"''',
  '''<td class="no-print" style="text-align:center; white-space:nowrap;">${window.__v190 ? window.__v190.celdaBar(c.id) : ""}<button type="button" class="btn-ghost" style="padding:4px 9px; font-size:12px;" onclick="abrirEditorTarea(${jsArg(c.id)})"''')
R('''<div style="overflow-x:auto;">
<table id="tablaBaremo">''', '''<div id="v190Top"></div>
<div style="overflow-x:auto;">
<table id="tablaBaremo">''')

# ---------------------------------------------------------------- Seguimiento: una tarea retirada no se «da hoy» (se dice por cuál)
R('''            e.pend && e.est !== "sin" && e.est !== "curso")''',
  '''            e.pend && e.est !== "sin" && e.est !== "curso" &&
            !(window.__v190 && window.__v190.retirada(e.k) && ((l += `<span class="hint v190-seg" style="margin:0">Tarea vieja: para darla de nuevo usá ${h(window.__v190.enTxt(window.__v190.retirada(e.k)) || "otra")}</span>`), 1)))''')

# ---------------------------------------------------------------- asistente (código dormido)
# tareaDe: las retiradas no se eligen para trabajo nuevo (salvo las que ya están en la orden que se edita: segundo argumento)
R('''    const ok = cat.filter((a) => exist(a.id));''',
  '''    const V190 = !window.__v190No && window.__v190 ? window.__v190 : null, perm190 = Array.isArray(arguments[1]) ? arguments[1] : [];   // v190
    const ok = cat.filter((a) => exist(a.id) && !(V190 && V190.retirada(a.id) && perm190.indexOf(a.id) < 0));
    if (V190) { const v190 = V190.viejaDe(txt, perm190); if (v190) return v190; }''')
R('''        const r = tareaDe(t.tarea); if (r.err) return { err: r.err, r: { parecidas: r.parecidas } };''',
  '''        const r = tareaDe(t.tarea, acts); if (r.err) return { err: r.err, r: { parecidas: r.parecidas } };''')
R('''{ const r = tareaDe(s);''', '''{ const r = tareaDe(s, acts);''')
R('''var t = c.tareas[i], tr = tareaDe(t.tarea);''', '''var t = c.tareas[i], tr = tareaDe(t.tarea, o.actividades || []);''')
R('''    "- TAREAS NUEVAS (v159): SÍ PODÉS CREAR TAREAS NUEVAS''',
  '''    "- UNA SOLA TAREA DE CADA COSA (v190): antes de crear una tarea mirá parecidas_existentes de proponer_tarea_nueva: si ya hay una que es eso, proponé usar esa (no crees otra igual). Las tareas viejas (Acometida EPEC → tablero, Armado y colocación de tablero, Excavación y hormigonado de fundaciones, Preparación en galpón, Vínculo y luminarias, BPN, Limpieza y pintura, Verificación, Inspección de plaza, Pruebas y cierre) ya no se usan para órdenes nuevas: si las nombran, usá las nuevas (si hay dos, preguntá cuál). Las órdenes viejas que las tienen siguen andando.",
    "- TAREAS NUEVAS (v159): SÍ PODÉS CREAR TAREAS NUEVAS''')
IA = open(os.path.join(SRC, 'ia190.js'), encoding='utf-8').read()
MARCA = '''  // ===================================================================================================== v173: quién hace qué y horario'''
R(MARCA, IA.rstrip('\n') + '\n' + MARCA)

# ---------------------------------------------------------------- módulo
CSS = open(os.path.join(SRC, 'tareasUnicas190.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'tareasUnicas190.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="tareasUnicas190Css">\n' + CSS.strip() + '\n</style>\n<script id="tareasUnicas190">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')

# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
