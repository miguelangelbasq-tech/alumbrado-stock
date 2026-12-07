// v201 · 📅 Día a día (Ángel 07/12/2026: «ideas para seguir muy bien el tema de lo que hace cada uno, los puntos, para
// llevar exactamente el día a día» → «me gustan todas, hacelas todas»). Todo de memoria (lo que ya trajeron las escuchas),
// sin lecturas nuevas. Lo único que se escribe: la confirmación del día de la cuadrilla (campo.diaOk.<persona> de SU orden
// abierta, por la cola de Mis tareas, sin reglas nuevas) y los reclamos (por «📨 Para resolver», v155).
//  1. El día de cada persona en una línea de tiempo (salió, seguridad, llegó, empezó, cada columna, fotos, mandó, ayudó).
//  2. Huecos sin actividad (más de HUECO_MIN en horario: solo para preguntar; a confirmar).
//  3. Asistencia: vino / no vino (ausencia) / sin tarea / se fue antes (horario de la orden) / se sumó (ayuda, cierre).
//  4. Puntos del día en vivo: lo cerrado = lo aprobado; lo que no se cerró = estimado con lo que mandó la cuadrilla.
//  5. Puntos frenados por órdenes sin cerrar (cartel en el Inicio y en el Supervisor).
//  6. Recibo de la quincena día por día para cada persona, con «No estoy de acuerdo» (reclamo de la v155).
//  7. Revisión antes de cerrar la quincena (órdenes sin cerrar, auditor de puntos v154, reclamos sin resolver).
//  8. Confirmación de la cuadrilla al final del día («Sí, está bien» / «Falta algo»).
//  9. Lo que rinde cada uno contra lo esperado (minutos por columna, v157): solo para mirar.
// 10. Ayudas, pausas y lo hecho de más, a la vista.
(function () {
  if (window.__dia201) return;
  const OFF = () => !!window.__v201No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const arr = (x) => (Array.isArray(x) ? x : []);
  const obj = (x) => (x && typeof x == "object" ? x : {});
  const num = (n) => { n = Math.round((+n || 0) * 10) / 10; return I(() => window.fmt(n, Number.isInteger(n) ? 0 : 1), String(n).replace(".", ",")); };
  const ISO = (d) => I(() => fechaAISO(d), d.toISOString().slice(0, 10));
  const HOY = () => ISO(new Date());
  const ahora = () => (window.__dd201Ahora ? +window.__dd201Ahora : Date.now());
  const masDias = (iso, n) => { const D = new Date(iso + "T12:00:00"); D.setDate(D.getDate() + n); return ISO(D); };
  const hm = (ts) => { const d = new Date(+ts); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const durTxt = (min) => { min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + m : "") : m + " min"; };
  const diaTxt = (f) => { if (f === HOY()) return "Hoy"; if (f === masDias(HOY(), -1)) return "Ayer"; const D = new Date(f + "T12:00:00"); return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][D.getDay()] + " " + f.slice(8, 10) + "/" + f.slice(5, 7); };
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const crew = () => ["cuadrilla", "operario"].indexOf(rol()) >= 0 || I(() => window.__cuadrilla.esCrew(), false);
  const ofi = () => ["admin", "oficina"].indexOf(rol()) >= 0;
  const veOfi = () => !OFF() && (ofi() || rol() === "direccion");
  const miNombre = () => I(() => window.__mtAPI.persona(), "") || String(yo().persona || "");
  const miClave = () => g(yo().personaClave || miNombre());
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const anulada = (o) => !o || /anulada/i.test(String(o.estado || ""));
  const cerrada = (o) => !!(o && o.cierre && o.cierre.cerradoTs);
  const campo = (o) => obj(o && o.campo);
  const labelK = (k) => I(() => { const a = (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []).find((x) => x.id === k || TK(x.id) === k); return a ? a.label : ""; }, "") || String(k || "").replace(/^m:/, "").replace(/_/g, " ");
  const corta = (t) => String(t || "").replace(/\s*\(.*$/, "").trim();
  const obraN = (o) => String((o && (o.plazaNombre || o.obra)) || "Trabajo general").toUpperCase();
  const nombresOt = (o) => arr(o && o.personal).map((x) => (typeof x == "string" ? x : x && x.nombre)).filter(Boolean);
  const enOt = (o, nombre) => { const c = g(nombre); return arr(o && o.personalNombres).some((x) => g(x) === c) || nombresOt(o).some((x) => g(x) === c); };
  const nombreDe = (o, clave) => nombresOt(o).find((n) => g(n) === g(clave)) || String(clave || "").replace(/\b\w/g, (m) => m.toUpperCase());
  const HUECO_MIN = () => +window.__dd201Hueco || 90;   // a confirmar

  // ======================================================================== 4 · puntos de una orden (cerrada o en vivo)
  const cacheP = new Map();
  function firmaOt(o) { const c = campo(o); return [o.id, o.estado, cerrada(o) ? o.cierre.cerradoTs : 0, Object.keys(obj(c.marcas)).length, Object.keys(obj(c.fotos)).length, Object.keys(obj(c.tareaEnv)).length, JSON.stringify(obj(c.pasosObra)).length, Object.keys(obj(c.enviados)).length, arr(o.personal).length].join("|"); }
  function ptsOt(o) {
    if (!o || anulada(o)) return null;
    if (cerrada(o) || (o.cierre && o.cierre.cantidades && o.estado === "Terminada")) { const m = I(() => window.puntosDeOrden(o), null); return m ? Object.assign({ estimado: false }, m) : null; }
    const fi = firmaOt(o), c = cacheP.get(o.id);
    if (c && c.fi === fi) return c.v;
    const cant = {};
    const ks = arr(o.actividades).concat(Object.keys(obj(o.previsto)));
    [...new Set(ks)].forEach((k) => {
      let h = I(() => window.__verifOt.verifTarea(o, k).hechas, null);
      if (h == null) { const m = obj(obj(campo(o).marcas)[TK(k)]); h = m.hecho ? (+m.cant || +obj(o.previsto)[k] || 1) : 0; }
      if (+h > 0) cant[k] = +h;
    });
    let v = null;
    if (Object.keys(cant).length) {
      const f = window.__puntosVivos; window.__puntosVivos = true;
      try { v = I(() => window.puntosDeOrden(Object.assign({}, o, { cierre: { cantidades: cant, fecha: o.fecha } }), true), null); } finally { window.__puntosVivos = f; }
      if (v) v = Object.assign({ estimado: true }, v);
    } else v = { estimado: true, total: 0, porPersona: [], renglones: [] };
    cacheP.set(o.id, { fi, v });
    return v;
  }
  function ptsDe(o, nombre) { const m = ptsOt(o); const f = m ? arr(m.porPersona).find((b) => g(b.nombre) === g(nombre)) : null; return f ? +f.pts || 0 : 0; }

  // ======================================================================== 1 · la línea de tiempo de cada uno
  const tsDe = (x, dia, campoHora) => { if (!x || typeof x != "object") return 0; const t = +x.finTs || +x.ts || 0; if (t) return t; const h = x[campoHora || "fin"]; if (h && /^\d\d?:\d\d$/.test(h)) return new Date(dia + "T" + h.padStart(5, "0") + ":00").getTime(); return 0; };
  const porClave = (m, clave) => { const c = g(clave); const k = Object.keys(obj(m)).find((x) => g(x) === c); return k == null ? null : m[k]; };
  function eventosDe(o, nombre) {
    const c = campo(o), dia = String(o.fecha || ""), N = g(nombre), ev = [], ob = obraN(o), ot = o.numero || "";
    const push = (ts, tipo, txt, extra) => { if (+ts > 0) ev.push(Object.assign({ ts: +ts, tipo, txt, ot, obra: ob, otId: o.id }, extra || {})); };
    const s = porClave(c.salida, N); s && push(s.ts, "salida", s.ok === false ? "Salió del galpón (avisó que falta algo)" : "Salió del galpón");
    const se = porClave(c.seguridad, N); se && typeof se == "object" && push(se.ts, "seg", se.ok === false ? "Seguridad: avisó un problema" : "Seguridad ✓");
    const ll = porClave(c.llegada, N); ll && push(ll.ts, "llegada", "Llegó a " + ob + (ll.enObra === false ? " (el GPS lo marcó lejos)" : ""));
    Object.keys(obj(c.tareaInicio)).forEach((k) => { const x = porClave(c.tareaInicio[k], N); x && push(x.ts, "inicio", "Empezó " + corta(labelK(k)), { k }); });
    Object.keys(obj(c.pasosObra)).forEach((k) => Object.values(obj(c.pasosObra[k])).forEach((x) => {
      if (!x || g(x.por) !== N) return;
      if (x.estado === "no") push(tsDe(x, dia), "no", "No se hizo " + (x.num || "") + " · " + corta(labelK(k)) + (x.motivo ? ": «" + x.motivo + "»" : ""), { k });
      else push(tsDe(x, dia), "col", (x.num || "Unidad") + " lista · " + corta(labelK(k)) + (x.min > 0 ? " · " + durTxt(x.min) : "") + (x.dudosa ? " (hora dudosa)" : ""), { k, min: +x.min || 0 });
    }));
    // fotos: juntas las de la misma tarea en 10 minutos
    const fotos = Object.values(obj(c.fotos)).filter((f) => f && !f.borrada && g(f.por) === N && +f.ts > 0).sort((a, b) => a.ts - b.ts);
    let grupo = null;
    fotos.forEach((f) => { const k = f.k || f.kx || ""; if (grupo && grupo.k === k && f.ts - grupo.ult < 600000) { grupo.n++; grupo.ult = f.ts; return; } grupo && ev.push(grupo.e(grupo)); grupo = { k, n: 1, ts: f.ts, ult: f.ts, num: f.num || f.cat || "", e: (G) => ({ ts: G.ts, tipo: "foto", txt: (G.n > 1 ? G.n + " fotos" : "Foto " + (G.num || "")) + (G.k ? " · " + corta(labelK(G.k)) : ""), ot, obra: ob, otId: o.id }) }; });
    grupo && ev.push(grupo.e(grupo));
    Object.keys(obj(c.tareaEnv)).forEach((k) => { const x = porClave(c.tareaEnv[k], N); x && push(x.ts, x.estado === "no" ? "no" : "envio", (x.estado === "no" ? "Mandó que no se hizo " : "Mandó ") + corta(labelK(k)) + (x.motivo ? ": «" + x.motivo + "»" : ""), { k }); });
    const en = porClave(c.enviados, N); en && push(en.ts, "fin", en.parcial ? "Mandó lo que hizo (" + (en.hechas || 0) + " de " + (en.de || "?") + ")" : "Mandó la orden");
    Object.values(obj(porClave(c.pausas, N))).forEach((x) => { x && push(x.ts, "pausa", "Dejó " + corta(x.tarea || "su tarea") + (x.motivo ? " («" + x.motivo + "»)" : "") + (x.ayudaA ? " para ayudar a " + x.ayudaA : ""), { ayuda: 1 }); x && x.finTs && push(x.finTs, "pausa", "Volvió a " + corta(x.tarea || "lo suyo"), { ayuda: 1 }); });
    Object.values(obj(c.ayudas)).forEach((x) => { x && g(x.de) === N && push(x.ts, "ayuda", "Ayudó a " + (x.para || "un compañero") + " en " + corta(x.tarea || labelK(x.k)), { ayuda: 1 }); });
    Object.values(obj(c.extras)).forEach((x) => { x && g(x.por) === N && push(x.fin || x.ts, "extra", "Hizo de más: " + (x.texto || labelK(x.k)) + (x.cant ? " (" + x.cant + ")" : ""), { ayuda: 1 }); });
    const ok = porClave(c.diaOk, N); ok && push(ok.ts, ok.ok ? "conf" : "falta", ok.ok ? "Confirmó su día ✅" : "Dijo que falta algo: «" + (ok.falta || "") + "»");
    return ev;
  }

  // ======================================================================== 2 / 3 · el día de todos
  function nominaObra() { return I(() => arr(window.__sinTarea.personal()), []); }
  const cacheD = { k: "", v: null, t: 0 };
  function dia(fecha) {
    fecha = fecha || HOY();
    const L = ots().filter((o) => o && !anulada(o) && String(o.fecha || "").slice(0, 10) === fecha);
    const k = fecha + "|" + L.map(firmaOt).join(";") + "|" + Math.floor(ahora() / 60000);
    if (cacheD.k === k && cacheD.v) return cacheD.v;
    const P = new Map();
    const get = (nombre, rolP) => { const c = g(nombre); if (!c) return null; if (!P.has(c)) P.set(c, { clave: c, nombre: String(nombre).trim(), rol: rolP || "", ots: [], ev: [], pts: 0, ptsEst: 0, ptsOk: 0, estado: "", notas: [], huecos: [], conf: null, ayudas: [] }); const p = P.get(c); if (rolP && !p.rol) p.rol = rolP; return p; };
    L.forEach((o) => {
      arr(o.personal).forEach((x) => { const n = typeof x == "string" ? x : x && x.nombre; const p = get(n, x && x.rol); if (!p) return; p.ots.push(o); if (x && (x.ayudante || x.agregadoAlCerrar || x.agregadoAlCorregir)) p.notas.push(x.ayudante ? "se sumó para ayudar" + (x.ayudaA ? " a " + x.ayudaA : "") : "se sumó al cerrar"); });
      arr(o.personalNombres).forEach((cl) => { const p = get(nombreDe(o, cl)); p && p.ots.indexOf(o) < 0 && p.ots.push(o); });
    });
    nominaObra().forEach((x) => get(x.nombre, x.rol));
    const hoy = fecha === HOY(), t = ahora();
    P.forEach((p) => {
      p.ots = [...new Set(p.ots)];
      p.ots.forEach((o) => {
        p.ev.push(...eventosDe(o, p.nombre));
        const m = ptsOt(o), f = m ? arr(m.porPersona).find((b) => g(b.nombre) === p.clave) : null, v = f ? +f.pts || 0 : 0;
        p.pts += v; if (m && m.estimado) p.ptsEst += v; else p.ptsOk += v;
        const h = obj(o.horario), hk = Object.keys(h).find((x) => g(x) === p.clave);
        if (hk && h[hk] && h[hk].hasta && o.horaFin && h[hk].hasta < o.horaFin) p.notas.push("hasta las " + h[hk].hasta + " (horario de la orden)");
        const ok = porClave(campo(o).diaOk, p.clave); if (ok && (!p.conf || ok.ts > p.conf.ts)) p.conf = ok;
      });
      p.ev.sort((a, b) => a.ts - b.ts);
      p.ayudas = p.ev.filter((e) => e.ayuda);
      const aus = I(() => window.__sugerida.ausente(p.nombre, fecha), null);
      p.estado = p.ots.length ? (p.ev.length ? "vino" : hoy ? "sin novedades" : "sin datos") : aus ? "ausente" : "sin tarea";
      if (aus) p.ausencia = String(aus.motivo || "ausente") + (aus.nota ? " · " + aus.nota : "");
      // huecos (en horario): entre dos cosas que mandó, o desde la última hasta ahora (solo hoy)
      if (p.ots.length && p.ev.length) {
        const ini = Math.min(...p.ots.map((o) => new Date(fecha + "T" + String(o.horaInicio || "07:30").padStart(5, "0") + ":00").getTime()));
        const fin = Math.max(...p.ots.map((o) => { const hh = porClave(obj(o.horario), p.clave); return new Date(fecha + "T" + String((hh && hh.hasta) || o.horaFin || "16:00").padStart(5, "0") + ":00").getTime(); }));
        const ts = p.ev.filter((e) => e.tipo !== "conf" && e.tipo !== "falta").map((e) => e.ts).filter((x) => x >= ini - 3600000 && x <= fin + 3600000);
        const yaMando = p.ev.some((e) => e.tipo === "fin");
        for (let i = 1; i < ts.length; i++) { const d = (ts[i] - ts[i - 1]) / 60000; if (d >= HUECO_MIN()) p.huecos.push({ desde: ts[i - 1], hasta: ts[i], min: d }); }
        if (hoy && !yaMando && ts.length) { const ult = ts[ts.length - 1], hasta = Math.min(t, fin), d = (hasta - ult) / 60000; if (d >= HUECO_MIN()) p.huecos.push({ desde: ult, hasta: 0, min: d, ahora: true }); }
      }
    });
    const personas = [...P.values()].filter((p) => p.ots.length || p.estado === "ausente" || nominaObra().some((x) => g(x.nombre) === p.clave))
      .sort((a, b) => (b.ots.length ? 1 : 0) - (a.ots.length ? 1 : 0) || a.nombre.localeCompare(b.nombre));
    const v = { fecha, ots: L, personas, vinieron: personas.filter((p) => p.ots.length).length, ausentes: personas.filter((p) => p.estado === "ausente").length, sinTarea: personas.filter((p) => p.estado === "sin tarea").length, huecos: personas.filter((p) => p.huecos.length).length, confirmaron: personas.filter((p) => p.conf && p.conf.ok).length, faltaAlgo: personas.filter((p) => p.conf && !p.conf.ok).length };
    cacheD.k = k; cacheD.v = v;
    return v;
  }

  // ======================================================================== 5 · puntos frenados por órdenes sin cerrar
  function frenados() {
    const hoy = HOY();
    const L = ots().filter((o) => o && !anulada(o) && !cerrada(o) && String(o.fecha || "") <= hoy && (String(o.fecha || "") < hoy || Object.keys(obj(campo(o).enviados)).length));
    let pts = 0; const gente = new Set();
    const filas = L.map((o) => { const m = ptsOt(o) || { porPersona: [], total: 0 }; const pp = arr(m.porPersona).filter((x) => +x.pts > 0); pp.forEach((x) => gente.add(g(x.nombre))); const t = pp.reduce((s, x) => s + (+x.pts || 0), 0); pts += t; return { o, pts: t, pp, mandada: Object.keys(obj(campo(o).enviados)).length > 0 }; })
      .sort((a, b) => String(a.o.fecha).localeCompare(String(b.o.fecha)));
    return { filas, pts, personas: gente.size, ordenes: filas.length };
  }

  // ======================================================================== 6 · recibo de la quincena, día por día
  function qActual(prev) { const Q = window.__quincenas; if (!Q) return null; let q = Q.qInfo(Q.qDe(HOY())); if (prev) q = Q.qInfo(Q.qDe(masDias(q.desde, -1))); return q; }
  function recibo(nombre, prev) {
    const q = qActual(prev); if (!q) return null;
    const N = g(nombre), dias = {};
    ots().filter((o) => o && !anulada(o) && String(o.fecha || "") >= q.desde && String(o.fecha || "") <= q.hasta && enOt(o, nombre)).forEach((o) => {
      const f = String(o.fecha).slice(0, 10), m = ptsOt(o); if (!m) return;
      const yo = arr(m.porPersona).find((b) => g(b.nombre) === N); const pts = yo ? +yo.pts || 0 : 0;
      const ex = I(() => window.__auditPuntos.explicarOrden(o.id, { persona: nombre }), null);
      const det = ex && ex.suyos ? arr(ex.suyos.detalle).filter((t) => !/^toda la orden$/i.test(String(t.tarea || ""))) : [];
      const tareas = det.length ? det.map((t) => ({ tarea: corta(t.tarea), pts: +t.pts || 0, cuenta: String(t.yo || t.como || "").replace(/^[^:]*:\s*/, "") })) : arr(m.renglones).map((r) => ({ tarea: corta(r.tarea), pts: null, cuenta: r.cant + " × " + num(r.ptsUnit) }));
      (dias[f] = dias[f] || []).push({ o, pts, estimado: !!m.estimado, tareas });
    });
    const lista = Object.keys(dias).sort().reverse().map((f) => ({ fecha: f, ordenes: dias[f], pts: dias[f].reduce((s, x) => s + x.pts, 0) }));
    return { q, lista, total: lista.reduce((s, d) => s + d.pts, 0), ok: lista.reduce((s, d) => s + d.ordenes.filter((x) => !x.estimado).reduce((a, x) => a + x.pts, 0), 0) };
  }

  // ======================================================================== 7 · antes de cerrar la quincena
  function revisarQuincena(q) {
    q = q || qActual(false); if (!q) return { items: [] };
    const it = [];
    const sc = ots().filter((o) => o && !anulada(o) && !cerrada(o) && String(o.fecha || "") >= q.desde && String(o.fecha || "") <= q.hasta);
    if (sc.length) { const pts = sc.reduce((s, o) => s + arr((ptsOt(o) || {}).porPersona).reduce((a, x) => a + (+x.pts || 0), 0), 0); it.push({ g: "rojo", t: `${sc.length} ${sc.length === 1 ? "orden" : "órdenes"} sin cerrar`, s: `≈ ${num(pts)} pts que no van a sumar si cerrás ahora: ` + sc.slice(0, 6).map((o) => (o.numero || "") + " " + obraN(o)).join(" · "), ir: "frenados" }); }
    const R = I(() => window.__auditPuntos.revisar({ desde: q.desde, hasta: q.hasta }), null);
    const H = R ? arr(R.hallazgos || R) : [];
    const rojos = H.filter((h) => h.nivel === "rojo"), am = H.filter((h) => h.nivel === "ambar");
    if (rojos.length) it.push({ g: "rojo", t: `${rojos.length} cosa${rojos.length === 1 ? "" : "s"} mal en los puntos`, s: rojos.slice(0, 4).map((h) => (h.numero ? h.numero + ": " : "") + (h.texto || "")).join(" · "), ir: "auditor" });
    if (am.length) it.push({ g: "ambar", t: `${am.length} cosa${am.length === 1 ? "" : "s"} para mirar en los puntos`, s: am.slice(0, 3).map((h) => (h.numero ? h.numero + ": " : "") + (h.texto || "")).join(" · "), ir: "auditor" });
    const rec = I(() => arr(window.__paraResolver.lista()).filter((a) => a && a.tipo === "puntos" && !/resuelto|autorizado|rechazado/.test(String(a.estado || ""))), []);
    if (rec.length) it.push({ g: "rojo", t: `${rec.length} reclamo${rec.length === 1 ? "" : "s"} de puntos sin resolver`, s: rec.slice(0, 4).map((a) => (a.nombre || a.persona || "") + ": " + String(a.texto || "").slice(0, 60)).join(" · "), ir: "reclamos" });
    const falta = [];
    for (let f = q.desde; f <= q.hasta && f <= HOY(); f = masDias(f, 1)) dia(f).personas.forEach((p) => { if (p.conf && !p.conf.ok) falta.push(p.nombre + " (" + f.slice(8) + "/" + f.slice(5, 7) + "): " + (p.conf.falta || "")); });
    if (falta.length) it.push({ g: "ambar", t: `${falta.length} día${falta.length === 1 ? "" : "s"} en que alguien dijo que falta algo`, s: falta.slice(0, 4).join(" · "), ir: "personas" });
    return { q, items: it };
  }

  // ======================================================================== 9 · lo que rinde cada uno (solo para mirar)
  function rendimiento(prev) {
    const q = qActual(prev); if (!q) return [];
    const R = [];
    ots().forEach((o) => { if (!o || anulada(o) || String(o.fecha || "") < q.desde || String(o.fecha || "") > q.hasta) return; const PO = obj(campo(o).pasosObra); Object.keys(PO).forEach((k) => Object.values(obj(PO[k])).forEach((x) => { if (x && x.estado === "si" && !x.dudosa && +x.min > 0 && x.por) R.push({ k, min: +x.min, personas: [x.por] }); })); });
    const med = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
    const porK = {}; R.forEach((r) => { (porK[r.k] = porK[r.k] || []).push(r); });
    return Object.keys(porK).map((k) => {
      const L = porK[k]; if (L.length < 3) return null;
      const general = med(L.map((r) => r.min)), P = {};
      L.forEach((r) => arr(r.personas).forEach((n) => { (P[g(n)] = P[g(n)] || { nombre: n, mins: [] }).mins.push(r.min); }));
      const gente = Object.values(P).filter((p) => p.mins.length >= 2).map((p) => { const m = med(p.mins); return { nombre: p.nombre, n: p.mins.length, mediana: m, dif: general ? (m - general) / general : 0 }; }).sort((a, b) => a.mediana - b.mediana);
      return { k, tarea: corta(labelK(k)), n: L.length, general, gente };
    }).filter((x) => x && x.gente.length).sort((a, b) => b.n - a.n);
  }

  // ======================================================================== 8 · la cuadrilla confirma su día
  function misOtsHoy() { const c = miClave(); return ots().filter((o) => o && !anulada(o) && String(o.fecha || "").slice(0, 10) === HOY() && (arr(o.personalNombres).some((x) => g(x) === c) || enOt(o, miNombre()))); }
  function miConf() { let c = null; misOtsHoy().forEach((o) => { const x = porClave(campo(o).diaOk, miClave()); if (x && (!c || x.ts > c.ts)) c = x; }); return c; }
  function miResumen() {
    const yoN = miNombre(); const L = misOtsHoy(); let pts = 0, est = false; const tareas = [];
    L.forEach((o) => { const m = ptsOt(o); const f = m ? arr(m.porPersona).find((b) => g(b.nombre) === g(yoN)) : null; pts += f ? +f.pts || 0 : 0; if (m && m.estimado) est = true; arr(m && m.renglones).forEach((r) => tareas.push(corta(r.tarea) + " · " + num(r.cant) + (r.un && !/^(unidad|u|un\.?)$/i.test(r.un) ? " " + (/^metros?$/i.test(r.un) ? "m" : r.un) : ""))); });
    return { L, pts, est, tareas };
  }
  async function confirmar(ok, falta) {
    const L = misOtsHoy().filter((o) => !cerrada(o) && !/terminada/i.test(String(o.estado || "")));
    if (!L.length) return { err: "La oficina ya cerró tu orden de hoy: si falta algo, usá «No estoy de acuerdo» en Mis puntos." };
    const r = miResumen(), x = { ts: ahora(), ok: !!ok, falta: String(falta || "").trim().slice(0, 400), pts: Math.round(r.pts * 10) / 10, resumen: r.tareas.slice(0, 12).join(" · ").slice(0, 400), por: miNombre(), v: 201 };
    if (!ok && !x.falta) return { err: "Escribí qué falta." };
    L.forEach((o) => I(() => window.__mtAPI.guardar(o, { ["campo.diaOk." + miClave()]: x }), null));
    if (!ok) { const o = L[0]; await I(() => window.__paraResolver.mandar({ texto: "Mi día " + diaTxt(HOY()).toLowerCase() + ": falta algo · " + x.falta, tipo: "puntos", otId: o.id, cuantos: 0 }), null); }
    I(() => window.fbAuditar && window.fbAuditar("dia_confirmado", (ok ? "Confirmó su día" : "Dijo que falta algo: " + x.falta).slice(0, 300), { fecha: HOY(), ots: L.map((o) => o.numero) }), null);
    return { ok: true };
  }
  async function reclamar(o, texto, tarea) {
    texto = String(texto || "").trim(); if (!texto) return { err: "Escribí qué no está bien." };
    const r = await I(() => window.__paraResolver.mandar({ texto: "Recibo " + (o.numero || "") + " del " + String(o.fecha || "").slice(8, 10) + "/" + String(o.fecha || "").slice(5, 7) + ": " + texto, tipo: "puntos", otId: o.id, tarea: tarea || "", cuantos: 0 }), { err: "No se pudo mandar." });
    return r || { err: "No se pudo mandar." };
  }

  // ======================================================================== pantalla de la oficina
  const ST = { abierta: false, tab: "personas", fecha: "", abiertos: {}, prev: false, msg: "", conf: null };
  const puede = () => veOfi();
  function hojaOfi() {
    if (!ST.fecha) ST.fecha = HOY();
    const tabs = [["personas", "👷 Personas"], ["frenados", "⭐ Sin cerrar"], ["quincena", "📋 Antes de cerrar"], ["rinde", "⏱ Rendimiento"]];
    const cab = `<div class="dd-cab"><h2>📅 Día a día</h2><button type="button" class="v7-x" data-dd="x" aria-label="Cerrar">✕</button></div>
<div class="subtabs dd-tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" class="subtab${ST.tab === k ? " activo" : ""}" aria-selected="${ST.tab === k}" data-ddt="${k}">${t}</button>`).join("")}</div>`;
    let h = "";
    if (ST.tab === "personas") h = personasHtml();
    else if (ST.tab === "frenados") h = frenadosHtml();
    else if (ST.tab === "quincena") h = quincenaHtml();
    else h = rindeHtml();
    return cab + (ST.msg ? `<div class="dd-msg" role="status">${esc(ST.msg)}</div>` : "") + h;
  }
  const ICO = { salida: "🚚", seg: "🦺", llegada: "📍", inicio: "▶", col: "✓", foto: "📷", envio: "📤", no: "✕", fin: "🏁", pausa: "⏸", ayuda: "🤝", extra: "➕", conf: "✅", falta: "⚠" };
  function personasHtml() {
    const D = dia(ST.fecha);
    const nav = `<div class="dd-fecha"><button type="button" class="btn-ghost" data-dd="ant" aria-label="Día anterior">‹</button><b>${esc(diaTxt(ST.fecha))}</b><small>${esc(ST.fecha.slice(8) + "/" + ST.fecha.slice(5, 7))}</small><button type="button" class="btn-ghost" data-dd="sig" aria-label="Día siguiente"${ST.fecha >= HOY() ? " disabled" : ""}>›</button>${ST.fecha !== HOY() ? '<button type="button" class="btn-ghost dd-hoy" data-dd="hoy">Hoy</button>' : ""}</div>`;
    const kp = `<div class="dd-kpis"><span><b>${D.vinieron}</b>con orden</span><span${D.ausentes ? ' class="am"' : ""}><b>${D.ausentes}</b>ausentes</span><span${D.sinTarea ? ' class="am"' : ""}><b>${D.sinTarea}</b>sin tarea</span><span${D.huecos ? ' class="am"' : ""}><b>${D.huecos}</b>con huecos</span><span><b>${D.confirmaron}</b>confirmaron</span>${D.faltaAlgo ? `<span class="rj"><b>${D.faltaAlgo}</b>dicen que falta</span>` : ""}</div>`;
    const fila = (p) => {
      const ab = !!ST.abiertos[p.clave];
      const est = p.estado === "ausente" ? `<i class="dd-e am">ausente${p.ausencia ? " · " + esc(p.ausencia) : ""}</i>` : p.estado === "sin tarea" ? '<i class="dd-e am">sin tarea</i>' : p.estado === "sin novedades" ? '<i class="dd-e">todavía no mandó nada</i>' : "";
      const conf = p.conf ? (p.conf.ok ? `<i class="dd-e ok">✅ confirmó ${esc(hm(p.conf.ts))}</i>` : `<i class="dd-e rj">⚠ falta: ${esc(String(p.conf.falta || "").slice(0, 60))}</i>`) : p.ots.length ? '<i class="dd-e">sin confirmar</i>' : "";
      const hue = p.huecos.length ? `<i class="dd-e am">⏳ ${p.huecos.map((x) => x.ahora ? "sin nada desde " + hm(x.desde) + " (" + durTxt(x.min) + ")" : hm(x.desde) + "–" + hm(x.hasta)).join(", ")}</i>` : "";
      const abierta = p.ots.some((o) => !cerrada(o)), pts = p.ots.length ? `<em class="dd-pts">${abierta ? "≈ " : ""}${num(p.pts)}<small>${abierta ? (p.ptsOk > 0.05 ? "parte sin cerrar" : "sin cerrar") : "✓ aprobados"}</small></em>` : "";
      const ini = p.ev.length ? hm(p.ev[0].ts) + " → " + hm(p.ev[p.ev.length - 1].ts) : "";
      const sub = [p.ots.map((o) => obraN(o)).filter((v, i, a) => a.indexOf(v) === i).join(" · "), ini, p.notas.join(" · ")].filter(Boolean).join(" · ");
      const linea = ab ? `<ol class="dd-tl">${p.ev.map((e) => `<li class="t-${e.tipo}"><time>${esc(hm(e.ts))}</time><span>${ICO[e.tipo] || "•"}</span><p>${esc(e.txt)}${p.ots.length > 1 ? ` <small>${esc(e.ot)}</small>` : ""}</p></li>`).join("") || '<li><p>Sin nada mandado desde el celu.</p></li>'}</ol>${p.huecos.length ? `<div class="dd-nota">⏳ Más de ${HUECO_MIN()} min sin mandar nada: no es para descontar, es para preguntar si se trabó o le faltó algo.</div>` : ""}` : "";
      return `<div class="dd-per${ab ? " ab" : ""}"><button type="button" class="dd-ph" data-ddp="${esc(p.clave)}" aria-expanded="${ab}"><span class="dd-av">${esc((p.nombre.match(/\b\w/g) || []).slice(0, 2).join("").toUpperCase())}</span><span class="dd-pn"><b>${esc(p.nombre)}</b><small>${esc(sub || p.rol || "")}</small><span class="dd-es">${est}${hue}${conf}</span></span>${pts}</button>${linea}</div>`;
    };
    const conOt = D.personas.filter((p) => p.ots.length), sinOt = D.personas.filter((p) => !p.ots.length);
    const ay = [].concat(...D.personas.map((p) => p.ayudas.map((e) => ({ p, e })))).sort((a, b) => a.e.ts - b.e.ts);
    return nav + kp + (conOt.length ? conOt.map(fila).join("") : '<div class="dd-nada">No hay órdenes este día.</div>')
      + (ay.length ? `<div class="dd-secc">🤝 AYUDAS, CAMBIOS Y DE MÁS</div>` + ay.map(({ p, e }) => `<div class="dd-ay"><time>${esc(hm(e.ts))}</time><span><b>${esc(p.nombre)}</b> · ${esc(e.txt)} <small>${esc(e.obra)}</small></span></div>`).join("") : "")
      + (sinOt.length ? `<div class="dd-secc">SIN ORDEN ESTE DÍA</div>` + sinOt.map(fila).join("") : "")
      + `<div class="dd-nota">Puntos con «≈»: la orden todavía no se cerró; salen de lo que mandó la cuadrilla y pueden cambiar al cerrar.</div>`;
  }
  function frenadosHtml() {
    const F = frenados();
    if (!F.ordenes) return '<div class="dd-nada">✅ No hay órdenes esperando el cierre.</div>';
    return `<div class="dd-big"><b>${num(F.pts)} pts</b><span>de ${F.personas} persona${F.personas === 1 ? "" : "s"} esperando que se cierren ${F.ordenes} ${F.ordenes === 1 ? "orden" : "órdenes"}</span></div>`
      + F.filas.map((x) => `<div class="dd-fr"><span><b>${esc(x.o.numero || "")} · ${esc(obraN(x.o))}</b><small>${esc(diaTxt(String(x.o.fecha || "").slice(0, 10)))}${x.mandada ? " · la cuadrilla ya mandó" : " · sin mandar"}</small><small>${x.pp.map((p) => esc(p.nombre.split(" ")[0]) + " ≈ " + num(p.pts)).join(" · ") || "sin nada marcado"}</small></span>${ofi() ? `<button type="button" class="btn-primary" data-ddcerrar="${esc(x.o.id)}">Cerrar</button>` : ""}</div>`).join("")
      + '<div class="dd-nota">Lo «≈» sale de lo que mandó la cuadrilla (fotos, columnas, «se hizo»): al cerrar se fija.</div>';
  }
  function quincenaHtml() {
    const q = qActual(ST.prev), R = revisarQuincena(q);
    const tabs = `<div class="dd-sw"><button type="button" class="btn-ghost${ST.prev ? "" : " on"}" data-ddq="0">Esta quincena</button><button type="button" class="btn-ghost${ST.prev ? " on" : ""}" data-ddq="1">La anterior</button></div>`;
    const it = R.items.length ? R.items.map((x) => `<button type="button" class="dd-it ${x.g}" data-ddir="${x.ir}"><b>${x.g === "rojo" ? "🔴" : "🟡"} ${esc(x.t)}</b><small>${esc(x.s || "")}</small></button>`).join("") : '<div class="dd-nada">✅ Todo en orden para cerrar la quincena.</div>';
    return tabs + `<div class="dd-secc">${esc(q ? q.label || q.rango || q.desde + " al " + q.hasta : "")}</div>` + it + '<div class="dd-nota">Lo mismo se muestra antes de cerrar la quincena en Producción › Por quincena.</div>';
  }
  function rindeHtml() {
    const L = rendimiento(ST.prev);
    const tabs = `<div class="dd-sw"><button type="button" class="btn-ghost${ST.prev ? "" : " on"}" data-ddq="0">Esta quincena</button><button type="button" class="btn-ghost${ST.prev ? " on" : ""}" data-ddq="1">La anterior</button></div>`;
    if (!L.length) return tabs + '<div class="dd-nada">Todavía no hay tiempos suficientes (hacen falta 3 columnas con foto y hora de una tarea, y 2 de cada persona).</div>';
    return tabs + L.map((t) => `<div class="dd-rt"><div class="dd-rh"><b>${esc(t.tarea)}</b><small>${t.n} medidas · el promedio del equipo: ${durTxt(t.general)} por unidad</small></div>${t.gente.map((p) => { const pc = Math.round(p.dif * 100); return `<div class="dd-rp"><span>${esc(p.nombre)}</span><span class="dd-rb"><i style="width:${Math.max(6, Math.min(100, Math.round(p.mediana / (t.general * 2) * 100)))}%"></i></span><em>${durTxt(p.mediana)}<small>${Math.abs(pc) < 5 ? "como el promedio" : pc < 0 ? Math.abs(pc) + " % más rápido" : pc + " % más lento"} · ${p.n}</small></em></div>`; }).join("")}</div>`).join("")
      + '<div class="dd-nota">Solo para mirar y repartir mejor: no descuenta ni suma puntos. Con la cantidad de gente de cada vez (a confirmar).</div>';
  }
  function pintar() {
    let v = $("dd201Ov");
    if (!ST.abierta) { v && v.remove(); return; }
    if (!v) { v = document.createElement("div"); v.id = "dd201Ov"; v.className = "v7-ov dd-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Día a día"); v.innerHTML = '<div class="dd-in"></div>'; document.body.appendChild(v); }
    const h = hojaOfi(), c = v.firstChild;
    if (c.__h !== h) { const sc = c.scrollTop; c.innerHTML = h; c.__h = h; c.scrollTop = sc; }
  }
  function abrir(op) { if (!puede()) return false; op = op || {}; ST.abierta = true; ST.tab = op.tab || ST.tab || "personas"; if (op.fecha) ST.fecha = op.fecha; ST.msg = ""; pintar(); return true; }
  function cerrar() { ST.abierta = false; pintar(); }

  // ======================================================================== la cuadrilla: tarjeta de Hoy, confirmar, recibo
  const SC = { conf: "", txt: "", msg: "", rec: false, prev: false, recl: "", reclTxt: "", reclMsg: "" };
  function tarjetaHoy() {
    const L = misOtsHoy(); if (!L.length) return "";
    const r = miResumen(), c = miConf(), cerr = L.every((o) => cerrada(o) || /terminada/i.test(String(o.estado || "")));
    let pie = "";
    if (SC.conf === "falta") pie = `<label class="dd-lb" for="dd201Falta">¿Qué falta o qué está mal?</label><textarea id="dd201Falta" rows="3" placeholder="Ej.: hice 4 columnas, no 3">${esc(SC.txt)}</textarea><div class="dd-bot"><button type="button" class="btn-primary" data-ddc="mandar">Mandar a la oficina</button><button type="button" class="btn-ghost" data-ddc="cancelar">Cancelar</button></div>`;
    else if (c) pie = `<div class="dd-cf ${c.ok ? "ok" : "rj"}">${c.ok ? "✅ Confirmaste tu día a las " + esc(hm(c.ts)) : "⚠ Avisaste que falta: «" + esc(c.falta) + "»"}</div>${cerr ? "" : '<button type="button" class="btn-ghost dd-cambiar" data-ddc="cambiar">Cambiar</button>'}`;
    else if (cerr) pie = '<div class="dd-cf">La oficina ya cerró tu orden de hoy.</div>';
    else pie = `<div class="dd-bot"><button type="button" class="btn-primary" data-ddc="ok">✅ Sí, está bien</button><button type="button" class="btn-ghost" data-ddc="falta">✏ Falta algo</button></div>`;
    return `<section class="dd-mi" aria-label="Mi día"><div class="dd-mih"><span>MI DÍA</span><b>${r.est ? "≈ " : ""}${num(r.pts)} pts</b></div><small class="dd-mis">${r.tareas.length ? esc(r.tareas.slice(0, 6).join(" · ")) : "Todavía no mandaste nada hoy."}</small>${r.est ? '<small class="dd-mis">≈ = lo que mandaste; la oficina lo confirma al cerrar.</small>' : ""}<div class="dd-mip">¿Lo que hiciste hoy está bien?</div>${pie}${SC.msg ? `<div class="dd-msg" role="status">${esc(SC.msg)}</div>` : ""}<button type="button" class="dd-link" data-ddc="recibo">📅 Mi quincena día por día ›</button></section>`;
  }
  function reciboHtml() {
    const R = recibo(miNombre(), SC.prev);
    const tabs = `<div class="dd-sw"><button type="button" class="btn-ghost${SC.prev ? "" : " on"}" data-ddr="0">Esta quincena</button><button type="button" class="btn-ghost${SC.prev ? " on" : ""}" data-ddr="1">La anterior</button></div>`;
    const cab = `<div class="dd-cab"><h2>📅 Mi quincena día por día</h2><button type="button" class="v7-x" data-ddc="cerrarRec" aria-label="Cerrar">✕</button></div>`;
    if (!R) return cab + '<div class="dd-nada">No se pudieron contar los puntos.</div>';
    const dias = R.lista.map((d) => `<section class="dd-rd"><div class="dd-rdh"><b>${esc(diaTxt(d.fecha))}</b><em>${num(d.pts)} pts</em></div>${d.ordenes.map((x) => `<div class="dd-ro"><small>${esc(x.o.numero || "")} · ${esc(obraN(x.o))} · <i class="${x.estimado ? "pe" : "ok"}">${x.estimado ? "a confirmar" : "✓ aprobado"}</i></small>${x.tareas.map((t) => `<div class="dd-rta"><span>${esc(t.tarea)}${t.cuenta ? `<small>${esc(t.cuenta)}</small>` : ""}</span><em>${t.pts == null ? "" : num(t.pts)}</em></div>`).join("")}${SC.recl === x.o.id ? `<label class="dd-lb" for="dd201Recl">¿Qué no está bien?</label><textarea id="dd201Recl" rows="3" placeholder="Ej.: ese día hice 5 columnas y figuran 3">${esc(SC.reclTxt)}</textarea><div class="dd-bot"><button type="button" class="btn-primary" data-ddc="reclMandar" data-ot="${esc(x.o.id)}">Mandar a la oficina</button><button type="button" class="btn-ghost" data-ddc="reclNo">Cancelar</button></div>` : `<button type="button" class="dd-link dd-rec" data-ddc="recl" data-ot="${esc(x.o.id)}">No estoy de acuerdo</button>`}</div>`).join("")}</section>`).join("");
    return cab + tabs + `<div class="dd-big"><b>${num(R.total)} pts</b><span>${esc(R.q.rango || R.q.desde + " al " + R.q.hasta)} · ${num(R.ok)} aprobados</span></div>` + (SC.reclMsg ? `<div class="dd-msg" role="status">${esc(SC.reclMsg)}</div>` : "") + (dias || '<div class="dd-nada">Todavía no hay días con tareas en esta quincena.</div>');
  }
  function pintarRec() {
    let v = $("dd201Mi");
    if (!SC.rec) { v && v.remove(); return; }
    if (!v) { v = document.createElement("div"); v.id = "dd201Mi"; v.className = "v7-ov dd-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Mi quincena día por día"); v.innerHTML = '<div class="dd-in"></div>'; document.body.appendChild(v); }
    const h = reciboHtml(), c = v.firstChild;
    if (c.__h !== h) { const sc = c.scrollTop; c.innerHTML = h; c.__h = h; c.scrollTop = sc; }
  }
  function repintarHoy() { I(() => window.__cuadrillaDia && window.__cuadrillaDia.ir && document.querySelector('#cdApp [data-pant="hoy"], #cdApp .cd-cu') && window.__cuadrillaDia.ir("hoy"), null); const s = document.querySelector("#cdApp .dd-mi"); if (s) { const h = tarjetaHoy(); const t = document.createElement("div"); t.innerHTML = h; t.firstChild ? s.replaceWith(t.firstChild) : s.remove(); } }

  // envolver la tarjeta de puntos del «Hoy» de la cuadrilla (v191): sumar «Mi día» debajo
  function envolverHoy() {
    const P = window.__pt191; if (!P || !P.enHoy || P.enHoy.__dd201) return;
    const f = P.enHoy; const n = function (h) { let r = f.apply(this, arguments); if (OFF() || !crew()) return r; const t = I(tarjetaHoy, ""); if (!t) return r; r = String(r); const A = 'data-pt191="abrir">Ver de qué son ›</button></section>'; if (r.indexOf(A) >= 0) return r.replace(A, A + t); return r.indexOf('<div class="cd-cu">') >= 0 ? r.replace('<div class="cd-cu">', '<div class="cd-cu">' + t) : r + t; };
    n.__dd201 = 1; P.enHoy = n;
  }

  // ======================================================================== avisos: Inicio, Supervisor, antes de cerrar la quincena
  function atender() {
    if (OFF() || !ofi()) return [];
    const F = frenados(); const viejas = F.filas.filter((x) => String(x.o.fecha) < masDias(HOY(), -1));
    const l = [];
    if (F.pts > 0 && (viejas.length || F.ordenes >= 3)) l.push({ ir: "dia201", ico: "alerta", cls: viejas.length ? "rj" : "", t: "⭐ Puntos esperando el cierre", s: `≈ ${num(F.pts)} pts de ${F.personas} persona${F.personas === 1 ? "" : "s"} · ${F.ordenes} ${F.ordenes === 1 ? "orden" : "órdenes"} sin cerrar`, n: F.ordenes });
    const D = dia(HOY()), hu = D.personas.filter((p) => p.huecos.some((x) => x.ahora));
    if (hu.length) l.push({ ir: "dia201hoy", ico: "reloj", t: "⏳ Sin novedades hace rato", s: hu.slice(0, 3).map((p) => p.nombre.split(" ")[0] + " desde " + hm(p.huecos.find((x) => x.ahora).desde)).join(" · "), n: hu.length });
    return l;
  }
  function supHallazgos() {
    if (OFF() || !veOfi()) return [];
    const l = [], F = frenados();
    if (F.pts > 0) l.push({ g: F.filas.some((x) => String(x.o.fecha) < masDias(HOY(), -1)) ? "ambar" : "info", cat: "Puntos", t: `≈ ${num(F.pts)} pts esperando el cierre de ${F.ordenes} ${F.ordenes === 1 ? "orden" : "órdenes"}`, s: F.filas.slice(0, 4).map((x) => (x.o.numero || "") + " " + obraN(x.o)).join(" · "), ir: { tipo: "dia201", tab: "frenados" }, btn: "Ver" });
    const D = dia(HOY()), hu = D.personas.filter((p) => p.huecos.length);
    if (hu.length) l.push({ g: "info", cat: "Equipo", t: `${hu.length} persona${hu.length === 1 ? "" : "s"} con más de ${HUECO_MIN()} min sin mandar nada hoy`, s: hu.slice(0, 4).map((p) => p.nombre).join(" · "), ir: { tipo: "dia201", tab: "personas" }, btn: "Ver" });
    const fa = D.personas.filter((p) => p.conf && !p.conf.ok);
    if (fa.length) l.push({ g: "ambar", cat: "Equipo", t: `${fa.length} dice${fa.length === 1 ? "" : "n"} que le falta algo en su día`, s: fa.map((p) => p.nombre + ": " + p.conf.falta).join(" · ").slice(0, 300), ir: { tipo: "dia201", tab: "personas" }, btn: "Ver" });
    return l;
  }
  function antesDeCerrar(q) {
    return new Promise((res) => {
      if (OFF()) return res(true);
      const R = I(() => revisarQuincena(q), { items: [] });
      if (!R.items.length) return res(true);
      let v = $("dd201Q"); v && v.remove();
      v = document.createElement("div"); v.id = "dd201Q"; v.className = "v7-ov v7-arriba dd-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Antes de cerrar la quincena");
      v.innerHTML = `<div class="dd-in dd-in-c"><div class="dd-cab"><h2>📋 Antes de cerrar la ${esc(q && q.label || "quincena")}</h2><button type="button" class="v7-x" data-ddq2="no" aria-label="Cerrar">✕</button></div>${R.items.map((x) => `<div class="dd-it ${x.g}"><b>${x.g === "rojo" ? "🔴" : "🟡"} ${esc(x.t)}</b><small>${esc(x.s || "")}</small></div>`).join("")}<div class="dd-bot"><button type="button" class="btn-ghost" data-ddq2="ver">Revisar primero</button><button type="button" class="btn-primary" data-ddq2="si">Cerrar igual</button></div></div>`;
      document.body.appendChild(v);
      v.addEventListener("click", (e) => { const b = e.target.closest("[data-ddq2]"); if (!b) return; const a = b.dataset.ddq2; v.remove(); if (a === "ver") abrir({ tab: "quincena" }); res(a === "si"); });
    });
  }

  // ======================================================================== menú
  function menu() {
    let m = $("menuDia201");
    if (OFF() || !puede()) { m && m.remove(); return; }
    const ref = $("menuAprende") || document.querySelector('#menuLateral [data-vista="produccion"]'); if (!ref) return;
    if (!m) { m = document.createElement("button"); m.type = "button"; m.id = "menuDia201"; m.className = String(ref.className || "menu-item").replace(/\b(activo|active|on)\b/g, ""); m.innerHTML = '<span class="nav-ico">📅</span><span class="nav-txt">Día a día del equipo</span>'; m.addEventListener("click", () => { I(() => cerrarMenuLateral(), null); abrir({ tab: "personas", fecha: HOY() }); }); }
    if (m.previousElementSibling !== ref) ref.insertAdjacentElement("afterend", m);
  }

  // ======================================================================== clics
  document.addEventListener("click", (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest("#dd201Ov")) {
      const b = t.closest("[data-dd],[data-ddt],[data-ddp],[data-ddq],[data-ddir],[data-ddcerrar]"); if (!b) return;
      e.preventDefault(); ST.msg = "";
      if (b.dataset.dd === "x") return cerrar();
      if (b.dataset.dd === "ant") ST.fecha = masDias(ST.fecha, -1);
      else if (b.dataset.dd === "sig") { if (ST.fecha < HOY()) ST.fecha = masDias(ST.fecha, 1); }
      else if (b.dataset.dd === "hoy") ST.fecha = HOY();
      else if (b.dataset.ddt) ST.tab = b.dataset.ddt;
      else if (b.dataset.ddp) ST.abiertos[b.dataset.ddp] = !ST.abiertos[b.dataset.ddp];
      else if (b.dataset.ddq) ST.prev = b.dataset.ddq === "1";
      else if (b.dataset.ddir) { const a = b.dataset.ddir; if (a === "auditor") { cerrar(); return I(() => window.__auditPuntos.abrir({ tab: "rev" }), null); } if (a === "reclamos") { cerrar(); return I(() => window.__paraResolver.abrir(), null); } ST.tab = a; }
      else if (b.dataset.ddcerrar) { const id = b.dataset.ddcerrar; cerrar(); return I(() => window.abrirCierreOt(id), null); }
      return pintar();
    }
    const c = t.closest("[data-ddc]"); if (!c || !(t.closest("#cdApp") || t.closest("#dd201Mi") || t.closest("#pt191Ov"))) return;
    e.preventDefault(); e.stopPropagation();
    const a = c.dataset.ddc;
    if (a === "ok") { SC.msg = "Guardando…"; repintarHoy(); confirmar(true).then((r) => { SC.msg = r && r.err ? r.err : "✅ Listo, le llegó a la oficina."; SC.conf = ""; repintarHoy(); }); return; }
    if (a === "falta" || a === "cambiar") { SC.conf = "falta"; SC.msg = ""; repintarHoy(); setTimeout(() => { const x = $("dd201Falta"); x && x.focus(); }, 30); return; }
    if (a === "cancelar") { SC.conf = ""; repintarHoy(); return; }
    if (a === "mandar") { SC.txt = ($("dd201Falta") || {}).value || ""; SC.msg = "Mandando…"; repintarHoy(); confirmar(false, SC.txt).then((r) => { if (r && r.err) SC.msg = r.err; else { SC.msg = "📨 Le avisé a la oficina."; SC.conf = ""; SC.txt = ""; } repintarHoy(); }); return; }
    if (a === "recibo") { I(() => window.__pt191.cerrar(), null); SC.rec = true; SC.reclMsg = ""; pintarRec(); return; }
    if (a === "cerrarRec") { SC.rec = false; SC.recl = ""; pintarRec(); return; }
    if (a === "recl") { SC.recl = c.dataset.ot; SC.reclTxt = ""; SC.reclMsg = ""; pintarRec(); setTimeout(() => { const x = $("dd201Recl"); x && x.focus(); }, 30); return; }
    if (a === "reclNo") { SC.recl = ""; pintarRec(); return; }
    if (a === "reclMandar") { const o = ots().find((x) => x && x.id === c.dataset.ot); SC.reclTxt = ($("dd201Recl") || {}).value || ""; if (!o) return; SC.reclMsg = "Mandando…"; pintarRec(); reclamar(o, SC.reclTxt).then((r) => { if (r && r.err) SC.reclMsg = r.err; else { SC.reclMsg = "📨 Le mandé tu reclamo a la oficina. Te avisan cuando lo revisen."; SC.recl = ""; SC.reclTxt = ""; } pintarRec(); }); return; }
  }, true);
  document.addEventListener("click", (e) => { const t = e.target; if (!t || !t.closest || !t.closest("#dd201Mi")) return; const b = t.closest("[data-ddr]"); if (!b) return; e.preventDefault(); SC.prev = b.dataset.ddr === "1"; pintarRec(); }, true);
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "dd201Falta") SC.txt = e.target.value; if (e.target && e.target.id === "dd201Recl") SC.reclTxt = e.target.value; });
  document.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; if (ST.abierta) cerrar(); else if (SC.rec) { SC.rec = false; pintarRec(); } });

  // el link «Mi quincena día por día» también en «⭐ Mis puntos» (v191)
  function envolverPt() {
    const P = window.__pt191; if (!P || !P.abrir || P.abrir.__dd201) return;
    const f = P.abrir; const n = function () { const r = f.apply(this, arguments); setTimeout(ponerLinkPt, 0); return r; }; n.__dd201 = 1; P.abrir = n;
  }
  function ponerLinkPt() { const v = $("pt191Ov"); if (!v || OFF() || v.querySelector("[data-ddc=recibo]")) return; const r = v.querySelector(".pt9-link"); if (!r) return; const b = document.createElement("button"); b.type = "button"; b.className = "pt9-link"; b.dataset.ddc = "recibo"; b.textContent = "📅 Mi quincena día por día ›"; r.insertAdjacentElement("beforebegin", b); }

  setInterval(() => {
    if (document.hidden) return;
    I(menu, null); I(envolverHoy, null); I(envolverPt, null); I(ponerLinkPt, null);
    if (ST.abierta) I(pintar, null);
    if (SC.rec) I(pintarRec, null);
  }, 2500);
  setTimeout(() => { I(menu, null); I(envolverHoy, null); I(envolverPt, null); }, 600);

  window.__dia201 = { ptsOt, ptsDe, eventosDe, dia, frenados, recibo, revisarQuincena, rendimiento, confirmar, reclamar, miResumen, miConf, misOtsHoy, tarjetaHoy, atender, supHallazgos, antesDeCerrar, abrir, cerrar, pintar, puede, HUECO_MIN, estado: () => ({ ST, SC }) };
})();
