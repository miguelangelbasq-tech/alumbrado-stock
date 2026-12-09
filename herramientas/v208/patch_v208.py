"""v208 · Repartir más automático (Ángel 09/12/2026): 1 especialidad, 2 parejas (equipos habituales) y 4 que elija la
cuadrilla («✋ Esta la hago yo»), más «✋ Quedármela» en «🤝 Ayudar»; y «📝 Notas de faltantes» (módulo faltantes208). Módulo reparto208 + reemplazos chicos en reparto194
y ayuda193. Reglas nuevas Reglas_Firestore_v208 (el campo «modo» del pedido de ayuda). Bandera __v208No.
BASE_SHA = el ORIGINAL 207."""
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
JS = open(os.path.join(SRC, 'reparto208.js'), encoding='utf-8').read()
CSS = open(os.path.join(SRC, 'reparto208.css'), encoding='utf-8').read()
R('<style id="qz195Css">', '<style id="reparto208Css">\n' + CSS + '</style>\n<script id="reparto208">\n' + JS + '</script>\n<style id="qz195Css">')
FJS = open(os.path.join(SRC, 'faltantes208.js'), encoding='utf-8').read()
FCSS = open(os.path.join(SRC, 'faltantes208.css'), encoding='utf-8').read()
R('<style id="qz195Css">', '<style id="faltantes208Css">\n' + FCSS + '</style>\n<script id="faltantes208">\n' + FJS + '</script>\n<style id="qz195Css">')

# ---------------------------------------------------------------- «👥 Repartir la obra» (v194)
V = '!window.__v208No'
R('const on = (t) => !!t && (t.todos || Object.keys(t.por).length > 0);',
  'const on = (t) => !!t && (t.todos || Object.keys(t.por).length > 0 || (!!t.elegir && ' + V + '));')
R('const totalDe = (t) => (t.todos || t.juntos ? +t.cant',
  'const totalDe = (t) => (t.todos || t.juntos || (t.elegir && ' + V + ') ? +t.cant')
R('''      if (t.todos) {
        if (L && L.length) F.columnas[k] = L.slice(0, tot);
        S.gente.forEach((n) => { pp[n].pts += (u * tot) / nG; pp[n].tareas.push({ k, todos: true, cant: tot, cols: F.columnas[k] || null }); });
        return;
      }''', '''      if (t.todos) {
        if (L && L.length) F.columnas[k] = L.slice(0, tot);
        S.gente.forEach((n) => { pp[n].pts += (u * tot) / nG; pp[n].tareas.push({ k, todos: true, cant: tot, cols: F.columnas[k] || null }); });
        return;
      }
      if (t.elegir && ''' + V + ''') { (F.aElegir = F.aElegir || []).push(k); if (L && L.length) F.columnas[k] = L.slice(0, tot); return; }   // v208''')
R('      if (rep.length) rep.forEach((z) => { t.por[z.nombre] = +z.cant || 0; });',
  '      if (' + V + ' && arr(o.aElegir).indexOf(k) >= 0 && !as && !rep.length && !eq.length && !eqs.length) { t.elegir = true; t.cant = prev; }   // v208\n      else if (rep.length) rep.forEach((z) => { t.por[z.nombre] = +z.cant || 0; });')
R('    const t = T0(k); S.msg = "";\n    if (t.todos) {',
  '    const t = T0(k); S.msg = "";\n    if (t.elegir) { t.elegir = false; t.por = {}; t.por[P] = t.cant || cantDef(k); return; }   // v208\n    if (t.todos) {')
R('  function repartirSolo() {\n',
  '  function repartirSolo() {\n    if (' + V + ' && window.__rp208) { window.__rp208.repartir(S, { T0, tareasObra, cantDef, libres, deTodos, totalDe }); return; }   // v208\n')
R('columnas: F.columnas, horario: H, reparto194: true };',
  'columnas: F.columnas, horario: H, reparto194: true };\n        if (' + V + ') patch.aElegir = F.aElegir || [];   // v208')
R('        a.horario = H; a.reparto194 = true;',
  '        a.horario = H; a.reparto194 = true;\n        if (' + V + ') a.aElegir = F.aElegir || [];   // v208')
R('''    if (S.elegir === k) h += `<div class="rp9-eleg" role="status">''',
  '''    if (''' + V + ''' && window.__rp208) { if (t && t.elegir) who = `<span class="rp9-who el">🙋 la eligen</span>`; h = h.replace(/<span class="rp9-who[^"]*">[\\s\\S]*?<\\/span><\\/button>/, who + "</button>"); h += window.__rp208.filaExtra(k, t, !!x); }   // v208
    if (S.elegir === k) h += `<div class="rp9-eleg" role="status">''')
R('${S.gente.length ? `<button type="button" class="btn-ghost" data-rp194="solo">⚡ Repartir solo</button>` : ""}</div>`;',
  '${S.gente.length ? (' + V + ' ? `<button type="button" class="btn-primary" data-rp194="solo">⚡ Repartir por especialidad</button><button type="button" class="btn-ghost" data-rp208="esp">⚙ Especialidades</button>` : `<button type="button" class="btn-ghost" data-rp194="solo">⚡ Repartir solo</button>`) : ""}</div>`;')
