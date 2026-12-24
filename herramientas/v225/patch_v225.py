"""v225 · Precio por unidad o total (Ángel 24/12: «en la lista de precios está bueno diferenciar por la cantidad
total y por unidad el precio, o metros totales y por metro, y kg, todas esas cosas hay que diferenciar»).
En «💲 Solo precios», cada renglón dice qué es el precio de la lista:
- «por cada m / kg / Un. / rollo…» (la unidad de la lista) o «total de N …» (el importe del renglón entero);
- la cuenta a la vista: «= $ 2.138,94 por m» y, si el pañol cuenta en otra unidad, «→ $ … por rollo»;
- si comparado con lo que costaba parece el otro caso, lo avisa con «Cambiar».
Sale solo: la IA marca «precioEs: total» cuando la lista trae solo el importe del renglón; la planilla, cuando la
columna del precio es «Total» / «Importe» y hay columna de cantidad. Bandera __v225No. Sin reglas nuevas.
BASE_SHA = el ORIGINAL 224."""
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

# ---------- la IA: precio por unidad o total del renglón
R('''"precio": 1234.5 | null, "ean"''', '''"precio": 1234.5 | null, "precioEs": "unidad" | "total", "ean"''')
R('''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",''',
  '''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",
      "- \\"precio\\" es el precio POR UNIDAD (la que dice \\"un\\": por metro, por kg, por unidad, por rollo…) y \\"precioEs\\": \\"unidad\\". Si el renglón solo trae el importe total (cantidad × precio), poné ese importe en \\"precio\\", \\"precioEs\\": \\"total\\" y la cantidad en \\"cant\\". En \\"un\\" poné la unidad tal cual la dice el papel (m, kg, Un., rollo x 100 m…).",''')
R('''        precio: w(c && c.precio),''', '''        precio: w(c && c.precio),
        pes: c && c.precioEs === "total" ? "t" : "u",''')

# ---------- la planilla: columna «Total» / «Importe» con cantidad
R('''      if (p < 0) p = ix(RE.precio, RE.total);''',
  '''      if (p < 0) p = ix(RE.precio, RE.total);
      if (p < 0 && !window.__v225No) p = ix(/total|importe|subtotal/);''')
R('''precio: Math.round(pr * 100) / 100,''', '''precio: Math.round(pr * 100) / 100,
          pes: !window.__v225No && C.cant >= 0 && cant > 0 && /total|importe/.test(C.tit) && !/unit/.test(C.tit) ? "t" : "u",''')

# ---------- la tarjeta
R('''  let m224 = null;''', '''  let m224 = null;
  const on225 = () => !window.__v225No && n && n.modo === "precios";
  function calc225(o) {
    if (!on225() || !isFinite(o.ren.precio)) return;
    const f = (o.conv && o.conv.f) || 1;
    o.precio = o.pes === "t" ? (o.pq > 0 ? y(o.ren.precio / o.pq / f) : NaN) : y(o.ren.precio / f);
  }
  function ini225(o) {
    if (!on225()) return;
    o.pes = o.ren.pes === "t" ? "t" : "u";
    o.pq = isFinite(o.ren.cant) && o.ren.cant > 0 ? o.ren.cant : NaN;
    calc225(o);
  }
  function alt225(o) {
    const c = Object.assign({}, o, { pes: o.pes === "t" ? "u" : "t" });
    if (c.pes === "t" && !(c.pq > 0)) return null;
    calc225(c);
    return c;
  }
  function res225(e, a) {
    const mon = n.datos.moneda === "USD" ? "U$S " : "$ ",
      lun = e.ren.un || a.un,
      f = (e.conv && e.conv.f) || 1;
    if (e.pes === "t" && !(e.pq > 0)) return "Poné la cantidad que corresponde a ese total.";
    const pu = e.pes === "t" ? e.ren.precio / e.pq : e.ren.precio;
    return `= <b>${mon}${s(k(pu, 2))}</b> por ${s(lun)}${f !== 1 && isFinite(e.precio) ? ` → <b>${mon}${s(k(e.precio, 2))}</b> por ${s(a.un)}` : ""}`;
  }
  function b225(e, t, a) {
    if (!on225() || !isFinite(e.ren.precio)) return "";
    const mon = n.datos.moneda === "USD" ? "U$S " : "$ ",
      lun = e.ren.un || a.un;
    let sug = "";
    const m = M(e),
      al = alt225(e);
    if (al && m.act.costo > 0) {
      const ma = M(al),
        dv = (x) => (isFinite(x) ? Math.abs(x - m.act.costo) / m.act.costo : 9);
      if (dv(m.nuevo) > 0.5 && dv(ma.nuevo) < 0.35)
        sug = `<p class="rf-nota rf225-sug">⚠ Antes costaba ${s(C(m.act.costo))}: parece que el precio es ${al.pes === "t" ? "el total de " + s(k(al.pq, Number.isInteger(al.pq) ? 0 : 2)) + " " + s(lun) : "por cada " + s(lun)} (quedaría ${s(C(ma.nuevo))}). <button type="button" class="btn-ghost" data-rf="pes225" data-i="${t}" data-v="${al.pes}">Cambiar</button></p>`;
    }
    return `<div class="rf225"><div class="rf225-f"><span>La lista dice <b>${mon}${s(k(e.ren.precio, 2))}</b></span><select data-rf="pes" data-i="${t}" aria-label="El precio de la lista es"><option value="u"${e.pes === "t" ? "" : " selected"}>por cada ${s(lun)}</option><option value="t"${e.pes === "t" ? " selected" : ""}>total de…</option></select>${
      e.pes === "t"
        ? `<span class="rf225-q"><input type="number" inputmode="decimal" min="0" step="any" data-rf="pq" data-i="${t}" value="${e.pq > 0 ? e.pq : ""}" aria-label="Cantidad del total" placeholder="cant."> ${s(lun)}</span>`
        : ""
    }</div><p class="rf225-r" data-rf225r="${t}">${res225(e, a)}</p>${sug}</div>`;
  }
  function vivo225(i) {
    const o = n.filas[i],
      a = o && o.cod !== "" ? P(o.cod) : null;
    if (!o || !a) return;
    calc225(o);
    const q = (x) => document.querySelector('#rfFilas [' + x + '="' + i + '"]');
    const r = q("data-rf225r");
    r && (r.innerHTML = res225(o, a));
    const pi = document.querySelector('#rfFilas [data-rf="precio"][data-i="' + i + '"]');
    pi && (pi.value = isFinite(o.precio) ? o.precio : "");
    we();
  }''')
