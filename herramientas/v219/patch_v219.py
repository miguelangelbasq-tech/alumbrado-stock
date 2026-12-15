"""v219 · La app más rápida (Ángel 15/12: «hay reportes de que lo andan lento, por ejemplo a Pablo… velocidad de la app,
para sacar fotos, para escribir, para que le aparezcan las cosas» → «arreglá todo»).
1) La barra de abajo y el «atrás» ya no revisan toda la pantalla cada 0,7 s / 1 s: lo hacen después de un toque o de un
   cambio en la página (las llamadas seguidas se juntan en una) y, si no pasa nada, cada 2,5 s / 3 s.
2) El celu de la cuadrilla arranca liviano: 27 partes que son solo de la oficina (guías y normas, orden sugerida, gastos,
   certificación, Gantt, carpetas, Supervisor, informes…) quedan guardadas sin leer al abrir y se leen por atrás después
   de que aparece «Hoy». Para la oficina, el pañol, Dirección y «solo mirar» corren igual que siempre (mismo lugar y orden).
Módulo `liviana219`, bandera __v219No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 218."""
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

# 1a) barra de abajo: las llamadas seguidas se juntan y, quieta, revisa cada 2,5 s
R('''  function s() {
    let t = p("navN1");''',
  '''  let u219 = 0,   // v219: última revisión, revisión pendiente y «algo cambió»
    p219 = 0,
    d219 = 1;
  function s() {
    if (!window.__v219No) {
      const a219 = Date.now() - u219;
      if (a219 < 60) {
        p219 || (p219 = setTimeout(() => ((p219 = 0), s()), 60 - a219));
        return;
      }
      ((u219 = Date.now()), (d219 = 0));
    }
    const y0 = y;
    s0();
    y !== y0 && (d219 = 1);   // cambió (se escondió o volvió): se vuelve a mirar en la vuelta siguiente
  }
  function s0() {
    let t = p("navN1");''')
R('''    setInterval(s, 700),
    (window.__navN1 = { pintar: s, tapado: () => y, lista: k }),''',
  '''    setInterval(() => {
      (window.__v219No || d219 || Date.now() - u219 > 2500) && s();   // v219: quieta, cada 2,5 s
    }, 700),
    (function () {
      // v219: algo que aparece o se va en la página (hojas, cámara, menú) la hace revisar en la vuelta siguiente
      const q = (c) => String(c || "").replace(/(^|\\s)n1-on(\\s|$)/g, " ").replace(/\\s+/g, " ").trim();
      try {
        new MutationObserver((l) => {
          for (const r of l)
            if (r.type !== "attributes" || r.attributeName !== "class" || q(r.oldValue) !== q(document.body.className)) return void (d219 = 1);
        }).observe(document.body, { childList: !0, attributes: !0, attributeOldValue: !0, attributeFilter: ["class", "data-vista", "style"] });
      } catch {}
      ["touchstart", "pointerdown", "keydown"].forEach((e) => document.addEventListener(e, () => (d219 = 1), { capture: !0, passive: !0 }));
    })(),
    (window.__navN1 = { pintar: s0, tapado: () => y, lista: k }),''')

# 1a2) lo que aparece y desaparece con la barra se ignora a la tercera vez en 20 s (antes 6 s: con la revisión cada 2,5 s no llegaba nunca)
R('''if (((!o || n - o.t0 > 6e3) && ((o = { n: 0, t0: n }), h.set(t, o)), ++o.n >= 3)) {''',
  '''if (((!o || n - o.t0 > (window.__v219No ? 6e3 : 2e4)) && ((o = { n: 0, t0: n }), h.set(t, o)), ++o.n >= 3)) {''')
# 1b) «atrás»: las revisiones seguidas se juntan; después de un toque, una enseguida y otra a los 350 ms; quieto, cada 3 s
R('''  function u() {
    if (!(!r.listo || window.__atrasNo) && (Y(), !S()))''',
  '''  let u219 = 0,
    p219 = 0;
  function u() {
    if (!window.__v219No) {   // v219: si recién revisó, se junta con la siguiente
      const a219 = Date.now() - u219;
      if (a219 < 80) {
        p219 || (p219 = setTimeout(() => ((p219 = 0), u()), 80 - a219));
        return;
      }
      u219 = Date.now();
    }
    u0();
  }
  function u0() {
    if (!(!r.listo || window.__atrasNo) && (Y(), !S()))''')
R('''    (setInterval(u, 1e3), document.addEventListener("permisos-listos", () => setTimeout(u, 50)));''',
  '''    (setInterval(() => {
      (window.__v219No || Date.now() - u219 > 2900) && u();   // v219: quieto, cada 3 s (los toques y cambios ya lo llaman)
    }, 1e3),
      document.addEventListener("permisos-listos", () => setTimeout(u, 50)));''')
R('''      sync: u,''', '''      sync: u0,''')

# 1c) tablas de pantallas escondidas que se armaban al abrir (llegan los datos antes de que cargue arranqueRapido)
R('''function renderStockTabla() {
  const e = (document.getElementById("stockBuscar").value || "").trim().toLowerCase(),''',
  '''function renderStockTabla() {
  if (window.__oculto219 && window.__oculto219("viewStock", "stock", () => window.renderStockTabla())) return;   // v219: con el pañol escondido, se arma al abrirlo
  const e = (document.getElementById("stockBuscar").value || "").trim().toLowerCase(),''')
