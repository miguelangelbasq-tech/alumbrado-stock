"""v223 · Precios desde foto, PDF o Excel (Ángel 24/12: «en el pañol, entrada con foto: hay que agregar que se pueda
poner Excel u orden de compra y otras que tengan precios; tienen que aceptar PDF, Excel, fotos, todo… solo para los
precios, no para la entrada de materiales: para la entrada tienen que ser facturas o remitos… y aparte del ítem de
entrada también tienen que estar en el ítem de Precios; en Precios poné solo la entrada de precios»).
- Pañol › Precios: «📷 Cargar precios: foto, PDF o Excel» (+ «📜 Listas y remitos cargados»): abre la carga de la IA
  fija en «💲 Solo precios» (sin el botón de entrada).
- En «💲 Solo precios» se aceptan también planillas (.xlsx, .xlsm, .csv): si la planilla tiene títulos «Descripción»
  y «Precio» la app la lee sola (sin la IA, al toque, aunque sea larga) y muestra solo los renglones que se parecen a
  un producto del pañol; si no, la pasa a texto y la lee la IA. Lista de precios, cotización u orden de compra: la IA
  los transcribe igual que un remito.
- «📦 Cargar entrada» sigue con foto o PDF del remito o la factura (un Excel ahí avisa que es solo para precios).
Módulo nuevo `planilla223` (antes de revisarAppDiag) + reemplazos chicos en `remitoFoto`. Bandera __v223No.
Sin reglas nuevas. BASE_SHA = el ORIGINAL 222."""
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

# --- la IA: listas de precios, cotizaciones, órdenes de compra y planillas en texto
R('''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",''',
  '''      "- Números con punto decimal (1.234,50 del remito → 1234.5).",
      "- También te pueden mandar una lista de precios, una cotización o una orden de compra (foto, PDF o una planilla de Excel pasada a texto, con las columnas separadas por tabulaciones). Transcribila igual: un renglón por producto con su precio unitario; cant null si no dice; numero = el número de la orden o la cotización si lo tiene; proveedor = quien vende.",''')
R('''      e.pdf && t.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: e.pdf.b64 } }),''',
  '''      e.pdf && t.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: e.pdf.b64 } }),
      e.planilla && e.planilla.texto && t.push({ type: "text", text: "Planilla «" + (e.planilla.nombre || "planilla") + "» (Excel pasado a texto, columnas separadas por tabulaciones):\\n" + e.planilla.texto }),''')
R('''                K(e).length > 1''',
  '''                e && e.planilla
                  ? "Transcribí los renglones con precio de esta planilla (lista de precios, cotización u orden de compra) en el JSON pedido."
                  : K(e).length > 1''')

# --- la ventana: fija en precios cuando se abre desde Pañol › Precios
R('''<h3>📷 Remito con foto</h3><small>La IA lee el remito; vos revisás y confirmás.</small>''',
  '''<h3>' + (fijo223 ? "💲 Cargar precios" : "📷 Remito con foto") + '</h3><small>' + (fijo223 ? "Foto, PDF o Excel: la app lee los precios; vos revisás y confirmás." : "La IA lee el remito; vos revisás y confirmás.") + '</small>''')
R('''  let j = "entrada";''',
  '''  let j = "entrada";
  let fijo223 = !1;
  const pre223 = () => j === "precios" && !window.__v223No;
  const ac223 = () =>
    pre223()
      ? "image/*,application/pdf,.xlsx,.xlsm,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv"
      : "image/*,application/pdf";''')
R('''  function x(e) {
    if (!Q()) {''', '''  function x(e, f223) {
    if (!Q()) {''')
R('''    ((e === "entrada" || e === "precios") && (j = e), (n = { estado: "elegir", modo: j }));''',
  '''    (!f223 && fijo223 && e !== "precios" && (j = "entrada"),
      (fijo223 = !!f223 && !window.__v223No),
      (e === "entrada" || e === "precios") && (j = e),
      (n = { estado: "elegir", modo: j }));''')
