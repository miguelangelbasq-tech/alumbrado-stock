// v210 · Los puntos de cada tarea según Ángel (09/12/2026) y los «extras» que se tildan en «☑ Antes de mandar».
//  · Puntos nuevos: tarjeta en Producción › Cuánto vale cada tarea con «Sí» (por el auditor de puntos v154: historial,
//    motivo y auditoría). No se cambian solos. Las órdenes cerradas no cambian.
//  · Extras (sumar / restar) que salen del checklist de la v209: se suman a los puntos de ESA tarea y se reparten
//    como ella (puntosDeOrden y el auditor llaman a window.__ex210(o, k, cant)).
//  · La acometida vale 9 por acometida (la tarea sigue en metros para el itemizado: los metros no cambian los puntos).
//  · Espuma de poliuretano: si no se puso, pide el porqué (el «Te falta…» de la v209) y la oficina crea con un toque
//    la tarea pendiente para el día siguiente con la misma persona (pasarTarea v128).
//  · Tarea nueva «Conexión del tablero en el poste» (8) y «Armado del tablero en galpón» (4: la de siempre, otro nombre).
(function () {
  "use strict";
  const OFF = () => !!(window.__v210No || window.__v209No);
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const obj = (x) => (x && typeof x == "object" && !Array.isArray(x) ? x : {});
  const arr = (x) => (Array.isArray(x) ? x : []);
  const num = (x) => { const v = +String(x == null ? "" : x).replace(",", "."); return isFinite(v) ? v : 0; };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fN = (v) => (Math.round(v * 100) / 100).toString().replace(".", ",");
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const yo = () => I(() => (window.PERMISOS && window.PERMISOS.yo && window.PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const crew = () => ["cuadrilla", "operario"].indexOf(String(yo().rol || "")) >= 0;

  // ----------------------------------------------------------------- puntos (Ángel 09/12/2026)
  const PTS = {
    excavacion: 20, hormigonado: 15,
    montaje_prfv: 7, poste_tablero: 10,
    armado_vinculo: 2, montaje_vinculo: 3,
    conexionado_tablerito: 5,
    armado_tablero: 4, colocacion_tablero: 5, conexion_tablero_poste: 8,
    inspeccion_interna: 15, inspeccion: 15,
  };
  const FIJO = { acometida_aerea: 9 };   // por acometida, no por metro

  // ----------------------------------------------------------------- el checklist (lo de la v209 + extras)
  const c = (id, tx, x) => Object.assign({ t: "c", id, tx }, x || {});
  const n = (id, tx, un, x) => Object.assign({ t: "n", id, tx, un }, x || {});
  const e = (id, tx, op, x) => Object.assign({ t: "e", id, tx, op }, x || {});
  const COL = "Por todas las columnas de la tarea.";
  const TELG = [n("telgN", "Columnas donde rompimos el telgopor (+1 c/u)", "col", { opc: 1 }), n("cavaN", "Columnas donde cavamos el pedazo de la acometida (+1 c/u)", "col", { opc: 1 })];
  function ponerListas() {
    const CH = window.__ch209; if (!CH || !CH.L) return false;
    const L = CH.L;
    L.montaje_prfv = { nota: COL + " Sin jabalina, cables o vínculo no se cierra. Cada columna sin el cable pasado resta 3 puntos.", it: [
      n("cargadas", "Columnas que cargamos en el galpón", "col"), c("carga", "Foto de la carga en el galpón"),
      e("telgopor", "¿Quién sacó el telgopor de la acometida?", ["Nosotros", "Civil", "No hacía falta"]),
      e("destapo", "¿Quién destapó la columna para pasar el cable?", ["Nosotros", "Otro", "No estaba tapada"]),
      c("izada", "Izadas con la grúa"), n("sinCable", "Columnas SIN el cable pasado (0 si en todas; −3 c/u)", "col"),
      c("cable", "Cable subido (con foto)"), c("jabalina", "Jabalina puesta (con foto)"), c("vinculo", "Vínculo puesto"),
      c("aplomar", "Listas para aplomar"), c("tablerito", "Tablerito conectado"), c("limpio", "Lugar limpio (con foto)"),
      n("sucios", "Pozos muy sucios que limpiamos (+2 c/u)", "pozos", { opc: 1 })].concat(TELG) };
    L.poste_tablero = { nota: "Profundidad del tipo constructivo. Sin pasar los cables resta 3 puntos.", it: [
      c("izado", "Poste izado con la profundidad del tipo constructivo"),
      e("telgopor", "¿Quién sacó el telgopor de la acometida?", ["Nosotros", "Civil", "No hacía falta"]),
      e("cablePoste", "¿Pasamos los cables? (si no, −3)", ["Sí", "No"]),
      c("limpio", "Lugar limpio (con foto)"),
      c("conTablero", "Subimos el tablero junto con el poste (+2)", { opc: 1 }),
      c("sucio", "El pozo estaba muy sucio y lo limpiamos (+2)", { opc: 1 }),
      c("telg1", "Rompimos el telgopor (+1)", { opc: 1 }), c("cava1", "Cavamos el pedazo de la acometida (+1)", { opc: 1 })] };
    L.acometida_aerea = { nota: "Vale 9 puntos por acometida. Cada rack con aislador que pongan suma 1,50.", it: [
      c("racks", "Racks con aislador revisados"), n("racksN", "Racks con aislador que pusimos (0 si estaban; +1,50 c/u)", "racks"),
      c("pre", "Preensamblado tendido hasta el tablero"), n("dist", "Distancia del preensamblado", "m"), n("gan", "Ganancia que dejamos", "m"),
      c("cableAli", "Pusimos el cable de alimentación (+1)", { opc: 1 }),
      e("espuma", "¿Pusimos la espuma de poliuretano?", ["Sí", "No"], { malSi: "No" }),
      c("foto", "Fotos de la acometida")] };
    L.colocacion_tablero = { nota: "Con dos barquillas. Incluye apoya escalera, rack, aislador y abrazadera del rack.", it: [
      c("abraz", "Abrazadera para el rack"), c("rack", "Rack aislador"), c("escal", "Apoya escalera"), c("tablero", "Tablero subido y fijado (con foto)")] };
    L.armado_tablero = { nota: "En el galpón. Si no sabés algo, preguntá a la oficina.", it: [
      c("plano", "Tengo el plano (lo pedí a la oficina)"), c("prensa", "Perforé los prensacables de alimentación"),
      c("interna", "Revisé la instalación interna: circuitos, auxiliares y conexiones"),
      c("calco", "Puse la calcomanía de peligro"), c("unif", "Dejé pegado el unifilar del tablero y de la plaza"),
      c("pruebas", "Fotos de las pruebas"), c("separado", "Lo dejé separado y avisé al responsable"),
      c("cableAli", "Puse el cable de alimentación (+2)", { opc: 1 })] };
    L.conexion_tablero_poste = { nota: "Con el tablero ya en el poste.", it: [
      c("circ", "Cables de los circuitos conectados"), c("tierra", "Tierra conectada"), c("foto", "Fotocontrol conectado"),
      c("prueba", "Probé que funcione"), c("fotos", "Fotos del tablero conectado"),
      c("cableAli", "Puse el cable de alimentación (+2)", { opc: 1 })] };
    return true;
  }

  // ----------------------------------------------------------------- extras de cada tarea (sale del checklist)
  function datosDe(o, k) { return obj(obj(obj(obj(o && o.campo).check209)[TK(k)]).it); }
  const vN = (D, id) => Math.max(0, num(obj(D[id]).v));
  const vC = (D, id) => obj(D[id]).s === 1;
  const vE = (D, id) => String(obj(D[id]).v || "");
  // [{txt, pts}] para una tarea de una orden; cant = la cantidad de esa tarea en el cierre
  function partes(o, k, cant) {
    if (OFF() || !o) return [];
    const kk = String(k || "").replace(/^m:/, ""), D = datosDe(o, kk), out = [];
    const p = (txt, pts) => { if (pts) out.push({ txt, pts }); };
    if (kk === "montaje_prfv") {
      const sc = Math.min(vN(D, "sinCable"), cant > 0 ? cant : 1e9);
      p(`${fN(sc)} columna${sc === 1 ? "" : "s"} sin el cable pasado (−3 c/u)`, -3 * sc);
      p(`${fN(vN(D, "sucios"))} pozo${vN(D, "sucios") === 1 ? "" : "s"} muy sucio${vN(D, "sucios") === 1 ? "" : "s"} (+2 c/u)`, 2 * vN(D, "sucios"));
      p(`telgopor roto en ${fN(vN(D, "telgN"))} (+1 c/u)`, vN(D, "telgN"));
      p(`acometida cavada en ${fN(vN(D, "cavaN"))} (+1 c/u)`, vN(D, "cavaN"));
    } else if (kk === "poste_tablero") {
      if (vE(D, "cablePoste") === "No") p("sin pasar los cables (−3)", -3);
      if (vC(D, "conTablero")) p("subieron el tablero con el poste (+2)", 2);
      if (vC(D, "sucio")) p("pozo muy sucio (+2)", 2);
      if (vC(D, "telg1")) p("telgopor roto (+1)", 1);
      if (vC(D, "cava1")) p("acometida cavada (+1)", 1);
    } else if (kk === "acometida_aerea") {
      p(`${fN(vN(D, "racksN"))} rack${vN(D, "racksN") === 1 ? "" : "s"} con aislador (+1,50 c/u)`, 1.5 * vN(D, "racksN"));
      if (vC(D, "cableAli")) p("pusieron el cable de alimentación (+1)", 1);
    } else if (kk === "armado_tablero" || kk === "conexion_tablero_poste") {
      if (vC(D, "cableAli")) p("pusieron el cable de alimentación (+2)", 2);
    }
    return out;
  }
  // lo que se suma a cant × valor de la tarea (puede ser negativo; la tarea nunca queda debajo de 0)
  function ex(o, k, cant, ptsBase) {
    if (OFF() || !o) return 0;
    const kk = String(k || "").replace(/^m:/, "");
    let base = ptsBase, d = 0;
    if (FIJO[kk] != null && cant > 0) { d += FIJO[kk] - base; base = FIJO[kk]; }
    const x = partes(o, kk, cant).reduce((s, q) => s + q.pts, 0);
    return Math.max(-base, d + x);
  }
  window.__ex210 = function (o, k, cant, ptsBase) { return I(() => ex(o, k, num(cant), num(ptsBase)), 0); };

  // ----------------------------------------------------------------- la oficina: extras + espuma pendiente
  const MANUAL = "m:Espuma de poliuretano pendiente";
  const espumaNo = (o) => vE(datosDe(o, "acometida_aerea"), "espuma") === "No";
  const espumaPasada = (o) => Object.keys(obj(o && o.pasadoA)).some((x) => /espuma/i.test(x)) || !!obj(obj(o && o.campo).espuma210).ts || !!(o && o.espuma210);
  const ESP = {};   // otId → {haciendo, msg}
  function manana(f) {
    const d = new Date(String(f || "").slice(0, 10) + "T12:00:00"); if (isNaN(d)) return "";
    d.setDate(d.getDate() + 1); if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }
  function quienEspuma(o) { const v = obj(datosDe(o, "acometida_aerea").espuma); return v.por ? [v.por] : null; }
  function html(o, k) {
    if (OFF() || crew() || !o) return "";
    const kk = String(k || "").replace(/^m:/, "");
    let s = "";
    const ps = partes(o, kk, num(obj(obj(o.cierre).cantidades)[kk]) || num(obj(o.previsto)[kk]));
    if (FIJO[kk] != null) ps.unshift({ txt: `vale ${FIJO[kk]} por acometida (no por metro)`, pts: 0, info: 1 });
    if (ps.length) s += `<div class="ex210-p">⭐ ${ps.map((q) => esc(q.txt)).join(" · ")}</div>`;
    if (kk === "acometida_aerea" && espumaNo(o)) {
      const st = ESP[o.id] || {}, q = quienEspuma(o);
      if (espumaPasada(o) || st.ok) s += `<div class="ex210-e ok">🧴 Espuma pendiente: ya está en la orden del ${esc(st.fecha || manana(o.fecha))}</div>`;
      else s += `<div class="ex210-e">🧴 No pusieron la espuma de poliuretano. <button type="button" class="btn-primary" data-ex210="espuma" data-o="${esc(o.id)}"${st.haciendo ? " disabled" : ""}>${st.haciendo ? "Creando…" : "Crear la tarea de mañana" + (q ? " con " + esc(q[0]) : "")}</button>${st.msg ? `<div role="status">${esc(st.msg)}</div>` : ""}</div>`;
    }
    return s;
  }
  async function crearEspuma(id) {
    const o = ots().find((x) => String(x.id) === String(id));
    if (!o) return;
    const CV = window.__cierreVoz; if (!CV || !CV.pasarTarea) { ESP[id] = { msg: "No se pudo: falta el cierre de las órdenes." }; return redib(); }
    ESP[id] = { haciendo: true }; redib();
    try {
      const f = manana(o.fecha), ref = await CV.pasarTarea(o, MANUAL, 1, f, quienEspuma(o), {});
      ESP[id] = { ok: true, fecha: f.split("-").reverse().join("/") + (ref && ref.numero ? " · " + ref.numero : "") };
      I(() => window.fbAuditar && window.fbAuditar("espuma_pendiente", `${o.numero || o.id} → ${ref && ref.numero} ${f}`));
    } catch (er) { ESP[id] = { msg: "No se pudo crear: " + (er && er.code === "permission-denied" ? "sin permiso" : "sin conexión, probá de nuevo") }; }
    redib();
  }
  function redib() {
    I(() => window.__ct206 && window.__ct206.pintar && window.__ct206.pintar());
    document.querySelectorAll('[data-ex210="espuma"]').forEach((b) => { const st = ESP[b.dataset.o] || {}; if (st.haciendo) { b.disabled = true; b.textContent = "Creando…"; } else if (st.ok) { const d = b.parentNode; d.className = "ex210-e ok"; d.textContent = "🧴 Espuma pendiente: ya está en la orden del " + st.fecha; } else if (st.msg) { b.disabled = false; let m = b.parentNode.querySelector("[role=status]"); if (!m) { m = document.createElement("div"); m.setAttribute("role", "status"); b.parentNode.appendChild(m); } m.textContent = st.msg; } });
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-ex210="espuma"]'); if (!b || OFF()) return;
    ev.preventDefault(); ev.stopPropagation(); crearEspuma(b.dataset.o);
  }, true);
  // espumas sin pasar (para «Para atender» / el asistente)
  function pendientes() { return ots().filter((o) => o && o.estado !== "Anulada" && espumaNo(o) && !espumaPasada(o) && !(ESP[o.id] || {}).ok); }

  // ----------------------------------------------------------------- el paso a paso de las tareas que cambian
  function ponerPasos() {
    const PS = window.__pasos209; if (!PS || !PS.P) return false;
    const P = PS.P;
    P.armado_tablero = `1. Pedir el material y las herramientas: llave de tubo, abrazaderas y lo que lleve el tablero. Pedir el plano a la oficina.
2. Perforar los prensacables de alimentación.
3. Verificar que la instalación interna esté bien hecha: circuitos internos, auxiliares y conexiones. El que lo arma es responsable de eso.
4. Si no sabés algo, preguntá a la oficina antes de seguir.
5. Poner la calcomanía de peligro y dejar pegado el unifilar del tablero y de la plaza.
6. Probar el tablero y sacar fotos de las pruebas.
7. Si ponés el cable de alimentación, tildalo: suma 2 puntos.
8. Dejarlo en un lugar separado y avisar al responsable.
9. Antes de mandar: plano, prensacables, instalación interna revisada, calcomanía, unifilar, fotos de las pruebas y avisado.`;
    P.conexion_tablero_poste = `1. Con el tablero ya subido al poste.
2. Conectar los cables de los circuitos y la tierra.
3. Conectar el fotocontrol (viene preparado del galpón).
4. Si ponés el cable de alimentación, tildalo: suma 2 puntos.
5. Probar que funcione y hacer el chequeo. El que lo conecta es responsable de eso.
6. Sacar fotos del tablero conectado.
7. Antes de mandar: circuitos, tierra, fotocontrol, prueba y fotos.`;
    P.acometida_aerea = `1. Revisar si los racks con aislador están puestos. Si faltan, ponerlos y anotar cuántos: cada rack con aislador que pongan suma 1,50 puntos.
2. Tender el preensamblado hasta el tablero y anotar la distancia y la ganancia que dejaron.
3. Si ponen el cable de alimentación, tildarlo: suma 1 punto.
4. Poner la espuma de poliuretano. Si no se puede, explicar por qué: queda pendiente y la oficina la pasa al día siguiente con la misma persona.
5. Sacar fotos de la acometida.
6. Vale 9 puntos por acometida.
7. Antes de mandar: racks, preensamblado, distancia, ganancia, espuma y fotos.`;
    return true;
  }

  // ----------------------------------------------------------------- tarjeta de puntos (Producción › Cuánto vale cada tarea)
  const vale = (k) => I(() => window.__auditPuntos.vigente(k), null);
  const cat = () => I(() => (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []), []) || [];
  const lab = (k) => I(() => (cat().find((t) => t.id === k) || {}).label, "") || ({ inspeccion_interna: "Inspección interna" })[k] || k;
  const pendPts = () => Object.keys(PTS).filter((k) => { const v = vale(k); return v != null && Math.abs(v - PTS[k]) > 1e-9; });
  const ptS = { conf: false, msg: "", haciendo: false };
  function tarjeta() {
    const pb = document.getElementById("prodPanelBaremo"), top = document.getElementById("v190Top");
    let el = document.getElementById("pt210");
    const AP = window.__auditPuntos, ok = !OFF() && AP && AP.puedeBaremo && AP.puedeBaremo() && pb;
    const pend = ok ? pendPts() : [];
    if (!ok || (!pend.length && !ptS.msg)) { el && el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "pt210"; el.className = "card pt209 no-print"; }
    if (pb.firstElementChild !== el) pb.insertBefore(el, pb.firstChild);   // arriba de todo (antes de «Crear tarea»)
    let h = `<div class="pt209-t">🏷 Puntos nuevos de las tareas (lo que pediste el 09/12)</div>`;
    if (pend.length) {
      h += `<div class="pt209-s">Cambian estas ${pend.length}. La acometida vale 9 por acometida (sola, sin tocar acá) y los extras (racks, cable, pozo sucio, telgopor, sin cable) se suman con lo que tildan.</div><ul class="pt209-l">${pend.map((k) => `<li>${esc(lab(k))}: <s>${fN(vale(k))}</s> → <b>${fN(PTS[k])}</b></li>`).join("")}</ul>`;
      h += ptS.conf ? `<div class="pt209-q">¿Seguro? Vale desde ahora: las órdenes ya cerradas quedan como están.</div><div class="pt209-a"><button type="button" class="btn-primary" data-pt210="si"${ptS.haciendo ? " disabled" : ""}>${ptS.haciendo ? "Guardando…" : "Sí, poner los puntos"}</button><button type="button" class="btn-ghost" data-pt210="no">Cancelar</button></div>` : `<div class="pt209-a"><button type="button" class="btn-primary" data-pt210="poner">Poner los puntos nuevos</button></div>`;
    }
    if (ptS.msg) h += `<div class="pt209-m" role="status">${esc(ptS.msg)}</div>`;
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  async function poner() {
    const AP = window.__auditPuntos; if (!AP) return;
    ptS.haciendo = true; tarjeta(); const out = []; let ok = 0;
    for (const k of pendPts()) {
      const P = AP.planValor(k, PTS[k], "Ángel 09/12/2026: puntos nuevos de las tareas (paso a paso)");
      if (P.err) { out.push(P.err); continue; }
      const r = await AP.aplicarValor(P); if (r.ok) ok++; else out.push(r.err);
    }
    ptS.haciendo = false; ptS.conf = false; ptS.msg = (ok ? `✅ ${ok} tareas con los puntos nuevos` : "") + (out.length ? (ok ? " · " : "") + out.join(" · ") : ""); tarjeta();
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest("[data-pt210]"); if (!b) return;
    ev.preventDefault(); const a = b.dataset.pt210;
    if (a === "poner") { ptS.conf = true; ptS.msg = ""; } else if (a === "no") ptS.conf = false; else if (a === "si") return poner();
    tarjeta();
  });

  let listo = false;
  function tic() { if (OFF()) return; if (!listo) listo = ponerListas() && ponerPasos() && (I(() => window.__pasos209.aplicar(), 0), true); const pb = document.getElementById("prodPanelBaremo"); if (pb && pb.offsetParent) tarjeta(); }
  tic(); document.addEventListener("DOMContentLoaded", tic); setTimeout(tic, 0); setInterval(tic, 1500);
  window.__ex210 = Object.assign(window.__ex210, { PTS, FIJO, partes, ex, html, crearEspuma, pendientes, tarjeta, poner, pendPts, manana, MANUAL });
})();
