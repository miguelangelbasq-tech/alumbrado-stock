"""v203 · la cuadrilla, más liviana (Ángel 08/12/2026: «está muy lenta… el celu de uno de la cuadrilla, muy lento para
moverse de un lugar a otro»). Vigías que revisaban la página entera (≈ 38.000 elementos, con todas las pantallas de la
oficina escondidas) cada segundo o con cada cambio: (1) appCelular (inputmode y «Más info») ahora mira solo lo que se
agregó; (2) sugerencias revisa los campos con lista solo si cambió algo; (3) materialesFichas busca la ficha por su id;
(4) atrasApp busca «Volver a las plazas» solo en su pantalla; (5) movPantallas guarda la lista de pantallas;
(6) reparto194 no recorre la página para quien no reparte. Y Mis tareas (fotos de Ángel): sin «Tus puntos» (está en
«Puntos» de la barra), sin «Hola, …», sin «Herramientas a tu cargo», y «Mis horas» con «Inicio» y «Fin» escritos.
Bandera __v203No. BASE_SHA = el ORIGINAL 202."""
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

# (1) appCelular: solo lo agregado
R('''  function T(t) {
    (t || document)
      .querySelectorAll('input[type="number"]:not([inputmode])')
      .forEach((e) => e.setAttribute("inputmode", "decimal"));
  }''', '''  function T(t) {
    const q = 'input[type="number"]:not([inputmode])';
    (t && t.matches && t.matches(q) && t.setAttribute("inputmode", "decimal"),
      (t || document).querySelectorAll(q).forEach((e) => e.setAttribute("inputmode", "decimal")));   // v203: también el mismo
  }''')
R('''  function N(t) {
    (t || document).querySelectorAll(".hint:not([data-ayuda]), .card > p:not([data-ayuda])").forEach((e) => {''',
  '''  function N(t) {
    const q = ".hint:not([data-ayuda]), .card > p:not([data-ayuda])", L = [...(t || document).querySelectorAll(q)];
    (t && t.matches && t.matches(q) && L.unshift(t));   // v203: también el mismo
    L.forEach((e) => {''')
R('''  let f = !1;
  function S() {
    ((f = !1), T(), N());
  }
  function O() {
    f || ((f = !0), requestAnimationFrame(S));
  }''', '''  let f = !1, Q3 = null;
  function S() {
    f = !1;
    const L = Q3; Q3 = null;   // v203: solo lo que se agregó (antes, la página entera con cada cambio)
    if (!L || window.__v203No) return (T(), N());
    L.forEach((e) => { e.isConnected && (T(e), N(e)); });
  }
  function O(ms) {
    if (ms && !window.__v203No) { Q3 = Q3 || new Set(); for (const m of ms) for (const n of m.addedNodes) n.nodeType === 1 && Q3.add(n); }
    else if (ms) Q3 = null;
    f || ((f = !0), requestAnimationFrame(S));
  }''')
# (2) sugerencias: solo los campos que se agregaron
R('''  (setInterval(v, 1e3), v(), (window.__sugerencias = { preparar: v, mostrar: g, cerrar: u, elegir: w, esTactil: p }));''',
  '''  let suc3 = null;   // v203: los campos con lista de lo que se agregó (antes, la página entera cada segundo)
  const v3 = (t) => { const e = t.getAttribute("list"); e && ((t.dataset.sugList = e), t.removeAttribute("list"), t.setAttribute("autocomplete", "off")); };
  try { new MutationObserver((ms) => { if (window.__v203No) return; suc3 = suc3 || new Set(); for (const m of ms) for (const n of m.addedNodes) n.nodeType === 1 && suc3.add(n); }).observe(document.documentElement, { childList: !0, subtree: !0 }); } catch {}
  (setInterval(() => {
    if (window.__v203No) return v();
    if (!suc3 || !p()) return;
    const L = suc3; suc3 = null;
    L.forEach((n) => { if (!n.isConnected) return; n.matches && n.matches("input[list]") && v3(n); n.querySelectorAll && n.querySelectorAll("input[list]").forEach(v3); });
  }, 1e3), v(), (window.__sugerencias = { preparar: v, mostrar: g, cerrar: u, elegir: w, esTactil: p }));''')
# (3) materialesFichas: por id
R('''  function z() {
    ((q = !1),
      document.querySelectorAll(F).forEach(function (t) {''',
  '''  function z3() {   // v203: la ficha por su id (antes, la página entera con cada cambio)
    if (window.__v203No) return document.querySelectorAll(F);
    var l = [], a = document.getElementById("pfFoto"), b = document.getElementById("hrModal");
    a && a.hasAttribute("data-cod") && l.push(a);
    b && b.querySelectorAll(".hr-foto[data-hrq]").forEach(function (x) { l.push(x); });
    return l;
  }
  function z() {
    ((q = !1),
      z3().forEach(function (t) {''')
# (4) atrasApp: la ficha de la plaza en su pantalla
R('''[...document.querySelectorAll('[data-fp="volver"]')]''',
  '''[...document.querySelectorAll(window.__v203No ? '[data-fp="volver"]' : '#viewPlaza [data-fp="volver"]')]''')
