"""v224 · Cargar precios: solo las 🟢 tildadas y varios proveedores separados (Ángel 24/12: «estaría bueno poder poner
solo las de verde y las amarillas dejarlas para revisar y decidir si subirlas o no; y si se subió un Excel con varios
proveedores, que distinga y separe por proveedor»).
- En «💲 Solo precios» las 🟢 Seguras vienen tildadas y las 🟡 Parecidas NO: la tarjeta las muestra en tres grupos
  plegables (🟡 Para revisar · 🟢 Seguras · 🔴 Sin producto del pañol) con «Tildar todas / Destildar».
- Varios proveedores (columna «Proveedor» de la planilla, una hoja por proveedor, o la IA que los marca en cada
  renglón): se carga uno por vez, con una fila de chips «Proveedor · N renglones» y, al terminar uno, «Seguir con …».
  Cada proveedor queda como su propia carga (fuente del precio, «Listas y remitos cargados»).
- Moneda: la planilla queda en dólares solo si el título del precio (o las filas de arriba de los títulos) dice U$S /
  USD / dólar; antes alcanzaba con que otra columna de los títulos lo dijera.
Bandera __v224No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 223."""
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

# ---------- la IA marca el proveedor de cada renglón (listas con varios)
R('''"codigoProveedor": "…" | null}]}''', '''"codigoProveedor": "…" | null, "proveedor": "…" | null}]}''')
R('''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",''',
  '''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",
      "- Si la lista o planilla tiene VARIOS proveedores (una columna de proveedor, o secciones por proveedor), poné en cada renglón su proveedor en \\"proveedor\\". Si es uno solo, \\"proveedor\\": null en los renglones.",''')
R('''codProv: c && c.codigoProveedor ? String(c.codigoProveedor) : "",''',
  '''codProv: c && c.codigoProveedor ? String(c.codigoProveedor) : "",
        prov: c && c.proveedor ? String(c.proveedor).trim() : "",''')

# ---------- la planilla: columna «Proveedor», una hoja por proveedor, y la moneda
R('''    cant: /cant/,''', '''    cant: /cant/,
    prov: /proveedor|provee|distribuid|vendedor|razon social/,''')
R('''      const d = ix(RE.desc);''', '''      const d = window.__v224No ? ix(RE.desc) : ix(RE.desc, RE.prov);''')
R('''      ["ean", "cod", "un", "cant"].forEach((k) => {''',
  '''      (window.__v224No ? ["ean", "cod", "un", "cant"] : ["ean", "cod", "un", "cant", "prov"]).forEach((k) => {''')
R('''    (L.hojas || []).forEach((h) => {
      const C = cabecera(h.filas);''',
  '''    const conCab = (L.hojas || []).filter((h) => cabecera(h.filas)),
      porHoja = !window.__v224No && conCab.length > 1 && conCab.every((h) => !/^(hoja|sheet|lista|precios?)\\s*\\d*$/i.test(String(h.nombre || "").trim()));
    (L.hojas || []).forEach((h) => {
      const C = cabecera(h.filas);
      if (C && C.prov === undefined) C.prov = -1;''')
R('''const arriba = h.filas.slice(0, C.fila + 1)''', '''const arriba = h.filas.slice(0, window.__v224No ? C.fila + 1 : C.fila)''')
R('''codProv: C.cod >= 0 ? String(f[C.cod] == null ? "" : f[C.cod]).trim() : "",''',
  '''codProv: C.cod >= 0 ? String(f[C.cod] == null ? "" : f[C.cod]).trim() : "",
          prov: C.prov >= 0 ? String(f[C.prov] == null ? "" : f[C.prov]).trim() : porHoja ? String(h.nombre || "").trim() : "",''')

# ---------- solo las 🟢 tildadas de entrada
R('''    return !!(t.p && !e.fuera && isFinite(e.precio) && !t.viejo);''',
  '''    return !!(t.p && !e.fuera && isFinite(e.precio) && !t.viejo && (window.__v224No || g224(e) === "v"));''')

