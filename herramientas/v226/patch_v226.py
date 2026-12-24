"""v226 · La moneda de los precios, bien averiguada (Ángel 24/12: «en factura la mayoría te dice si es dólar o peso,
eso está fácil, pero si te mandan un Excel como este no lo detecta bien; en ese caso tendría que preguntar si está en
pesos o dólares, pero una vez que haya investigado bien»).
Con su planilla «Precios de materiales» la app tomaba TODO en dólares (arriba decía «Dólar para convertir ($ por
USD)») aunque la columna «Último precio $ sin IVA» ya está en pesos, y leía también Buscar / Comparación / Historial
(el mismo material repetido con precios viejos).
- La moneda sale, en este orden: el título de la columna del precio ($ / pesos → pesos; USD / U$S / dólares →
  dólares; si al lado hay otra columna «Precio USD», la neutra es en pesos), la columna «Moneda» de cada renglón, el texto de la celda, el formato de moneda de la celda del Excel y
  una frase arriba que diga «precios en dólares / en pesos». «Dólar para convertir», «cotización», «tipo de cambio»
  NO cambian la moneda.
- Si hay renglones en pesos y otros en dólares (columna «Moneda»), se cargan por separado (como los proveedores).
- Si no se puede saber, la tarjeta PREGUNTA «¿Pesos o dólares?» antes de guardar, con una pista: compara los precios
  con los del pañol («parecen pesos / parecen dólares»). Lo mismo con una foto o PDF que no diga la moneda (la IA
  marca «monedaLeida: false»).
- Hojas de búsqueda, comparación, comprobantes, resumen… no se leen; el mismo material repetido queda con el más nuevo
  (columna «Fecha»).
Bandera __v226No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 225."""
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

# ================= planilla223: formatos de moneda del Excel
R('''    const comp = ss ? tags(xml(ss), "si").map((si) => tags(si, "t").map((t) => t.textContent).join("")) : [];''',
  '''    const comp = ss ? tags(xml(ss), "si").map((si) => tags(si, "t").map((t) => t.textContent).join("")) : [];
    const fmtDe = {};
    if (!window.__v226No) {
      const st = await zipLeer(b, L, "xl/styles.xml");
      if (st) {
        const X = xml(st),
          nf = {},
          FIJ = { 5: "$", 6: "$", 7: "$", 8: "$" };
        tags(X, "numFmt").forEach((f) => (nf[f.getAttribute("numFmtId")] = f.getAttribute("formatCode") || ""));
        const cx = tags(X, "cellXfs")[0];
        (cx ? tags(cx, "xf") : []).forEach((x, i) => {
          const id = x.getAttribute("numFmtId") || "0",
            c = nf[id] || FIJ[id] || "";
          if (/\\$|usd|u\\$s|€/i.test(c)) fmtDe[i] = c;
        });
      }
    }''')
R('''      const filas = [];
      tags(xml(tx), "row").forEach((row) => {
        if (filas.length >= MAX_FILAS) return;
        const f = [];''', '''      const filas = [],
        fmts = [];
      tags(xml(tx), "row").forEach((row) => {
        if (filas.length >= MAX_FILAS) return;
        const f = [],
          fm = {};''')
R('''          if (ci >= 0 && ci < 200) f[ci] = val;
        });
        for (let i = 0; i < f.length; i++) if (f[i] === undefined) f[i] = "";
        filas.push(f);
      });
      hojas.push({ nombre: s.getAttribute("name") || "Hoja " + (k + 1), filas });''',
  '''          if (ci >= 0 && ci < 200) f[ci] = val;
          const si = c.getAttribute("s");
          if (si && fmtDe[si] && ci >= 0 && ci < 200) fm[ci] = fmtDe[si];
        });
        for (let i = 0; i < f.length; i++) if (f[i] === undefined) f[i] = "";
        filas.push(f);
        fmts.push(fm);
      });
      hojas.push({ nombre: s.getAttribute("name") || "Hoja " + (k + 1), filas, fmts });''')

# ---------- columnas «Moneda» y «Fecha»
R('''    prov: /proveedor|provee|distribuid|vendedor|razon social/,''',
  '''    prov: /proveedor|provee|distribuid|vendedor|razon social/,
    mon: /^moneda|^divisa|^mon\\.?$/,
    fecha: /^fecha|actualiz|vigencia/,''')
