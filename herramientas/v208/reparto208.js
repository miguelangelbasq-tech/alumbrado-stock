// v208 · Repartir más automático (Ángel 09/12/2026: «cuando tengo que repartir qué cosas van a hacer cada uno… es muy
// tedioso… me gusta la 1 y la 2 pero la 4 la de pedir también está buena» · «las tareas que tengan dueño igual pueden pedir y
// se las apropian si quieren… que esté en la parte de ayuda: ayudar o adueñarse»).
// · 1 ESPECIALIDAD: cada persona tiene sus rubros (Pozos y hormigón · Izaje · Vínculos y luminarias · Tableros y cables ·
//   PAT · Galpón). Si no se cargaron, salen de lo que hizo cada uno en las órdenes de los últimos 60 días (2 veces o más).
//   «⚡ Repartir por especialidad» en «👥 Repartir la obra» da cada tarea a quien sabe hacerla, parejo en puntos.
//   Se cargan en «⚙ Especialidades» (configEquipo/personal.especialidades {clave: [rubros]}, por la guardia de la v174).
// · 2 PAREJAS: los «Equipos habituales» (v145) que vinieron ese día van juntos: una tarea por columnas se divide parejo
//   (cada uno su parte, Col 1–4 / Col 5–8); las otras las hacen juntos.
// · 4 QUE ELIJA LA CUADRILLA: una tarea sin dueño puede quedar «🙋 para elegir» (ot.aElegir). En Mis tareas y en «🤝 Ayudar»
//   cada uno toca «✋ Esta la hago yo» (campo.tomadas, lo de siempre de la cuadrilla); la oficina la pasa a su nombre sola
//   (asignada / equipoTarea) y, si a las 08:30 sigue sin dueño, le avisa a la oficina una vez.
// · «🤝 Ayudar» suma «✋ Quedármela» a cada tarea con dueño: la acepta el dueño o la oficina (igual que la ayuda) y la tarea
//   pasa al que la pidió (lo hecho queda del dueño). Necesita Reglas_Firestore_v208 (el campo «modo» del pedido).
// Bandera __v208No = como la v207.
(function () {
  if (window.__rp208) return;
  const OFF = () => !!window.__v208No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const arr = (x) => (Array.isArray(x) ? x : []);
  const obj = (x) => (x && typeof x == "object" && !Array.isArray(x) ? x : {});
  const nu = (n) => { n = Math.round((+n || 0) * 10) / 10; return String(n).replace(".", ","); };
  const corto = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const crew = () => ["cuadrilla", "operario"].indexOf(rol()) >= 0;
  const nivel = (h) => I(() => (window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "oculto"), "oculto");
  const oficina = () => nivel("parte") === "editar" && ["cuadrilla", "operario", "panol", "mirar", "direccion"].indexOf(rol()) < 0;
  const miNombre = () => I(() => window.__mtAPI.persona(), "") || String(yo().persona || "");
  const miClave = () => String(yo().personaClave || "") || g(miNombre());
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const abierta = (o) => !!o && !/anulada|terminada/i.test(String(o.estado || "")) && !(o.cierre && o.cierre.cerradoTs);
  const hoy = () => I(() => fechaAISO(new Date()), new Date().toISOString().slice(0, 10));
  const CAT = () => I(() => (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []), []) || [];
  const labelK = (k) => (CAT().find((x) => x.id === k) || {}).label || String(k || "").replace(/^m:/, "");
  const ptsU = (k) => I(() => { const b = window.baremoActual ? window.baremoActual() : {}, x = b && b[k]; return +(x && typeof x == "object" ? x.pts : x) || 0; }, 0);
  const nube = () => obj(window.__personalNube);

  // ================================================================ 1) rubros y especialidades (a confirmar)
  const RUBROS = [
    { id: "galpon", t: "Galpón", re: /galpon|armado_lum|prueba_art|armado de lum|prueba de art/ },
    { id: "civil", t: "Pozos y hormigón", re: /excav|pozo|hormig|fundac|zanj|cruce|tapad|rotura|repos|vereda|base_tab|civil/ },
    { id: "izaje", t: "Izaje", re: /montaje_prfv|montaje_metal|izaje|aplom|poste|apoyo|montaje de col|retiro_col/ },
    { id: "vinculo", t: "Vínculos y luminarias", re: /vinculo|luminar|artefact|subida|capuchon|brazo/ },
    { id: "electrico", t: "Tableros y cables", re: /tabler|acometid|conexion|fusible|borne|bpn|cable|tendido|empalme|epec|medidor/ },
    { id: "pat", t: "PAT", re: /pat|jabalin|tierra|dispersor/ },
  ];
  const rubroT = (r) => (RUBROS.find((x) => x.id === r) || {}).t || "Otras";
  function rubroDe(k) {
    const s = String(k || "") + " " + g(labelK(k));
    const r = RUBROS.find((x) => x.re.test(s));
    return r ? r.id : "otro";
  }
  const cfgEsp = () => obj(nube().especialidades);
  let infC = null, infTs = 0;
  // lo que hizo cada uno: dueños de cada tarea en las órdenes de los últimos 60 días
  function inferidas() {
    if (infC && Date.now() - infTs < 60000) return infC;
    const desde = I(() => fechaAISO(new Date(Date.now() - 60 * 864e5)), "");
    const C = {};
    ots().forEach((o) => {
      if (!o || o.estado === "Anulada" || (desde && String(o.fecha || "") < desde)) return;
      arr(o.actividades).forEach((k) => {
        const r = rubroDe(k); if (r === "otro") return;
        const ns = new Set();
        const as = obj(o.asignada)[k]; if (as) ns.add(as);
        arr(obj(o.reparto)[k]).forEach((x) => x && x.nombre && ns.add(x.nombre));
        arr(obj(o.equipoTarea)[k]).forEach((n) => n && ns.add(n));
        arr(obj(o.equipos)[k]).forEach((e) => arr(e && e.nombres).forEach((n) => ns.add(n)));
        ns.forEach((n) => { const c = g(n); C[c] = C[c] || {}; C[c][r] = (C[c][r] || 0) + 1; });
      });
    });
    const R = {};
    Object.keys(C).forEach((c) => { R[c] = Object.keys(C[c]).filter((r) => C[c][r] >= 2).sort((a, b) => C[c][b] - C[c][a]).slice(0, 2); });
    infC = R; infTs = Date.now();
    return R;
  }
  // {rubros, fuente: "cargada" | "hizo" | ""}
  function especDe(nombre) {
    const c = g(nombre), cf = cfgEsp()[TK(c)] || cfgEsp()[c];
    if (Array.isArray(cf)) return { rubros: cf.slice(), fuente: "cargada" };
    const i = inferidas()[c];
    return { rubros: i ? i.slice() : [], fuente: i && i.length ? "hizo" : "" };
  }
  // 2) parejas = equipos habituales (v145) con 2 o más presentes
  function parejas(gente) {
    const G = gente.map(g);
    return arr(nube().equiposHab).map((e) => arr(e && e.nombres).map((n) => gente[G.indexOf(g(n))]).filter(Boolean)).filter((l) => l.length >= 2);
  }
  function parejaDe(n, P) { return P.find((l) => l.indexOf(n) >= 0) || [n]; }

  // ⚡ repartir por especialidad (con las parejas). X = las piezas internas de «Repartir la obra» (v194).
  function repartir(S, X) {
    if (!S.gente.length) { S.msg = "Primero sumá a la gente."; return; }
    const pts = {}; S.gente.forEach((n) => { pts[n] = 0; });
    const P = parejas(S.gente), dichos = [];
    const L = X.tareasObra();
    L.forEach((k) => { if (X.deTodos(k)) { const t = X.T0(k); const tot = X.totalDe(t) || X.cantDef(k); t.todos = true; t.juntos = false; t.elegir = false; t.por = {}; t.cant = tot; } });
    const resto = L.filter((k) => !X.deTodos(k) && !(S.T[k] && S.T[k].elegir));
    resto.map((k) => ({ k, u: ptsU(k), tot: (S.T[k] && X.totalDe(S.T[k])) || X.cantDef(k) }))
      .sort((a, b) => b.u * b.tot - a.u * a.tot)
      .forEach((x) => {
        const r = rubroDe(x.k);
        let cands = S.gente.filter((n) => especDe(n).rubros.indexOf(r) >= 0);
        const porEsp = cands.length > 0;
        if (!porEsp) cands = S.gente.slice();
        const n = cands.slice().sort((a, b) => pts[a] - pts[b])[0];
        const eq = parejaDe(n, P), t = X.T0(x.k), u = x.u * x.tot;
        t.todos = false; t.elegir = false; t.por = {}; t.juntos = false; t.cant = x.tot;
        if (eq.length > 1) {
          const lib = I(() => X.libres(x.k), null);
          if (lib && lib.length >= eq.length && x.tot >= eq.length) {
            const base = Math.floor(x.tot / eq.length), sob = x.tot - base * eq.length;
            eq.forEach((m, i) => { t.por[m] = base + (i < sob ? 1 : 0); });
          } else { t.juntos = true; eq.forEach((m) => { t.por[m] = 0; }); }
          eq.forEach((m) => { pts[m] += u / eq.length; });
        } else { t.por[n] = x.tot; pts[n] += u; }
        dichos.push(eq.map(corto).join(" y ") + " " + labelK(x.k).toLowerCase() + (porEsp ? "" : " (sin especialista)"));
      });
    S.msg = dichos.length ? "Repartido por especialidad: " + dichos.slice(0, 4).join(" · ") + (dichos.length > 4 ? "…" : "") + ". Revisalo y cambiá lo que quieras." : "No hay tareas por persona para repartir.";
  }

  // «⚙ Especialidades»: hoja para cargarlas
  const E = { abierta: false, ed: {}, msg: "", guardando: false };
  function genteObra() {
    const L = I(() => window.__sinTarea.personal(), null) || arr(nube().nomina).filter((p) => p && p.activo !== false);
    return L.map((p) => p.nombre).filter(Boolean);
  }
  function espHtml() {
    const L = genteObra();
    let h = `<div class="v7-caja rp8-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>⚙ Especialidades</h3><small>Qué sabe hacer cada uno. «⚡ Repartir por especialidad» lo usa.</small></div><button type="button" class="v7-x" data-rp208="espx" aria-label="Cerrar">✕</button></div>`;
    h += `<div class="rp8-hint">Lo gris sale de lo que hizo cada uno en las órdenes de los últimos 60 días. Tocá para cambiarlo. Los rubros son a confirmar.</div>`;
    if (E.msg) h += `<div class="rp8-msg" role="status">${esc(E.msg)}</div>`;
    h += L.map((n) => {
      const c = g(n), ed = E.ed[c], e = especDe(n), sel = ed || e.rubros, gris = !ed && e.fuente === "hizo";
      return `<div class="rp8-per"><b>${esc(n)}</b>${gris ? `<small>según lo que hizo</small>` : ""}<div class="rp8-chs">${RUBROS.map((r) => `<button type="button" class="rp8-ch${sel.indexOf(r.id) >= 0 ? " on" : ""}${gris && sel.indexOf(r.id) >= 0 ? " gris" : ""}" data-rp208esp="${esc(n)}" data-rp208r="${r.id}" aria-pressed="${sel.indexOf(r.id) >= 0}">${esc(r.t)}</button>`).join("")}</div></div>`;
    }).join("") || `<div class="rp8-hint">No hay gente de obra en la nómina.</div>`;
    h += `<div class="v7-acc"><button type="button" class="btn-primary" data-rp208="espg"${Object.keys(E.ed).length && !E.guardando ? "" : " disabled"}>${E.guardando ? "Guardando…" : "Guardar"}</button></div></div>`;
    return h;
  }
  function espHoja() {
    if (!E.abierta) return;
    let v = $("rp208Esp");
    if (!v) { v = document.createElement("div"); v.id = "rp208Esp"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Especialidades"); document.body.appendChild(v); }
    const h = espHtml(); if (v.__h !== h) { const sc = v.querySelector(".v7-caja"), top = sc ? sc.scrollTop : 0; v.innerHTML = h; v.__h = h; const s2 = v.querySelector(".v7-caja"); if (s2) s2.scrollTop = top; }
  }
  function espAbrir() { E.abierta = true; E.ed = {}; E.msg = ""; espHoja(); }
  function espCerrar() { const v = $("rp208Esp"); v && v.remove(); E.abierta = false; I(() => window.__rp194.hoja()); }
  async function espGuardar() {
    const cur = Object.assign({}, cfgEsp());
    Object.keys(E.ed).forEach((c) => { cur[TK(c)] = E.ed[c].slice(); });
    E.guardando = true; espHoja();
    try {
      const p = { especialidades: cur };
      if (typeof window.__dsPersonalSet == "function") await window.__dsPersonalSet(p, { accion: "personal_especialidades" });
      else await firebase.firestore().collection("configEquipo").doc("personal").set(p, { merge: true });
      window.__personalNube = Object.assign({}, window.__personalNube || {}, { especialidades: cur });
      try { window.fbAuditar && window.fbAuditar("personal_especialidades", "Especialidades guardadas: " + Object.keys(E.ed).length, { cambios: E.ed }); } catch (e) {}
      E.ed = {}; E.msg = "✓ Guardado.";
    } catch (e) { E.msg = "⚠ No se pudo guardar: " + ((e && (e.mensaje || e.message)) || e); }
    E.guardando = false; espHoja();
  }

  // ================================================================ 4) «🙋 para elegir»
  const aElegir = (o) => arr(o && o.aElegir);
  const tieneDueno = (o, k) => !!(obj(o.asignada)[k] || arr(obj(o.reparto)[k]).length || arr(obj(o.equipoTarea)[k]).length || arr(obj(o.equipos)[k]).length);
  // los que la tomaron (en orden), o null si la tarea no es «para elegir» o ya tiene dueño en la orden
  function elegirDe(o, k) {
    if (OFF() || !o || aElegir(o).indexOf(k) < 0 || tieneDueno(o, k)) return null;
    const T = obj(obj(obj(o.campo).tomadas)[TK(k)]);
    return Object.keys(T).map((c) => T[c]).filter((x) => x && x.nombre).sort((a, b) => (a.ts || 0) - (b.ts || 0)).map((x) => x.nombre);
  }
  async function tomar(oid, k, si) {
    const o = ots().find((x) => x.id === oid); if (!o) return;
    const n = miNombre(), c = miClave(); if (!n) return;
    const patch = { ["campo.tomadas." + TK(k) + "." + TK(c)]: si ? { nombre: n, ts: Date.now() } : null };
    try {
      if (window.__mtAPI && window.__mtAPI.guardar) window.__mtAPI.guardar(o, patch);
      else await window.fbOtCampo(oid, patch);
    } catch (e) {}
    // en memoria al toque (la cola lo guarda)
    try { o.campo = o.campo || {}; o.campo.tomadas = o.campo.tomadas || {}; o.campo.tomadas[TK(k)] = Object.assign({}, o.campo.tomadas[TK(k)] || {}, { [TK(c)]: si ? { nombre: n, ts: Date.now() } : null }); } catch (e) {}
    toast(si ? "✋ Listo: «" + labelK(k) + "» es tuya." : "La dejaste: queda para que la elija otro.");
    I(() => window.__mtAPI.redibujar());
    pintarAy();
  }
  function cabHtml(o, p) {
    const L = elegirDe(o, p && p.k); if (!L) return "";
    const yoC = miClave(), mia = L.some((n) => g(n) === yoC), oid = esc(o.id), k = esc(p.k);
    if (!L.length) return `<div class="rp8-el no-print" role="status"><span>🙋 <b>Para elegir</b><small>Nadie la tomó todavía</small></span><button type="button" class="btn-primary rp8-tom" data-rp208tom="${oid}|${k}">✋ Esta la hago yo</button></div>`;
    const quien = L.map(corto).join(" y ");
    return `<div class="rp8-el tom no-print" role="status"><span>🙋 <b>${mia ? (L.length > 1 ? "La hacés con " + esc(L.filter((n) => g(n) !== yoC).map(corto).join(" y ")) : "La tomaste vos") : "La tomó " + esc(quien)}</b><small>${mia ? "Los puntos de esta tarea van para " + (L.length > 1 ? "ustedes" : "vos") : "Si querés, sumate"}</small></span>${mia ? `<button type="button" class="btn-ghost rp8-tom" data-rp208dej="${oid}|${k}">Dejarla</button>` : `<button type="button" class="btn-ghost rp8-tom" data-rp208tom="${oid}|${k}">✋ Sumarme</button>`}</div>`;
  }
  function envolverCab() {
    const f = window.__mtTareaCab; if (typeof f != "function" || f.__rp208) return;
    const n = function (o, p) { const r = f.apply(this, arguments) || ""; if (OFF() || !crew()) return r; return r + I(() => cabHtml(o, p), ""); };
    I(() => window.__heredar && window.__heredar(n, f)); n.__rp208 = 1; window.__mtTareaCab = n;
  }
  // puntos: la tomada cuenta como dada a quien la tomó (aunque la oficina todavía no la pasó a su nombre)
  function conTomadas(o) {
    if (OFF() || !o || !aElegir(o).length) return o;
    let c = null;
    aElegir(o).forEach((k) => {
      const L = elegirDe(o, k); if (!L || !L.length) return;
      c = c || Object.assign({}, o, { asignada: Object.assign({}, o.asignada || {}), equipoTarea: Object.assign({}, o.equipoTarea || {}) });
      if (L.length === 1) c.asignada[k] = L[0]; else c.equipoTarea[k] = L.slice();
    });
    return c || o;
  }
  function envolverPuntos() {
    const f = window.puntosDeOrden; if (typeof f != "function" || f.__rp208) return;
    const n = function (o) { const a = Array.prototype.slice.call(arguments); a[0] = I(() => conTomadas(o), o); return f.apply(this, a); };
    I(() => window.__heredar && window.__heredar(n, f)); n.__rp208 = 1; window.puntosDeOrden = n;
  }
  // la oficina la pasa a su nombre (así deja de verse en los celus de los demás y el cierre la tiene)
  function patchTomadas(o) {
    const p = {}; let hay = false;
    aElegir(o).forEach((k) => {
      const L = elegirDe(o, k); if (!L || !L.length) return;
      if (L.length === 1) { p.asignada = Object.assign({}, p.asignada || o.asignada || {}, { [k]: L[0] }); }
      else { p.equipoTarea = Object.assign({}, p.equipoTarea || o.equipoTarea || {}, { [k]: L.slice() }); }
      hay = true;
    });
    return hay ? p : null;
  }
  const aplicando = {};
  async function aplicar(o, ya) {
    if (!o || aplicando[o.id] || typeof window.fbOtUpdate != "function") return;
    const p = patchTomadas(o); if (!p) return;
    if (!ya) {
      const ult = Math.max.apply(null, aElegir(o).map((k) => Math.max.apply(null, Object.values(obj(obj(obj(o.campo).tomadas)[TK(k)])).map((x) => (x && x.ts) || 0).concat([0]))));
      if (Date.now() - ult < (window.__rp208Quieto != null ? window.__rp208Quieto : 120000)) return;
    }
    aplicando[o.id] = 1;
    try { await window.fbOtUpdate(o.id, p); Object.assign(o, p); try { window.fbAuditar && window.fbAuditar("tarea_tomada", "Tareas tomadas por la cuadrilla pasadas a su nombre en " + (o.numero || o.id), { otId: o.id, patch: p }); } catch (e) {} } catch (e) {}
    aplicando[o.id] = 0;
  }
  function envolverCierre() {
    const f = window.abrirCierreOt; if (typeof f != "function" || f.__rp208) return;
    const n = function (id) {
      const a = arguments, t = this, o = !OFF() && oficina() ? ots().find((x) => x.id === id) : null;
      if (o && patchTomadas(o)) return Promise.race([aplicar(o, true), new Promise((r) => setTimeout(r, 5000))]).then(() => f.apply(t, a));
      return f.apply(t, a);
    };
    I(() => window.__heredar && window.__heredar(n, f)); n.__rp208 = 1; window.abrirCierreOt = n;
  }
  // a las 08:30 (a confirmar) lo que sigue sin dueño: un aviso a la oficina, una vez por orden
  const AVISO_HM = () => window.__rp208Hora || "08:30";
  async function correosOficina() {
    let L = I(() => arr(PERMISOS.lista()).filter((u) => u && u.email && u.activo !== false && u.pendiente !== true && (u.rol === "admin" || u.rol === "oficina")).map((u) => String(u.email).toLowerCase()), []);
    const yoM = String((window.__fbUser || {}).email || "").toLowerCase();
    return L.filter((x, i, a) => x && a.indexOf(x) === i && x !== yoM);
  }
  async function avisoSinDueno() {
    const D = hoy(), ahora = I(() => (window.__rp208Ahora ? window.__rp208Ahora() : new Date()), new Date());
    const hm = String(ahora.getHours()).padStart(2, "0") + ":" + String(ahora.getMinutes()).padStart(2, "0");
    if (hm < AVISO_HM()) return;
    for (const o of ots()) {
      if (!o || o.fecha !== D || !abierta(o)) continue;
      const libres = aElegir(o).filter((k) => { const L = elegirDe(o, k); return L && !L.length; });
      if (!libres.length) continue;
      const lk = "ema.rp208.av." + D + "." + o.id;
      if (I(() => localStorage.getItem(lk), "")) continue;
      try { localStorage.setItem(lk, "1"); } catch (e) {}
      const gano = I(() => window.__pasarManana && window.__pasarManana.tomar, null) ? await window.__pasarManana.tomar(D, "elegir_" + TK(o.id)) : true;
      if (!gano) continue;
      const dest = (await correosOficina()).map((e) => ({ email: e }));
      if (o.supervisor && o.supervisor.email) dest.push({ email: String(o.supervisor.email).toLowerCase() });
      const txt = `${o.numero || "La orden"} · ${o.plazaNombre || ""}: ${libres.map(labelK).join(", ")} sigue${libres.length > 1 ? "n" : ""} sin dueño. Dásela a alguien desde «👥 Repartir».`;
      for (const d of dest.filter((x, i, a) => a.findIndex((y) => y.email === x.email) === i)) {
        try { await window.__pushAvisos.dejarAviso(Object.assign({ titulo: "🙋 Tareas sin dueño", cuerpo: txt, tag: "ema-rp208-" + o.id }, d)); } catch (e) {}
      }
    }
  }

  // ================================================================ en «🤝 Ayudar»: lo que está para elegir en mis órdenes
  function misOtsHoy() { const c = miClave(), D = hoy(); return ots().filter((o) => o.fecha === D && abierta(o) && arr(o.personalNombres).indexOf(c) >= 0); }
  function sinDuenoHtml() {
    if (OFF() || !crew()) return "";
    const R = [];
    misOtsHoy().forEach((o) => aElegir(o).forEach((k) => { const L = elegirDe(o, k); if (L) R.push({ o, k, L }); }));
    if (!R.length) return "";
    const yoC = miClave();
    return `<div class="ay9-secc">🙋 PARA ELEGIR · NADIE LA TIENE</div>` + R.map((x) => {
      const mia = x.L.some((n) => g(n) === yoC), u = ptsU(x.k), prev = +obj(x.o.previsto)[x.k] || 0;
      return `<div class="ay9-op rp8-op"><div class="ay9-oph"><span class="ay9-av">🙋</span><span class="ay9-opt"><b>${esc(labelK(x.k))}</b><small>${esc(x.o.plazaNombre || "")}${prev ? " · " + esc(nu(prev)) : ""}${x.L.length ? " · la tomó " + esc(x.L.map(corto).join(" y ")) : ""}</small></span></div>${u && prev ? `<div class="ay9-opd"><span class="ay9-pts">⭐ ≈ ${esc(nu(u * prev))} pts</span></div>` : ""}<div class="ay9-opa">${mia ? `<button type="button" class="btn-ghost" data-rp208dej="${esc(x.o.id)}|${esc(x.k)}">Dejarla</button>` : `<button type="button" class="btn-primary" data-rp208tom="${esc(x.o.id)}|${esc(x.k)}">✋ Esta la hago yo</button>`}</div></div>`;
    }).join("");
  }
  function pintarAy() { I(() => { if ($("ay193Ov") && window.__ay193 && window.__ay193.hoja) window.__ay193.hoja(); }); }

  // «✋ Quedármela»: la tarea pasa al que la pide; lo hecho queda de los de antes
  function planQuedar(o, a, extra) {
    const helper = String(a.deNombre || ""), hc = String(a.deClave || g(helper)), k = a.k;
    const pers = arr(o.personal).map((x) => (typeof x == "string" ? { nombre: x } : Object.assign({}, x)));
    const ya = pers.some((x) => g(x.nombre) === hc);
    const nom = arr(nube().nomina || nube().lista).find((x) => g(x && x.nombre) === hc);
    const orig = pers.map((x) => x.nombre).filter((n) => g(n) !== hc);
    const patch = { ayudaUltima: a.id };
    if (!ya) {
      patch.personal = pers.concat([{ nombre: helper, rol: (nom && nom.rol) || "Ayudante", ayudante: true, ayudaId: a.id, ayudaA: a.paraNombre, quedo: true }]);
      patch.personalNombres = arr(o.personalNombres).concat([hc]);
    }
    const eqT = Object.assign({}, o.equipoTarea || {}), rep = JSON.parse(JSON.stringify(o.reparto || {})), eqs = JSON.parse(JSON.stringify(o.equipos || {})), asig = obj(o.asignada);
    const todas = I(() => arr(window.__mtAPI.todas(o)), []);
    if (!ya) todas.forEach((t) => {
      if (t.k === k || aElegir(o).indexOf(t.k) >= 0) return;
      if (arr(rep[t.k]).length || arr(eqs[t.k]).length || arr(eqT[t.k]).length || asig[t.k]) return;
      eqT[t.k] = orig.slice();
    });
    // los de antes en esta tarea y lo que ya hicieron
    let antes = [];
    if (arr(rep[k]).length) antes = rep[k].map((x) => x.nombre);
    else if (arr(eqs[k]).length) eqs[k].forEach((e) => arr(e.nombres).forEach((n) => antes.push(n)));
    else if (arr(eqT[k]).length) antes = eqT[k].slice();
    else if (asig[k]) antes = [asig[k]];
    else antes = orig.slice();
    const tot = +obj(o.previsto)[k] || 0;
    const prog = I(() => arr(window.__rp173 && window.__rp173.progreso(o, k)), []);
    const marca = (n) => I(() => { const m = obj(obj(obj(o.campo).marcasPor)[TK(k)])[n] || obj(obj(o.campo).marcas)[TK(k)]; return m && m.hecho ? +m.cant || 0 : 0; }, 0);
    const L = []; let hechoTot = 0; const hechasCols = [];
    antes.forEach((n) => {
      const pr = prog.find((y) => g(y.nombre) === g(n));
      const h = pr ? +pr.hechas || 0 : antes.length === 1 ? marca(n) : 0;
      if (h > 0) { const e = { nombre: n, cant: h }; const hc2 = arr(pr && pr.hechasNombres); if (hc2.length) { e.cols = hc2.slice(); hc2.forEach((c) => hechasCols.push(c)); } L.push(e); hechoTot += h; }
    });
    const queda = Math.max(tot > 0 ? Math.round((tot - hechoTot) * 100) / 100 : 1, 0) || (tot > 0 ? 0 : 1);
    const nuevo = { nombre: helper, cant: queda, ayuda: a.id, quedo: true };
    const cols = arr(obj(o.columnas)[k]).filter((c) => hechasCols.indexOf(c) < 0);
    if (cols.length) nuevo.cols = cols;
    L.push(nuevo);
    rep[k] = L; delete eqT[k]; delete eqs[k];
    patch.reparto = rep; patch.equipoTarea = eqT; patch.equipos = eqs;
    if (extra && extra.ofi) { const as2 = Object.assign({}, asig); delete as2[k]; patch.asignada = as2; }
    patch["campo.ayudas." + a.id] = { de: helper, deClave: hc, para: a.paraNombre, k, tarea: a.tarea, ts: Date.now(), acepto: miNombre() || String(yo().nombre || ""), modo: "quedar", antes };
    return patch;
  }

  // ================================================================ «👥 Repartir la obra»: lo que se suma en cada fila y en «Cómo queda»
  function filaExtra(k, t, mia) {
    if (OFF()) return "";
    if (t && t.elegir) return `<div class="rp9-ctl rp8-ctl"><span class="rp8-elt">🙋 La elige la cuadrilla en el celu</span><button type="button" class="rp9-lnk" data-rp208el="${esc(k)}" data-rp208v="0">Mejor la doy yo</button></div>`;
    if (mia) return "";
    const S = I(() => window.__rp194.estado(), null), due = t && S ? S.gente.filter((n) => n in t.por) : [];
    if (t && (t.todos || due.length)) return "";
    return `<div class="rp9-ctl rp8-ctl"><button type="button" class="rp9-lnk" data-rp208el="${esc(k)}" data-rp208v="1">🙋 Que la elija la cuadrilla</button></div>`;
  }
  function resHtml(P) {
    const L = arr(P && P.F && P.F.aElegir);
    if (OFF() || !L.length) return "";
    return `<div class="rp9-per rp8-res"><div class="rp9-perh"><b>🙋 Para que elijan</b><span>${L.length}</span></div><small>${L.map((k) => esc(labelK(k))).join(" · ")}</small><small>Cada uno toca «✋ Esta la hago yo» en Mis tareas. Si a las ${esc(AVISO_HM())} sigue sin dueño, te avisa.</small></div>`;
  }
  function elegirToggle(k, si) {
    const S = I(() => window.__rp194.estado(), null); if (!S) return;
    const X = window.__rp194;
    const t = S.T[k] = S.T[k] || { todos: false, cant: 0, por: {}, juntos: false };
    if (si) { const tot = (X.totalDe ? X.totalDe(t) : 0) || (X.cantDef ? X.cantDef(k) : 1) || 1; t.elegir = true; t.todos = false; t.juntos = false; t.por = {}; t.cant = tot; }
    else { t.elegir = false; if (S.sel) t.por[S.sel] = +t.cant || 1; }
    I(() => X.hoja());
  }

  // ================================================================ toques
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("[data-rp208],[data-rp208esp],[data-rp208tom],[data-rp208dej],[data-rp208el]");
    if (!b || OFF()) { if (!OFF() && e.target && e.target.id === "rp208Esp") espCerrar(); return; }
    e.preventDefault(); e.stopPropagation();
    const d = b.dataset;
    if (d.rp208tom) { const [oid, k] = d.rp208tom.split("|"); tomar(oid, k, true); return; }
    if (d.rp208dej) { const [oid, k] = d.rp208dej.split("|"); tomar(oid, k, false); return; }
    if (d.rp208el) { elegirToggle(d.rp208el, d.rp208v === "1"); return; }
    if (d.rp208esp) { const c = g(d.rp208esp), r = d.rp208r, cur = (E.ed[c] || especDe(d.rp208esp).rubros).slice(), i = cur.indexOf(r); if (i >= 0) cur.splice(i, 1); else cur.push(r); E.ed[c] = cur; E.msg = ""; espHoja(); return; }
    if (d.rp208 === "esp") espAbrir();
    else if (d.rp208 === "espx") espCerrar();
    else if (d.rp208 === "espg") espGuardar();
  }, true);

  function toast(t) {
    let v = $("rp208Toast");
    if (!v) { v = document.createElement("div"); v.id = "rp208Toast"; v.setAttribute("role", "status"); document.body.appendChild(v); }
    v.textContent = t; v.className = "on"; clearTimeout(v.__t); v.__t = setTimeout(() => { v.className = ""; }, 3500);
  }

  function tic() {
    if (OFF()) return;
    envolverCab(); envolverPuntos(); envolverCierre();
    if (oficina()) {
      ots().forEach((o) => { if (abierta(o) && aElegir(o).length && patchTomadas(o)) aplicar(o, false); });
      avisoSinDueno().catch(() => {});
    }
  }
  setTimeout(tic, 1200);
  setInterval(tic, 20000);

  window.__rp208 = { RUBROS, rubroDe, rubroT, especDe, inferidas, parejas, repartir, espAbrir, espCerrar, espGuardar, elegirDe, tomar, cabHtml, conTomadas, patchTomadas, aplicar, avisoSinDueno, sinDuenoHtml, planQuedar, filaExtra, resHtml, elegirToggle, tic, estado: () => E };
})();
