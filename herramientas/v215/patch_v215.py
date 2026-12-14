"""v215 · calculadora completa (Ángel 14/12: «hicimos cálculo y faltaba BPN, la jabalina… ponía columnas metálicas y de
repente no le salían las BPN ni las jabalinas… y el barrio está incompleto») + «que no vuelva a tildarse».
Plaza: la puesta a tierra de las columnas sale aunque «Tablero» no esté incluido; en metálica, una jabalina por
columna aunque «Columnas» esté apagado (EPEC las pone) contando los vínculos de columna nueva; al cambiar el tipo de
columna, Vínculos y Obra civil lo siguen (si estaban iguales); aviso si Vínculos está apagado (sin BPN ni fusibles).
Barrio: las columnas subterráneas de la plaza llevan su caja de conexión (BPN, portafusible, fusible, separador,
punteras) y la medición de PAT, como la columna metálica de plaza («a confirmar» para barrio).
Módulo tildes215 (mide las trabadas en cada aparato → presencia.disp.tildes → Supervisor). Bandera __v215No.
Sin reglas nuevas. BASE_SHA = el ORIGINAL 214."""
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

# ---------- plaza · puesta a tierra independiente de «Tablero» y de «Columnas»
R('''  if (s) {
    const f = b,
      k = m.filter((q) => !q.virtual).length,
      j = (o && I === "Metálica" ? P : 0) + se,''',
  '''  // v215: columnas metálicas nuevas para la PAT: las de «Columnas» o, con «Columnas» apagado (EPEC las pone), las de los vínculos de columna nueva
  const __pq215 = window.__v215No
    ? (o && I === "Metálica" ? P : 0)
    : o
      ? (I === "Metálica" ? P : 0)
      : n && ne === "Metálica"
        ? Be.filter((x) => x.sobre !== "existente").reduce((a, x) => a + (x.columnas || 0), 0)
        : 0;
  if (s || (!window.__v215No && (__pq215 > 0 || (o && P > 0) || (n && pe > 0)))) {   // v215: la PAT de las columnas sale aunque el tablero no esté
    const f = b,
      k = s ? m.filter((q) => !q.virtual).length : 0,
      j = __pq215 + se,''')
R('''${se ? ` (${o && I === "Metálica" ? P : 0} nuevas + ${se} existentes con acometida nueva)` : ""} ${k > 1 ? ` + 1 en cada uno de los ${k} tableros generales` : k === 1 ? " + 1 en el tablero general" : " (el tablero es el del barrio o de transición: su PAT va en su sección)"}`''',
  '''${se ? ` (${__pq215} nuevas + ${se} existentes con acometida nueva)` : ""} ${k > 1 ? ` + 1 en cada uno de los ${k} tableros generales` : k === 1 ? " + 1 en el tablero general" : s ? " (el tablero es el del barrio o de transición: su PAT va en su sección)" : " (el tablero no está incluido en este cálculo: su jabalina no se suma)"}`''')
R('''          const q = o && I === "Metálica" ? P : 0,
            ee = w ? 0 : f,''',
  '''          const q = __pq215,
            ee = w ? 0 : f,''')
R('''          : k === 1
            ? "1 al final de cada circuito + 1 en el tablero general"
            : "1 al final de cada circuito (el tablero es el del barrio o de transición: su PAT va en su sección)",''',
  '''          : k === 1
            ? "1 al final de cada circuito + 1 en el tablero general"
            : s
              ? "1 al final de cada circuito (el tablero es el del barrio o de transición: su PAT va en su sección)"
              : "1 al final de cada circuito (el tablero no está incluido en este cálculo: su jabalina no se suma)",''')
# aviso: Vínculos apagado con columnas → no salen BPN ni fusibles
R('''  enlazarSinCodigoPorNombre($);
  const Ne = {''',
  '''  !window.__v215No &&
    !n &&
    ((o && P > 0) || Q > 0) &&
    y.push(
      "<b>«Vínculos y luminarias» está apagado:</b> sin esa sección no salen las <b>borneras BPN</b>, los portafusibles ni los fusibles de la caja de cada columna (dependen de cuántas luminarias lleva cada una). Si en esta obra van, prendé Vínculos y cargá los grupos.",
    );   // v215
  enlazarSinCodigoPorNombre($);
  const Ne = {''')
# al cambiar el tipo de columna (a mano), Vínculos y Obra civil lo siguen si estaban iguales
R('''  colTipoEl.addEventListener("change", poblarAlturas));''',
  '''  colTipoEl.addEventListener("change", poblarAlturas),
  (function () {   // v215: Vínculos y Obra civil siguen al tipo de Columnas si estaban iguales (solo cuando la persona toca el campo)
    let prev = colTipoEl.value, toco = 0;
    const armar = () => { toco = Date.now(); prev = colTipoEl.value; };
    ["pointerdown", "focus", "keydown"].forEach((ev) => colTipoEl.addEventListener(ev, armar));
    colTipoEl.addEventListener("change", () => {
      const nv = colTipoEl.value;
      if (!window.__v215No && Date.now() - toco < 60000)
        ["vincTipoCol", "civilTipoCol"].forEach((id) => {
          const x = document.getElementById(id);
          x && x.value === prev && x.value !== nv && ((x.value = nv), x.dispatchEvent(new Event("change", { bubbles: !0 })));
        });
      prev = nv;
    });
  })());''')
# ---------- barrio · columnas subterráneas con su caja de conexión y la medición de PAT
R('''        e.push(a(7010, "1,5 m fijo por columna", C(1.5 * Y), "m", "7.14")),
        e.push(_("Instalación de luminaria LED con acometida subterránea en columna metálica", na, "u", "1.38"))),''',
  '''        e.push(a(7010, "1,5 m fijo por columna", C(1.5 * Y), "m", "7.14")),
        window.__v215No ||
          (e.push(a(6002, "caja de conexión de la columna, una por columna (como la columna metálica de plaza · a confirmar para barrio)", Y, "u", "AP-CC-001/004")),
          e.push(a(3053, "uno por luminaria, en la caja de la columna", na, "u", "15.35")),
          e.push(a(3017, "2 A por luminaria, uno por portafusible", na, "u", "15.39")),
          e.push(a(2009, "fase, una por luminaria (a confirmar para barrio)", na, "u", "15.35 · ítem 63")),
          e.push(a(2008, "neutro, una por luminaria (a confirmar para barrio)", na, "u", "15.35 · ítem 63")),
          e.push(a(2010, "tierra, una por columna (a confirmar para barrio)", Y, "u", "15.35 · ítem 63")),
          e.push(a(2041, "separador fase / neutro+tierra, uno por columna", Y, "u", "15.35")),
          e.push(a(2028, "salida del portafusible a la luminaria, una por luminaria", na, "u", "planilla EMA")),
          e.push(_("Medición de PAT de la columna", Y, "u", "14.14"))),   // v215
        e.push(_("Instalación de luminaria LED con acometida subterránea en columna metálica", na, "u", "1.38"))),''')
# ---------- Supervisor: aparatos donde la app se trabó hoy
R('''          .concat(window.__dia201 && !window.__v201No ? window.__dia201.supHallazgos() : []);   // v201''',
  '''          .concat(window.__dia201 && !window.__v201No ? window.__dia201.supHallazgos() : [])   // v201
          .concat(window.__tildes215 && !window.__v215No ? window.__tildes215.supHallazgos() : []);   // v215''')
R('<style id="qz195Css">', '<script id="tildes215">\n' + rd('tildes215.js') + '</script>\n<style id="qz195Css">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
