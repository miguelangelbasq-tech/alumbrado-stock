"""v191 · Fotos con nombre libre (pedido de Ángel 06/12/2026: «que saquen la cantidad de fotos que quieran, sin una orden
específica. Sí o sí tiene que tener fotos cada tarea, pero no fotos especificadas con nombres… que puedan editar el nombre
rápido y fácil (T1 · C2 · Col 4 o lo que sea, "Cambio VPN tablero")… tic, tic, tic… agregar fotos ya sacadas con el logo…
a mí y a la oficina en la cámara no me sale para escribir el nombre… detectar los nombres que escriben que son iguales…
que quede bien ordenado en obras y legajos»).
Módulo nombres191 (bandera __v191No = todo como la v190):
 1) Cámara de la app (barra/oficina, Modo obra, cámara C): «Nombre de la foto · ✎ Escribir», ‹ ›, nombres rápidos y
    «🖼 Galería»; la fila de la v164 y los botones de la v172 quedan escondidos (el dato sale igual: cat, num, k).
 2) __nom191.reconocer(texto, obra): «col 4», «c4», «T1 C1 Col 4»… → el nombre del plano; nada inventado.
 3) «✎ Nombre» en el visor → __moverFoto.mover (v152).
 4) «🖼 Galería»: fotos ya sacadas con la marca de siempre (fecha y lugar del EXIF si los tiene) por guardarFotoObra.
 5) Fotos de cada tarea sin mínimo ni máximo, diseño A (tira + «📷 Sacar fotos» + 🖼 + «💡 Ideas»); lo de antes queda escondido;
    la verificación v150 no marca fotos que faltan.
 6) Legajo › Fotos: Por columna · Por tarea · Por día (sin escribir la base); los nombres que no se reconocen, en naranja.
 7) Mis tareas: pasar de tarea con los nombres arriba entre ‹ › (en vez de los puntitos).
 8) Cuadrilla: barra Hoy · Cámara · Puntos · Galería · Perfil (sin Pañol ni en el menú; el Mapa queda en el menú). Galería: un álbum por obra,
    por columna / tarea / día. Puntos: en el Inicio «Hoy» y en la barra, por obra y cada tarea con su cuenta (aprobado / a confirmar).
Sin reglas nuevas.
BASE_SHA = el ORIGINAL 190.
Uso: python3 patch_v191.py ENTRADA.html SALIDA.html [--otra-base]"""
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
assert '__v191No' not in t, 'ya tiene la v191'

# ---------------------------------------------------------------- cámara de la barra (obraGps): el nombre escrito manda
R('''      h(() => N().ponerElig && N().ponerElig(t), null));''',
  '''      window.__nom191 && !window.__v191No && window.__nom191.eligB(t, a),   // v191: el nombre escrito
      h(() => N().ponerElig && N().ponerElig(t), null));''')
# ---------------------------------------------------------------- Modo obra / cámara C (fotosAlToque.N): el nombre escrito manda
R('''    h(() => _().ponerQue(e, r), null);''', '''    h(() => _().ponerQue(e, r), null);
    window.__nom191 && !window.__v191No && window.__nom191.dsFn(t, n);   // v191: el nombre escrito''')
# la foto que no es una unidad de la tarea va suelta pero queda «de la tarea» (kx, como la v171): cuenta para «Fotos de la tarea»
R('''(u.fotoPend[e.id] = u.fotoPend[e.id] || []).push(b);''',
  '''(u.fotoPend[e.id] = u.fotoPend[e.id] || []).push(b);
    a.dataset.kx191 && window.__nom191 && !window.__v191No && ((b.kx = a.dataset.kx191), (m.kx = a.dataset.kx191), (m.otra171 = 1));   // v191''')
R('''                num: a.num,
                mini: (o.s && o.s.mini) || a.miniB || "",''', '''                num: a.num,
                ...(a.kx ? { kx: a.kx, otra171: 1 } : {}),
                mini: (o.s && o.s.mini) || a.miniB || "",''')
R('''e.k ? { k: e.k, tarea: e.tarea } : {},''', '''e.k ? { k: e.k, tarea: e.tarea } : e.kx ? { kx: e.kx, otra171: 1 } : {},''', 2)
# ---------------------------------------------------------------- sello: el lugar del EXIF de una foto de la galería
R('''                y = await N();''', '''                y = n.__gps191 && n.__gps191.lat != null ? n.__gps191 : await N();   // v191: la galería trae el lugar de la foto''')
# ---------------------------------------------------------------- visor: «✎ Nombre»
R('''<button type="button" data-gp="mover" hidden>''', '''<button type="button" data-gp="nom191" hidden>✎<span>Nombre</span></button><button type="button" data-gp="mover" hidden>''')
R('''      r && (r.hidden = !(t.id && window.__moverFoto && !window.__v152No && window.__moverFoto.puedeVer(t.id)));''',
  '''      r && (r.hidden = !(t.id && window.__moverFoto && !window.__v152No && window.__moverFoto.puedeVer(t.id)));
      const r191 = n.el.querySelector('[data-gp="nom191"]');
      r191 && (r191.hidden = !(t.id && window.__nom191 && window.__nom191.puedeRenombrar(t.id)));''')
