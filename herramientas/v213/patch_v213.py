"""v213 · la cámara queda abierta en la misma columna en Mis tareas (Ángel 10/12): cada disparo es otra foto de esa
columna, «‹ Luminaria 1 · 3 fotos ›» para pasar a la siguiente y «✓ Listo». Módulo fotoSeguida213. Sin reglas nuevas.
Bandera __v213No. BASE_SHA = el ORIGINAL 212."""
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
rd = lambda f: open(os.path.join(SRC, f), encoding='utf-8').read()
R('«✎ Nombre» si es otra; «📷 +» para sumarle más fotos.', '«✎ Nombre» si es otra. La cámara queda abierta: sacale todas las que quieras y pasá a la que sigue con ›.')
R('<style id="qz195Css">', '<style id="fotoSeguida213Css">\n' + rd('fotoSeguida213.css') + '</style>\n<script id="fotoSeguida213">\n' + rd('fotoSeguida213.js') + '</script>\n<style id="qz195Css">')
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
