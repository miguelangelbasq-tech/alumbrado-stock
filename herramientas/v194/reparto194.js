// v194 · «👥 Repartir la obra» (Ángel 07/12/2026: «armar columnas, el tablero, acometida, vínculos… tiene que ser por cada
// uno o por cada cuadrilla… la inspección… se tienen que repartir todas las cosas entre todos… luego tienen la opción de
// ayudarse»). La oficina arma la orden POR PERSONA:
// · Elige la obra y el día; la gente en chips. Toca a una persona y le da sus tareas (las que faltan en la obra, con lo que
//   queda). Las columnas se reparten solas: las que siguen, una detrás de la otra entre los que tienen la misma tarea.
// · Una tarea que ya tiene otro: «Cada uno su parte» (✂ repartida) · «Juntos» (👥 la hacen juntos) · «Pasársela».
// · Las tareas «de todos» (inspección, pruebas, limpieza, papeles… a confirmar) van aparte y se dan con un toque a toda la
//   gente (en la orden: sin dueño = toda la cuadrilla, los puntos por rol × horas como siempre).
// · «Cómo queda»: cada uno con sus tareas, sus columnas, ≈ puntos y su horario («hasta 14:00»), y los avisos.
// · Emite UNA orden por obra por el camino de «Llenar orden» (número, avisos, vehículo, una orden por obra y día) con quién
//   hace qué (asignada / equipoTarea / reparto con columnas / columnas / horario). Si ya hay una orden abierta de esa obra y ese
//   día, reparte ESA y guarda los cambios (fbOtUpdate).
// · Atajos: «⚡ Repartir solo» (cada tarea entera a uno, parejo en puntos) · «Traer la sugerida» · «🔁 Como la última orden».
// · Qué tareas son «de todos»: configEquipo/baremo.deTodos {tarea: true/false} (⚙ en la hoja, quien edita Producción).
// Bandera __v194No = como la v193.
(function () {
  if (window.__rp194) return;
  const OFF = () => !!window.__v194No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const arr = (x) => (Array.isArray(x) ? x : []);
  const nu = (n) => { n = Math.round((+n || 0) * 10) / 10; return String(n).replace(".", ","); };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const nivel = (h) => I(() => (window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "oculto"), "oculto");
  const puede = () => !OFF() && nivel("parte") === "editar" && ["cuadrilla", "operario", "panol", "mirar", "direccion"].indexOf(rol()) < 0;
  const puedeCfg = () => puede() && nivel("produccion") === "editar";
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const obras = () => I(() => (typeof avanceObras != "undefined" ? avanceObras : window.avanceObras) || [], []);
  const obraDe = (id) => obras().find((o) => String(o.id) === String(id)) || null;
  const obraN = (o) => String((o && (o.nombre || o.plazaNombre)) || "");
  const abierta = (o) => !!o && !/anulada|terminada/i.test(String(o.estado || "")) && !(o.cierre && o.cierre.cerradoTs);
  const CAT = () => I(() => (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []), []) || [];
  const labelK = (k) => (CAT().find((x) => x.id === k) || {}).label || String(k || "");
  const retirada = (k) => I(() => !window.__v190No && window.__v190 && window.__v190.retirada(k), false);
  const ptsU = (k) => I(() => { const b = window.baremoActual ? window.baremoActual() : {}, x = b && b[k]; return +(x && typeof x == "object" ? x.pts : x) || 0; }, 0);
  const corto = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const hoy = () => I(() => fechaAISO(new Date()), new Date().toISOString().slice(0, 10));
  const fLarga = (f) => I(() => { const d = new Date(f + "T12:00:00"); return ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][d.getDay()] + " " + f.slice(8, 10) + "/" + f.slice(5, 7); }, f);

  // ---------------------------------------------------------------- tareas «de todos» (a confirmar; Producción las cambia)
  const TODOS_DEF = /^(inspeccion|inspeccion_pruebas|prueba_encendido|verificacion|limpieza_obra|limpieza_pintura|cierre_documentacion|replanteo|carga_descarga|medicion_pat|medicion_pat_int|medicion_pat_fin|medicion_aislacion|plano_conforme|certificado_instalacion|carpeta_epec)$/;
  const cfgTodos = () => I(() => Object.assign({}, (window.__baremoNube || {}).deTodos || {}, window.__rp194Todos || {}), {}) || {};
  function deTodos(k) { const c = cfgTodos(); if (c[k] === true || c[k] === false) return c[k]; return TODOS_DEF.test(String(k)); }

  // ---------------------------------------------------------------- estado de la hoja
  const S = { abierta: false, obra: "", fecha: "", edit: "", gente: [], sel: "", T: {}, hor: {}, paso: "rep", msg: "", ok: "", elegir: "", sumar: false, buscar: "", obraQ: "", cfg: false, enviando: false, desde: "" };
  const T0 = (k) => (S.T[k] = S.T[k] || { todos: false, cant: 0, por: {}, juntos: false });
  const on = (t) => !!t && (t.todos || Object.keys(t.por).length > 0);
  const totalDe = (t) => (t.todos || t.juntos ? +t.cant || 0 : Object.keys(t.por).reduce((s, n) => s + (+t.por[n] || 0), 0));

  function saldo() { return I(() => window.saldoObra(S.obra, S.edit || undefined), null); }
  function quedaDe(k) {
    const s = saldo(), x = s && s.tareas && s.tareas[k];
    if (!x) return null;
    return x.queda == null ? null : Math.max(0, +x.queda || 0);
  }
  // las tareas que se muestran: las que faltan en la obra + las que ya están en el reparto
  function tareasObra() {
    const s = saldo(), L = [], vistos = {};
    const orden = CAT().map((x) => x.id);
    if (s && s.tareas) Object.keys(s.tareas).forEach((k) => { const x = s.tareas[k]; if (!x || retirada(k) || !(x.queda > 0)) return; L.push(k); vistos[k] = 1; });
    Object.keys(S.T).forEach((k) => { if (!vistos[k] && (on(S.T[k]) || S.T[k].extra)) { L.push(k); vistos[k] = 1; } });
    return L.filter((k) => orden.indexOf(k) >= 0 || /^m:/.test(k)).sort((a, b) => orden.indexOf(a) - orden.indexOf(b));
  }
  // columnas (o tableros, PAT, acometida) de la tarea que se pueden dar: sin hacer, sin otra orden (salvo la que se reparte)
  function libres(k) {
    const c = I(() => window.__inicioTarea && window.__inicioTarea.chipsDe(S.obra, k), null);
    if (!c) return null;
    const ed = S.edit ? ots().find((o) => o.id === S.edit) : null;
    const mia = (est) => ed && /^asig:/.test(est) && (est.slice(5) === String(ed.numero || "") || est.slice(5) === String(ed.id));
    return c.items.filter((x) => !x.est || mia(x.est)).map((x) => x.n);
  }

  // ---------------------------------------------------------------- el reparto → los campos de la orden
  function plan() {
    const F = { actividades: [], previsto: {}, asignada: {}, equipoTarea: {}, reparto: {}, equipos: {}, columnas: {}, horario: {} }, cols = {}, pp = {};
    S.gente.forEach((n) => { pp[n] = { pts: 0, tareas: [] }; });
    const nG = S.gente.length || 1;
    tareasObra().concat(Object.keys(S.T)).filter((k, i, a) => a.indexOf(k) === i).forEach((k) => {
      const t = S.T[k]; if (!on(t)) return;
      const tot = totalDe(t); if (!(tot > 0)) return;
      F.actividades.push(k); F.previsto[k] = tot;
      const L = libres(k), u = ptsU(k);
      if (t.todos) {
        if (L && L.length) F.columnas[k] = L.slice(0, tot);
        S.gente.forEach((n) => { pp[n].pts += (u * tot) / nG; pp[n].tareas.push({ k, todos: true, cant: tot, cols: F.columnas[k] || null }); });
        return;
      }
      const ns = S.gente.filter((n) => n in t.por);
      if (t.juntos && ns.length > 1) {
        F.equipoTarea[k] = ns.slice();
        if (L && L.length) F.columnas[k] = L.slice(0, tot);
        ns.forEach((n) => { pp[n].pts += (u * tot) / ns.length; pp[n].tareas.push({ k, juntos: ns.filter((x) => x !== n), cant: tot, cols: F.columnas[k] || null }); });
        return;
      }
      let i0 = 0; const rep = [];
      ns.forEach((n) => {
        const c = +t.por[n] || 0, mis = L && L.length ? L.slice(i0, i0 + c) : null; i0 += c;
        const e = { nombre: n, cant: c }; if (mis && mis.length) e.cols = mis; rep.push(e);
        pp[n].pts += u * c; pp[n].tareas.push({ k, cant: c, cols: mis, de: tot });
      });
      if (L && L.length) F.columnas[k] = L.slice(0, i0);
      if (rep.length === 1) F.asignada[k] = rep[0].nombre; else F.reparto[k] = rep;
    });
    Object.keys(S.hor).forEach((n) => { if (S.gente.indexOf(n) >= 0 && S.hor[n]) F.horario[n] = { desde: "", hasta: S.hor[n] }; });
    return { F, pp, cols };
  }

  // ---------------------------------------------------------------- abrir / cargar
  function gentePosible() {
    const L = I(() => window.__sinTarea.personal(), null) || arr(I(() => (window.__personalNube || {}).nomina, [])).filter((p) => p && p.activo !== false).map((p) => ({ nombre: p.nombre, rol: p.rol }));
    const en = I(() => window.__sinTarea.enOrdenes(S.fecha), {}) || {};
    return L.map((p) => {
      const o = en[g(p.nombre)], aus = I(() => window.__sugerida.ausente(p.nombre, S.fecha), null);
      const otra = o && String(o.plazaId) !== String(S.obra) ? o : null;
      return { nombre: p.nombre, rol: p.rol || "", otra, aus };
    });
  }
  function ordenAbierta() { return ots().find((o) => String(o.plazaId) === String(S.obra) && o.fecha === S.fecha && abierta(o)) || null; }
  function cargarDeOrden(o) {
    S.edit = o.id; S.gente = arr(o.personal).map((p) => (typeof p == "string" ? p : p && p.nombre)).filter(Boolean); S.T = {}; S.hor = {};
    arr(o.actividades).forEach((k) => {
      const t = T0(k), prev = +((o.previsto || {})[k]) || 0;
      const rep = arr((o.reparto || {})[k]), eq = arr((o.equipoTarea || {})[k]), as = (o.asignada || {})[k], eqs = arr((o.equipos || {})[k]);
      if (rep.length) rep.forEach((z) => { t.por[z.nombre] = +z.cant || 0; });
      else if (eq.length) { if (eq.length >= S.gente.length) { t.todos = true; t.cant = prev; } else { t.juntos = true; t.cant = prev; eq.forEach((n) => { t.por[n] = 0; }); } }
      else if (eqs.length) { t.juntos = true; t.cant = prev; eqs.forEach((e) => arr(e.nombres).forEach((n) => { t.por[n] = 0; })); }
      else if (as) t.por[as] = prev;
      else { t.todos = true; t.cant = prev; }
    });
    Object.keys(o.horario || {}).forEach((n) => { const h = o.horario[n]; if (h && h.hasta && h.hasta !== o.horaFin) S.hor[n] = h.hasta; });
    S.sel = S.gente[0] || "";
  }
  function elegirObra(id) {
    S.obra = String(id || ""); S.T = {}; S.hor = {}; S.edit = ""; S.elegir = ""; S.msg = ""; S.ok = ""; S.paso = "rep";
    const o = S.obra ? ordenAbierta() : null;
    if (o) cargarDeOrden(o);
    else { S.gente = []; S.sel = ""; }
  }
  function fechaDef(desde) {
    const f = desde === "llenar" ? I(() => $("otFecha") && $("otFecha").value, "") : "";
    if (f) return f;
    return I(() => window.__sugerida.fechaDef(), "") || hoy();
  }
  function abrir(op) {
    if (!puede()) return;
    op = op || {};
    S.abierta = true; S.paso = "rep"; S.otra = false; S.otraQ = ""; S.msg = ""; S.ok = ""; S.cfg = false; S.sumar = false; S.buscar = ""; S.obraQ = ""; S.elegir = "";
    S.desde = op.desde || "";
    S.fecha = op.fecha || fechaDef(S.desde);
    const ob = op.obra || I(() => { const o = typeof plazaOtActiva == "function" ? plazaOtActiva() : null; return o ? o.id : ""; }, "");
    if (op.ot) { const o = ots().find((x) => x.id === op.ot); if (o) { S.obra = String(o.plazaId); S.fecha = o.fecha; cargarDeOrden(o); } }
    else elegirObra(ob);
    hoja();
  }
  function cerrar() { const v = $("rp194Ov"); v && v.remove(); S.abierta = false; }

  // ---------------------------------------------------------------- cambios
  function sumarPersona(n) { if (S.gente.indexOf(n) < 0) S.gente.push(n); S.sel = n; S.sumar = false; S.buscar = ""; }
  function sacarPersona(n) {
    S.gente = S.gente.filter((x) => x !== n);
    Object.keys(S.T).forEach((k) => { const t = S.T[k]; if (n in t.por) { const c = +t.por[n] || 0; delete t.por[n]; const r = Object.keys(t.por); if (!t.juntos && r.length && c) t.por[r[0]] = (+t.por[r[0]] || 0) + c; if (t.juntos && r.length < 2) { t.juntos = false; if (r.length) t.por[r[0]] = t.cant; } } });
    delete S.hor[n]; if (S.sel === n) S.sel = S.gente[0] || "";
  }
  function cantDef(k) {
    const q = quedaDe(k), t = S.T[k], ya = t ? totalDe(t) : 0;
    if (q == null) return 1;
    return Math.max(1, q - ya) || 1;
  }
  function tocarTarea(k) {
    const P = S.sel; if (!P) { S.msg = "Primero tocá a la persona (arriba)."; return; }
    const t = T0(k); S.msg = "";
    if (t.todos) { t.todos = false; t.por = {}; t.por[P] = t.cant || cantDef(k); return; }
    if (P in t.por) { delete t.por[P]; const r = Object.keys(t.por); if (t.juntos && r.length < 2) { t.juntos = false; if (r.length) t.por[r[0]] = t.cant; } return; }
    const r = Object.keys(t.por);
    if (!r.length) { t.por[P] = cantDef(k); t.juntos = false; return; }
    S.elegir = k;
  }
  function decidir(k, como) {
    const P = S.sel, t = T0(k), r = Object.keys(t.por); S.elegir = "";
    if (!P || !r.length) return;
    const tot = totalDe(t);
    if (como === "juntos") { t.cant = tot; t.juntos = true; r.concat([P]).forEach((n) => { t.por[n] = 0; }); return; }
    if (como === "pasar") { t.por = {}; t.por[P] = tot; t.juntos = false; return; }
    // cada uno su parte: parejo
    const ns = r.concat([P]), base = Math.floor(tot / ns.length), resto = tot - base * ns.length;
    t.juntos = false; t.por = {}; ns.forEach((n, i) => { t.por[n] = base + (i < resto ? 1 : 0); });
    if (!t.por[P]) t.por[P] = 1;
  }
  function cambiarCant(k, d, n) {
    const t = T0(k);
    if (t.todos || t.juntos) { t.cant = Math.max(1, (+t.cant || 0) + d); return; }
    if (n && n in t.por) t.por[n] = Math.max(1, (+t.por[n] || 0) + d);
  }
  function aTodos(k, si) {
    const t = T0(k);
    if (si) { const tot = totalDe(t) || cantDef(k); t.todos = true; t.juntos = false; t.por = {}; t.cant = tot; }
    else { const tot = +t.cant || cantDef(k); t.todos = false; t.por = {}; if (S.sel) t.por[S.sel] = tot; }
  }
  // ⚡ cada tarea entera a una persona, parejo en puntos (las «de todos», a todos)
  function repartirSolo() {
    if (!S.gente.length) { S.msg = "Primero sumá a la gente."; return; }
    const pts = {}; S.gente.forEach((n) => { pts[n] = 0; });
    const L = tareasObra().map((k) => ({ k, t: S.T[k], u: ptsU(k) }));
    L.forEach((x) => { const t = T0(x.k); if (deTodos(x.k)) { t.todos = true; t.por = {}; t.juntos = false; t.cant = totalDe(t) || cantDef(x.k); } });
    L.filter((x) => !deTodos(x.k)).sort((a, b) => b.u * cantDef(b.k) - a.u * cantDef(a.k)).forEach((x) => {
      const t = T0(x.k), tot = totalDe(t) || (x.t && on(x.t) ? totalDe(x.t) : 0) || cantDef(x.k);
      const n = S.gente.slice().sort((a, b) => pts[a] - pts[b])[0];
      t.todos = false; t.juntos = false; t.por = {}; t.por[n] = tot; pts[n] += x.u * tot;
    });
    S.msg = "Lo repartí parejo: revisalo y cambiá lo que quieras.";
  }
  function traerSugerida() {
    const d = I(() => (window.__sugerida.armar(S.fecha) || []).find((x) => String(x.obraId) === String(S.obra)), null);
    if (!d) { S.msg = "La orden sugerida no tiene nada para esta obra ese día."; return; }
    arr(d.gente).forEach((p) => { const n = p && (p.nombre || p); if (n && S.gente.indexOf(n) < 0) S.gente.push(n); });
    S.T = {}; arr(d.tareas).forEach((t) => { if (t && t.cant > 0) { const x = T0(t.k); x.cant = t.cant; x.todos = true; } });
    S.sel = S.gente[0] || "";
    repartirSolo(); S.msg = "Traje la sugerida y la repartí parejo: revisala.";
  }
  function comoLaUltima() {
    const L = ots().filter((o) => String(o.plazaId) === String(S.obra) && o.id !== S.edit && o.estado !== "Anulada" && o.fecha < S.fecha).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
    const o = L[0]; if (!o) { S.msg = "No hay una orden anterior de esta obra."; return; }
    const ed = S.edit; cargarDeOrden(o); S.edit = ed;
    // lo que ya no falta, afuera; las columnas son las que siguen (se recalculan solas)
    Object.keys(S.T).forEach((k) => { const q = quedaDe(k); if (q === 0) delete S.T[k]; });
    S.msg = "Copié el reparto de " + (o.numero || "la última orden") + " (" + fLarga(o.fecha) + "): las columnas son las que siguen.";
  }
  async function guardarTodos(k, si) {
    const c = Object.assign({}, cfgTodos()); c[k] = !!si;
    window.__rp194Todos = c;
    try {
      if (typeof window.fbBaremoGuardar == "function") await window.fbBaremoGuardar({ deTodos: c });
      else await firebase.firestore().collection("configEquipo").doc("baremo").set({ deTodos: c }, { merge: true });
      window.__baremoNube = Object.assign({}, window.__baremoNube || {}, { deTodos: c });
    } catch (e) { S.msg = "⚠ No se pudo guardar: " + ((e && e.message) || e); }
  }

  // ---------------------------------------------------------------- emitir / guardar
  function horaIni() { return I(() => ($("otHoraInicio") && $("otHoraInicio").value) || "", ""); }
  function envolverDatos() {
    const f0 = window.datosOtDesdeFormulario; if (typeof f0 != "function" || f0.__rp194) return;
    const n = function () {
      const a = f0.apply(this, arguments), P = window.__rp194Pend;
      if (a && P && String(a.plazaId) === String(P.obra) && !OFF()) {
        const F = P.F;
        a.asignada = F.asignada; a.equipoTarea = F.equipoTarea; a.reparto = F.reparto; a.equipos = {}; a.columnas = F.columnas;
        const H = {}; Object.keys(F.horario).forEach((nm) => { H[nm] = { desde: a.horaInicio || "", hasta: F.horario[nm].hasta }; });
        a.horario = H; a.reparto194 = true;
      }
      return a;
    };
    I(() => window.__heredar && window.__heredar(n, f0)); n.__rp194 = 1; window.datosOtDesdeFormulario = n;
  }
  function avisos(P) {
    const A = [];
    S.gente.forEach((n) => { if (!P.pp[n] || !P.pp[n].tareas.length) A.push(corto(n) + " no tiene ninguna tarea."); });
    if (!P.F.actividades.length) A.push("No hay ninguna tarea dada.");
    gentePosible().forEach((p) => { if (S.gente.indexOf(p.nombre) >= 0 && p.otra) A.push(corto(p.nombre) + " ya está en " + (p.otra.numero || "otra orden") + " ese día (" + String(p.otra.plazaNombre || "") + ")."); if (S.gente.indexOf(p.nombre) >= 0 && p.aus) A.push(corto(p.nombre) + " está ausente ese día."); });
    return A;
  }
  async function emitir() {
    if (S.enviando) return;
    const P = plan(), F = P.F;
    if (!F.actividades.length || !S.gente.length) { S.msg = "Falta gente o tareas."; hoja(); return; }
    S.enviando = true; S.msg = ""; hoja();
    try {
      if (S.edit) {
        const o = ots().find((x) => x.id === S.edit); if (!o) throw new Error("No encontré la orden.");
        const roles = I(() => ROLES_CUADRILLA, ["Oficial"]);
        const per = arr(o.personal).map((p) => (typeof p == "string" ? { nombre: p, rol: roles[0] } : p)).filter((p) => p && p.nombre && S.gente.indexOf(p.nombre) >= 0);
        const nom = gentePosible();
        S.gente.forEach((n) => { if (!per.some((p) => p.nombre === n)) { const x = nom.find((y) => y.nombre === n); per.push({ nombre: n, rol: (x && roles.indexOf(x.rol) >= 0 && x.rol) || roles[0] }); } });
        const H = {}; Object.keys(F.horario).forEach((nm) => { H[nm] = { desde: o.horaInicio || "", hasta: F.horario[nm].hasta }; });
        const sac = arr(o.actividades).filter((k) => F.actividades.indexOf(k) < 0);
        const patch = { personal: per, personalNombres: per.map((p) => g(p.nombre)), actividades: F.actividades, previsto: F.previsto, asignada: F.asignada, equipoTarea: F.equipoTarea, reparto: F.reparto, equipos: {}, columnas: F.columnas, horario: H, reparto194: true };
        if (sac.length) patch.tareasSacadas = arr(o.tareasSacadas).concat(sac.map((k) => ({ k, ts: Date.now(), por: (window.__fbUser && window.__fbUser.email) || "", motivo: "Repartir la obra" })));
        await window.fbOtUpdate(o.id, patch);
        S.ok = "✓ " + (o.numero || "La orden") + " quedó repartida. A cada uno le llega lo suyo.";
      } else {
        const d = { obraId: S.obra, obra: obraN(obraDe(S.obra)), fecha: S.fecha, horaInicio: "", horaFin: "", personas: S.gente.slice(), tareas: F.actividades.map((k) => ({ k, label: labelK(k), cant: F.previsto[k] })) };
        await window.__sugerida.cargarEnLlenar(d);
        envolverDatos();
        window.__rp194Pend = { obra: S.obra, F };
        const m = $("otMsg"); if (m) m.textContent = "";
        await window.emitirOrdenTrabajo();
        const txt = String((m && m.textContent) || "").trim();
        if (!/^✓/.test(txt)) throw new Error(txt || "La orden no salió (¿la cancelaste?).");
        const num = (txt.match(/OT-\d{4}-\d+/) || [])[0] || "";
        S.ok = "✓ " + (num || "La orden") + " emitida. A cada uno le llega lo suyo.";
      }
      I(() => firebase.firestore().collection("auditoria").add({ ts: Date.now(), fecha: hoy(), usuario: (window.__fbUser && window.__fbUser.email) || "", accion: "orden_repartir", detalle: { obra: S.obra, fecha: S.fecha, edit: S.edit || "", gente: S.gente, tareas: F.actividades.length } }));
      S.paso = "ok";
    } catch (e) { S.msg = "⚠ " + ((e && e.message) || e); }
    window.__rp194Pend = null; S.enviando = false;
    if (S.abierta) { mostrarHoja(); hoja(); }
  }
  function mostrarHoja() { const v = $("rp194Ov"); if (!v) { const n = document.createElement("div"); n.id = "rp194Ov"; document.body.appendChild(n); } }

  // ---------------------------------------------------------------- pantalla
  function colsTxt(c) { return I(() => (window.__rp173 && window.__rp173.rangoCols ? window.__rp173.rangoCols(c) : c.join(" · ")), arr(c).join(" · ")); }
  function detalleTxt(k, x) {
    const q = quedaDe(k), un = I(() => (saldo().tareas[k] || {}).un, "") || "";
    let s = x && x.cols && x.cols.length ? colsTxt(x.cols) : x ? nu(x.cant) + (un ? " " + un : "") : "";
    if (!x && q != null) s = "quedan " + nu(q) + (un ? " " + un : "");
    return s;
  }
  function chipsGente() {
    const pp = plan().pp;
    let h = `<div class="rp9-chips">` + S.gente.map((n) => `<button type="button" class="rp9-chip${S.sel === n ? " on" : ""}" data-rp194p="${esc(n)}" aria-pressed="${S.sel === n}">${esc(corto(n))} <small>${pp[n] ? pp[n].tareas.filter((x) => !x.todos).length : 0}</small></button>`).join("");
    h += `<button type="button" class="rp9-chip rp9-mas" data-rp194="sumar" aria-label="Sumar gente">＋</button></div>`;
    if (S.sumar) {
      const q = g(S.buscar), L = gentePosible().filter((p) => S.gente.indexOf(p.nombre) < 0 && (!q || g(p.nombre).indexOf(q) >= 0));
      h += `<div class="rp9-sumar"><input id="rp194Q" type="search" placeholder="Buscar en la nómina" value="${esc(S.buscar)}" autocomplete="off">` +
        (L.length ? L.slice(0, 30).map((p) => `<button type="button" class="rp9-pers" data-rp194s="${esc(p.nombre)}"><b>${esc(p.nombre)}</b><small>${esc(p.rol || "")}${p.otra ? " · ya en " + esc(p.otra.numero || "otra orden") + " (" + esc(p.otra.plazaNombre || "") + ")" : ""}${p.aus ? " · ausente" : ""}</small></button>`).join("") : `<div class="rp9-nada">No hay más gente.</div>`) + `</div>`;
    }
    return h;
  }
  function filaTarea(k, P) {
    const t = S.T[k], sel = S.sel, x = t && sel && P.pp[sel] ? P.pp[sel].tareas.find((y) => y.k === k && !y.todos) : null;
    const due = t ? S.gente.filter((n) => n in t.por) : [];
    let who = `<span class="rp9-who">— libre</span>`;
    if (x) who = `<span class="rp9-who yo">${esc(corto(sel))} ✓</span>`;
    else if (due.length) who = `<span class="rp9-who">${esc(due.map(corto).join(t.juntos ? " y " : " · "))}</span>`;
    let sub = detalleTxt(k, x);
    if (x && t.juntos && due.length > 1) sub += " · juntos con " + due.filter((n) => n !== sel).map(corto).join(" y ");
    else if (x && due.length > 1) sub += " · " + nu(x.cant) + " de " + nu(totalDe(t)) + " (✂ cada uno su parte)";
    else if (!x && due.length) sub = t.juntos ? "la hacen juntos: " + nu(t.cant) + (quedaDe(k) != null ? " de " + nu(quedaDe(k)) : "") : due.map((n) => corto(n) + " " + nu(t.por[n])).join(" · ") + (quedaDe(k) != null ? " · quedan " + nu(quedaDe(k)) : "");
    let h = `<div class="rp9-tk${x ? " mia" : ""}" data-rp194k="${esc(k)}"><button type="button" class="rp9-tkb" data-rp194t="${esc(k)}" aria-pressed="${!!x}"><span class="rp9-tkq"><b>${esc(labelK(k))}</b><small>${esc(sub)}</small></span>${who}</button>`;
    if (x) h += `<div class="rp9-ctl"><button type="button" class="rp9-mm" data-rp194menos="${esc(k)}" aria-label="Menos">−</button><span>${esc(nu(t.juntos ? t.cant : x.cant))}</span><button type="button" class="rp9-mm" data-rp194mas="${esc(k)}" aria-label="Más">＋</button><button type="button" class="rp9-lnk" data-rp194all="${esc(k)}">👥 que sea de todos</button></div>`;
    if (S.elegir === k) h += `<div class="rp9-eleg" role="status"><span>${esc(labelK(k))} ya es de ${esc(due.map(corto).join(" y "))}. ¿Y ${esc(corto(sel))}?</span><div class="rp9-ea"><button type="button" class="btn-primary" data-rp194d="parte">✂ Cada uno su parte</button><button type="button" class="btn-ghost" data-rp194d="juntos">👥 Juntos</button><button type="button" class="btn-ghost" data-rp194d="pasar">Pasársela a ${esc(corto(sel))}</button></div></div>`;
    return h + `</div>`;
  }
  function filaTodos(k) {
    const t = S.T[k], si = !!(t && t.todos);
    return `<div class="rp9-tk rp9-td${si ? " mia" : ""}"><button type="button" class="rp9-tkb" data-rp194td="${esc(k)}" aria-pressed="${si}"><span class="rp9-tkq"><b>${esc(labelK(k))}</b><small>${si ? "se reparte entre los " + S.gente.length + " · " + esc(detalleTxt(k, { cant: t.cant })) : esc(detalleTxt(k, null)) || "sin dar"}</small></span><span class="rp9-who${si ? " td" : ""}">${si ? "Todos ✓" : "＋ a todos"}</span></button>` +
      (si ? `<div class="rp9-ctl"><button type="button" class="rp9-mm" data-rp194menos="${esc(k)}" aria-label="Menos">−</button><span>${esc(nu(t.cant))}</span><button type="button" class="rp9-mm" data-rp194mas="${esc(k)}" aria-label="Más">＋</button>${S.sel ? `<button type="button" class="rp9-lnk" data-rp194uno="${esc(k)}">solo a ${esc(corto(S.sel))}</button>` : ""}</div>` : "") + `</div>`;
  }
  function otraHtml() {
    if (!S.sel) return "";
    if (!S.otra) return `<button type="button" class="rp9-lnk rp9-otrab" data-rp194="otra1">＋ Otra tarea para ${esc(corto(S.sel))}</button>`;
    const q = g(S.otraQ), L = q.length < 2 ? [] : CAT().filter((x) => !retirada(x.id) && !deTodos(x.id) && g(x.label).indexOf(q) >= 0 && !(S.T[x.id] && on(S.T[x.id]))).slice(0, 12);
    return `<div class="rp9-sumar"><input id="rp194Otra" type="search" placeholder="Escribí la tarea (ej. zanja, tablero)" value="${esc(S.otraQ)}" autocomplete="off">` +
      (q.length < 2 ? `<div class="rp9-nada">Escribí al menos 2 letras.</div>` : L.length ? L.map((x) => `<button type="button" class="rp9-pers" data-rp194ot2="${esc(x.id)}"><b>${esc(x.label)}</b></button>`).join("") : `<div class="rp9-nada">No hay ninguna con ese nombre.</div>`) + `</div>`;
  }
  function pasoRep() {
    const o = obraDe(S.obra), P = plan();
    let h = `<div class="rp9-top"><label class="rp9-lbl">Obra<select id="rp194Obra"><option value="">Elegí la obra…</option>${obras().filter((x) => !x.oculta || String(x.id) === S.obra).map((x) => `<option value="${esc(x.id)}"${String(x.id) === S.obra ? " selected" : ""}>${esc(obraN(x).toUpperCase())}</option>`).join("")}</select></label><label class="rp9-lbl rp9-f">Día<input id="rp194Fecha" type="date" value="${esc(S.fecha)}"></label></div>`;
    if (!o) return h + `<div class="rp9-nada">Elegí la obra para repartir sus tareas.</div>`;
    const ed = S.edit ? ots().find((x) => x.id === S.edit) : null;
    if (ed) h += `<div class="rp9-ed" role="status">Ya está la <b>${esc(ed.numero || "orden")}</b> de esta obra el ${esc(fLarga(S.fecha))}: estás repartiendo esa.</div>`;
    h += `<div class="rp9-atj">${I(() => (window.__sugerida.armar(S.fecha) || []).some((x) => String(x.obraId) === S.obra), false) ? `<button type="button" class="btn-ghost" data-rp194="sug">✨ Traer la sugerida</button>` : ""}<button type="button" class="btn-ghost" data-rp194="ultima">🔁 Como la última orden</button>${S.gente.length ? `<button type="button" class="btn-ghost" data-rp194="solo">⚡ Repartir solo</button>` : ""}</div>`;
    h += `<div class="rp9-secc">${esc(fLarga(S.fecha).toUpperCase())} · ¿QUIÉN?</div>` + chipsGente();
    const L = tareasObra(), uno = L.filter((k) => !deTodos(k) && !(S.T[k] && S.T[k].todos)), todos = L.filter((k) => deTodos(k) || (S.T[k] && S.T[k].todos));
    if (S.gente.length) {
      h += `<div class="rp9-secc">${S.sel ? "TAREAS DE " + esc(corto(S.sel).toUpperCase()) + " · TOCÁ PARA DAR O SACAR" : "TOCÁ A UNA PERSONA"}</div>`;
      h += uno.length ? uno.map((k) => filaTarea(k, P)).join("") : `<div class="rp9-nada">${saldo() && saldo().sinCalculo ? "Esta obra no tiene cálculo: sumá las tareas desde «Llenar orden»." : "No queda nada por persona en esta obra."}</div>`;
      h += otraHtml();
      const tdMas = CAT().filter((x) => deTodos(x.id) && !retirada(x.id) && todos.indexOf(x.id) < 0).map((x) => x.id);
      h += `<div class="rp9-secc">👥 DE TODOS · LA HACEN JUNTOS</div>` + todos.map(filaTodos).join("") +
        (tdMas.length ? `<div class="rp9-tdm">${tdMas.map((k) => `<button type="button" class="rp9-tdb" data-rp194td="${esc(k)}">＋ ${esc(labelK(k))}</button>`).join("")}</div>` : "");
      if (puedeCfg()) h += `<button type="button" class="rp9-lnk rp9-cfgb" data-rp194="cfg">⚙ Qué tareas son «de todos»</button>`;
    }
    return h;
  }
  function pasoRes() {
    const P = plan(), A = avisos(P), fin = I(() => ($("otHoraFin") && $("otHoraFin").value) || "", "");
    let h = A.length ? `<div class="rp9-av" role="status">${A.map((x) => "⚠ " + esc(x)).join("<br>")}</div>` : "";
    S.gente.forEach((n) => {
      const x = P.pp[n] || { pts: 0, tareas: [] };
      const li = x.tareas.filter((y) => !y.todos).map((y) => esc(labelK(y.k)) + (y.cols && y.cols.length ? " " + esc(colsTxt(y.cols)) : " " + esc(nu(y.cant))) + (y.juntos ? " (con " + esc(y.juntos.map(corto).join(" y ")) + ")" : y.de > y.cant ? " (" + esc(nu(y.cant)) + " de " + esc(nu(y.de)) + ")" : ""));
      const td = x.tareas.filter((y) => y.todos).map((y) => esc(labelK(y.k)));
      h += `<div class="rp9-per"><div class="rp9-perh"><b>${esc(n)}</b><span>≈ ${esc(nu(x.pts))} pts</span></div>${li.length ? `<small>${li.join(" · ")}</small>` : `<small>Sin tareas propias</small>`}${td.length ? `<small>👥 ${td.join(" · ")} con todos</small>` : ""}
<label class="rp9-hor">🕐 <select data-rp194h="${esc(n)}"><option value="">toda la jornada${fin ? " (hasta " + esc(fin) + ")" : ""}</option>${["12:00", "13:00", "14:00", "15:00"].map((v) => `<option${S.hor[n] === v ? " selected" : ""}>${v}</option>`).join("")}</select></label></div>`;
    });
    return h;
  }
  function cfgHtml() {
    const L = CAT().filter((x) => !retirada(x.id));
    return `<div class="rp9-secc">¿QUÉ TAREAS SON «DE TODOS»?</div><div class="rp9-hint">Las tildadas se dan a toda la gente con un toque (inspección, pruebas, limpieza, papeles). Las demás, por persona. A confirmar.</div>` +
      L.map((x) => `<label class="rp9-cfg"><input type="checkbox" data-rp194cfg="${esc(x.id)}"${deTodos(x.id) ? " checked" : ""}> ${esc(x.label)}</label>`).join("");
  }
  function hojaHtml() {
    const ed = S.edit ? ots().find((x) => x.id === S.edit) : null;
    let h = `<div class="v7-caja rp9-caja"><div class="v7-asa"></div><div class="v7-cab">${S.paso === "res" || S.cfg ? `<button type="button" class="rp9-atras" data-rp194="atras" aria-label="Atrás">‹</button>` : ""}<div><h3>${S.cfg ? "⚙ Tareas de todos" : S.paso === "res" ? "👥 Cómo queda" : "👥 Repartir la obra"}</h3><small>${S.cfg ? "Producción" : esc(obraN(obraDe(S.obra)).toUpperCase() || "Cada uno lo suyo, lo de todos junto")}</small></div><button type="button" class="v7-x" data-rp194="x" aria-label="Cerrar">✕</button></div>`;
    if (S.msg) h += `<div class="rp9-msg" role="status">${esc(S.msg)}</div>`;
    if (S.cfg) return h + cfgHtml() + `<div class="v7-acc"><button type="button" class="btn-primary" data-rp194="atras">Listo</button></div></div>`;
    if (S.paso === "ok") return h + `<div class="rp9-ok"><div class="rp9-okic">✓</div><b>${esc(S.ok)}</b><small>Cada uno ve en su celu solo lo suyo y lo de todos. Si alguno termina, puede ayudar a otro.</small></div><div class="v7-acc"><button type="button" class="btn-primary" data-rp194="x">Listo</button><button type="button" class="btn-ghost" data-rp194="otra">Repartir otra obra</button></div></div>`;
    if (S.paso === "res") {
      h += pasoRes();
      return h + `<div class="v7-acc rp9-pie"><button type="button" class="btn-primary" data-rp194="emitir"${S.enviando ? " disabled" : ""}>${S.enviando ? "Guardando…" : ed ? "Guardar cambios en " + esc(ed.numero || "la orden") : "Emitir la orden de la obra"}</button><div class="rp9-hint">Una orden por obra; cada uno ve solo lo suyo.</div></div></div>`;
    }
    h += pasoRep();
    const P = plan();
    if (S.obra && S.gente.length) h += `<div class="v7-acc rp9-pie"><button type="button" class="btn-primary" data-rp194="ver"${P.F.actividades.length ? "" : " disabled"}>Listo · ver cómo queda ›</button></div>`;
    return h + `</div>`;
  }
  function hoja() {
    if (!S.abierta) return;
    let v = $("rp194Ov");
    if (!v) { v = document.createElement("div"); document.body.appendChild(v); }
    if (v.id !== "rp194Ov" || !v.classList.contains("v7-ov")) { v.id = "rp194Ov"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Repartir la obra"); }
    const h = hojaHtml();
    if (v.__h !== h) {
      const fid = document.activeElement && /^rp194(Q|Otra)$/.test(document.activeElement.id) ? document.activeElement.id : "", sc = v.querySelector(".v7-caja"), top = sc ? sc.scrollTop : 0;
      v.innerHTML = h; v.__h = h;
      const sc2 = v.querySelector(".v7-caja"); if (sc2) sc2.scrollTop = top;
      if (fid) { const i = $(fid); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); }
    }
  }

  // ---------------------------------------------------------------- toques
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("#rp194Ov [data-rp194], #rp194Ov [data-rp194p], #rp194Ov [data-rp194s], #rp194Ov [data-rp194t], #rp194Ov [data-rp194d], #rp194Ov [data-rp194menos], #rp194Ov [data-rp194mas], #rp194Ov [data-rp194all], #rp194Ov [data-rp194td], #rp194Ov [data-rp194uno], #rp194Ov [data-rp194ot2], [data-rp194abrir]");
    if (!b) { if (e.target && e.target.id === "rp194Ov") cerrar(); return; }
    e.preventDefault();
    const d = b.dataset;
    if (d.rp194abrir != null) { abrir({ obra: d.rp194obra || "", ot: d.rp194ot || "", fecha: d.rp194fecha || "", desde: d.rp194abrir }); return; }
    S.msg = S.msg && /^⚠/.test(S.msg) ? "" : S.msg;
    if (d.rp194 === "x") return cerrar();
    if (d.rp194 === "atras") { if (S.cfg) S.cfg = false; else S.paso = "rep"; }
    else if (d.rp194 === "otra") { S.paso = "rep"; elegirObra(""); }
    else if (d.rp194 === "sumar") { S.sumar = !S.sumar; S.buscar = ""; }
    else if (d.rp194 === "solo") repartirSolo();
    else if (d.rp194 === "sug") traerSugerida();
    else if (d.rp194 === "ultima") comoLaUltima();
    else if (d.rp194 === "cfg") S.cfg = true;
    else if (d.rp194 === "otra1") { S.otra = true; S.otraQ = ""; setTimeout(() => { const i = $("rp194Otra"); i && i.focus(); }, 30); }
    else if (d.rp194ot2 != null) { const k = d.rp194ot2, x = T0(k); x.extra = true; S.otra = false; S.otraQ = ""; if (S.sel) { x.por = {}; x.por[S.sel] = cantDef(k); x.todos = false; } }
    else if (d.rp194 === "ver") { S.paso = "res"; S.msg = ""; S.elegir = ""; }
    else if (d.rp194 === "emitir") { emitir(); return; }
    else if (d.rp194p != null) { S.sel = d.rp194p; S.elegir = ""; S.msg = ""; }
    else if (d.rp194s != null) sumarPersona(d.rp194s);
    else if (d.rp194t != null) tocarTarea(d.rp194t);
    else if (d.rp194d != null) decidir(S.elegir, d.rp194d === "parte" ? "parte" : d.rp194d);
    else if (d.rp194menos != null) cambiarCant(d.rp194menos, -1, S.sel);
    else if (d.rp194mas != null) cambiarCant(d.rp194mas, 1, S.sel);
    else if (d.rp194all != null) aTodos(d.rp194all, true);
    else if (d.rp194td != null) { const t = T0(d.rp194td); if (t.todos) { t.todos = false; t.por = {}; } else aTodos(d.rp194td, true); }
    else if (d.rp194uno != null) aTodos(d.rp194uno, false);
    hoja();
  }, true);
  // sacar a alguien: mantener apretado su chip (o doble toque)
  document.addEventListener("dblclick", (e) => { const b = e.target && e.target.closest && e.target.closest("#rp194Ov [data-rp194p]"); if (!b) return; const n = b.dataset.rp194p; const ed = S.edit && ots().find((x) => x.id === S.edit); if (ed && arr(ed.personalNombres).indexOf(g(n)) >= 0 && (ed.campo && Object.keys(ed.campo.fotos || {}).length)) { S.msg = corto(n) + " ya trabajó en esta orden: no lo saco."; } else sacarPersona(n); hoja(); });
  document.addEventListener("change", (e) => {
    const t = e.target; if (!t || !t.closest || !t.closest("#rp194Ov")) return;
    if (t.id === "rp194Obra") { elegirObra(t.value); hoja(); }
    else if (t.id === "rp194Fecha") { S.fecha = t.value || S.fecha; elegirObra(S.obra); hoja(); }
    else if (t.dataset.rp194h != null) { S.hor[t.dataset.rp194h] = t.value; hoja(); }
    else if (t.dataset.rp194cfg != null) { guardarTodos(t.dataset.rp194cfg, t.checked).then(hoja); }
  });
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "rp194Q") { S.buscar = e.target.value; hoja(); } else if (e.target && e.target.id === "rp194Otra") { S.otraQ = e.target.value; hoja(); } });

  // ---------------------------------------------------------------- dónde aparece: arriba de «Llenar orden» y del tablero
  function entradas() {
    if (!puede()) { document.querySelectorAll(".rp9-ent").forEach((x) => x.remove()); return; }
    const pa = $("ofPasos");
    if (pa && !$("rp194Ent")) pa.insertAdjacentHTML("beforebegin", `<div id="rp194Ent" class="rp9-ent no-print"><button type="button" class="rp9-entb" data-rp194abrir="llenar"><span>👥</span><span><b>Repartir la obra por persona</b><small>Cada uno sus tareas y sus columnas; lo de todos, junto</small></span><span class="rp9-flecha">›</span></button></div>`);
    const tb = $("otTablero");
    if (tb && !$("rp194Tb")) tb.insertAdjacentHTML("afterbegin", `<div id="rp194Tb" class="rp9-ent no-print"><button type="button" class="rp9-entb" data-rp194abrir="tablero"><span>👥</span><span><b>Repartir la obra</b><small>Armá la orden de una obra persona por persona</small></span><span class="rp9-flecha">›</span></button></div>`);
  }
  // en cada tarjeta abierta del tablero: «👥 Repartir» (el decorador del tablero de la v189)
  function decorar() {
    if (!puede()) return;
    document.querySelectorAll("#otTablero .ot-tb-card[data-otid]").forEach((c) => {
      const id = c.dataset.otid; if (!id || c.querySelector(".rp9-tbc")) return;
      const o = ots().find((x) => x.id === id); if (!o || !abierta(o) || !o.plazaId) return;
      const ed = c.querySelector('[data-ota="editar"]'); if (!ed) return;
      ed.insertAdjacentHTML("afterend", `<button type="button" class="btn-ghost rp9-tbc" data-rp194abrir="tarjeta" data-rp194ot="${esc(id)}">👥 Repartir</button>`);
    });
  }
  I(() => { (window.__tb189Deco = window.__tb189Deco || []).push(decorar); });
  setInterval(() => { if (OFF()) return; entradas(); decorar(); if (S.abierta && !$("rp194Ov")) S.abierta = false; }, 1500);

  window.__rp194 = { abrir, cerrar, plan, deTodos, estado: () => S, repartirSolo, traerSugerida, comoLaUltima, emitir, tareasObra, libres, TODOS_DEF, puede };
})();
