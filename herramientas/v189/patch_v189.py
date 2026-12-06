"""v189 · La app que titila y se traba (pedido de Ángel 06/12/2026: «la app se tilda mucho. Cuando entro, las partes del
menú empiezan a titilar y las cosas tardan en cargar. Lo mismo con las órdenes de trabajo en el tablero, para todos los de
la oficina: empieza a titilar, tenés que perseguir el botón con el mouse para apretarlo»).

Lo que se encontró (medido con la v188 publicada, admin, 250 obras, ver herramientas/v189/medidas.txt):
 1) MENÚ · desde la v186: «📋 Itemizado» se pone pegado a «Avance de obra» (plan186, cada 2,5 s y al abrir el menú), o sea
    ENTRE el botón y sus subíndices (.menu-subs de avanceTipos: Plazas · Barrios · Otras). avanceTipos ve que al botón le
    falta su caja y crea OTRA; plan186 ve que «Itemizado» ya no está pegado y lo vuelve a mover… cada 2,5 s, para siempre:
    se mueven 3 botones y aparece una caja nueva (la vieja queda colgada debajo de «Gantt», que pasa a tener «▸»): con el
    menú abierto se ve titilar, y las cajas se juntan (24 por minuto, 1.440 por hora) y cada vigía del menú las recorre:
    la app se pone cada vez más pesada. Cada vuelta además dispara los vigías del menú (aviso de negativos, reservas,
    sesión) que vuelven a escribir sus carteles y botones (el «Cerrar sesión», el «Revisar» del cartel) aunque no cambien.
    Y cada vez que se abre el menú se rearmaba entero (y los módulos le volvían a poner sus ítems de a uno: aparecen
    «Certificación», «Tablero del dueño», «Guardián», «Chat», «Itemizado», «Gantt», los ▸ … en el primer medio segundo).
 2) TABLERO DE ÓRDENES · con cada cambio de cualquier orden (la cuadrilla manda una foto, una marca) el tablero se rearma
    entero (todos los botones nuevos: un clic que empieza en el botón viejo y termina en el nuevo se pierde) y el bloque de
    la verificación (v150, «✅ Está bien · Cerrar con esto · Ver…») se volvía a poner recién al segundo siguiente: durante
    80–400 ms la tarjeta queda 200 px más corta y todos los botones de abajo suben y bajan («hay que perseguir el botón»).
    Lo mismo «⭐ Puntos» y «✏ Corregir cierre» en las cerradas (hasta 1 s después).
Arreglo (bandera __v189No = todo como la v188):
 1) plan186 pone «Itemizado» después de los subíndices de «Avance» (no en el medio); el menú se arma una vez al cargar y
    al abrirlo no se rearma si no cambió nada; los carteles y globitos del menú y de la sesión no se reescriben iguales.
 2) El tablero no se reescribe si quedó igual; si cambia, lo que le agregan otros módulos a cada tarjeta (verificación,
    ⭐ Puntos, ✏ Corregir cierre) se pone antes de que se dibuje (módulo tableroQuieto189).
Sin reglas nuevas.
BASE_SHA = el ORIGINAL 188r (rearmado el 06/12/2026 desde el index publicado de la v188).
Uso: python3 patch_v189.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v189No' not in t, 'ya tiene la v189'

# ---------------------------------------------------------------- 1) menú
# plan186: «Itemizado» va después de los subíndices de «Avance» (.menu-subs), no entre el botón y su caja
R('''    if (m.previousElementSibling !== ref) ref.insertAdjacentElement("afterend", m);''',
'''    // v189: si el botón de referencia tiene sus subíndices (.menu-subs de avanceTipos) el ítem va después de ellos: puesto
    // en el medio, avanceTipos creaba otra caja y este la volvía a mover, cada 2,5 s (el menú titilaba y las cajas se juntaban)
    let ancla = ref;
    if (!window.__v189No) while (ancla.nextElementSibling && ancla.nextElementSibling !== m && ancla.nextElementSibling.classList.contains("menu-subs")) ancla = ancla.nextElementSibling;
    if (m.previousElementSibling !== ancla) ancla.insertAdjacentElement("afterend", m);''')

# el menú lateral: se arma una vez (al cargar) y al abrirlo no se rearma si quedó igual (los módulos no le vuelven a
# poner sus ítems de a uno delante de la persona)
R('''  function _() {
    const a = document.getElementById("menuLista");
    a &&
      ((a.innerHTML =
        '<div id="menuSesion"></div>' +''',
'''  function _() {
    const a = document.getElementById("menuLista");
    if (a && !window.__v189No) {   // v189: igual que la vez anterior → no se toca
      const h = '<div id="menuSesion"></div>' + q.map((t) => `<button type="button" class="menu-item" data-vista="${t.v}"><span class="menu-ico">${t.ico}</span>${t.txt}</button>`).join("");
      if (a.__h189 === h && a.querySelector("#menuSesion") && a.querySelector("#menuFuentes")) return;
      a.__h189 = h;
    }
    a &&
      ((a.innerHTML =
        '<div id="menuSesion"></div>' +''')
R('''  ((window.abrirMenuLateral = function () {
    const a = document.getElementById("menuLateral");
    a && (_(), (a.style.display = ""), requestAnimationFrame(() => a.classList.add("abierto")));
  }),''',
'''  window.__v189No ||
    setTimeout(() => {   // v189: el menú se arma al cargar (escondido): los módulos le ponen sus ítems antes de abrirlo
      try {
        const a = document.getElementById("menuLista");
        a && !a.firstChild && _();
      } catch {}
    }, 0);
  ((window.abrirMenuLateral = function () {
    const a = document.getElementById("menuLateral");
    a && (_(), (a.style.display = ""), requestAnimationFrame(() => a.classList.add("abierto")));
  }),''')

# la caja de la sesión del menú: no se reescribe igual (el botón «Cerrar sesión» se rearmaba con cada vigía del menú)
R('''    const a = u();
    if (a) {
      ((e.innerHTML = `<div class="ses-caja dentro">''',
'''    const a = u();
    if (!window.__v189No) {   // v189
      const k = a ? "1|" + (a.email || "") + "|" + (window.PERMISOS && typeof PERMISOS.listo == "function" && !PERMISOS.listo() ? 0 : 1) : "0";
      if (e.__k189 === k && e.firstChild) return;
      e.__k189 = k;
    }
    if (a) {
      ((e.innerHTML = `<div class="ses-caja dentro">''')

# carteles y globitos del aviso de negativos y de las reservas: no se reescriben iguales
R('''a.innerHTML = V(t, "stock");''', '''window.__poner189(a, V(t, "stock"));''')
R('''(a.innerHTML = V(t, "inicio")))''', '''window.__poner189(a, V(t, "inicio")))''')
R('''        a.appendChild(e)),
        (e.textContent = t));''',
'''        a.appendChild(e)),
        window.__texto189(e, t));''')
R('''(i.textContent = "📦" + c));''', '''window.__texto189(i, "📦" + c));''')
R('''(e.innerHTML = `<span class="ico">📦</span><span class="t">${i}</span><button type="button" data-rs-abrir="">Ver reservas</button>`))''',
'''window.__poner189(e, `<span class="ico">📦</span><span class="t">${i}</span><button type="button" data-rs-abrir="">Ver reservas</button>`))''')

# ---------------------------------------------------------------- 2) tablero de órdenes
# con el tablero ya armado no se vuelve a armar la cabecera (buscador y «+ Nueva orden»)
R('''      if (document.activeElement && document.activeElement.id === "otTbBuscar" && f("otTbCols")) {''',
'''      if ((document.activeElement && document.activeElement.id === "otTbBuscar" && f("otTbCols")) || (!window.__v189No && f("otTbCols") && t.contains(f("otTbCols")) && f("otTbBuscar") && t.contains(f("otTbBuscar")))) {   // v189''')
R('''    t.innerHTML = e.length
      ? `<div class="ot-aviso" style="background:#eef6fa; border-color:#c9e3ee; color:#1f4f63;">📱''',
'''    window.__poner189(t, e.length
      ? `<div class="ot-aviso" style="background:#eef6fa; border-color:#c9e3ee; color:#1f4f63;">📱''')
R('''<button type="button" class="btn-ghost" data-ota="preparar" style="width:auto; margin:0 0 0 auto; flex:0 0 auto;">Preparar</button></div>`
      : "";''',
'''<button type="button" class="btn-ghost" data-ota="preparar" style="width:auto; margin:0 0 0 auto; flex:0 0 auto;">Preparar</button></div>`
      : "");''')
# las columnas: si quedaron iguales no se reescriben (los botones siguen siendo los mismos)
R('''(t.classList.add("tb-sub-on"), (t.innerHTML = window.__tbSubHtml({ ...o, anul: n }, Et)));''',
'''(t.classList.add("tb-sub-on"), window.__poner189(t, window.__tbSubHtml({ ...o, anul: n }, Et)));''')
# lo que otros módulos le agregan a cada tarjeta se pone en el mismo momento (antes de que se dibuje)
R('''        s.__h !== o && ((s.innerHTML = o), (s.__h = o));
      });
  }''',
'''        s.__h !== o && ((s.innerHTML = o), (s.__h = o));
      });
  }
  window.__v189No || (window.__tb189Deco = window.__tb189Deco || []).push(() => Et());   // v189: la verificación en la tarjeta, al toque''')
R('''(setInterval(G, 900), (window.__puntosEditar = {''',
'''(window.__v189No || (window.__tb189Deco = window.__tb189Deco || []).push(G), setInterval(G, 900), (window.__puntosEditar = {''')
R('''  setInterval(botones, 1000);''',
'''  setInterval(botones, 1000);
  window.__v189No || (window.__tb189Deco = window.__tb189Deco || []).push(botones);   // v189''')

# ---------------------------------------------------------------- 3) Planificación escondida
# v187 dejaba pendiente el dibujo de Planificación solo para la cuadrilla; en la oficina cada cambio de cualquier orden la
# redibujaba entera aunque no se vea (≈ 55 ms con 250 obras, de los ≈ 200 ms de cada cambio). Ahora también en la oficina:
# queda pendiente y se dibuja al abrirla (al toque, desde mostrarVista; el relojito de 700 ms queda de respaldo).
R('''  const crew = () => !off() && !!document.body && document.body.classList.contains("inicio-crew");''',
'''  const crew = () => !off() && !!document.body && document.body.classList.contains("inicio-crew");
  const ofi = (nombre) => !window.__v189No && nombre === "renderPlanGrid";   // v189: Planificación escondida, también en la oficina''')
R('''      if (crew() && !visible(VISTAS[nombre])) { PEND.add(nombre);''', '''      if ((crew() || ofi(nombre)) && !visible(VISTAS[nombre])) { PEND.add(nombre);''')
R('''  setInterval(() => {
    if (!PEND.size) return;
    PEND.forEach((nombre) => { if (!crew() || visible(VISTAS[nombre])) { PEND.delete(nombre); try { window[nombre](); } catch (e) { console.warn("[v187]", nombre, e); } } });
  }, 700);
  window.__pl187 = { orden, boton, planos, estado: () => ({ pend: Array.from(PEND), saltos: Object.assign({}, saltos) }) };''',
'''  const pendientes = () => {
    if (!PEND.size) return;
    PEND.forEach((nombre) => { if ((!crew() && !ofi(nombre)) || visible(VISTAS[nombre])) { PEND.delete(nombre); try { window[nombre](); } catch (e) { console.warn("[v187]", nombre, e); } } });
  };
  setInterval(pendientes, 700);
  window.__pl187 = { orden, boton, planos, pendientes, estado: () => ({ pend: Array.from(PEND), saltos: Object.assign({}, saltos) }) };''')

# ---------------------------------------------------------------- módulos
# __poner189 / __texto189 tienen que existir antes de cualquier pintado: van al principio (después de relojitosAhorro)
PONER = open(os.path.join(SRC, 'poner189.js'), encoding='utf-8').read()
m = re.search(r'<script id="relojitosAhorro">.*?</script>\n', t, re.S); assert m
R(m.group(0), m.group(0) + '<script id="poner189">\n' + PONER.strip() + '\n</script>\n')
MOD = open(os.path.join(SRC, 'tableroQuieto189.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<script id="tableroQuieto189">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')

# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