R('''function renderCatalogoTabla() {
  const e = document.getElementById("catTablaBody");
  if (!e) return;''',
  '''function renderCatalogoTabla() {
  const e = document.getElementById("catTablaBody");
  if (!e) return;
  if (window.__oculto219 && window.__oculto219("viewStock", "catalogo", () => window.renderCatalogoTabla())) return;   // v219''')
R('''  function Ce() {
    const e = document.getElementById("ctrTablaBody");
    if (!e) return;''',
  '''  function Ce() {
    const e = document.getElementById("ctrTablaBody");
    if (!e) return;
    if (window.__oculto219 && window.__oculto219("viewAvance", "contratista", Ce)) return;   // v219: precios del contratista, al abrir Avance''')
# el «Hechas» escondido miraba cada 0,4 s con getComputedStyle (fuerza a recalcular toda la página mientras arranca)
R('''        if (!ua.__p3) { ua.__p3 = setInterval(() => { const v = document.getElementById("viewAvance"); if (v && getComputedStyle(v).display !== "none") {''',
  '''        if (!ua.__p3) { ua.__p3 = setInterval(() => { const v = document.getElementById("viewAvance"); if (v && (window.__v219No || v.style.display !== "none") && getComputedStyle(v).display !== "none") {''')

# 1d) legajo plegable: buscaba en toda la página (≈ 38.000 elementos) con cada cambio; ahora con la lista que ya lleva el navegador
R('''  function n() {
    document.querySelectorAll(".card.lg-sec").forEach(g);
  }''',
  '''  function n() {
    if (!window.__v219No) {   // v219: la misma lista sin recorrer la página entera
      const l = document.getElementsByClassName("lg-sec");
      for (let i = 0; i < l.length; i++) l[i].classList.contains("card") && g(l[i]);
      return;
    }
    document.querySelectorAll(".card.lg-sec").forEach(g);
  }''')
# 1d2) y el vigía miraba cada cambio de toda la página: ahora Obras, el Mapa y lo que se agrega al body (el reloj de 2 s sigue)
R('''  }).observe(document.documentElement, { childList: !0, subtree: !0 }),
    setInterval(() => {
      try {
        n();
      } catch {}
    }, 2e3),
    (window.__lgPleg = {''',
  '''  }),
  (function (mo) {
    if (window.__v219No) return mo.observe(document.documentElement, { childList: !0, subtree: !0 });
    const vo = () => {
      ["viewObras", "viewMapa"].forEach((i) => {
        const x = document.getElementById(i);
        x && !x.__lg219 && ((x.__lg219 = 1), mo.observe(x, { childList: !0, subtree: !0 }));
      });
    };
    (mo.observe(document.body || document.documentElement, { childList: !0 }), vo(), document.addEventListener("DOMContentLoaded", vo));
  })(new MutationObserver(() => {
    l ||
      ((l = !0),
      requestAnimationFrame(() => {
        l = !1;
        try {
          n();
        } catch {}
      }));
  })),
    setInterval(() => {
      try {
        n();
      } catch {}
    }, 2e3),
    (window.__lgPleg = {''')
# 1e) el calendario de Planificación se dibujaba cada 0,8 s con la pantalla escondida
R('''  (setInterval(() => {
    (C(), L(), y(), b());
  }, 800),''',
  '''  (setInterval(() => {
    if (!window.__v219No) {   // v219: solo con Planificación a la vista
      const v = document.getElementById("viewPlanificacion");
      if (v && v.style.display === "none") return;
    }
    (C(), L(), y(), b());
  }, 800),''')

# 2) el celu de la cuadrilla arranca liviano
LAZY = ['normasFichas219', 'guiasObra', 'calcBarrio', 'informeGantt', 'gastosPro', 'catalogoArreglos', 'inicioDir', 'inicio186',
        'supervisor', 'remitoFoto', 'ordenSugerida', 'certMensual', 'matAvance', 'sinTarea', 'cierreVoz', 'pedidoCompras',
        'tableroDueno', 'mapaControl', 'informeSemanal', 'corregirCierre', 'auditorAvance', 'avanceRapido', 'guardianDatos',
        'carpetasObra', 'calc185', 'plan186', 'cerrar206']
# el de las normas no tenía nombre
R('''<script>
(function () {
  "use strict";
  const c = [],
    s = (e) => c.push(Object.assign({ tipo: "plano" }, e)),''',
  '''<script id="normasFichas219">
(function () {
  "use strict";
  const c = [],
    s = (e) => c.push(Object.assign({ tipo: "plano" }, e)),''')
for i in LAZY:
    a = '<script id="%s">' % i
    assert t.count(a) == 1, i
    k = t.index(a); e = t.index('</script>', k) + len('</script>')
    t = t[:k] + '<script type="text/plain" data-l219="1" id="%s">' % i + t[k + len(a):e] + '\n<script>window.__l219c("%s")</script>' % i + t[e:]
lv = open(os.path.join(SRC, 'liviana219.js'), encoding='utf-8').read()
R('<script id="poner189">', '<script id="liviana219">\n' + lv + '</script>\n<script id="poner189">')

ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