a = '''    D(`<div class="rf-modo" role="group" aria-label="Qué hacer con el remito">'''
R(a, '''    D(`${fijo223 ? "" : `<div class="rf-modo" role="group" aria-label="Qué hacer con el remito">''')
R('''💲 Solo precios<small>no mueve el stock</small></button></div>
<p class="v7-txt">Sacale una foto al remito o a la factura, de frente, con buena luz y que entre entero.</p>''',
  '''💲 Solo precios<small>no mueve el stock</small></button></div>`}
<p class="v7-txt" id="rf223Txt">${pre223() ? "Sacale una foto a la lista de precios, la cotización, la orden de compra o la factura, o subí el PDF o el Excel que te mandaron." : "Sacale una foto al remito o a la factura, de frente, con buena luz y que entre entero."}</p>''')
R('''<label><span>🖼</span>Elegir fotos o PDF<input type="file" accept="image/*,application/pdf" multiple id="rfFotoGal"></label>''',
  '''<label><span>🖼</span><b id="rf223Gal" style="font-weight:inherit">${pre223() ? "Elegir fotos, PDF o Excel" : "Elegir fotos o PDF"}</b><input type="file" accept="${ac223()}" multiple id="rfFotoGal"></label>''')
R('''<p class="rf-ayuda">¿El remito tiene varias páginas? Elegí las fotos juntas (hasta ${de}) o el PDF que te mandaron por mail o WhatsApp.</p>''',
  '''<p class="rf-ayuda">¿El remito tiene varias páginas? Elegí las fotos juntas (hasta ${de}) o el PDF que te mandaron por mail o WhatsApp.</p>${pre223() ? '<p class="rf-ayuda" id="rf223Ay">📊 Excel (.xlsx) o CSV: si tiene los títulos «Descripción» y «Precio», la app lo lee sola, aunque sea largo. Solo actualiza precios: no mueve el stock.</p>' : ""}''')
R('''    if (o === "otra") return x();''', '''    if (o === "otra") return x(void 0, fijo223);''')
# al cambiar entre «Cargar entrada» y «Solo precios» se vuelve a armar la pantalla (cambia qué archivos acepta)
R('''      ((j = t.dataset.m === "precios" ? "precios" : "entrada"),
        n && (n.modo = j),''',
  '''      if (((j = t.dataset.m === "precios" ? "precios" : "entrada"), !window.__v223No && n && n.estado === "elegir"))
        return x(j);
      (n && (n.modo = j),''')

# --- elegir una planilla
R('''      ((t.value = ""), i.length > 1 || (i[0] && ee(i[0])) ? me(i) : i[0] && ve(i[0]));''',
  '''      if (((t.value = ""), !window.__v223No && window.__planilla223 && i.some(window.__planilla223.es))) {
        pl223(i);
        return;
      }
      i.length > 1 || (i[0] && ee(i[0])) ? me(i) : i[0] && ve(i[0]);''')
R('''  const ee = (e) => !!e && (/pdf/i.test(e.type || "") || /\\.pdf$/i.test(e.name || "")),''',
  '''  async function pl223(fs) {
    const P = window.__planilla223;
    if (j !== "precios")
      return B("El Excel sirve solo para cargar precios. Para la entrada de material usá la foto o el PDF del remito o la factura (o tocá «💲 Solo precios»).");
    if (fs.length > 1) return B("Elegí una sola planilla (o solo fotos, o un PDF).");
    const f = fs[0];
    let L = null;
    try {
      L = await P.leer(f);
    } catch (u) {
      return B((u && u.message) || "No se pudo leer la planilla: probá con otra.");
    }
    const ref = {},
      pl = { nombre: f.name || "planilla", tipo: P.tipoDe(f), total: 0, fuera: 0, local: !1 };
    ((n = { estado: "leyendo", foto: null, fotos: [], pdf: null, planilla: pl, ref, modo: j }),
      D(`<div class="rf-foto">${R()}<div class="rf-cargando"><span class="rf-spin"></span>Leyendo la planilla…</div></div>`));
    await new Promise((r) => setTimeout(r, 40));
    if (!n || n.ref !== ref) return;
    const lo = P.local(L);
    if (lo && lo.renglones.length) {
      const ok = [];
      for (const r of lo.renglones) Le(r).grado === "r" ? pl.fuera++ : ok.push(r);
      ((pl.total = lo.renglones.length), (pl.local = !0));
      if (!ok.length)
        return W(`Leí ${lo.renglones.length} ${lo.renglones.length === 1 ? "renglón" : "renglones"} de la planilla, pero ninguno se parece a un producto del pañol.`, !1, !0);
      return Oe({ legible: !0, proveedor: "", numero: "", fecha: "", moneda: lo.moneda, conIva: lo.conIva, ivaPct: lo.ivaPct, renglones: ok });
    }
    const tx = P.texto(L, 6e4, 300);
    if (!tx.texto) return W("La planilla está vacía.", !1, !0);
    if (tx.cortada)
      return W("La planilla es muy larga y no encuentro las columnas de la descripción y el precio. Poné en la primera fila los títulos «Descripción» y «Precio» y volvé a subirla (o mandá el PDF).", !1, !0);
    pl.texto = tx.texto;
    let p = null;
    try {
      p = fe(await ue({ fotos: [], pdf: null, planilla: pl }, _e()));
    } catch (u) {
      n && n.ref === ref && W(u.message || String(u), u.tipo === "red" || u.tipo === "worker" || u.tipo === "tope");
      return;
    }
    if (!n || n.ref !== ref) return;
    if (!p.legible) return W("No se leen precios en la planilla: " + p.motivo, !1, !0);
    Oe(p);
  }
  const ee = (e) => !!e && (/pdf/i.test(e.type || "") || /\\.pdf$/i.test(e.name || "")),''')
