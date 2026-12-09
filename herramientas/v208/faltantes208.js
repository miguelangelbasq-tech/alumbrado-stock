// v208 · «📝 Notas de faltantes» (Ángel 09/12/2026: «se va a la obra y falta algo y dejan la obra a medias porque faltó una
// jabalina, un cable, pegar una tapita… cuando terminen la tarea, un cartel preguntando sí o no; en caso de sí, escriban qué; esa
// nota en Obras y legajos, un subíndice "Notas de faltantes"; cuando cree la orden de esa plaza, un recordatorio "mirá, faltó
// eso"; y poder cerrar esas notas y que se vayan a "Notas cerradas"»).
// · La cuadrilla: al mandar una tarea como hecha (Mis tareas, Modo obra, la cámara de la tarea), «¿Faltó algo?» No / Sí → qué
//   faltó (botones rápidos, escrito o dictado) → campo.faltantes.<id> de SU orden (lo de siempre de la cuadrilla, sin reglas
//   nuevas) y un aviso al responsable de la orden.
// · La oficina: Obras › «📝 Notas de faltantes» (todas las obras, Abiertas / Cerradas) y en cada legajo la sección; «✓ Cerrar»
//   (con cómo se resolvió, opcional) → avanceObras.faltantesCerradas.<clave>; «↶ Reabrir»; «＋ Anotar faltante» a mano
//   (avanceObras.faltantesMano). Al elegir la obra en «Llenar orden» o «Repartir la obra»: «📝 En esta obra faltó…».
// Bandera __v208No = como la v207.
(function () {
  if (window.__fa208) return;
  const OFF = () => !!window.__v208No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const arr = (x) => (Array.isArray(x) ? x : []);
  const obj = (x) => (x && typeof x == "object" && !Array.isArray(x) ? x : {});
  const corto = (n) => String(n || "").trim().split(/\s+/)[0] || "";
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const crew = () => ["cuadrilla", "operario"].indexOf(rol()) >= 0;
  const nivel = (h) => I(() => (window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "oculto"), "oculto");
  const puede = () => !OFF() && !crew() && ["panol", "mirar", "direccion"].indexOf(rol()) < 0 && ["avance", "registro", "parte"].some((h) => nivel(h) === "editar");
  const ve = () => !OFF() && !crew() && (puede() || rol() === "direccion" || ["avance", "registro", "parte"].some((h) => nivel(h) !== "oculto"));
  const miNombre = () => I(() => window.__mtAPI.persona(), "") || String(yo().persona || yo().nombre || "");
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const obras = () => I(() => (typeof avanceObras != "undefined" ? avanceObras : window.avanceObras) || [], []);
  const obraDe = (id) => obras().find((o) => String(o.id) === String(id)) || null;
  const obraN = (o) => String((o && (o.nombre || o.plazaNombre)) || "");
  const labelK = (k) => I(() => { const a = (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []).find((x) => x.id === k); return a ? a.label : ""; }, "") || String(k || "").replace(/^m:/, "");
  const fCorta = (ts) => I(() => { const d = new Date(+ts); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); }, "");
  const RAPIDOS = ["Jabalina", "Cable", "Pegar una tapita", "Material", "Herramienta", "Terminar una parte"];

  // ================================================================ las notas
  // todas las de una obra: las de las órdenes (campo.faltantes) + las anotadas a mano; con si están cerradas
  function notas(obraId) {
    const o = obraDe(obraId), cer = obj(o && o.faltantesCerradas), L = [];
    ots().forEach((ot) => {
      if (!ot || String(ot.plazaId) !== String(obraId) || ot.estado === "Anulada") return;
      const F = obj(obj(ot.campo).faltantes);
      Object.keys(F).forEach((id) => { const x = F[id]; if (!x || !x.texto) return; const clave = TK(ot.id + "_" + id); L.push(Object.assign({ clave, otId: ot.id, otNumero: ot.numero || "", obraId: String(obraId) }, x, { cer: cer[clave] || null })); });
    });
    const M = obj(o && o.faltantesMano);
    Object.keys(M).forEach((id) => { const x = M[id]; if (!x || !x.texto) return; const clave = TK("m_" + id); L.push(Object.assign({ clave, mano: true, obraId: String(obraId) }, x, { cer: cer[clave] || null })); });
    return L.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }
  const abiertas = (id) => notas(id).filter((x) => !(x.cer && x.cer.cerrada));
  const cerradas = (id) => notas(id).filter((x) => x.cer && x.cer.cerrada);
  function todas() {
    const ids = new Set();
    ots().forEach((ot) => { if (ot && ot.plazaId && Object.keys(obj(obj(ot.campo).faltantes)).length) ids.add(String(ot.plazaId)); });
    obras().forEach((o) => { if (o && Object.keys(obj(o.faltantesMano)).length) ids.add(String(o.id)); });
    return [...ids].map((id) => ({ id, o: obraDe(id), ab: abiertas(id), ce: cerradas(id) })).filter((x) => x.o);
  }
  async function cerrar(obraId, clave, si, nota) {
    if (!puede()) return;
    const v = si ? { cerrada: true, ts: Date.now(), por: String((window.__fbUser || {}).email || ""), porNombre: String(yo().nombre || ""), nota: String(nota || "").trim().slice(0, 300) } : { cerrada: false, ts: Date.now(), por: String((window.__fbUser || {}).email || ""), reabierta: true };
    await window.fbAvanceCampos(obraId, { ["faltantesCerradas." + clave]: v });
    const o = obraDe(obraId); if (o) { o.faltantesCerradas = Object.assign({}, o.faltantesCerradas || {}, { [clave]: v }); }
    try { window.fbAuditar && window.fbAuditar(si ? "faltante_cerrar" : "faltante_reabrir", (si ? "Cerró" : "Reabrió") + " una nota de faltante de " + obraN(o), { obraId, clave, nota: v.nota || "" }); } catch (e) {}
  }
  async function anotar(obraId, texto) {
    if (!puede() || !String(texto || "").trim()) return;
    const id = "f" + Date.now().toString(36);
    const v = { id, texto: String(texto).trim().slice(0, 300), por: String(yo().nombre || (window.__fbUser || {}).email || ""), ts: Date.now() };
    await window.fbAvanceCampos(obraId, { ["faltantesMano." + id]: v });
    const o = obraDe(obraId); if (o) o.faltantesMano = Object.assign({}, o.faltantesMano || {}, { [id]: v });
    try { window.fbAuditar && window.fbAuditar("faltante_anotar", "Anotó un faltante en " + obraN(o) + ": " + v.texto, { obraId, id }); } catch (e) {}
  }

  // ================================================================ la cuadrilla: «¿Faltó algo?» al mandar una tarea
  const C = { abierta: false, o: null, k: "", si: false, txt: "", guardando: false, msg: "" };
  const preguntadas = {};
  function envolverGuardar() {
    const A = window.__mtAPI; if (!A || typeof A.guardar != "function" || A.guardar.__fa208) return;
    const f = A.guardar;
    const n = function (o, patch) {
      const r = f.apply(this, arguments);
      try {
        if (!OFF() && crew() && o && patch) Object.keys(patch).forEach((key) => {
          const m = /^campo\.tareaEnv\.([^.]+)\.[^.]+$/.exec(key), v = patch[key];
          if (!m || !v || v.estado !== "si" || g(v.por) !== g(miNombre())) return;
          const k = (arr(o.actividades).find((x) => TK(x) === m[1])) || m[1], id = o.id + "|" + k;
          if (preguntadas[id] || I(() => sessionStorage.getItem("ema.fa208." + id), "")) return;
          preguntadas[id] = 1; try { sessionStorage.setItem("ema.fa208." + id, "1"); } catch (e) {}
          setTimeout(() => preguntar(o, k), 700);
        });
      } catch (e) {}
      return r;
    };
    n.__fa208 = 1; A.guardar = n;
  }
  function preguntar(o, k) { if (C.abierta) return; Object.assign(C, { abierta: true, o, k, si: false, txt: "", guardando: false, msg: "" }); hojaC(); }
  function hojaCHtml() {
    const t = labelK(C.k);
    let h = `<div class="v7-caja fa8-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>✅ Mandaste «${esc(t)}»</h3><small>${esc(obraN(obraDe(C.o.plazaId)) || C.o.plazaNombre || "")}</small></div><button type="button" class="v7-x" data-fa208="cx" aria-label="Cerrar">✕</button></div>`;
    h += `<div class="fa8-q">¿Faltó algo para terminarla del todo?<small>Una jabalina, un cable, pegar una tapita… Queda anotado en la obra para la próxima orden.</small></div>`;
    if (!C.si) return h + `<div class="fa8-sn"><button type="button" class="btn-ghost" data-fa208="no">No, quedó todo</button><button type="button" class="btn-primary" data-fa208="si">Sí, faltó algo</button></div></div>`;
    h += `<div class="fa8-chs">${RAPIDOS.map((r) => `<button type="button" class="fa8-ch" data-fa208r="${esc(r)}">${esc(r)}</button>`).join("")}</div>`;
    h += `<div class="fa8-tx"><textarea id="fa208Tx" rows="3" maxlength="300" placeholder="¿Qué faltó? Ej.: falta la jabalina de la Col 4">${esc(C.txt)}</textarea><button type="button" class="fa8-mic" data-fa208="mic" aria-label="Dictar">🎤</button></div>`;
    if (C.msg) h += `<div class="fa8-msg" role="status">${esc(C.msg)}</div>`;
    return h + `<div class="v7-acc"><button type="button" class="btn-primary" data-fa208="guardar"${C.txt.trim() && !C.guardando ? "" : " disabled"}>${C.guardando ? "Guardando…" : "Guardar la nota"}</button><button type="button" class="btn-ghost" data-fa208="no">Mejor no</button></div></div>`;
  }
  function hojaC() {
    if (!C.abierta) return;
    let v = $("fa208Ov");
    if (!v) { v = document.createElement("div"); v.id = "fa208Ov"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "¿Faltó algo?"); document.body.appendChild(v); }
    const h = hojaCHtml(); if (v.__h !== h) { const f = document.activeElement && document.activeElement.id === "fa208Tx"; v.innerHTML = h; v.__h = h; if (f) { const i = $("fa208Tx"); i && (i.focus(), i.setSelectionRange(i.value.length, i.value.length)); } }
  }
  function cerrarC() { const v = $("fa208Ov"); v && v.remove(); C.abierta = false; }
  async function guardarC() {
    const tx = C.txt.trim(); if (!tx || !C.o) return;
    C.guardando = true; hojaC();
    const id = "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n = miNombre();
    const v = { id, texto: tx.slice(0, 300), k: C.k, tarea: labelK(C.k), por: n, porClave: g(n), ts: Date.now() };
    try {
      const o = ots().find((x) => x.id === C.o.id) || C.o;
      window.__mtAPI.guardar(o, { ["campo.faltantes." + id]: v });
      try { o.campo = o.campo || {}; o.campo.faltantes = Object.assign({}, o.campo.faltantes || {}, { [id]: v }); } catch (e) {}
      const sup = o.supervisor && o.supervisor.email;
      if (sup && window.__pushAvisos) window.__pushAvisos.dejarAviso({ email: String(sup).toLowerCase(), titulo: "📝 Faltó algo en " + (o.plazaNombre || "la obra"), cuerpo: `${n} (${labelK(C.k)}): ${v.texto}`, tag: "ema-fa208-" + id }).catch(() => {});
      cerrarC(); toast("📝 Anotado: la oficina lo ve en la obra y se lo recuerda en la próxima orden.");
    } catch (e) { C.guardando = false; C.msg = "⚠ No se pudo guardar (revisá la señal)."; hojaC(); }
  }
  function dictar() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (I(() => window.__voz && window.__voz.escuchar, null)) { try { window.__voz.escuchar((t) => { C.txt = (C.txt ? C.txt + " " : "") + t; hojaC(); }); return; } catch (e) {} }
    if (!SR) { C.msg = "Este celu no deja dictar: escribilo."; hojaC(); return; }
    try { const r = new SR(); r.lang = "es-AR"; r.onresult = (e) => { C.txt = (C.txt ? C.txt + " " : "") + e.results[0][0].transcript; hojaC(); }; r.start(); } catch (e) {}
  }

  // ================================================================ la oficina: Obras, el legajo y la hoja
  const O = { abierta: false, tab: "ab", obra: "", cerrando: "", nota: "", anotar: "", msg: "" };
  function filaHtml(x, conObra) {
    const quien = x.mano ? "anotado por " + (x.por || "la oficina") : corto(x.por) + (x.tarea ? " · " + x.tarea : "") + (x.otNumero ? " · " + x.otNumero : "");
    let h = `<div class="fa8-n${x.cer && x.cer.cerrada ? " cer" : ""}"><div class="fa8-nt"><b>${esc(x.texto)}</b><small>${conObra ? esc(obraN(obraDe(x.obraId)).toUpperCase()) + " · " : ""}${esc(quien)} · ${esc(fCorta(x.ts))}</small>${x.cer && x.cer.cerrada ? `<small class="fa8-ok">✓ Cerrada ${esc(fCorta(x.cer.ts))}${x.cer.porNombre ? " por " + esc(corto(x.cer.porNombre)) : ""}${x.cer.nota ? ": " + esc(x.cer.nota) : ""}</small>` : ""}</div>`;
    if (puede()) {
      const k = esc(x.obraId + "|" + x.clave);
      if (x.cer && x.cer.cerrada) h += `<button type="button" class="btn-ghost fa8-b" data-fa208re="${k}">↶ Reabrir</button>`;
      else if (O.cerrando === x.obraId + "|" + x.clave) h += `<div class="fa8-cer"><input type="text" id="fa208Nota" maxlength="300" placeholder="¿Cómo se resolvió? (opcional)" value="${esc(O.nota)}"><button type="button" class="btn-primary fa8-b" data-fa208ce="${k}">✓ Cerrar la nota</button><button type="button" class="btn-ghost fa8-b" data-fa208="nocer">Cancelar</button></div>`;
      else h += `<button type="button" class="btn-ghost fa8-b" data-fa208ci="${k}">✓ Cerrar</button>`;
    }
    return h + `</div>`;
  }
  function anotarHtml(obraId) {
    if (!puede()) return "";
    if (O.anotar !== obraId) return `<button type="button" class="btn-ghost fa8-mas" data-fa208an="${esc(obraId)}">＋ Anotar faltante</button>`;
    return `<div class="fa8-cer"><input type="text" id="fa208An" maxlength="300" placeholder="¿Qué falta en esta obra?" value=""><button type="button" class="btn-primary fa8-b" data-fa208ag="${esc(obraId)}">Guardar</button><button type="button" class="btn-ghost fa8-b" data-fa208="noan">Cancelar</button></div>`;
  }
  function seccionHtml(obraId) {
    const ab = abiertas(obraId), ce = cerradas(obraId);
    let h = `<h3>📝 Notas de faltantes${ab.length ? ` <span class="fa8-bd">${ab.length}</span>` : ""}</h3>`;
    h += ab.length ? ab.map((x) => filaHtml(x, false)).join("") : `<div class="fa8-nada">No falta nada anotado.</div>`;
    h += anotarHtml(obraId);
    if (ce.length) h += `<details class="fa8-dd"><summary>Notas cerradas (${ce.length})</summary>${ce.map((x) => filaHtml(x, false)).join("")}</details>`;
    return h;
  }
  function seccionLegajo() {
    const f = $("lgFotosSec"), app = $("obrasApp"), id = f && f.dataset.plaza ? f.dataset.plaza : "";
    let sec = $("lgFaSec");
    if (!id || !app || !ve()) { sec && sec.remove(); return; }
    if (sec && sec.dataset.plaza !== String(id)) { sec.remove(); sec = null; }
    if (sec && sec.contains(document.activeElement) && /^fa208(Nota|An)$/.test(document.activeElement.id)) return;
    const h = seccionHtml(id);
    if (!sec) { sec = document.createElement("div"); sec.className = "card lg-sec fa8-lg no-print"; sec.id = "lgFaSec"; sec.dataset.plaza = String(id); f.parentNode.insertBefore(sec, f); }
    if (sec.__h !== h) { sec.innerHTML = h; sec.__h = h; }
  }
  function tarjetaObras() {
    const app = $("obrasApp"); let c = $("fa208Card");
    if (!app || $("lgFotosSec") || !ve()) { c && c.remove(); return; }
    const T = todas(), n = T.reduce((s, x) => s + x.ab.length, 0), nc = T.reduce((s, x) => s + x.ce.length, 0);
    if (!n && !nc) { c && c.remove(); return; }
    const top = T.filter((x) => x.ab.length).sort((a, b) => (b.ab[0].ts || 0) - (a.ab[0].ts || 0)).slice(0, 3);
    const h = `<button type="button" class="fa8-cardb" data-fa208="abrir"><span class="fa8-ic">📝</span><span><b>Notas de faltantes${n ? ` · ${n} abierta${n > 1 ? "s" : ""}` : ""}</b><small>${top.length ? top.map((x) => esc(obraN(x.o).toUpperCase()) + ": " + esc(x.ab[0].texto)).join(" · ") : "Todas cerradas · " + nc + " en «Notas cerradas»"}</small></span><span class="fa8-fl">›</span></button>`;
    if (c && c.parentNode !== app) { c.remove(); c = null; }
    if (!c) { c = document.createElement("div"); c.id = "fa208Card"; c.className = "card fa8-card no-print"; app.insertAdjacentElement("afterbegin", c); }
    if (c.__h !== h) { c.innerHTML = h; c.__h = h; }
  }
  function hojaOHtml() {
    const T = todas(), ab = [], ce = [];
    T.forEach((x) => { x.ab.forEach((y) => ab.push(y)); x.ce.forEach((y) => ce.push(y)); });
    const L = (O.tab === "ce" ? ce : ab).filter((x) => !O.obra || x.obraId === O.obra).sort((a, b) => ((O.tab === "ce" ? (b.cer || {}).ts : b.ts) || 0) - ((O.tab === "ce" ? (a.cer || {}).ts : a.ts) || 0));
    let h = `<div class="v7-caja fa8-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>📝 Notas de faltantes</h3><small>Lo que la cuadrilla dejó sin terminar porque faltó algo</small></div><button type="button" class="v7-x" data-fa208="ox" aria-label="Cerrar">✕</button></div>`;
    h += `<div class="subtabs fa8-tabs"><button type="button" class="subtab${O.tab === "ab" ? " activo" : ""}" data-fa208t="ab">Abiertas (${ab.length})</button><button type="button" class="subtab${O.tab === "ce" ? " activo" : ""}" data-fa208t="ce">Notas cerradas (${ce.length})</button></div>`;
    const obs = T.filter((x) => (O.tab === "ce" ? x.ce : x.ab).length);
    if (obs.length > 1) h += `<label class="fa8-lbl">Obra <select id="fa208Obra"><option value="">Todas</option>${obs.map((x) => `<option value="${esc(x.id)}"${O.obra === x.id ? " selected" : ""}>${esc(obraN(x.o).toUpperCase())} (${(O.tab === "ce" ? x.ce : x.ab).length})</option>`).join("")}</select></label>`;
    if (O.msg) h += `<div class="fa8-msg" role="status">${esc(O.msg)}</div>`;
    h += L.length ? L.map((x) => filaHtml(x, true)).join("") : `<div class="fa8-nada">${O.tab === "ce" ? "Todavía no se cerró ninguna." : "No hay faltantes abiertos."}</div>`;
    return h + `</div>`;
  }
  function hojaO() {
    if (!O.abierta) return;
    let v = $("fa208Lista");
    if (!v) { v = document.createElement("div"); v.id = "fa208Lista"; v.className = "v7-ov v7-arriba no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Notas de faltantes"); document.body.appendChild(v); }
    if (v.contains(document.activeElement) && document.activeElement.id === "fa208Nota") return;
    const h = hojaOHtml(); if (v.__h !== h) { const sc = v.querySelector(".v7-caja"), top = sc ? sc.scrollTop : 0; v.innerHTML = h; v.__h = h; const s2 = v.querySelector(".v7-caja"); if (s2) s2.scrollTop = top; }
  }
  function abrirO(obraId) { O.abierta = true; O.tab = "ab"; O.obra = obraId || ""; O.cerrando = ""; O.msg = ""; hojaO(); }
  function cerrarO() { const v = $("fa208Lista"); v && v.remove(); O.abierta = false; }
  function repintar() { hojaO(); try { seccionLegajo(); } catch (e) {} try { tarjetaObras(); } catch (e) {} try { recordatorio(); } catch (e) {} I(() => window.__rp194 && window.__rp194.estado().abierta && window.__rp194.hoja()); }

  // ================================================================ recordatorio al armar la orden de esa obra
  function recordatorioHtml(obraId) {
    if (OFF() || !obraId || crew()) return "";
    const L = abiertas(obraId); if (!L.length) return "";
    return `<div class="fa8-rec" role="status"><b>📝 En esta obra faltó:</b><ul>${L.slice(0, 5).map((x) => `<li>${esc(x.texto)} <small>(${esc(x.mano ? "anotado" : corto(x.por))} · ${esc(fCorta(x.ts))})</small></li>`).join("")}</ul>${L.length > 5 ? `<small>y ${L.length - 5} más</small>` : ""}<button type="button" class="rp9-lnk fa8-recb" data-fa208ver="${esc(obraId)}">Ver o cerrar las notas</button></div>`;
  }
  function recordatorio() {
    const pa = $("ofPasos"); let r = $("fa208Rec");
    const ob = I(() => (typeof plazaOtActiva == "function" ? plazaOtActiva() : null), null);
    const h = pa && ob && puede() ? recordatorioHtml(ob.id) : "";
    if (!h) { r && r.remove(); return; }
    if (!r) { r = document.createElement("div"); r.id = "fa208Rec"; r.className = "no-print"; pa.parentNode.insertBefore(r, pa); }
    if (r.__h !== h) { r.innerHTML = h; r.__h = h; }
  }

  // ================================================================ toques
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("[data-fa208],[data-fa208r],[data-fa208t],[data-fa208ci],[data-fa208ce],[data-fa208re],[data-fa208an],[data-fa208ag],[data-fa208ver]");
    if (!b || OFF()) { if (!OFF() && e.target && e.target.id === "fa208Lista") cerrarO(); return; }
    e.preventDefault(); e.stopPropagation();
    const d = b.dataset, a = d.fa208;
    if (a === "si") { C.si = true; hojaC(); setTimeout(() => { const i = $("fa208Tx"); i && i.focus(); }, 40); return; }
    if (a === "no" || a === "cx") { cerrarC(); return; }
    if (a === "guardar") { guardarC(); return; }
    if (a === "mic") { dictar(); return; }
    if (d.fa208r) { C.txt = C.txt.trim() ? C.txt.trim() + ", " + d.fa208r.toLowerCase() : d.fa208r; hojaC(); return; }
    if (a === "abrir") { abrirO(""); return; }
    if (a === "ox") { cerrarO(); return; }
    if (d.fa208ver) { abrirO(d.fa208ver); return; }
    if (d.fa208t) { O.tab = d.fa208t; O.obra = ""; O.cerrando = ""; hojaO(); return; }
    if (a === "nocer") { O.cerrando = ""; O.nota = ""; repintar(); return; }
    if (a === "noan") { O.anotar = ""; repintar(); return; }
    if (d.fa208ci) { O.cerrando = d.fa208ci; O.nota = ""; repintar(); setTimeout(() => { const i = $("fa208Nota"); i && i.focus(); }, 40); return; }
    if (d.fa208an) { O.anotar = d.fa208an; repintar(); setTimeout(() => { const i = $("fa208An"); i && i.focus(); }, 40); return; }
    const sep = (s) => { const i = s.indexOf("|"); return [s.slice(0, i), s.slice(i + 1)]; };
    if (d.fa208ce || d.fa208re) {
      const [oid, cl] = sep(d.fa208ce || d.fa208re), nota = I(() => $("fa208Nota").value, O.nota);
      cerrar(oid, cl, !!d.fa208ce, nota).then(() => { O.cerrando = ""; O.nota = ""; O.msg = d.fa208ce ? "✓ Cerrada: pasó a «Notas cerradas»." : "Reabierta."; repintar(); }, (er) => { O.msg = "⚠ No se pudo guardar: " + ((er && er.message) || er); repintar(); });
      return;
    }
    if (d.fa208ag) {
      const tx = I(() => $("fa208An").value, "");
      anotar(d.fa208ag, tx).then(() => { O.anotar = ""; repintar(); }, (er) => { O.msg = "⚠ No se pudo guardar: " + ((er && er.message) || er); repintar(); });
    }
  }, true);
  document.addEventListener("input", (e) => {
    const t = e.target; if (!t) return;
    if (t.id === "fa208Tx") { C.txt = t.value; const b = document.querySelector('#fa208Ov [data-fa208="guardar"]'); b && (b.disabled = !C.txt.trim()); }
    else if (t.id === "fa208Nota") O.nota = t.value;
  });
  document.addEventListener("change", (e) => { if (e.target && e.target.id === "fa208Obra") { O.obra = e.target.value; hojaO(); } });
  function toast(t) {
    let v = $("fa208Toast");
    if (!v) { v = document.createElement("div"); v.id = "fa208Toast"; v.setAttribute("role", "status"); document.body.appendChild(v); }
    v.textContent = t; v.className = "on"; clearTimeout(v.__t); v.__t = setTimeout(() => { v.className = ""; }, 4000);
  }
  function tic() {
    if (OFF()) return;
    envolverGuardar();
    if (crew()) return;
    try { seccionLegajo(); } catch (e) {} try { tarjetaObras(); } catch (e) {} try { recordatorio(); } catch (e) {}
    if (O.abierta && !$("fa208Lista")) O.abierta = false; else if (O.abierta) hojaO();
  }
  setInterval(tic, 1500);
  setTimeout(tic, 600);

  window.__fa208 = { notas, abiertas, cerradas, todas, cerrar, anotar, preguntar, recordatorioHtml, seccionHtml, abrir: abrirO, cerrarHoja: cerrarO, estado: () => ({ C, O }), RAPIDOS };
})();
