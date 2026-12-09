"""v207 · El Inicio al instante (Ángel 09/12/2026: «entrás y tarda un rato en ver todo… debería ser al instante»).
El aparato guarda la última foto del Inicio (admin / oficina / dirección) y la muestra apenas se entra, con el contador
andando y «Actualizando…» (y corre la pantalla de «Entrando…» apenas se sabe que es la misma persona);
los primeros 90 s el Inicio se pone al día 1,5 s después de cada dato que llega (mira cada 0,5 s; antes 15 s; «Para atender» 1 min); el Inicio de verdad la reemplaza cuando termina de arrancar. Bandera __v207No.
BASE_SHA = el ORIGINAL 206 (con la v206b)."""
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
FOTO = open(os.path.join(SRC, 'foto_temprana.html'), encoding='utf-8').read()
GUARDA = open(os.path.join(SRC, 'guarda.html'), encoding='utf-8').read()
R('<script id="diccionarioTareas">', FOTO + '\n<script id="diccionarioTareas">')
R('<script id="revisarAppDiag">', GUARDA + '\n<script id="revisarAppDiag">')
# el Inicio de verdad reemplaza la foto en el mismo paso en que se dibuja
R('''    let t = _("ini186");
    return (
      t ||''', '''    let t = _("ini186");
    if (t && t.dataset.foto) {
      try { window.__iniFoto207.sacar(); } catch {}
      t = null;
    }
    return (
      t ||''')
# al entrar los datos llegan de a poco: los primeros 90 s el Inicio se pone al día 1,5 s después de cada cambio
# (antes esperaba hasta 15 s, y «Para atender» hasta 1 minuto)
R('const o = Math.max(1500, 15e3 - (Date.now() - u.ts));',
  'const o = window.__v207No || performance.now() > 9e4 ? Math.max(1500, 15e3 - (Date.now() - u.ts)) : 300;')
# y mientras arranca, el Inicio mira cada medio segundo si llegó algo (no espera el relojito de 2,5 s del Inicio de antes)
R('      (pa(), setTimeout(a, V() ? 1e3 - (M() % 1e3) + 20 : 6e4 - (M() % 6e4) + 50));',
  '      (pa(), setTimeout(a, V() ? 1e3 - (M() % 1e3) + 20 : 6e4 - (M() % 6e4) + 50));\n    })(),\n    (function a() {\n      if (window.__v207No || performance.now() > 9e4) return;\n      try { L() && I() && u && W(); } catch {}\n      setTimeout(a, 500);')
R('const t = a || !u || !u.A ? 40 : Math.max(40, 6e4 - (Date.now() - (e.atTs || 0)));',
  'const t = a || !u || !u.A ? 40 : !window.__v207No && performance.now() < 9e4 ? 1500 : Math.max(40, 6e4 - (Date.now() - (e.atTs || 0)));')
# Llenar orden › «Tocá para sumar o sacar a alguien»: solo la gente de Alumbrado (y su equipo Civil) y los que ya están en
# la orden; los de Ilícitos, Oficina, Dirección, Pañol y Contratista quedan en «Ver otros sectores (N)» (Ángel 09/12: «sacá las otras»)
R('''      const a = U()
          .slice()
          .sort((i, d) => String(i.nombre).localeCompare(String(d.nombre), "es")),
        s = a.length
          ? `<div class="of-rapido-t">Tocá para sumar o sacar a alguien</div><div class="of-rapido">${a''', '''      const a0 = U()
          .slice()
          .sort((i, d) => String(i.nombre).localeCompare(String(d.nombre), "es")),
        deObra = (i) => {
          if (window.__v207No || !window.__sec179) return !0;
          const sc = window.__sec179.de(i);
          return sc === "alumbrado" || sc === "civil" || n.includes(h(i.nombre));
        },
        a = window.__ofOtros207 ? a0 : a0.filter(deObra),
        otros = a0.length - a0.filter(deObra).length,
        s = a.length
          ? `<div class="of-rapido-t">Tocá para sumar o sacar a alguien${window.__v207No || !window.__sec179 ? "" : " · Alumbrado"}</div><div class="of-rapido">${a''')
R('''              .join("")}</div>`
          : "";
      r.__h !== s && ((r.innerHTML = s), (r.__h = s));''', '''              .join("")}</div>${otros ? `<button type="button" class="btn-ghost of-otros207" data-of-otros="1">${window.__ofOtros207 ? "Ocultar otros sectores" : "Ver otros sectores (" + otros + ")"}</button>` : ""}`
          : "";
      r.__h !== s && ((r.innerHTML = s), (r.__h = s));''')
R('''      const n = e.closest("[data-of-gente]");
      if (n) {''', '''      if (e.closest("[data-of-otros]")) {
        (t.preventDefault(), (window.__ofOtros207 = !window.__ofOtros207), C());
        return;
      }
      const n = e.closest("[data-of-gente]");
      if (n) {''')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