R('''      (window.__v224No ? ["ean", "cod", "un", "cant"] : ["ean", "cod", "un", "cant", "prov"]).forEach((k) => {''',
  '''      (window.__v224No ? ["ean", "cod", "un", "cant"] : ["ean", "cod", "un", "cant", "prov"].concat(window.__v226No ? [] : ["mon", "fecha"])).forEach((k) => {''')

# ---------- la lectura nueva
R('''  function local(L) {
    const ren = [];''', '''  const MON226 = {
    usd: /u\\$s|u\\$d|us\\$|usd|dolar/,
    txt(x) {
      const t = nrm(x);
      return MON226.usd.test(t) ? "USD" : /\\$|peso|\\bars\\b/.test(t) ? "ARS" : "";
    },
    fmt(c) {
      c = String(c || "");
      return /usd|u\\$s|us\\$|\\[\\$us/i.test(c) ? "USD" : /\\$/.test(c) ? "ARS" : "";
    },
    fecha(v) {
      if (typeof v === "number") return v;
      const s = String(v || "").trim();
      let m = s.match(/^(\\d{4})-(\\d\\d)-(\\d\\d)/);
      if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5 + 25569;
      m = s.match(/^(\\d{1,2})[\\/.-](\\d{1,2})[\\/.-](\\d{2,4})/);
      if (m) return Date.UTC(m[3].length === 2 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]) / 864e5 + 25569;
      return 0;
    },
  };
  const SALTA226 = /buscar|busqueda|compar|resumen|comprobante|opcion|indice|instruc|ayuda|grafic|tablero|config|desplegable/;
  function local226(L) {
    let hs = (L.hojas || []).map((h) => ({ h, C: cabecera(h.filas) })).filter((x) => x.C);
    if (!hs.length) return null;
    const quedan = hs.filter((x) => !SALTA226.test(nrm(x.h.nombre)));
    const salteadas = quedan.length ? hs.filter((x) => SALTA226.test(nrm(x.h.nombre))).map((x) => x.h.nombre) : [];
    if (quedan.length) hs = quedan;
    const porHoja = hs.length > 1 && hs.every((x) => !/^(hoja|sheet|lista|precios?)\\s*\\d*$/i.test(String(x.h.nombre || "").trim()));
    const M = new Map(),
      fuentes = {};
    let iva = null,
      rep = 0,
      avisoArriba = !1;
    hs.forEach(({ h, C }) => {
      ["prov", "mon", "fecha"].forEach((k) => C[k] === undefined && (C[k] = -1));
      const arriba = h.filas.slice(0, C.fila).map((f) => f.map(nrm).join(" ")).join(" ");
      if (/c\\/ ?iva|con iva|iva inc|final/.test(C.tit) || /precios? (finales|con iva)|iva incluido/.test(arriba)) iva = true;
      else if (/s\\/ ?iva|sin iva|\\+ ?iva|mas iva|neto/.test(C.tit) || /precios? sin iva|\\+ ?iva/.test(arriba)) iva = iva === true ? true : false;
      const tit = MON226.txt(C.tit);
      let arr = "";
      if (/(precios?|valores|importes|lista|montos?|cotizad[oa]s?)\\s+(expresad[oa]s?\\s+|estan\\s+)?en\\s+(u\\$s|usd|dolares)|en dolares estadounidenses/.test(arriba)) arr = "USD";
      else if (/(precios?|valores|importes|lista|montos?)\\s+(expresad[oa]s?\\s+|estan\\s+)?en\\s+(pesos|\\$|ars)/.test(arriba)) arr = "ARS";
      if (!arr && MON226.usd.test(arriba)) avisoArriba = !0;
      const hdr = (h.filas[C.fila] || []).map(nrm),
        herm = !tit && hdr.some((x, i) => i !== C.precio && RE.precio.test(x) && MON226.usd.test(x)) ? "ARS" : "";
      for (let r = C.fila + 1; r < h.filas.length; r++) {
        const f = h.filas[r] || [];
        const desc = String(f[C.desc] == null ? "" : f[C.desc]).trim();
        const pr = num(f[C.precio]);
        if (!desc || !(pr > 0)) continue;
        const cant = C.cant >= 0 ? num(f[C.cant]) : NaN;
        let mon = tit,
          de = tit ? "titulo" : "";
        if (!mon && C.mon >= 0 && (mon = MON226.txt(f[C.mon]))) de = "columna";
        if (!mon && typeof f[C.precio] === "string" && (mon = MON226.txt(f[C.precio]))) de = "celda";
        if (!mon && h.fmts && h.fmts[r] && (mon = MON226.fmt(h.fmts[r][C.precio]))) de = "formato";
        if (!mon && herm) ((mon = herm), (de = "otraColumna"));
        if (!mon && arr) ((mon = arr), (de = "arriba"));
        de && (fuentes[de] = (fuentes[de] || 0) + 1);
        const x = {
          desc,
          cant: cant > 0 ? cant : NaN,
          un: C.un >= 0 ? String(f[C.un] || "").trim() : "",
          precio: Math.round(pr * 100) / 100,
          pes: !window.__v225No && C.cant >= 0 && cant > 0 && /total|importe/.test(C.tit) && !/unit/.test(C.tit) ? "t" : "u",
          ean: C.ean >= 0 ? String(f[C.ean] || "").replace(/\\D/g, "") : "",
          codProv: C.cod >= 0 ? String(f[C.cod] == null ? "" : f[C.cod]).trim() : "",
          prov: C.prov >= 0 ? String(f[C.prov] == null ? "" : f[C.prov]).trim() : porHoja ? String(h.nombre || "").trim() : "",
          mon,
          __f: C.fecha >= 0 ? MON226.fecha(f[C.fecha]) : 0,
        };
        const key = nrm(x.desc) + "|" + nrm(x.prov);
        const y = M.get(key);
        if (y) {
          rep++;
          if (x.__f > y.__f) M.set(key, x);
        } else M.set(key, x);
      }
    });
    const ren = [...M.values()];
    ren.forEach((x) => delete x.__f);
    const set = new Set(ren.map((x) => x.mon).filter(Boolean)),
      sinDec = ren.some((x) => !x.mon),
      mix = set.size > 1;
    return {
      renglones: ren,
      moneda: set.size === 1 ? [...set][0] : "ARS",
      monedaSegura: !sinDec && !mix,
      mix,
      fuentes,
      avisoArriba,
      salteadas,
      repetidos: rep,
      conIva: iva === true,
      ivaLeido: iva !== null,
      ivaPct: iva ? 21 : null,
    };
  }
  function local(L) {
    if (!window.__v226No) return local226(L);
    const ren = [];''')

