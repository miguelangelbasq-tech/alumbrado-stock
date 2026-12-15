"""v221 · Reservas desplegables en todas las pestañas (Ángel 15/12: «hacé a todas desplegable porque si no es muy
engorroso»). La v192 lo hizo solo en «Por obra»; ahora la lista común (Por aprobar, Para preparar, Listas, Entregadas,
Sin stock no: es otra lista, Todas, y lo que sale del buscador) muestra cada reserva en UNA línea (número · estado ·
cuántos materiales · para quién · para cuándo) que se abre al tocarla, con la misma pieza `__rs192`. Ir a una reserva
(QR, avisos, asistente: `irAReservas`) la abre. Bandera __v221No. Sin reglas nuevas. BASE_SHA = el ORIGINAL 220."""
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
F = '((x) => (window.__rs192 && !window.__v221No ? window.__rs192(x, ra, 1) : ra(x)))'
R('''            c.slice(0, 80).map(ra).join("")
          : window.__rsPorObra && window.__rsPorObra.activo()
            ? window.__rsPorObra.html(c, ra, R)
            : c.slice(0, 80).map(ra).join("")''',
  '''            c.slice(0, 80).map(''' + F + ''').join("")   // v221: cada reserva en una línea
          : window.__rsPorObra && window.__rsPorObra.activo()
            ? window.__rsPorObra.html(c, ra, R)
            : c.slice(0, 80).map(''' + F + ''').join("")''')
R('''        const s = a && document.querySelector(`#cardStockReservas .rs-card[data-rsid="${CSS.escape(a)}"]`);
        s && s.scrollIntoView({ block: "center" });''',
  '''        const s = a && document.querySelector(`#cardStockReservas .rs-card[data-rsid="${CSS.escape(a)}"]`),
          d = s && s.closest("details.rs192");
        (d && !d.open && (d.open = !0), s && (d || s).scrollIntoView({ block: "center" }));   // v221: la abre''')
R('  window.__rs192 = function (r, card) {', '  window.__rs192 = function (r, card, conObra) {   // v221: conObra = la lista común (dice la obra)')
R('<span class="rs192-tx"><i class="rs192-e ${e[1]}">${esc(e[0])}</i>', '<span class="rs192-tx">${conObra && r.plazaNombre ? `<b class="rs221-o">🌳 ${esc(r.plazaNombre)}</b>` : ""}<i class="rs192-e ${e[1]}">${esc(e[0])}</i>')
R('<script id="revisarAppDiag">', '<style id="reservas221Css">\n#rsLista>details.rs192{margin-bottom:8px}\n.rs221-o{display:block;font-weight:800;font-size:14.5px;color:#0D1424;margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n</style>\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