# ---------- estado de los proveedores
R('''  let fijo223 = !1;''', '''  let fijo223 = !1;
  let m224 = null;
  const g224 = (f) => {
    const p = f.cod !== "" ? P(f.cod) : null;
    return f.fuera && !p ? "r" : f.grado === "r" && p ? "a" : f.grado === "v" ? "v" : f.grado === "r" ? "r" : "a";
  };
  const nP224 = (x) =>
    String(x || "")
      .normalize("NFD")
      .replace(/[\\u0300-\\u036f]/g, "")
      .toLowerCase()
      .replace(/\\s+/g, " ")
      .trim();
  function o224(e) {
    if ((n && n.modo ? n.modo : j) !== "precios") return ((m224 = null), !1);
    const G = {};
    (e.renglones || []).forEach((r) => {
      const k = nP224(r.prov) || "~";
      (G[k] = G[k] || { nombre: String(r.prov || "").trim() || "Sin proveedor", ren: [], ok: 0 }).ren.push(r);
    });
    const ks = Object.keys(G),
      nom = ks.filter((k) => k !== "~");
    if (nom.length < 2) {
      (nom.length === 1 && !e.proveedor && (e.proveedor = G[nom[0]].nombre), (m224 = null));
      return !1;
    }
    const g = ks.map((k) => G[k]).sort((a, b) => (a.nombre === "Sin proveedor") - (b.nombre === "Sin proveedor") || b.ren.length - a.ren.length);
    m224 = { g, i: 0, base: e };
    Oe(gr224(0));
    return !0;
  }
  function gr224(i) {
    const g = m224.g[i];
    return Object.assign({}, m224.base, { proveedor: g.nombre === "Sin proveedor" ? "" : g.nombre, renglones: g.ren, __g224: 1 });
  }
  function p224(i) {
    if (!m224 || !m224.g[i] || (n && n.estado === "guardando")) return;
    m224.i = i;
    Oe(gr224(i));
  }
  function provs224() {
    if (!m224 || window.__v224No) return "";
    return `<div class="rf224-provs" role="group" aria-label="Proveedores de la planilla"><p>📋 La lista tiene <b>${m224.g.length} proveedores</b>: se carga uno por vez. Tocá otro para cambiar (lo tildado del que estás se pierde si no lo guardaste).</p><div>${m224.g
      .map(
        (g, i) =>
          `<button type="button" class="chip${i === m224.i ? " activo" : ""}" data-rf="p224" data-p="${i}" aria-pressed="${i === m224.i}">${g.ok ? "✓ " : ""}${s(g.nombre)} · ${g.ren.length}</button>`,
      )
      .join("")}</div></div>`;
  }
  function f224() {
    const G = { v: [], a: [], r: [] };
    n.filas.forEach((f, i) => G[g224(f)].push(It(f, i)));
    const sec = (k, tit, ay, ab, btn) =>
      G[k].length ? `<details class="rf224 rf224-${k}"${ab ? " open" : ""}><summary><b>${tit} (${G[k].length})</b><span>${ay}</span></summary>${btn}${G[k].join("")}</details>` : "";
    const b = (g, on, txt) => `<button type="button" class="btn-ghost" data-rf="t224" data-g="${g}" data-on="${on}">${txt}</button>`;
    return (
      sec("a", "🟡 Para revisar", "Parecidas: mirá cada una y tildá las que querés subir.", !0, `<div class="rf224-acc">${b("a", 1, "Tildar todas las 🟡")}${b("a", 0, "Destildar las 🟡")}</div>`) +
      sec("v", "🟢 Seguras", "Ya vienen tildadas: se suben con «Sí».", !G.a.length, `<div class="rf224-acc">${b("v", 0, "Destildar las 🟢")}${b("v", 1, "Tildar las 🟢")}</div>`) +
      sec("r", "🔴 Sin producto del pañol", "No se suben. Si alguna es del pañol, elegí el producto.", !1, "")
    );
  }
  function t224(g, on) {
    n.filas.forEach((f, i) => {
      if (g224(f) !== g) return;
      const ok = isFinite(M(f).nuevo);
      f.usa = !!(on && ok);
      const c = document.querySelector('#rfFilas [data-rf="usa"][data-i="' + i + '"]');
      c && (c.checked = f.usa);
    });
    we();
  }''')
