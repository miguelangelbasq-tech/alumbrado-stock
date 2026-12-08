"""v205 · el GPS de las fotos, fresco y preciso (Ángel 08/12/2026: «revisá el GPS… la ubicación que te saca la cámara…
me tira como en otra dirección y cuando estoy en otra»). Antes: el sello reusaba la ubicación guardada hasta 2 min (y la
del seguimiento en vivo hasta 2 min; para otros usos hasta 10), le pedía al celu una «de hasta 1 minuto», y la cámara
aceptaba una lectura vieja de 30 s y que una imprecisa (antenas, ±1 km) pisara una buena; al sacar la foto la ubicación
de la cámara se marcaba «de ahora» aunque fuera vieja. Ahora: hasta 15–20 s, al celu se le pide la del momento, la más
precisa reciente gana, y la hora de la lectura se conserva. Bandera __v205No. BASE_SHA = el ORIGINAL 204."""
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
N = 'window.__v205No'
# selloFotos: la ubicación guardada vale 15 s (antes 2 min); al celu, la del momento (antes de hasta 1 min)
R('''    F = null;
  function E() {
    return navigator.geolocation
      ? i && Date.now() - i.ts < 12e4''', f'''    F = null;
  function E(t205) {{
    return navigator.geolocation
      ? i && Date.now() - i.ts < ({N} ? 12e4 : +t205 || 15e3)''')
R('if (i && Date.now() - i.ts < 12e4) return i;', f'if (i && Date.now() - i.ts < ({N} ? 12e4 : 15e3)) return i;')
# la cámara «en qué obra estás» al abrir: la guardada solo si es de hace 3 s o menos (si no, pide la del momento)
R('        window.selloPedirGPS().then((o) => {', f'        window.selloPedirGPS({N} ? void 0 : 3e3).then((o) => {{')
R('{ enableHighAccuracy: !0, timeout: 12e3, maximumAge: 6e4 }', f'{{ enableHighAccuracy: !0, timeout: 12e3, maximumAge: {N} ? 6e4 : 5e3 }}')
R('''                  ((i = {
                    lat: +n.coords.latitude.toFixed(6),
                    lng: +n.coords.longitude.toFixed(6),
                    prec: Math.round(n.coords.accuracy || 0),
                    ts: Date.now(),
                  }),
                    r(i));''', '''                  ((i = (function (nu) { return window.__gps205Mejor ? window.__gps205Mejor(i, nu) : nu; })({
                    lat: +n.coords.latitude.toFixed(6),
                    lng: +n.coords.longitude.toFixed(6),
                    prec: Math.round(n.coords.accuracy || 0),
                    ts: Date.now(),
                  })),
                    r(i));   // v205: una imprecisa no pisa una buena reciente''')
R('t && Date.now() - t.ts < 12e4 && t.prec <= 60', f't && Date.now() - t.ts < ({N} ? 12e4 : 2e4) && t.prec <= ({N} ? 60 : 30)')
R('t || i ? 1500 : 3e3', f't || i ? ({N} ? 1500 : 3e3) : 3e3')
R('setTimeout(() => e(i && Date.now() - i.ts < 6e5 ? i : t)', f'setTimeout(() => e(i && Date.now() - i.ts < ({N} ? 6e5 : 12e4) ? i : t)')
# selloPonerGPS: conserva la hora de la lectura (antes la marcaba «de ahora»)
R('(i = { lat: +t.lat, lng: +t.lng, prec: t.prec || 0, ts: Date.now() })', f'(i = {{ lat: +t.lat, lng: +t.lng, prec: t.prec || 0, ts: ({N} ? 0 : +t.ts) || Date.now() }})')
# cámara de la app: la ubicación del momento y la más precisa reciente
R('''          (o) => {
            n &&
              ((n.pos = {
                lat: +o.coords.latitude.toFixed(6),
                lng: +o.coords.longitude.toFixed(6),
                prec: Math.round(o.coords.accuracy || 0),
                ts: Date.now(),
              }),
              _());''', '''          (o) => {
            n &&
              ((n.pos = (function (nu) { return window.__gps205Mejor ? window.__gps205Mejor(n.pos, nu) : nu; })({
                lat: +o.coords.latitude.toFixed(6),
                lng: +o.coords.longitude.toFixed(6),
                prec: Math.round(o.coords.accuracy || 0),
                ts: Date.now(),
              })),
              _());   // v205''')
R('{ enableHighAccuracy: !0, maximumAge: 3e4, timeout: 2e4 }', f'{{ enableHighAccuracy: !0, maximumAge: {N} ? 3e4 : 0, timeout: 2e4 }}')
# el seguimiento en vivo, para las fotos: hasta 1 min (antes 10)
R('Date.now() - (t.t || 0) < 6e5', f'Date.now() - (t.t || 0) < ({N} ? 6e5 : 6e4)')
# cámara «en qué obra estás»: el seguimiento en vivo hasta 20 s y lo último pedido hasta 30 s (antes 2 min los dos)
R('return t && t.lat != null && Date.now() - (t.ts || 0) < 12e4', f'return t && t.lat != null && Date.now() - (t.ts || 0) < ({N} ? 12e4 : 2e4)')
R(': n.pos && Date.now() - (n.pos.ts || 0) < 12e4', f': n.pos && Date.now() - (n.pos.ts || 0) < ({N} ? 12e4 : 1e4)')
# la cuadrilla (Llegué, cómo llegar): del celu, hasta 10 s
R('{ enableHighAccuracy: !0, maximumAge: 3e4, timeout: 9e3 }', f'{{ enableHighAccuracy: !0, maximumAge: {N} ? 3e4 : 1e4, timeout: 9e3 }}')

# el menú: la línea de «Ubicación activa» puede quedar dentro de Perfil, no se vuelve a poner en el menú
R('(c.parentNode !== d && (h && h.parentNode === d ? d.insertBefore(c, h) : d.insertBefore(c, d.firstChild)),',
  f'(c.parentNode !== d && ({N} || !c.closest || !c.closest("#viewPerfil")) && (h && h.parentNode === d ? d.insertBefore(c, h) : d.insertBefore(c, d.firstChild)),')
# el avance de cada obra: la obra de cada cálculo, recordada (antes se buscaba entre todas las obras en cada vuelta)
R('window.plazaYaRegistrada(e.nombre, e.id) === a', f'({N} || !window.__yaReg205 ? window.plazaYaRegistrada(e.nombre, e.id) : window.__yaReg205(e)) === a')
R('''    if (!a || !d) {
      c && c.remove();
      return;
    }''', '''    if (!a || !d) {
      c && ((c.__vivo205 = !1), c.remove());   // v205: se sacó a propósito (Perfil no la vuelve a poner)
      return;
    }''')
MOD = open(os.path.join(SRC, 'gps205.html'), encoding='utf-8').read()
R('<script id="revisarAppDiag">', MOD + '\n<script id="revisarAppDiag">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
