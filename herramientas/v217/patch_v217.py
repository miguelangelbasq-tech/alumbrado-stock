"""v217 · el buscador de Obras sin tildarse (Ángel 15/12: «cuando intenta escribir se tilda mucho… como que se mueve»).
Antes cada letra rearmaba toda la pantalla de Obras (también el buscador: el teclado perdía lo que estaba escribiendo,
el botón «Ordenar mayúsculas» salía y volvía) y recalculaba el avance de todas las obras: ≈ 1 s por letra en el celu.
Ahora la lista se dibuja entera una vez y cada letra solo esconde las que no coinciden (mismo texto de búsqueda:
nombre, barrio, ID y dirección). Bandera __v217No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 216."""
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
# 1) la lista entera (sin el filtro del texto) y el texto de cada obra para filtrar
R('''    const l = m === "todas" ? e : e.filter((o) => (o.tipoObra || "plaza") === m),
      g = C(T),''',
  '''    const l = m === "todas" ? e : e.filter((o) => (o.tipoObra || "plaza") === m),
      __t217 = window.__v217No || (window.__lg217 = { C: C, txt: new Map(l.map((o) => [String(o.id), C([o.nombre, o.barrio, o.obraId, o.direccion].join(" "))])) }),
      g = window.__v217No ? C(T) : "",''')
# 2) después de dibujar, se esconden las que no coinciden
R('''      }</div></div>`),
      f)
    ) {
      const o = d("lgBuscar");''',
  '''      }</div></div>`),
      window.__v217No || !window.__lg217Filtrar || window.__lg217Filtrar(T),
      f)
    ) {
      const o = d("lgBuscar");''')
# 3) cada letra: solo esconder / mostrar
R('''      a.target.id === "lgBuscar" && ((T = a.target.value), y());''',
  '''      a.target.id === "lgBuscar" && ((T = a.target.value), window.__v217No || !window.__lg217Filtrar || !document.querySelector("#obrasApp .lg-lista") ? y() : window.__lg217Filtrar(T));''')
MOD = r'''<script id="buscarObras217">
(function () {
  // v217: filtra la lista de Obras sin rearmar la pantalla
  window.__lg217Filtrar = function (v) {
    const L = window.__lg217, lista = document.querySelector("#obrasApp .lg-lista");
    if (!L || !lista) return;
    const g = L.C(String(v || ""));
    let vis = 0, tot = 0;
    Array.prototype.forEach.call(lista.children, (el) => {
      const id = el.getAttribute && el.getAttribute("data-lgabrir");
      if (id == null) return;
      tot++;
      const txt = L.txt.get(String(id));
      const ok = !g || (txt != null && txt.indexOf(g) >= 0);
      if (ok) vis++;
      if (el.hidden !== !ok) el.hidden = !ok;
    });
    let vac = lista.querySelector(".lg-vacio.lg217");
    if (tot && !vis) {
      if (!vac) { vac = document.createElement("div"); vac.className = "lg-vacio lg217"; vac.style.gridColumn = "1/-1"; vac.textContent = "Nada coincide con la búsqueda."; lista.appendChild(vac); }
    } else if (vac) vac.remove();
  };
})();
</script>
<style id="buscarObras217Css">#obrasApp .lg-lista > [data-lgabrir][hidden]{display:none!important}</style>
'''
R('<script id="revisarAppDiag">', MOD + '<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