# ================= remitoFoto: la IA dice si leyó la moneda
R('''"moneda": "ARS" | "USD", "preciosConIva"''', '''"moneda": "ARS" | "USD", "monedaLeida": true | false, "preciosConIva"''')
R('''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",''',
  '''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",
      "- \\"monedaLeida\\": true si el documento dice en qué moneda están los precios ($, pesos, U$S, USD, dólares, «cotizado en…»); false si no lo dice en ninguna parte. Una cotización del dólar escrita al pie (\\"dólar BNA 1.570\\") NO quiere decir que los precios estén en dólares.",''')
R('''          moneda: r.moneda === "USD" ? "USD" : "ARS",''', '''          moneda: r.moneda === "USD" ? "USD" : "ARS",
          monedaDuda: !window.__v226No && r.monedaLeida === !1,''')

# ---------- la planilla: la duda, los grupos por moneda, lo salteado
R('''      return Oe({ legible: !0, proveedor: "", numero: "", fecha: "", moneda: lo.moneda, conIva: lo.conIva, ivaPct: lo.ivaPct, renglones: ok });''',
  '''      window.__v226No || ((pl.salteadas = lo.salteadas || []), (pl.rep = lo.repetidos || 0));
      return Oe({ legible: !0, proveedor: "", numero: "", fecha: "", moneda: lo.moneda, monedaDuda: !window.__v226No && lo.monedaSegura === !1 && !lo.mix, mix226: !window.__v226No && !!lo.mix, conIva: lo.conIva, ivaPct: lo.ivaPct, renglones: ok });''')