R('''    let h = A.length ? `<div class="rp9-av" role="status">${A.map((x) => "⚠ " + esc(x)).join("<br>")}</div>` : "";''',
  '''    let h = A.length ? `<div class="rp9-av" role="status">${A.map((x) => "⚠ " + esc(x)).join("<br>")}</div>` : "";
    if (''' + V + ''' && window.__rp208) h += window.__rp208.resHtml(P);   // v208''')
R('window.__rp194 = { abrir, cerrar, plan, deTodos,', 'window.__rp194 = { hoja, T0, totalDe, cantDef, abrir, cerrar, plan, deTodos,')

R('''    if (ed) h += `<div class="rp9-ed" role="status">Ya está la <b>${esc(ed.numero || "orden")}</b> de esta obra el ${esc(fLarga(S.fecha))}: estás repartiendo esa.</div>`;''', '''    if (ed) h += `<div class="rp9-ed" role="status">Ya está la <b>${esc(ed.numero || "orden")}</b> de esta obra el ${esc(fLarga(S.fecha))}: estás repartiendo esa.</div>`;
    if (!window.__v208No && window.__fa208) h += window.__fa208.recordatorioHtml(S.obra);   // v208: lo que faltó en esta obra''')
# ---------------------------------------------------------------- «🤝 Ayudar» (v193)
# lo «para elegir»: solo en su sección; si alguien la tomó, ese es el dueño
R('''      todas.forEach((t) => {
        if (enOt(o, yoC) && tareasDe(o, yoN).some((x) => x.k === t.k)) return;
        const duenos = [];
        gente.forEach((p) => { const x = tareasDe(o, p).find((y) => y.k === t.k); if (x && !terminada(o, x, p)) duenos.push({ nombre: p, clave: g(p), t: x }); });''',
  '''      todas.forEach((t) => {
        const el = I(() => window.__rp208 && window.__rp208.elegirDe(o, t.k), null);   // v208
        if (el && (!el.length || el.some((n) => g(n) === yoC))) return;
        if (!el && enOt(o, yoC) && tareasDe(o, yoN).some((x) => x.k === t.k)) return;
        const duenos = [];
        if (el) el.forEach((p) => duenos.push({ nombre: p, clave: g(p), t }));
        else gente.forEach((p) => { const x = tareasDe(o, p).find((y) => y.k === t.k); if (x && !terminada(o, x, p)) duenos.push({ nombre: p, clave: g(p), t: x }); });''')
R('  async function pedir(x, dueno) {', '  async function pedir(x, dueno, modo) {')
R('      motivo: pend.length ? mot : "", misOtIds: misOts().map((o) => o.id), pendientes: pend.map((p) => p.t.label || labelK(p.t.k)).slice(0, 6),\n    };',
  '      motivo: pend.length ? mot : "", misOtIds: misOts().map((o) => o.id), pendientes: pend.map((p) => p.t.label || labelK(p.t.k)).slice(0, 6),\n    };\n    if (modo === "quedar" && !window.__v208No) a.modo = "quedar";   // v208')
R('''      S.enviando = ""; S.msg = /permission/i.test((er && (er.code || er.message)) || "") ? "⚠ No se pudo mandar: falta publicar las reglas nuevas de la base (avisale a la oficina)." : "⚠ No se pudo mandar (revisá la señal).";''',
  '''      S.enviando = ""; S.msg = /permission/i.test((er && (er.code || er.message)) || "") ? (a.modo === "quedar" ? "⚠ No se pudo mandar: para «Quedármela» falta publicar las reglas nuevas de la base (Reglas v208, avisale a la oficina). «Ayudar» sí anda." : "⚠ No se pudo mandar: falta publicar las reglas nuevas de la base (avisale a la oficina).") : "⚠ No se pudo mandar (revisá la señal).";''')
R('''    const txt = `${miNombre()} quiere ayudarte con «${x.label}» en ${obraN(x.o)}.`;
    avisar(x.duenos.map((d) => ({ clave: d.clave })), "🤝 Te quieren ayudar", txt + " Tocá para aceptar o no.", "ema-ay-" + id);''',
  '''    const qd = a.modo === "quedar";   // v208
    const txt = qd ? `${miNombre()} quiere quedarse con «${x.label}» en ${obraN(x.o)} (lo que ya hiciste sigue siendo tuyo).` : `${miNombre()} quiere ayudarte con «${x.label}» en ${obraN(x.o)}.`;
    avisar(x.duenos.map((d) => ({ clave: d.clave })), qd ? "✋ Te piden tu tarea" : "🤝 Te quieren ayudar", txt + " Tocá para aceptar o no.", "ema-ay-" + id);''')