R('''        if (h === "mover" && window.__moverFoto && !window.__v152No) {''',
  '''        if (h === "nom191" && window.__nom191) {   // v191
          const p = b.id;
          window.__nom191.renombrar(p, {
            alListo: (nn) => {
              n && n.items[n.i] && n.items[n.i].id === p && (nn && (n.items[n.i].titulo = nn), delete n.items[n.i].datos, F.delete(p), B());
            },
          });
          return;
        }
        if (h === "mover" && window.__moverFoto && !window.__v152No) {''')
# ---------------------------------------------------------------- legajo › fotos ordenadas
R('''if (!t.length) return '<div class="ng-nota">Todavía no hay fotos de esta obra.</div>';''',
  '''if (window.__nom191 && !window.__v191No) { const h191 = window.__nom191.legajoHtml(a, t); if (h191 != null) return h191; }   // v191: por columna / tarea / día
    if (!t.length) return '<div class="ng-nota">Todavía no hay fotos de esta obra.</div>';''')
R('''window.__lgFotosOlvidar = (a) => {''', '''window.__lgFotosPintar = () => { const t = j(b); t && d("lgFotos") && ((d("lgFotos").innerHTML = N(t)), B()); };   // v191
  window.__lgFotosOlvidar = (a) => {''')
# ---------------------------------------------------------------- Modo obra: las fotos de la tarea y «🖼 Galería»
R('''${window.__pasosTarea ? window.__pasosTarea.botonObra(a, t.p) : ""}''', '''${window.__pasosTarea ? window.__pasosTarea.botonObra(a, t.p) : ""}${window.__nom191 && !window.__v191No ? window.__nom191.obraHtml(a, t) : ""}''')
# ---------------------------------------------------------------- verificación v150: con nombre libre no pide una foto por columna; sí al menos una
R('''(Gt(e) &&''', '''(Gt(e) && !(window.__nom191 && !window.__v191No) &&''')
R('''return q && !q.borrada && (q.k === e || q.k === st(e));''', '''return q && !q.borrada && (q.k === e || q.k === st(e) || (!window.__v191No && q.kx === e));''')
R('''if (Object.values(E(s)).filter((r) => r && r.k === o.dataset.k && l(r.num) === l(a.dataset.fln)).length >= 4) {''',
  '''if (Object.values(E(s)).filter((r) => r && r.k === o.dataset.k && l(r.num) === l(a.dataset.fln)).length >= (window.__equipoMaxFotos || 4)) {''')

# ---------------------------------------------------------------- barra de la cuadrilla: «Galería» en lugar de «Pañol» (Ángel 06/12)
R('''      ? ["hoy", "camara", "mapa", "panol", "perfil"]''',
  '''      ? window.__gal191 && window.__gal191.on() ? ["hoy", "camara", window.__pt191 && window.__pt191.on() ? "puntos" : "mapa", "galeria", "perfil"] : ["hoy", "camara", "mapa", "panol", "perfil"]   // v191: sin Pañol, con Puntos y Galería''')
R('''      panol: { t: "Pañol", i: "caja", ir: () => e.ir("stock"), on: (t) => t === "stock", ve: () => e.ve("stock") },''',
  '''      panol: { t: "Pañol", i: "caja", ir: () => e.ir("stock"), on: (t) => t === "stock", ve: () => e.ve("stock") },
      galeria: { t: "Galería", i: "foto", ir: () => window.__gal191 && window.__gal191.abrir(), on: () => !!(window.__gal191 && window.__gal191.abierta()), ve: () => !!(window.__gal191 && window.__gal191.on()) },   // v191
      puntos: { t: "Puntos", i: "estrella", ir: () => window.__pt191 && window.__pt191.abrir(), on: () => !!(window.__pt191 && window.__pt191.abierta()), ve: () => !!(window.__pt191 && window.__pt191.on()) },   // v191''')
R('''              l = d.on(c, u);''', '''              l = window.__nav191 && window.__nav191() ? r === window.__nav191() : d.on(c, u);   // v191: Galería / Puntos abiertas''')
R('''ieReloj|navTab|fssAviso|uvPanel|edBanner|cdIns|sugCaja)$/,''', '''ieReloj|navTab|fssAviso|uvPanel|edBanner|cdIns|sugCaja|g191Ov|pt191Ov)$/,''')

R('''      reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',''', '''      reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      estrella: '<path d="M12 3.8l2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.6l-5 2.6.9-5.6-4-3.9 5.6-.8z"/>',   // v191: «Puntos» en la barra''')
# ---------------------------------------------------------------- Inicio «Hoy» de la cuadrilla: los puntos arriba (Ángel 06/12)
R('''      d = (Z[u.pant] || Z.hoy)();''', '''      d = (Z[u.pant] || Z.hoy)();
      window.__pt191 && !window.__v191No && (u.pant || "hoy") === "hoy" && (d = window.__pt191.enHoy(d));   // v191''')

# ---------------------------------------------------------------- módulo
CSS = open(os.path.join(SRC, 'nombres191.css'), encoding='utf-8').read()
MOD = open(os.path.join(SRC, 'nombres191.js'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', '<style id="nombres191Css">\n' + CSS.strip() + '\n</style>\n<script id="nombres191">\n' + MOD.strip() + '\n</script>\n<script id="revisarAppDiag">')

# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