R('''    (e.renglones || []).forEach((r) => {
      const k = nP224(r.prov) || "~";
      (G[k] = G[k] || { nombre: String(r.prov || "").trim() || "Sin proveedor", ren: [], ok: 0 }).ren.push(r);
    });
    const ks = Object.keys(G),
      nom = ks.filter((k) => k !== "~");
    if (nom.length < 2) {
      (nom.length === 1 && !e.proveedor && (e.proveedor = G[nom[0]].nombre), (m224 = null));
      return !1;
    }''', '''    const mx = !window.__v226No && !!e.mix226;
    (e.renglones || []).forEach((r) => {
      const k = (nP224(r.prov) || "~") + (mx ? "|" + (r.mon || "") : "");
      (G[k] =
        G[k] || {
          nombre: mx
            ? String(r.prov || "").trim()
              ? String(r.prov).trim() + " · " + (r.mon === "USD" ? "U$S" : r.mon === "ARS" ? "$" : "¿moneda?")
              : r.mon === "USD" ? "En dólares" : r.mon === "ARS" ? "En pesos" : "Sin moneda"
            : String(r.prov || "").trim() || "Sin proveedor",
          prov: String(r.prov || "").trim(),
          mon: mx ? r.mon || "" : null,
          ren: [],
          ok: 0,
        }).ren.push(r);
    });
    const ks = Object.keys(G),
      nom = ks.filter((k) => k.charAt(0) !== "~");
    if (mx ? ks.length < 2 : nom.length < 2) {
      (nom.length === 1 && !e.proveedor && (e.proveedor = G[nom[0]].prov), (m224 = null));
      if (mx && ks.length === 1) {
        const g0 = G[ks[0]];
        g0.mon ? (e.moneda = g0.mon) : (e.monedaDuda = !0);
      }
      return !1;
    }''')
R('''    return Object.assign({}, m224.base, { proveedor: g.nombre === "Sin proveedor" ? "" : g.nombre, renglones: g.ren, __g224: 1 });''',
  '''    const o = Object.assign({}, m224.base, { proveedor: g.prov != null ? g.prov : g.nombre === "Sin proveedor" ? "" : g.nombre, renglones: g.ren, __g224: 1 });
    g.mon != null && (g.mon ? ((o.moneda = g.mon), (o.monedaDuda = !1)) : (o.monedaDuda = !0));
    return o;''')

# ---------- la tarjeta guarda la duda
R('''        moneda: e.moneda,
        conIva: e.conIva,''', '''        moneda: !window.__v226No && e.monedaDuda ? "" : e.moneda,
        monedaDuda: !window.__v226No && !!e.monedaDuda,
        conIva: e.conIva,''')

# ---------- la pregunta, con la pista
R('''  let m224 = null;''', '''  let m224 = null;
  function pista226() {
    const d = n.datos,
      rs = [];
    let ej = null;
    for (const f of n.filas || []) {
      if (f.fuera || f.cod === "" || !f.ren || !isFinite(f.ren.precio)) continue;
      const p = P(f.cod),
        c = p ? w(p.costo) : 0;
      if (!(c > 0)) continue;
      let v = f.ren.precio;
      f.pes === "t" && f.pq > 0 && (v = v / f.pq);
      v = v / ((f.conv && f.conv.f) || 1);
      d.conIva && d.ivaPct > 0 && (v = v / (1 + d.ivaPct / 100));
      rs.push(v / c);
      ej || (ej = { v, c, p });
      if (rs.length >= 40) break;
    }
    if (!rs.length) return "";
    rs.sort((a, b) => a - b);
    const md = rs[rs.length >> 1],
      cu = rs.length === 1 ? "1 precio" : rs.length + " precios",
      ejT = ej ? ` Por ejemplo «${s(ej.p.desc)}»: la lista dice <b>${s(k(ej.v, 2))}</b> y en el pañol cuesta <b>${s(C(ej.c))}</b>.` : "";
    if (md >= 0.35 && md <= 3) return `Comparé ${cu} con lo que cuestan hoy en el pañol: <b>parecen pesos</b>.${ejT}`;
    if (md > 5e-5 && md < 0.02) return `Comparé ${cu} con lo que cuestan hoy en el pañol: <b>parecen dólares</b>.${ejT}`;
    return `Comparé ${cu} con lo que cuestan hoy en el pañol y no se parecen ni en pesos ni en dólares: revisá bien.${ejT}`;
  }
  function mon226() {
    if (window.__v226No || !n || !n.datos || !n.datos.monedaDuda || n.datos.moneda) return "";
    const pz = pista226();
    return `<div class="rf226-mon" id="rf226Mon" role="status"><p><b>¿Los precios están en pesos o en dólares?</b> ${n.planilla ? "La planilla" : "El papel"} no lo dice claro: elegilo antes de guardar.</p>${pz ? `<p class="rf226-pz">🔎 ${pz}</p>` : ""}<div class="rf226-b"><button type="button" class="btn-primary" data-rf="m226" data-v="ARS">$ Pesos</button><button type="button" class="btn-primary" data-rf="m226" data-v="USD">U$S Dólares</button></div></div>`;
  }
  function falta226(a) {
    if (window.__v226No || !n || !n.datos || n.datos.moneda) return !1;
    a("Elegí si los precios están en pesos o en dólares.");
    const b = document.getElementById("rf226Mon");
    b && b.scrollIntoView && b.scrollIntoView({ block: "center" });
    return !0;
  }''')