# (5) movPantallas: la lista de pantallas guardada
R('''  function vistaVisible() {
    var l = document.querySelectorAll(".wrap[id^=view]");''',
  '''  var vis3 = null, vis3t = 0;
  function vistas3() {   // v203: la lista de pantallas, guardada 3 s (antes, la página entera cada vez)
    if (window.__v203No) return document.querySelectorAll(".wrap[id^=view]");
    var n = Date.now();
    if (!vis3 || n - vis3t > 3000 || vis3.some(function (e) { return !e.isConnected; })) { vis3 = [].slice.call(document.querySelectorAll(".wrap[id^=view]")); vis3t = n; }
    return vis3;
  }
  function vistaVisible() {
    var l = vistas3();''')
R('''    [].forEach.call(document.querySelectorAll(".wrap[id^=view]"), function (e) { if (!mirados.has(e)) {''',
  '''    [].forEach.call(vistas3(), function (e) { if (!mirados.has(e)) {''')
# (6) reparto194
R('''    if (!puede()) { document.querySelectorAll(".rp9-ent").forEach((x) => x.remove()); return; }''',
  '''    if (!puede()) { (window.__v203No ? [...document.querySelectorAll(".rp9-ent")] : [$("rp194Ent"), $("rp194Tb")]).forEach((x) => x && x.remove()); return; }''')

# (7) la lista de «Hechas» del Itemizado (≈ 16.000 elementos) no se arma en el celu de la cuadrilla con Avance escondido
R('''  function ua() {
    const e = document.getElementById("hechasLista");
    if (!e) return;''', '''  function ua() {
    const e = document.getElementById("hechasLista");
    if (!e) return;
    if (!window.__v203No && document.body && document.body.classList.contains("inicio-crew")) {   // v203: pendiente hasta que se abra
      const av = document.getElementById("viewAvance");
      if (!av || getComputedStyle(av).display === "none") {
        if (!ua.__p3) { ua.__p3 = setInterval(() => { const v = document.getElementById("viewAvance"); if (v && getComputedStyle(v).display !== "none") { clearInterval(ua.__p3); ua.__p3 = 0; ua(); } }, 1500); }
        window.__ua203 = (window.__ua203 || 0) + 1;
        e.firstChild && (e.innerHTML = "");   // la que se armó antes de saber que era la cuadrilla
        return;
      }
    }''')
# (8) la cuadrilla sin Mi tablero, Normas y planos, Planificación ni Cálculos rápidos (Ángel 08/12: «nadie los usa»)
R("""    Object.values(d).forEach((e) => {
      e.hojas.guias !== "editar" && (e.hojas.guias = "ver");
    }));""", """    Object.values(d).forEach((e) => {
      e.hojas.guias !== "editar" && (e.hojas.guias = "ver");
    }),
    window.__v203No || ["cuadrilla", "operario"].forEach((r) => { d[r].hojas.calc = d[r].hojas.plan = d[r].hojas.normas = "oculto"; d[r].txt = "Marca sus tareas; mira el pañol, el mapa y las guías"; }));   // v203""")
R("""    if (e === "tablero") return !window.__v155No && m() && m().rol === "direccion" ? "oculto" : "editar";""",
  """    if (e === "tablero") return (!window.__v155No && m() && m().rol === "direccion") || (!window.__v203No && m() && /^(cuadrilla|operario)$/.test(m().rol || "")) ? "oculto" : "editar";   // v203: la cuadrilla sin «Mi tablero\"""")
R("""<button type="button" class="cd-link" data-cd="calc">Cálculos rápidos</button>""",
  """${window.__v203No ? '<button type="button" class="cd-link" data-cd="calc">Cálculos rápidos</button>' : ""}""")
# (9) herramientas: un ítem del menú «🧰 Mis herramientas»
R("""  function na() {
    const a = d("viewMisTareas"),""", """  window.__herr203 = (p) => R(p).map((s) => ({ codigo: s.codigo, nombre: s.nombre, desde: j(s.asignada.desde), mini: s.fotoMini || "", ico: x[s.cat] || "🧰" }));   // v203
  function na() {
    const a = d("viewMisTareas"),""")

# (10) la tarjeta de la tarea, opción A (Ángel 08/12): solo lo tuyo, «Empezaste … · terminaste …», sin «¿Cuánto?» ni
# «Se hizo / No se hizo»: las fotos de tus columnas dicen qué se hizo (módulo tarjetaA203)
R("""      e.mio > 0
        ? r.push(`Te tocan ${u(e.mio)} de ${u(e.prevTotal || e.prev)} ${E(t, e.prevTotal || e.prev)}`)""",
  """      !window.__v203No
        ? r.push(e.mio > 0 ? `Te tocan ${u(e.mio)} ${E(t, e.mio)}` : `Para toda la cuadrilla: ${u(e.resto)} ${E(t, e.resto)}`)
        : e.mio > 0
        ? r.push(`Te tocan ${u(e.mio)} de ${u(e.prevTotal || e.prev)} ${E(t, e.prevTotal || e.prev)}`)""")
