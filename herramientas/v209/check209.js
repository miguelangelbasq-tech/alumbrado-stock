// v209 · «Checklist» de cada tarea en Mis tareas (Ángel 09/12/2026: «cuando están llenando la OT, como checklist y cosas
// así, que sea fácil para ellos pero a la vez preciso»). Las casillas salen del «Paso a paso de cada tarea» (las de
// «Antes de mandar» y las fotos obligatorias). Un toque = tildada; algunas piden un número (racks, metros, la medición)
// y otras elegir quién (destapó la columna, sacó el telgopor, llevó los vínculos). Se guardan en la orden
// (campo.check209.<tarea>), de cualquiera de la cuadrilla de esa orden: lo que tilda uno lo ve el otro.
// Al tocar «Listo, mandar» con algo sin tildar: «Te falta: …» → anotá qué falta (queda como nota de faltante v208 y la
// oficina lo ve al cerrar) o «Voy a completarlo». La oficina lo ve en «Cerrar por tarea» (v206) y en el «📸 Avance».
// No cambia puntos (lo que el documento dice de sumar o restar está «a confirmar»). Bandera __v209No = como la v208.
(function () {
  "use strict";
  if (window.__ch209) return;
  const OFF = () => !!window.__v209No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const g = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const TK = (t) => String(t || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const obj = (x) => (x && typeof x == "object" && !Array.isArray(x) ? x : {});
  const arr = (x) => (Array.isArray(x) ? x : []);
  const yo = () => I(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}, {}) || {};
  const crew = () => ["cuadrilla", "operario"].indexOf(String(yo().rol || "")) >= 0;
  const miNombre = () => I(() => window.__mtAPI.persona(), "") || String(yo().persona || yo().nombre || "");
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" ? ordenesTrabajo : window.ordenesTrabajo) || [], []);
  const cerrada = (o) => !!(o && (o.estado === "Terminada" || o.estado === "Anulada" || (o.cierre && o.cierre.cerradoTs)));
  const envDe = (o, k) => I(() => window.__envioTarea && window.__envioTarea.envDe ? window.__envioTarea.envDe(o, k) : null, null);
  const labelK = (k) => I(() => { const a = (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : []).find((x) => x.id === k); return a ? a.label : ""; }, "") || String(k || "").replace(/^m:/, "");
  const hora = (ts) => I(() => { const d = new Date(+ts); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }, "");

  // ----------------------------------------------------------------- las casillas (del documento)
  // t: c = casilla (de entrada obligatoria; op:1 = no hace falta), n = número, e = elegir una opción
  const c = (id, tx, x) => Object.assign({ t: "c", id, tx }, x || {});
  const n = (id, tx, un, x) => Object.assign({ t: "n", id, tx, un }, x || {});
  const e = (id, tx, op) => ({ t: "e", id, tx, op });
  const COL = "Tildá cuando esté hecho en todas tus columnas de hoy.";
  const L = {};
  L.armado_luminaria = { nota: "Por cada luminaria que armás.", it: [c("prueba0", "La probé antes de tocarla (con foto)"), c("prensa", "Prensacable de 3/4 puesto y firme (con foto)"), c("cable", "Cable 3×1,5 al largo de la columna (5 m para 7 m · 7,5 m para 10 m)"), c("prueba1", "La probé al final y funciona (con foto)"), c("nombre", "Le puse mi nombre con cinta"), c("guardada", "Quedó guardada donde no se daña")] };
  L.armado_vinculo = { nota: "Por cada vínculo que armás.", it: [c("centrado", "Vínculo centrado"), c("perfor", "Perforado sin dañar el cable, con bulones pasantes"), c("soldado", "Soldado"), c("probadas", "Luminarias probadas después de soldar (con foto)"), c("nombre", "Le puse mi nombre con cinta"), c("seguro", "Quedó en un lugar seguro")] };
  L.replanteo = { it: [c("impreso", "Llevé el plano y el checklist de la plaza"), c("tablero", "Tablero ubicado y marcado"), c("columnas", "Todas las columnas marcadas en el piso"), c("vanos", "Cada vano medido: queda igual o el cambio anotado"), c("repaso", "Cambios repasados con Municipalidad y EPEC"), e("cambios", "¿Hubo cambios contra el plano?", ["No, queda igual", "Sí, están anotados"])] };
  L.excavacion = { nota: COL, it: [c("vallado", "Área vallada antes de empezar"), c("medidas", "Medidas del tipo constructivo (foto con la cinta)"), c("acom", "Caño de acometida puesto (con foto)"), c("desag", "Caño de desagüe puesto (con foto)")] };
  L.hormigonado = { nota: COL, it: [c("vallado", "Sigue vallado"), c("revis", "Revisé medidas y caños antes de hormigonar"), c("tipo", "Hormigonado según el tipo constructivo"), c("tabla", "Tapado con tabla que deje respirar (con foto)")] };
  L.zanjeo = { it: [c("vallado", "Área vallada (con foto)"), c("prof", "Profundidad según la app en cada tramo"), c("metros", "Anoté los metros de cada vano con sus ganancias"), n("m", "Metros zanjeados hoy", "m", { opc: 1 })] };
  const IZ = [c("carga", "Foto de la carga en el galpón"), e("telgopor", "¿Quién sacó el telgopor de la acometida?", ["Nosotros", "Civil", "No hacía falta"]), e("destapo", "¿Quién destapó la columna para pasar el cable?", ["Nosotros", "Otro", "No estaba tapada"]), c("izada", "Izada con la grúa (poste: con la profundidad del tipo)"), c("cable", "Cable pasado y subido (con foto)"), c("jabalina", "Jabalina puesta (con foto)"), c("vinculo", "Vínculo puesto"), c("aplomar", "Lista para aplomar"), c("tablerito", "Tablerito conectado"), c("limpio", "Lugar limpio (con foto)"), c("sucio", "El pozo estaba muy sucio y lo limpiamos", { opc: 1 })];
  L.montaje_prfv = { nota: COL + " Sin jabalina, cables o vínculo no se cierra.", it: IZ };
  L.poste_tablero = { it: [c("izado", "Poste izado con la profundidad del tipo constructivo"), e("telgopor", "¿Quién sacó el telgopor de la acometida?", ["Nosotros", "Civil", "No hacía falta"]), c("cable", "Cables pasados"), c("limpio", "Lugar limpio (con foto)"), c("conTablero", "El tablero se subió junto con el poste", { opc: 1 }), c("sucio", "El pozo estaba muy sucio y lo limpiamos", { opc: 1 })] };
  L.conexionado_tablerito = { nota: COL, it: [c("estado", "Tablerito en buen estado"), c("chicote", "Chicote 4×4 de 1 m conectado"), c("fases", "Fases según el plano"), c("bajada", "Cables de bajada y de subida conectados"), c("ident", "Identificadores de fase en todos"), c("tiff", "Ordenado con tiff"), c("lum", "Luminarias verificadas"), c("fotos", "Fotos de los dos lados")] };
  L.montaje_vinculo = { nota: COL + " Si no queda aplomado, se restan los puntos.", it: [c("cables", "Controlé los cables antes de cargar"), e("llevo", "¿Quién llevó los vínculos?", ["Los llevé yo", "Me los llevaron"]), c("dir", "Dirección según el plano"), c("prision", "Prisioneros ajustados con la criquet"), c("aplomo", "Quedó aplomado (con foto)")] };
  L.pat = { nota: COL, it: [c("jab", "Jabalina clavada"), c("cmc7", "Toma cable CMC7 prensado (con foto)"), c("verde", "Verde-amarillo pasado y subido (con foto)"), n("med", "Medición de la puesta a tierra", "Ω")] };
  L.colocacion_tablero = { it: [c("abraz", "Abrazadera para el rack"), c("rack", "Rack aislador"), c("escal", "Apoya escalera"), c("tablero", "Tablero subido y fijado (con foto)")] };
  L.acometida_aerea = { it: [c("racks", "Racks con aislador revisados"), n("racksN", "Racks que pusimos (0 si estaban)", "racks"), c("pre", "Preensamblado tendido hasta el tablero"), n("dist", "Distancia del preensamblado", "m"), n("gan", "Ganancia que dejamos", "m"), c("foto", "Fotos de la acometida")] };
  const INSP = [c("luces", "Todas las luces encienden"), c("foto", "Fotocontrol probado"), c("tablero", "Tablero revisado (estado y conexiones)"), c("aplomo", "Columnas aplomadas"), c("vinc", "Vínculos con la dirección del plano"), c("plano", "Todo según el plano"), c("mat", "Materiales correctos"), c("med", "Mediciones cargadas (columnas y tablero)"), c("plaza", "Plaza en condiciones (piso, zanjas, veredas)"), c("fotos", "Fotos de todas las columnas, el tablero y las tareas"), e("raro", "¿Encontraste algo mal o raro?", ["No, todo bien", "Sí, con foto y anotado"])];
  L.inspeccion_interna = { nota: "Si algo está mal y no lo ven, después se restan los puntos.", it: INSP };
  L.inspeccion = { nota: "Si algo está mal y no lo ven, después se restan los puntos.", it: INSP };
  const lista = (k) => (OFF() ? null : L[String(k || "").replace(/^m:/, "")] || null);

  // ----------------------------------------------------------------- estado
  const LOC = {};       // lo tocado en este celu (se ve al toque)
  const PANEL = {};     // «Te falta…» abierto
  const PASA = {};      // «Mandar igual» ya anotado
  const TX = {};
  const key = (o, k) => (o && o.id) + "|" + k;
  function datos(o, k) {
    const base = obj(obj(obj(o && o.campo).check209)[TK(k)]);
    const l = obj(LOC[key(o, k)]);
    return { it: Object.assign({}, obj(base.it), obj(l.it)), falta: l.falta || base.falta || null };
  }
  const val = (D, it) => obj(D.it[it.id]);
  const hecho = (D, it) => { const v = val(D, it); return it.t === "c" ? v.s === 1 : it.t === "n" ? v.v != null && v.v !== "" && isFinite(+v.v) : !!v.v; };
  function faltan(o, k) { const Li = lista(k); if (!Li) return []; const D = datos(o, k); return Li.it.filter((it) => !it.opc && !hecho(D, it)); }
  function cuenta(o, k) { const Li = lista(k); if (!Li) return null; const D = datos(o, k), req = Li.it.filter((it) => !it.opc); return { hechas: req.filter((it) => hecho(D, it)).length, de: req.length, D, Li }; }
  function guardar(o, k, id, v) {
    const kk = key(o, k); LOC[kk] = LOC[kk] || { it: {} }; LOC[kk].it = LOC[kk].it || {};
    const w = Object.assign({}, v, { por: miNombre(), ts: Date.now() }); LOC[kk].it[id] = w;
    I(() => window.__mtAPI.guardar(o, { ["campo.check209." + TK(k) + ".it." + id]: w }));
    I(() => { o.campo = o.campo || {}; const cc = (o.campo.check209 = o.campo.check209 || {}); const t = (cc[TK(k)] = cc[TK(k)] || {}); t.it = Object.assign({}, t.it, { [id]: w }); });
  }
  const otDe = (id) => ots().find((x) => String(x.id) === String(id)) || null;
  const redib = () => I(() => window.__mtAPI.redibujar());

  // ----------------------------------------------------------------- la tarjeta (cuadrilla)
  function itemHtml(it, D, soloVer) {
    const v = val(D, it), ok = hecho(D, it), dis = soloVer ? " disabled" : "";
    if (it.t === "c") return `<button type="button" class="c9-it${ok ? " ok" : ""}${it.opc ? " op" : ""}" data-c9t="${esc(it.id)}" aria-pressed="${ok}"${dis}><span class="c9-bx">${ok ? "✓" : ""}</span><span class="c9-tx">${esc(it.tx)}${it.opc ? ' <i>(si pasó)</i>' : ""}</span></button>`;
    if (it.t === "n") return `<div class="c9-it c9-n${ok ? " ok" : ""}"><span class="c9-bx">${ok ? "✓" : ""}</span><label class="c9-tx">${esc(it.tx)}${it.opc ? ' <i>(si querés)</i>' : ""}<span class="c9-nv"><input type="number" inputmode="decimal" step="any" min="0" data-c9n="${esc(it.id)}" value="${v.v != null ? esc(v.v) : ""}" aria-label="${esc(it.tx)}"${dis}><b>${esc(it.un || "")}</b></span></label></div>`;
    return `<div class="c9-it c9-e${ok ? " ok" : ""}"><span class="c9-bx">${ok ? "✓" : ""}</span><div class="c9-tx">${esc(it.tx)}<div class="c9-ops">${it.op.map((x) => `<button type="button" class="c9-op${v.v === x ? " on" : ""}" data-c9e="${esc(it.id)}" data-c9v="${esc(x)}" aria-pressed="${v.v === x}"${dis}>${esc(x)}</button>`).join("")}</div></div></div>`;
  }
  function bloque(o, m) {
    if (OFF() || !o || !m) return "";
    const Li = lista(m.k); if (!Li) return "";
    const C = cuenta(o, m.k), kk = key(o, m.k), env = envDe(o, m.k), soloVer = !!(env || cerrada(o));
    const todo = C.hechas === C.de;
    let s = `<div class="c9 no-print${todo ? " c9-todo" : ""}" data-c9o="${esc(o.id)}" data-c9k="${esc(m.k)}"><div class="c9-cab"><b>☑ Antes de mandar</b><span class="c9-cnt${todo ? " ok" : ""}">${C.hechas} de ${C.de}</span></div>`;
    if (Li.nota && !soloVer) s += `<div class="c9-nota">${esc(Li.nota)}</div>`;
    s += `<div class="c9-lis">${Li.it.map((it) => itemHtml(it, C.D, soloVer)).join("")}</div>`;
    if (C.D.falta && C.D.falta.txt) s += `<div class="c9-fa">📝 Faltó: ${esc(C.D.falta.txt)}</div>`;
    if (PANEL[kk] && !soloVer) {
      const f = faltan(o, m.k);
      s += `<div class="c9-pan" role="status"><b>⚠ Te falta tildar:</b><ul>${f.map((it) => `<li>${esc(it.tx)}</li>`).join("")}</ul>`;
      s += `<div class="c9-pq">Si de verdad quedó sin hacer, anotá qué falta y por qué. La oficina lo ve al cerrar.</div><textarea data-c9f rows="2" maxlength="300" placeholder="Ej.: falta la jabalina de la Col 4, no había">${esc(TX[kk] || "")}</textarea>`;
      s += `<div class="c9-acc"><button type="button" class="btn-ghost" data-c9="volver">Voy a completarlo</button><button type="button" class="btn-primary" data-c9="igual"${String(TX[kk] || "").trim().length >= 3 ? "" : " disabled"}>Mandar igual con esta nota</button></div></div>`;
    }
    return s + `</div>`;
  }
  const MIOS = typeof WeakSet != "undefined" ? new WeakSet() : null; let dentro = 0;
  // va por afuera de la tarjeta A (v203): si otro módulo envuelve después, se vuelve a envolver (sin repetir el bloque)
  function meter(blq, h) {
    if (!blq) return h || "";
    const i = String(h || "").indexOf('<button type="button" class="btn-primary a3-listo"');
    return i >= 0 ? h.slice(0, i) + blq + h.slice(i) : blq + (h || "");
  }
  function envolver(nombre) {
    const o0 = window[nombre]; if (typeof o0 != "function" || (MIOS && MIOS.has(o0)) || (!MIOS && o0.__c209)) return;
    const f = function (t, a) {
      if (dentro) return o0.apply(this, arguments);
      dentro++; let h; try { h = o0.apply(this, arguments); } finally { dentro--; }
      return OFF() || !t || !a ? h : meter(bloque(t, a), h);
    };
    window.__heredar && window.__heredar(f, o0); f.__c209 = 1; MIOS && MIOS.add(f); window[nombre] = f;
  }
  function enganchar() { envolver("mtFotosLista"); envolver("mtTomasHtml"); envolverOficina(); }

  // ----------------------------------------------------------------- toques
  const boxDe = (el) => el && el.closest && el.closest("#mtApp .c9[data-c9o]");
  document.addEventListener("click", (ev) => {
    if (OFF()) return;
    const t = ev.target, b = boxDe(t); if (!b) return;
    const o = otDe(b.dataset.c9o), k = b.dataset.c9k; if (!o) return;
    const kk = key(o, k), D = datos(o, k);
    const tc = t.closest("[data-c9t]");
    if (tc && !tc.disabled) { ev.preventDefault(); const id = tc.dataset.c9t; guardar(o, k, id, { s: obj(D.it[id]).s === 1 ? 0 : 1 }); if (PANEL[kk] && !faltan(o, k).length) PANEL[kk] = false; return redib(); }
    const te = t.closest("[data-c9e]");
    if (te && !te.disabled) { ev.preventDefault(); guardar(o, k, te.dataset.c9e, { v: te.dataset.c9v }); if (PANEL[kk] && !faltan(o, k).length) PANEL[kk] = false; return redib(); }
    const a = t.closest("[data-c9]"); if (!a) return;
    ev.preventDefault();
    if (a.dataset.c9 === "volver") { PANEL[kk] = false; return redib(); }
    if (a.dataset.c9 === "igual") return igual(o, k);
  });
  document.addEventListener("change", (ev) => {
    const t = ev.target; if (OFF() || !t || !t.dataset || t.dataset.c9n == null) return;
    const b = boxDe(t), o = b && otDe(b.dataset.c9o); if (!o) return;
    const v = String(t.value).trim().replace(",", ".");
    guardar(o, b.dataset.c9k, t.dataset.c9n, { v: v === "" || !isFinite(+v) ? null : +v });
    if (PANEL[key(o, b.dataset.c9k)] && !faltan(o, b.dataset.c9k).length) PANEL[key(o, b.dataset.c9k)] = false;
    redib();
  });
  document.addEventListener("input", (ev) => {
    const t = ev.target; if (OFF() || !t || !t.dataset || t.dataset.c9f == null) return;
    const b = boxDe(t), o = b && otDe(b.dataset.c9o); if (!o) return;
    TX[key(o, b.dataset.c9k)] = t.value;
    const bt = b.querySelector('[data-c9="igual"]'); bt && (bt.disabled = String(t.value).trim().length < 3);
  });
  // «Listo, mandar» / «Listo, enviar esta tarea» con algo sin tildar → el panel
  window.addEventListener("click", (ev) => {
    if (OFF()) return;
    const t = ev.target, bt = t && t.closest && t.closest('#mtApp [data-a3="listo"], #mtApp [data-et="si"]'); if (!bt) return;
    const card = bt.closest(".mt-tarea"), b = card && card.querySelector(".c9[data-c9o]"); if (!b) return;
    const o = otDe(b.dataset.c9o), k = b.dataset.c9k; if (!o) return;
    const kk = key(o, k);
    if (PASA[kk] || !faltan(o, k).length) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    PANEL[kk] = true; PASA[kk + "|sel"] = bt.matches('[data-a3="listo"]') ? '[data-a3="listo"]' : '[data-et="si"]';
    redib();
    setTimeout(() => { const p = document.querySelector('#mtApp .c9[data-c9k="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"] .c9-pan'); p && p.scrollIntoView && p.scrollIntoView({ block: "center" }); const ta = p && p.querySelector("textarea"); ta && ta.focus(); }, 60);
  }, true);
  function igual(o, k) {
    const kk = key(o, k), txt = String(TX[kk] || "").trim(); if (txt.length < 3) return;
    const fl = faltan(o, k), nom = miNombre(), ts = Date.now();
    const falta = { txt: txt.slice(0, 300), faltan: fl.map((it) => it.id), faltanTx: fl.map((it) => it.tx), por: nom, ts };
    const id = "f" + ts.toString(36) + Math.random().toString(36).slice(2, 5);
    const fa = { id, texto: (txt + (fl.length ? " (sin tildar: " + fl.map((it) => it.tx).join(", ") + ")" : "")).slice(0, 300), k, tarea: labelK(k), por: nom, porClave: g(nom), ts, check209: true };
    LOC[kk] = LOC[kk] || { it: {} }; LOC[kk].falta = falta;
    I(() => window.__mtAPI.guardar(o, { ["campo.check209." + TK(k) + ".falta"]: falta, ["campo.faltantes." + id]: fa }));
    I(() => { o.campo = o.campo || {}; o.campo.faltantes = Object.assign({}, o.campo.faltantes || {}, { [id]: fa }); });
    I(() => sessionStorage.setItem("ema.fa208." + o.id + "|" + k, "1"));   // ya anotó: la v208 no vuelve a preguntar «¿Faltó algo?»
    PASA[kk] = 1; PANEL[kk] = false;
    const sel = PASA[kk + "|sel"] || '[data-a3="listo"]';
    redib();
    setTimeout(() => { const card = document.querySelector('#mtApp .mt-tarea[data-k="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]'); const x = card && (card.querySelector(sel) || card.querySelector('[data-a3="listo"]') || card.querySelector('[data-et="si"]')); x && x.click(); }, 120);
  }

  // ----------------------------------------------------------------- la oficina
  function resumen(o, k) {
    const C = cuenta(o, k); if (!C) return null;
    const algo = Object.keys(C.D.it).length || C.D.falta; if (!algo) return { C, vacio: true };
    return { C, f: C.Li.it.filter((it) => !it.opc && !hecho(C.D, it)), extra: C.Li.it.filter((it) => it.t !== "c" || it.opc).filter((it) => hecho(C.D, it)) };
  }
  function valTxt(it, D) { const v = val(D, it); return it.t === "n" ? String(v.v).replace(".", ",") + " " + (it.un || "") : it.t === "e" ? v.v : "sí"; }
  function oficinaHtml(o, k) {
    if (OFF() || crew()) return "";
    const R = resumen(o, k); if (!R) return "";
    if (R.vacio) return `<div class="c9-of c9-of-v">☑ Checklist: la cuadrilla no tildó nada</div>`;
    const ok = !R.f.length;
    let s = `<div class="c9-of${ok ? " ok" : " mal"}"><b>☑ ${R.C.hechas} de ${R.C.de}</b>${ok ? " · todo tildado" : " · sin tildar: " + esc(R.f.map((it) => it.tx).join(" · "))}`;
    if (R.extra.length) s += `<div class="c9-of-x">${R.extra.map((it) => `${esc(it.tx.replace(/\s*\(.*\)$/, ""))}: <b>${esc(valTxt(it, R.C.D))}</b>`).join(" · ")}</div>`;
    if (R.C.D.falta) s += `<div class="c9-of-fa">📝 ${esc(R.C.D.falta.por || "")} ${esc(hora(R.C.D.falta.ts))}: «${esc(R.C.D.falta.txt)}»</div>`;
    return s + `</div>`;
  }
  function envolverOficina() {
    const g0 = window.__cdOficinaHtml; if (typeof g0 != "function" || g0.__c209) return;
    const f = function (o) {
      const h = g0.apply(this, arguments) || "";
      if (OFF() || !o) return h;
      const t = arr(o.actividades).filter((k) => lista(k)).map((k) => { const x = oficinaHtml(o, k); return x ? `<div class="c9-ofl"><span>${esc(labelK(k))}</span>${x}</div>` : ""; }).join("");
      return t ? h + `<div class="c9-ofb"><div class="c9-oft">☑ Checklist de la cuadrilla</div>${t}</div>` : h;
    };
    window.__heredar && window.__heredar(f, g0); f.__c209 = 1; window.__cdOficinaHtml = f;
  }

  enganchar(); setTimeout(enganchar, 0); document.addEventListener("DOMContentLoaded", enganchar); setTimeout(enganchar, 3000); setTimeout(enganchar, 9000);
  window.__ch209 = { L, lista, datos, faltan, cuenta, bloque, oficinaHtml, resumen, guardar, igual, estado: () => ({ LOC, PANEL, PASA }) };
})();