R('''    if (n.pdf) return `<div class="rf-pdf" title="${s(n.pdf.nombre)}"><b>📄</b>PDF</div>`;''',
  '''    if (n.pdf) return `<div class="rf-pdf" title="${s(n.pdf.nombre)}"><b>📄</b>PDF</div>`;
    if (n.planilla) return `<div class="rf-pdf" title="${s(n.planilla.nombre)}"><b>📊</b>${n.planilla.tipo === "csv" ? "CSV" : "Excel"}</div>`;''')
R('''      pdf: n.pdf || null,''', '''      pdf: n.pdf || null,
      planilla: n.planilla || null,''')
R('''      c = ("remito " + (t.proveedor || "").trim() + " " + (t.numero || "").trim()).replace(/\\s+/g, " ").trim(),''',
  '''      c = (
        (n.planilla ? "lista " : "remito ") +
        (t.proveedor || "").trim() +
        " " +
        (t.numero || "").trim() +
        (n.planilla && !(t.numero || "").trim() ? " " + n.planilla.nombre : "")
      )
        .replace(/\\s+/g, " ")
        .trim(),''')
# la tarjeta de «Solo precios» con planilla
a = '''<p><b>💲 Solo precios:</b> se actualiza el costo del catálogo (sin IVA). No se cargan entradas ni se mueve el stock.</p></div>'''
R(a, a.replace('</p></div>', '</p></div>${n.planilla && n.planilla.local ? `<p class="rf-ayuda">📊 ${s(n.planilla.nombre)}: ${n.planilla.total - n.planilla.fuera} de ${n.planilla.total} renglones son productos del pañol${n.planilla.fuera ? ` (los otros ${n.planilla.fuera} no se muestran)` : ""}. Revisá el IVA y la moneda de la lista.</p>` : ""}'))
i = t.index(a.replace('</p></div>', ''))
k = t.index('<div><label for="rfNum">Remito / factura N°</label>', i)
t = t[:k] + '<div><label for="rfNum">${n.planilla ? "Lista / orden N° (si tiene)" : "Remito / factura N°"}</label>' + t[k + len('<div><label for="rfNum">Remito / factura N°</label>'):]
# el «📷 Cargar remito con foto» de la entrada abre siempre la entrada sin fijar
R('''t.closest("[data-rfabrir]") && (e.preventDefault(), x());''',
  '''t.closest("[data-rfabrir]") && (e.preventDefault(), x(t.closest("[data-rfabrir]").dataset.rfabrir === "precios" ? "precios" : void 0, t.closest("[data-rfabrir]").dataset.rfabrir === "precios"));''')

# --- el módulo nuevo
mod = open(os.path.join(SRC, 'planilla223.js'), encoding='utf-8').read()
css = '''<style id="planilla223Css">
.rf223-pre{margin:10px 0 4px}
#rfOv .rf-pdf b{font-size:28px}
</style>
'''
R('<script id="revisarAppDiag">', css + '<script id="planilla223">\nif (!window.__v223No) {\n' + mod + '}\n</script>\n<script id="revisarAppDiag">')

ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