R("""      e.mio > 0 && e.resto > 0 && r.push(`+ ${u(e.resto)} de la cuadrilla`),
      e.otros &&""", """      window.__v203No && e.mio > 0 && e.resto > 0 && r.push(`+ ${u(e.resto)} de la cuadrilla`),
      window.__v203No && e.otros &&""")
R("""(m.otrosEq ? " · otros: " + l(m.otrosEq) : "")""", """(m.otrosEq && window.__v203No ? " · otros: " + l(m.otrosEq) : "")""")
R("""    return `<div class="vim-cab no-print on"><span><b>▶ En marcha desde ${hhmm(ini.ts)} · ${esc(durTxt(m))}</b>""",
  """    if (!window.__v203No) return `<div class="vim-cab no-print on a3-ts"><span>▶ Empezaste <b>${hhmm(ini.ts)}</b> · terminaste <b>—</b> <small class="a3-dur">${esc(durTxt(m))}</small></span></div>`;   // v203
    return `<div class="vim-cab no-print on"><span><b>▶ En marcha desde ${hhmm(ini.ts)} · ${esc(durTxt(m))}</b>""")

# Mis tareas: sin «Hola», sin «Tus puntos», sin herramientas; «Inicio» y «Fin»
R('''    a += `<div class="mt-hola"><span class="mt-av"''', '''    window.__v203No && (a += `<div class="mt-hola"><span class="mt-av"''')
R('''<small>${l(bt(H()))} · tus tareas</small></div></div>`;''', '''<small>${l(bt(H()))} · tus tareas</small></div></div>`);''')
R('''    let t = c("mpCard");
    if (!r) {''', '''    let t = c("mpCard");
    if (!r || !window.__v203No) {   // v203: «Tus puntos» está en «Puntos» de la barra''')
R('''    let i = d("mtHerr");
    const n = r ? R(r) : [];''', '''    let i = d("mtHerr");
    const n = r && window.__v203No ? R(r) : [];   // v203: sin «Herramientas a tu cargo» en Mis tareas''')
R('''<div class="mt-bloque"><h4>Mis horas</h4><div class="mt-horas"><input type="time" class="mt-hini" value="${l(s.ini || t.horaInicio || "")}"><span>→</span><input type="time" class="mt-hfin" value="${l(s.fin || t.horaFin || "")}"></div>
<div class="mt-ot-meta" style="margin-top:6px;">Si te fuiste antes o te quedaste más, cambialo.</div></div>''',
  '''<div class="mt-bloque"><h4>Mis horas</h4>${window.__v203No ? "" : `<div class="mt-hres">▶ Empezaste <b>${l(s.ini || t.horaInicio || "—")}</b> · terminaste <b>${l(s.fin || t.horaFin || "—")}</b><button type="button" class="mt-hed" data-a3h="${l(t.id)}" aria-label="Cambiar las horas">✎ Cambiar</button></div>`}<div class="mt-horas${window.__v203No || (window.__a3h && window.__a3h[t.id]) ? "" : " a3-cerr"}">${window.__v203No ? "" : '<label class="mt-hl3"><span>Empezaste</span>'}<input type="time" class="mt-hini" value="${l(s.ini || t.horaInicio || "")}">${window.__v203No ? "" : "</label>"}<span>→</span>${window.__v203No ? "" : '<label class="mt-hl3"><span>Terminaste</span>'}<input type="time" class="mt-hfin" value="${l(s.fin || t.horaFin || "")}">${window.__v203No ? "" : "</label>"}</div>
<div class="mt-ot-meta${window.__v203No || (window.__a3h && window.__a3h[t.id]) ? "" : " a3-cerr"}" style="margin-top:6px;">Si te fuiste antes o te quedaste más, cambialo.</div></div>''')
R('''.mt-horas input{
  flex:1 1 0;''', '''.mt-hl3{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:4px;margin:0;font:700 12.5px var(--disp);color:var(--text-soft)}   /* v203 */
.mt-hl3 input{flex:none!important}
.mt-horas.a3-cerr,.mt-ot-meta.a3-cerr{display:none!important}
.mt-hres{display:flex;align-items:center;gap:6px;flex-wrap:wrap;background:#EAF2F7;border-radius:14px;padding:8px 8px 8px 12px;font-size:14.5px;color:#475569}
.mt-hres b{color:#0D1424;font-family:"JetBrains Mono",monospace}
.mt-hed{margin-left:auto;min-height:44px;padding:0 12px;border-radius:999px;border:1px solid #c9d6e3;background:#fff;color:#1E6F91;font-weight:700}
.mt-tarea>.t,.mt-tarea>.d{position:relative;overflow-wrap:anywhere}
.mt-tarea>.d{line-height:1.4;margin-top:6px}
.mt-horas>span{align-self:flex-end;padding-bottom:12px}
.mt-horas input{
  flex:1 1 0;''')

MOD = open(os.path.join(SRC, 'misHerr203.html'), encoding='utf-8').read() + '\n' + open(os.path.join(SRC, 'tarjetaA203.html'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', MOD + '\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
