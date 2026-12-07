"""v202 · se ve prolijo (Ángel 07/12/2026: «mirá cómo se ve todo esto»). (1) Guardián › Historial de cambios: los
renglones quedaban aplastados (9 px) porque otro módulo usa la misma clase `.rc-lista` como lista flex de alto fijo;
ahora `#rcOv .rc-lista` es bloque sin alto fijo. (2) Día a día › «⭐ Sin cerrar»: el botón «Cerrar» se estiraba sobre
el texto (`.btn-primary` ancho 100 %) → al costado, chico; y las órdenes viejas sin nada marcado ni mandado van
juntas en un desplegable (no cuentan en el número de arriba). Sin bandera. BASE_SHA = el ORIGINAL 201."""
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
# (1) historial de cambios
R('.rc-lista{display:block}\n',
  '.rc-lista{display:block}\n#rcOv .rc-lista{display:block!important;max-height:none!important;height:auto!important;overflow:visible!important;padding:0!important}   /* v202 */\n#rcOv .rc-e{flex:none}\n')
# (2) día a día: botón al costado
R('.dd-fr .btn-primary{flex:none;min-height:44px}',
  '.dd-fr .btn-primary{flex:none;min-height:44px}\n.dd-fr>.btn-primary{width:auto!important;flex:0 0 auto!important;padding:0 18px!important;margin:0!important;align-self:center}   /* v202 */\n.dd-fr>span{flex:1 1 auto;min-width:0}\n.dd-viejas{margin:10px 0 6px}.dd-viejas>summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;color:#475569;padding:0 4px}\n.dd-viejas[open]>summary{margin-bottom:6px}')
# frenados: las viejas sin nada marcado ni mandado, aparte
R('''      .sort((a, b) => String(a.o.fecha).localeCompare(String(b.o.fecha)));
    return { filas, pts, personas: gente.size, ordenes: filas.length };''',
  '''      .sort((a, b) => String(a.o.fecha).localeCompare(String(b.o.fecha)));
    const ayer = masDias(hoy, -1);   // v202: las viejas sin nada marcado ni mandado van aparte
    const viejas = filas.filter((x) => !x.pts && !x.mandada && String(x.o.fecha || "") < ayer).reverse();
    const sigue = filas.filter((x) => viejas.indexOf(x) < 0);
    return { filas: sigue, viejas, pts, personas: gente.size, ordenes: sigue.length };''')
R('''    if (!F.ordenes) return '<div class="dd-nada">✅ No hay órdenes esperando el cierre.</div>';
    return `<div class="dd-big">''',
  '''    const fila = (x) => `<div class="dd-fr"><span><b>${esc(x.o.numero || "")} · ${esc(obraN(x.o))}</b><small>${esc(diaTxt(String(x.o.fecha || "").slice(0, 10)))}${x.mandada ? " · la cuadrilla ya mandó" : " · sin mandar"}</small><small>${x.pp.map((p) => esc(p.nombre.split(" ")[0]) + " ≈ " + num(p.pts)).join(" · ") || "sin nada marcado"}</small></span>${ofi() ? `<button type="button" class="btn-primary" data-ddcerrar="${esc(x.o.id)}">Cerrar</button>` : ""}</div>`;
    const vj = arr(F.viejas).length ? `<details class="dd-viejas"><summary>📦 ${F.viejas.length} ${F.viejas.length === 1 ? "orden vieja" : "órdenes viejas"} sin nada marcado ni mandado</summary>${F.viejas.map(fila).join("")}</details>` : "";
    if (!F.ordenes) return '<div class="dd-nada">✅ No hay órdenes esperando el cierre.</div>' + vj;
    return `<div class="dd-big">''')
R('''      + F.filas.map((x) => `<div class="dd-fr"><span><b>${esc(x.o.numero || "")} · ${esc(obraN(x.o))}</b><small>${esc(diaTxt(String(x.o.fecha || "").slice(0, 10)))}${x.mandada ? " · la cuadrilla ya mandó" : " · sin mandar"}</small><small>${x.pp.map((p) => esc(p.nombre.split(" ")[0]) + " ≈ " + num(p.pts)).join(" · ") || "sin nada marcado"}</small></span>${ofi() ? `<button type="button" class="btn-primary" data-ddcerrar="${esc(x.o.id)}">Cerrar</button>` : ""}</div>`).join("")
      + '<div class="dd-nota">''',
  '''      + F.filas.map(fila).join("") + vj
      + '<div class="dd-nota">''')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