R('''(fijo223 = !!f223 && !window.__v223No),''', '''(fijo223 = !!f223 && !window.__v223No),
      (m224 = null),''')
R('''  function Oe(e) {''', '''  function Oe(e) {
    if (!window.__v224No && !e.__g224 && o224(e)) return;''')
R('''if (o === "sip") return Ft(t);''',
  '''if (o === "t224") return t224(t.dataset.g, t.dataset.on === "1");
    if (o === "p224") return p224(+t.dataset.p);
    if (o === "sip") return Ft(t);''')

# ---------- la tarjeta de «Solo precios»
R('''<div class="rf-sum" id="rfSum">${oe()}</div><div class="rf-foto">${R()}<p><b>💲 Solo precios:</b>''',
  '''<div class="rf-sum" id="rfSum">${oe()}</div>${provs224()}<div class="rf-foto">${R()}<p><b>💲 Solo precios:</b>''')
R('''<div id="rfFilas">${n.filas.map(It).join("")}</div>''',
  '''<div id="rfFilas">${window.__v224No ? n.filas.map(It).join("") : f224()}</div>''')
R('''((n.estado = "hecho"),
      D(`<div class="rf-foto">${R()}<p class="v7-msg bien" style="margin:0;">✓ Precios actualizados''',
  '''(m224 && (m224.g[m224.i].ok = 1),
      (n.estado = "hecho"),
      D(`<div class="rf-foto">${R()}<p class="v7-msg bien" style="margin:0;">✓ Precios actualizados${m224 ? " de " + s(m224.g[m224.i].nombre) : ""}''')
R('''${p.length ? `<p class="rf-nota r">No se pudieron actualizar: ${s(p.join(" · "))}.</p>` : ""}
<div class="v7-acc"><button type="button" class="btn-primary" data-rf="cerrar">Listo</button></div>`));''',
  '''${p.length ? `<p class="rf-nota r">No se pudieron actualizar: ${s(p.join(" · "))}.</p>` : ""}
${(() => {
  if (!m224) return "";
  const nx = m224.g.findIndex((g) => !g.ok);
  return nx < 0
    ? '<p class="rf-ayuda">✓ Listos los ' + m224.g.length + " proveedores de la lista.</p>"
    : provs224() + `<div class="v7-acc"><button type="button" class="btn-primary" data-rf="p224" data-p="${nx}">Seguir con ${s(m224.g[nx].nombre)} (${m224.g[nx].ren.length})</button></div>`;
})()}
<div class="v7-acc"><button type="button" class="${m224 && m224.g.some((g) => !g.ok) ? "btn-ghost" : "btn-primary"}" data-rf="cerrar">Listo</button></div>`));''')

css = '''<style id="precios224Css">
#rfOv .rf224{border:1px solid var(--border,#d6dfe8);border-radius:14px;margin:10px 0;background:rgba(255,255,255,.55)}
#rfOv .rf224>summary{cursor:pointer;padding:12px 14px;min-height:44px;list-style:none;display:block}
#rfOv .rf224>summary::-webkit-details-marker{display:none}
#rfOv .rf224>summary b{display:block;font-size:15px}
#rfOv .rf224>summary span{display:block;font-size:12.5px;color:var(--text-soft,#475569);margin-top:2px}
#rfOv .rf224-a{border-color:#f5c56b}
#rfOv .rf224-v{border-color:#8fd6a3}
#rfOv .rf224 .rf-ren{margin:8px 10px}
#rfOv .rf224-acc{padding:0 12px 4px}
#rfOv .rf224-acc .btn-ghost{min-height:40px;margin:0 8px 6px 0;font-size:13px}
#rfOv .rf224-provs{margin:10px 0;padding:10px 12px;border-radius:14px;background:rgba(30,111,145,.07)}
#rfOv .rf224-provs p{margin:0 0 8px;font-size:13px}
#rfOv .rf224-provs .chip{margin:0 6px 6px 0;min-height:40px}
</style>
'''
R('<script id="revisarAppDiag">', css + '<script id="revisarAppDiag">')

ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