R('''          o.usa = ye(o);
        }),
      !qt() && (G(), $e(!0)));''', '''          (ini225(o), (o.usa = ye(o)));
        }),
      !qt() && (G(), $e(!0)));''')
R('''        (o.precio = isFinite(o.ren.precio) ? y(o.ren.precio / r.f) : o.precio),''',
  '''        (o.precio = isFinite(o.ren.precio) ? y(o.ren.precio / r.f) : o.precio),
        calc225(o),''')
R('''    ? `<div class="rf-fila"><div><label>Precio del remito (''',
  '''    ? `${b225(e, t, a)}<div class="rf-fila"><div><label>${on225() ? "Queda" : "Precio del remito"} (''')
# la fila no se redibuja entera al escribir la cantidad; el «por unidad / total» sí (y quedan abiertos los grupos)
R('''    if (!o || !n || !n.datos) return;
    const a = +t.dataset.i,
      r = n.datos;
    if (o === "prov") r.proveedor = t.value;''',
  '''    if (!o || !n || !n.datos) return;
    const a = +t.dataset.i,
      r = n.datos;
    if (o === "pq" && on225() && n.filas[a]) return ((n.filas[a].pq = w(t.value)), vivo225(a));
    if (o === "prov") r.proveedor = t.value;''')
R('''    if (!o || !n || !n.datos) return;
    const a = +t.dataset.i,
      r = n.datos;
    if (o === "cod") {''',
  '''    if (!o || !n || !n.datos) return;
    const a = +t.dataset.i,
      r = n.datos;
    if (o === "pes" && on225() && n.filas[a]) {
      const f = n.filas[a];
      ((f.pes = t.value === "t" ? "t" : "u"), calc225(f), (f.usa = f.usa && isFinite(M(f).nuevo)), J(a));
      return;
    }
    if (o === "cod") {''')
R('''if (o === "t224") return t224(t.dataset.g, t.dataset.on === "1");''',
  '''if (o === "pes225" && on225() && n.filas[a]) {
      const f = n.filas[a];
      return ((f.pes = t.dataset.v === "t" ? "t" : "u"), calc225(f), J(a));
    }
    if (o === "t224") return t224(t.dataset.g, t.dataset.on === "1");''')
R('''      const i = document.querySelector("#rfOv .v7-caja"),
        c = i ? i.scrollTop : 0;
      Se();''', '''      const i = document.querySelector("#rfOv .v7-caja"),
        c = i ? i.scrollTop : 0,
        ab = {};
      document.querySelectorAll("#rfFilas details.rf224").forEach((d) => (ab[d.className] = d.open));
      Se();
      document.querySelectorAll("#rfFilas details.rf224").forEach((d) => d.className in ab && (d.open = ab[d.className]));''')

css = '''<style id="precios225Css">
#rfOv .rf225{margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:rgba(30,111,145,.07)}
#rfOv .rf225-f{display:flex;flex-wrap:wrap;align-items:center}
#rfOv .rf225-f>*{margin:0 8px 6px 0}
#rfOv .rf225-f select{width:auto;min-width:150px;min-height:44px}
#rfOv .rf225-q input{width:110px;min-height:44px;display:inline-block}
#rfOv .rf225-r{margin:2px 0 0;font-size:13.5px}
#rfOv .rf225-sug .btn-ghost{min-height:36px;margin-left:6px;padding:4px 12px}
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