R('''<div class="rf-precios"><div><label for="rfMon">Moneda</label><select id="rfMon" data-rf="mon">''',
  '''${mon226()}<div class="rf-precios"><div><label for="rfMon">Moneda</label><select id="rfMon" data-rf="mon">${e.moneda || window.__v226No ? "" : '<option value="" selected>— Elegí —</option>'}''', 2)
R('''    if (o === "t224") return t224(t.dataset.g, t.dataset.on === "1");''',
  '''    if (o === "m226" && n && n.datos) return ((n.datos.moneda = t.dataset.v === "USD" ? "USD" : "ARS"), G());
    if (o === "t224") return t224(t.dataset.g, t.dataset.on === "1");''')
# no se guarda sin moneda (precios, entrada, completar)
R('''    if (t.moneda === "USD" && !(w(t.cotizacion) > 0)) return a("Los precios están en dólares: poné el dólar del día.");''',
  '''    if (falta226(a)) return;
    if (t.moneda === "USD" && !(w(t.cotizacion) > 0)) return a("Los precios están en dólares: poné el dólar del día.");''')
R('''    if (t.moneda === "USD" && r.some((v) => isFinite(v.precio)) && !(w(t.cotizacion) > 0))''',
  '''    if (r.some((v) => isFinite(v.precio)) && falta226(a)) return;
    if (t.moneda === "USD" && r.some((v) => isFinite(v.precio)) && !(w(t.cotizacion) > 0))''')
# lo que no se leyó de la planilla, dicho
R('''son productos del pañol${n.planilla.fuera ? ` (los otros ${n.planilla.fuera} no se muestran)` : ""}. Revisá el IVA y la moneda de la lista.</p>` : ""}''',
  '''son productos del pañol${n.planilla.fuera ? ` (los otros ${n.planilla.fuera} no se muestran)` : ""}.${n.planilla.salteadas && n.planilla.salteadas.length ? ` No leí las hojas ${s(n.planilla.salteadas.map((x) => "«" + x + "»").join(", "))}.` : ""}${n.planilla.rep ? ` ${n.planilla.rep} repetidos: quedó el precio más nuevo de cada uno.` : ""} Revisá el IVA y la moneda de la lista.</p>` : ""}''')

css = '''<style id="moneda226Css">
#rfOv .rf226-mon{margin:10px 0;padding:12px 14px;border-radius:14px;background:#FFF4E0;border:1.5px solid #FF9F0A}
#rfOv .rf226-mon p{margin:0 0 8px;line-height:1.4}
#rfOv .rf226-pz{font-size:13.5px;color:#475569}
#rfOv .rf226-b{display:grid;grid-template-columns:1fr 1fr;grid-gap:8px}
#rfOv .rf226-b button{min-height:48px;font-size:16px}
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