R('''  function planOrden(o, a) {
''', '''  function planOrden(o, a) {
    if (a && a.modo === "quedar" && !window.__v208No && window.__rp208) return window.__rp208.planQuedar(o, a, { ofi: ofi() });   // v208
''')
# las otras tareas sin dueño quedan de los de antes, pero no las «para elegir»
R('''      if (t.k === k) return;
      if (arr(rep[t.k]).length || arr(eqs[t.k]).length || arr(eqT[t.k]).length || asig[t.k]) return;''',
  '''      if (t.k === k) return;
      if (!window.__v208No && arr(o.aElegir).indexOf(t.k) >= 0) return;   // v208
      if (arr(rep[t.k]).length || arr(eqs[t.k]).length || arr(eqT[t.k]).length || asig[t.k]) return;''')
R('''      avisar([{ clave: a.deClave }], si ? "🤝 Aceptaron tu ayuda" : "🤝 No hace falta la ayuda", si ? `${quien} aceptó: ayudás con «${a.tarea}» en ${a.obraNombre}. Ya está en Mis tareas.` :''',
  '''      avisar([{ clave: a.deClave }], si ? (a.modo === "quedar" ? "✋ Es tuya" : "🤝 Aceptaron tu ayuda") : "🤝 No hace falta la ayuda", si ? (a.modo === "quedar" ? `${quien} aceptó: «${a.tarea}» en ${a.obraNombre} ahora es tuya. Ya está en Mis tareas.` : `${quien} aceptó: ayudás con «${a.tarea}» en ${a.obraNombre}. Ya está en Mis tareas.`) :''')
R('''<span><b>${esc(corto(a.deNombre))} quiere ayudarte</b>''', '''<span><b>${esc(corto(a.deNombre))} ${a.modo === "quedar" ? "quiere quedarse con tu tarea" : "quiere ayudarte"}</b>''')
R('''<small class="ay9-ex">Si aceptás, la tarea queda compartida y los puntos se reparten entre los dos.</small>''',
  '''<small class="ay9-ex">${a.modo === "quedar" ? "Si aceptás, lo que falta pasa a ser de " + esc(corto(a.deNombre)) + ". Lo que ya hiciste sigue siendo tuyo." : "Si aceptás, la tarea queda compartida y los puntos se reparten entre los dos."}</small>''')
R('''<div class="ay9-ofh"><b>${esc(a.deNombre)} → ${esc(a.paraNombre)}</b>''', '''<div class="ay9-ofh"><b>${esc(a.deNombre)} ${a.modo === "quedar" ? "✋ se queda con lo de" : "→"} ${esc(a.paraNombre)}</b>''')
R('''        const G = grupos(S.op || []), hay = G.some((x) => x[1].length);
        if (!hay) h += `<div class="ay9-nada">Hoy no hay tareas de compañeros para ayudar.</div>`;''',
  '''        const G = grupos(S.op || []), hay = G.some((x) => x[1].length), sd = I(() => window.__rp208 ? window.__rp208.sinDuenoHtml() : "", "");   // v208
        h += sd;
        if (!hay && !sd) h += `<div class="ay9-nada">Hoy no hay tareas de compañeros para ayudar.</div>`;''')
R('''data-ay193p="${esc(d.clave)}"${en || yaPedi ? " disabled" : ""}>${yaPedi ? "Ya le pediste" : en ? "Mandando…" : "Pedirle a " + esc(corto(d.nombre))}</button>`).join("")}''',
  '''data-ay193p="${esc(d.clave)}"${en || yaPedi ? " disabled" : ""}>${yaPedi ? "Ya le pediste" : en ? "Mandando…" : (window.__v208No ? "Pedirle a " : "🤝 Ayudar a ") + esc(corto(d.nombre))}</button>`).join("")}${window.__v208No || en || yaPedi ? "" : `<button type="button" class="btn-ghost ay9-quedar" data-ay193pedir="${esc(id)}" data-ay193p="${esc(dn[0] && dn[0].clave)}" data-ay193modo="quedar">✋ Quedármela</button>`}''')
R('      const du = x && x.duenos.find((y) => y.clave === d.ay193p); x && du && pedir(x, du); return;',
  '      const du = x && x.duenos.find((y) => y.clave === d.ay193p); x && du && pedir(x, du, d.ay193modo || ""); return;')
R('window.__ay193 = { abrir, cerrar: cerrarHoja,', 'window.__ay193 = { hoja, abrir, cerrar: cerrarHoja,')

# ---------------------------------------------------------------- sello
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).strftime('%Y-%m-%d %H:%M')
if os.environ.get('SELLO'): ahora = os.environ['SELLO']
m = re.search(r'· v (\d{4}-\d\d-\d\d \d\d:\d\d · [0-9a-f]{6})<', t); assert m
mm = re.search(r'<meta name="ema-version" content="([^"]+)">', t); assert mm and mm.group(1) == m.group(1)
h6 = hashlib.sha256(t.encode()).hexdigest()[:6]
R(m.group(0), f'· v {ahora} · {h6}<'); R(mm.group(0), f'<meta name="ema-version" content="{ahora} · {h6}">')
open(sal, 'w', encoding='utf-8').write(t)
print('OK', sal, f'{ahora} · {h6}')
