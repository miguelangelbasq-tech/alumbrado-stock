(function () {
  "use strict";
  // v191 · Fotos con nombre libre (Ángel 06/12/2026: «que saquen la cantidad de fotos que quieran… sí o sí tiene que tener fotos
  // cada tarea, pero no fotos especificadas con nombres… que puedan editar el nombre rápido y fácil (T1 · C2 · Col 4 o lo que sea,
  // "Cambio VPN tablero")… la fotografía tiene que ser rápida… la opción de agregar fotos ya sacadas con el logo… a mí y a la
  // oficina en la cámara no me sale para escribir el nombre… detectar los nombres que escriben que son iguales… prolijo»).
  //  · reconocer(texto, obra): «col 4», «columna4», «c4», «T1 C1 Col 4», «t1-c1-col4», «tablero», «tab T1», «tablerito col 4»,
  //    «pat», «puesta a tierra T1», «acometida», «zanja»… → {cat, num (el nombre del plano), detalle, conf}. Nada inventado: si la
  //    obra tiene plano y la columna no está, no se reconoce.
  //  · Cámara de la app (la de la barra / oficina, Modo obra y la C): barra «Nombre de la foto · ✎ Escribir» + ‹ › + nombres
  //    rápidos + «🖼 Galería» (reemplaza a la vista la fila de la v164 y los botones de la v172; el dato sale igual: cat, num, k).
  //    El nombre elegido sigue para las fotos siguientes (por obra, 30 min). Sin relojitos: se pinta con lo que pasa.
  //  · Hoja «Nombre de la foto» (#nmOv): campo libre, «Del plano», «Los últimos que usaste», lo que entiende la app en vivo.
  //  · «🖼 Galería»: fotos ya sacadas → «Nombre para todas» + ✎ por foto → el sello de siempre (logo, obra, nombre, fecha y lugar
  //    del EXIF si los tiene, quién las agrega) por guardarFotoObra (bandeja v149b: no se pierden sin señal).
  //  · Cada tarea pide al menos 1 foto: «📷 Fotos de la tarea ✓ N fotos» con Sacar / Galería; la lista de antes queda como
  //    «📘 Qué conviene sacar (ayuda, no obliga)». Al mandar solo avisa con 0 fotos.
  //  · Visor: «✎ Nombre» → la misma hoja → __moverFoto.mover (v152: permisos, historial y auditoría).
  //  · Legajo › Fotos: Por columna · Por tarea · Por día (fotos viejas agrupadas con reconocer al mostrar, sin escribir la base);
  //    las de nombre que no se reconoce, en naranja con «Tocala para decir qué columna es».
  // Apagado con __v191No (todo como la v190).
  if (window.__nom191) return;
  const off = () => !!window.__v191No;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[a]);
  const nk = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const Lk = (s) => String(s || "").replace(/[~*\/\[\].`]/g, "_").slice(0, 120) || "_";
  const obj = (x) => (x && typeof x == "object" && !Array.isArray(x) ? x : {});
  const arr = (x) => (Array.isArray(x) ? x : []);
  const intentar = (fn, def) => { try { return fn(); } catch (e) { return def; } };
  const ots = () => intentar(() => (Array.isArray(ordenesTrabajo) ? ordenesTrabajo : []), []);
  const otDe = (id) => (id ? ots().find((o) => o && o.id === id) || null : null);
  const obras = () => intentar(() => arr(avanceObras), []).concat(arr(window.avanceObrasOcultas));
  const obraDe = (id) => (id ? obras().find((o) => o && String(o.id) === String(id)) || null : null);
  const yo = () => intentar(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const esCrew = () => /^(cuadrilla|operario)$/.test(rol()) || intentar(() => !!(window.__cuadrilla && window.__cuadrilla.esCrew && window.__cuadrilla.esCrew()), false);
  const oficina = () => intentar(() => !!(window.__moverFoto && window.__moverFoto.oficina && window.__moverFoto.oficina()), false) || /^(admin|oficina)$/.test(rol());
  const per = () => intentar(() => (window.__mtAPI && window.__mtAPI.persona()) || "", "") || yo().persona || yo().nombre || yo().usuario || "";
  const cerrada = (o) => !!(o && (o.estado === "Terminada" || o.estado === "Anulada" || (o.cierre && o.cierre.cerradoTs)));
  const cssEsc = (s) => (window.CSS && CSS.escape ? CSS.escape(String(s)) : String(s).replace(/["\\]/g, "\\$&"));
  const catTxt = (c) => intentar(() => window.catFotoTxt(c), c || "Otra");
  const nomObra = (o) => intentar(() => (window.__fmtNombre ? window.__fmtNombre.obra(o.nombre || o.plazaNombre || "") : String(o.nombre || o.plazaNombre || "").toUpperCase()), "");
  if (!off()) intentar(() => document.documentElement.classList.add("v191"));

  // ==================================================================================== reconocer
  const KREC = "ema.foto.otros";
  const recientes = () => intentar(() => JSON.parse(localStorage.getItem(KREC) || "[]") || [], []).filter((x) => typeof x == "string" && x.trim()).slice(0, 8);
  const recordar = (t) => { t = String(t || "").trim().slice(0, 60); if (!t) return; const l = [t].concat(recientes().filter((x) => nk(x) !== nk(t))).slice(0, 8); try { localStorage.setItem(KREC, JSON.stringify(l)); } catch (e) { } };
  const planoDe = (obraId) => intentar(() => arr((window.puntosDeObra(obraId) || {}).lista).map(String), []);
  const partes = (n) => intentar(() => window.flPartes(n), null);
  const STOP = { de: 1, del: 1, la: 1, el: 1, los: 1, las: 1, en: 1, foto: 1, fotos: 1, nro: 1, numero: 1, n: 1, y: 1, a: 1, al: 1, con: 1 };
  const PIDE = { columna: 1, caja: 1, luminaria: 1, pat: 1 };
  const CAP = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  function reconocer(txt, obraId, op) {
    op = op || {};
    const orig = String(txt || "").replace(/\s+/g, " ").trim().slice(0, 60);
    const r = { txt: orig, cat: op.catDef || "otra", num: orig, nombre: orig, detalle: "", conf: 0, col: 0, t: 0, c: 0, plano: false, noExiste: "" };
    if (!orig) return r;
    let s = " " + nk(orig).replace(/[·\-–—_.,;:\/#()°º"'«»]+/g, " ").replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2").replace(/\s+/g, " ").trim() + " ";
    const cut = (re) => { const m = s.match(re); if (m) s = s.replace(m[0], " "); return m; };
    let cat = "";
    const hayTab = / (tableros?|gabinete) /.test(s);
    if (cut(/ (tableritos?|cajas?|borneras?|tabaqueras?) /) || (!hayTab && cut(/ (bpn|vpn) /))) cat = "caja";
    else if (cut(/ (puesta a tierra|pat|jabalinas?|dispersor) /)) cat = "pat";
    else if (cut(/ (luminarias?|artefactos?|led|farolas?) /)) cat = "luminaria";
    else if (cut(/ (acometidas?|conexion) /)) cat = "conexion";
    else if (cut(/ (zanjas?|zanjeo|tendido) /)) cat = "zanja";
    let esTab = false;
    if (!cat && / (tableros?|tab|gabinete) /.test(s)) { esTab = true; cut(/ (tableros?|tab|gabinete) /); }
    let t = 0, c = 0, col = 0;
    let m = cut(/ (?:t|tablero|tab) (\d{1,2}) /); if (m) t = +m[1];
    if (esTab && !t) { m = cut(/ (?:n )?(\d{1,2}) /); if (m) t = +m[1]; }
    m = cut(/ (?:columnas?|col|cl|poste) (\d{1,3}) /); if (m) col = +m[1];
    const cs = []; while ((m = cut(/ (?:circuito|circ|c) (\d{1,3}) /))) cs.push(+m[1]);
    if (col) c = cs[0] || 0; else if (cs.length >= 2) { c = cs[0]; col = cs[1]; } else if (cs.length === 1) col = cs[0];
    if (!col && !esTab && (op.porColumna || PIDE[cat])) { m = cut(/ (?:la |el |n )?(\d{1,3}) /); if (m) col = +m[1]; }
    // lo que sobra: el detalle (con las letras de lo que escribió)
    const sobra = s.split(" ").filter((w) => w && !STOP[w] && !/^(columnas?|col|circuito|tableros?|tab)$/.test(w));
    const ow = orig.split(/[\s·\-–—_.,;:\/#()°º"'«»]+/).filter(Boolean), usada = {};
    const det = sobra.map((w) => { const i = ow.findIndex((x, j) => !usada[j] && nk(x) === w); if (i >= 0) { usada[i] = 1; return ow[i]; } return w; }).join(" ").trim();
    r.detalle = det; r.t = t; r.c = c; r.col = col;
    const lista = op.lista || planoDe(obraId);
    if (col) {
      const L = lista.map((n) => ({ n, p: partes(n) })).filter((x) => x.p && x.p.col === col && (!t || !x.p.t || x.p.t === t) && (!c || !x.p.c || x.p.c === c));
      if (lista.length && !L.length) { r.noExiste = "Col " + col + " no está en el plano de esta obra"; r.cat = cat || r.cat; return r; }
      r.num = L.length ? L[0].n : "Col " + col; r.plano = !!L.length;
      r.cat = cat === "caja" || cat === "luminaria" || cat === "pat" ? cat : "columna";
      r.conf = !lista.length || L.length === 1 ? 1 : 0.8;
    } else if (esTab || (cat === "" && t && !sobra.length)) {
      const ts = {}; lista.forEach((n) => { const p = partes(n); if (p && p.t) ts[p.t] = 1; });
      const tt = t || (Object.keys(ts).length === 1 ? +Object.keys(ts)[0] : 0);
      r.cat = "tablero"; r.num = "Tablero" + (tt ? " T" + tt : ""); r.conf = 1;
    } else if (cat === "pat") { r.cat = "pat"; r.num = "PAT" + (t ? " T" + t : ""); r.conf = 1; }
    else if (cat === "caja") { r.cat = "caja"; r.num = "Tablerito"; r.conf = 0.6; }
    else if (cat === "conexion") { r.cat = "conexion"; r.num = "Acometida"; r.conf = 1; }
    else if (cat === "zanja") { r.cat = "zanja"; r.num = "Zanja"; r.conf = 1; }
    else if (cat === "luminaria") { r.cat = "luminaria"; r.num = "Luminaria"; r.conf = 0.6; }
    else return r;   // no se reconoce: va con su nombre tal cual
    // con columna: el nombre del plano (+ lo que sobra); lo demás, como lo escribió si dijo algo más («Cambio VPN tablero»)
    r.nombre = r.col ? r.num + (det ? " · " + det : "") : det ? orig : r.num;
    return r;
  }
  // la tarea de la orden que trabaja esa columna (la elegida primero): {k, unidad (la tarea pide esa unidad)}
  function tareaPara(o, r, kPref) {
    if (!o) return { k: "", unidad: false };
    const ts = intentar(() => window.__mtAPI.tareas(o), null) || arr(o.actividades).map((k) => ({ k }));
    const unid = (k) => intentar(() => arr(((window.__cuadrillaDia && window.__cuadrillaDia.unidades(o.id, k)) || {}).items).map((x) => nk(x.num)), []);
    const pideCol = (k) => arr(obj(o.columnas)[k]).map(nk);
    if (r && r.conf && r.num) {
      const orden = (kPref ? [kPref] : []).concat(ts.map((x) => x.k).filter((k) => k !== kPref));
      for (let i = 0; i < orden.length; i++) { const k = orden[i]; if (unid(k).indexOf(nk(r.num)) >= 0 || pideCol(k).indexOf(nk(r.num)) >= 0) return { k, unidad: true }; }
      // por el detalle («col 4 vínculo» → Armar vínculos)
      if (r.detalle) { const w = nk(r.detalle).split(" ").filter((x) => x.length >= 4).map((x) => x.slice(0, 4)); const t = ts.find((x) => w.some((p) => nk(x.label || "").indexOf(p) >= 0)); if (t) return { k: t.k, unidad: unid(t.k).indexOf(nk(r.num)) >= 0 }; }
    }
    return { k: kPref || "", unidad: false };
  }
  const labelDe = (o, k) => intentar(() => ((window.__mtAPI.tareas(o) || []).find((x) => x.k === k) || {}).label, "") || labelK(k);
  function labelK(k) { return intentar(() => (arr(ACTIVIDADES_CATALOGO).find((a) => a && a.id === k) || {}).label, "") || intentar(() => (arr(window.ACTIVIDADES_CATALOGO).find((a) => a && a.id === k) || {}).label, "") || intentar(() => (arr(window.DICC_TAREAS).find((a) => a && a.id === k) || {}).label, "") || (/^[a-z0-9_]+$/.test(String(k || "")) ? String(k).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : k); }

  // ==================================================================================== la hoja «Nombre de la foto»
  let H = null;   // {titulo, valor, obraId, ot, k, boton, alUsar, porColumna}
  function cerrarHoja() { const v = $("nmOv"); v && v.remove(); H = null; }
  function chipsPlano(obraId, k, ot) {
    const l = planoDe(obraId), pri = [];
    if (ot && k) { arr(obj(ot.columnas)[k]).forEach((n) => pri.push(String(n))); intentar(() => arr((window.__cuadrillaDia.unidades(ot.id, k) || {}).items).forEach((x) => pri.push(String(x.num))), null); }
    const ts = {}; l.forEach((n) => { const p = partes(n); if (p && p.t) ts[p.t] = 1; });
    const tabs = Object.keys(ts).length ? Object.keys(ts).map((t) => "Tablero T" + t) : ["Tablero"];
    const out = []; pri.concat(l).concat(tabs).concat(Object.keys(ts).length ? Object.keys(ts).map((t) => "PAT T" + t) : ["PAT"]).concat(["Acometida", "Zanja"]).forEach((n) => { if (n && !out.some((x) => nk(x) === nk(n))) out.push(n); });
    return out.slice(0, 40);
  }
  function recHtml(v) {
    if (!H) return "";
    const r = reconocer(v, H.obraId, { porColumna: H.porColumna });
    if (!String(v || "").trim()) return `<div class="nm-r gris">Escribí lo que es: «Col 4», «Tablero T1», «Cambio VPN tablero»…</div>`;
    const tp = H.ot ? tareaPara(H.ot, r, H.k) : { k: "" };
    const tl = tp.k ? labelDe(H.ot, tp.k) : "";
    if (r.conf) return `<div class="nm-r ok">✓ ${r.plano ? "Es la <b>" + esc(r.num) + "</b> del plano" : "Es <b>" + esc(r.num) + "</b>"}</div><div class="nm-q">Queda: «${esc(r.nombre)}»${tl ? "<br>Tarea: " + esc(tl) + (r.cat === "columna" && tp.unidad ? " · " + esc(r.num) : "") : ""}</div>`;
    return `<div class="nm-r ${r.noExiste ? "am" : "gris"}">${r.noExiste ? "⚠ " + esc(r.noExiste) + ": queda con el nombre tal cual" : "Queda con el nombre tal cual"}</div><div class="nm-q">«${esc(r.nombre)}»${tl ? "<br>Tarea: " + esc(tl) + " (sin columna)" : ""}</div>`;
  }
  function pedirNombre(op) {
    if (off()) return false;
    cerrarHoja(); H = Object.assign({ titulo: "Nombre de la foto", valor: "", boton: "Usar · sigue para las próximas fotos" }, op || {});
    const v = document.createElement("div"); v.id = "nmOv"; v.className = "v7-ov v7-arriba nm-ov no-print";
    v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", H.titulo);
    const pl = chipsPlano(H.obraId, H.k, H.ot), rc = recientes();
    v.innerHTML = `<div class="v7-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>${esc(H.titulo)}</h3>${H.sub ? `<small>${esc(H.sub)}</small>` : ""}</div><button type="button" class="v7-x" data-nm="x" aria-label="Cerrar">✕</button></div>
<form class="nm-form" data-nm="form"><div class="nm-inw"><input id="nmIn" type="text" maxlength="60" autocomplete="off" enterkeyhint="done" value="${esc(H.valor)}" placeholder="Ej.: Col 4, Tablero T1, Cambio VPN tablero" aria-label="Nombre de la foto"><button type="button" class="nm-borrar" data-nm="borrar" aria-label="Borrar lo escrito">✕</button></div></form>
<div id="nmRec" class="nm-rec" role="status" aria-live="polite">${recHtml(H.valor)}</div>
${pl.length ? `<div class="nm-sec"><small>Del plano</small><div class="nm-chips">${pl.map((n) => `<button type="button" class="nm-ch" data-nmv="${esc(n)}">${esc(n)}</button>`).join("")}</div></div>` : ""}
${rc.length ? `<div class="nm-sec"><small>Los últimos que usaste</small><div class="nm-chips">${rc.map((n) => `<button type="button" class="nm-ch rec" data-nmv="${esc(n)}">${esc(n)}</button>`).join("")}</div></div>` : ""}
<button type="button" class="btn-primary nm-usar" data-nm="usar">${esc(H.boton)}</button></div>`;
    document.body.appendChild(v);
    setTimeout(() => { const i = $("nmIn"); if (i && H && H.foco !== false) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } } }, 60);
    return true;
  }
  function usar(valor) {
    if (!H) return;
    const txt = String(valor == null ? ($("nmIn") || {}).value : valor).replace(/\s+/g, " ").trim().slice(0, 60);
    if (!txt) { const r = $("nmRec"); r && (r.innerHTML = `<div class="nm-r am">Escribí un nombre o tocá uno de abajo.</div>`); return; }
    const h = H; cerrarHoja(); recordar(txt);
    const r = reconocer(txt, h.obraId, { porColumna: h.porColumna });
    intentar(() => h.alUsar && h.alUsar(r, txt), null);
  }
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "nmIn" && H) { const r = $("nmRec"); r && (r.innerHTML = recHtml(e.target.value)); } }, true);
  document.addEventListener("submit", (e) => { const f = e.target; if (!f || !f.closest || !f.closest("#nmOv")) return; e.preventDefault(); e.stopPropagation(); usar(); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("nmOv")) { e.stopPropagation(); cerrarHoja(); } }, true);

  // ==================================================================================== la cámara
  const STK = {};   // obraId → {txt, ts}: el nombre que sigue para las próximas fotos
  const VIDA = 30 * 60000;
  const C = { modo: "", obs: null, obsP: null, ult: "" };
  const camApp = () => window.camaraApp || null;
  function ctxCam() {
    const cam = $("emaCam"); if (!cam) return null;
    if (cam.classList.contains("ec-cb") && $("cbPanel")) {
      const e = intentar(() => window.__camB.estado(), null) || {};
      return { modo: "b", obraId: e.obra ? e.obra.id : "", ot: otDe(e.ot), k: e.k || "", panel: $("cbPanel") };
    }
    const inp = intentar(() => camApp().inp(), null);
    if (inp && inp.id === "cdFotoIn" && $("fnFila")) { const o = otDe(inp.dataset.ot); const fn = intentar(() => window.__fotoNombre.estado(), null) || {}; return { modo: "fn", obraId: o ? o.plazaId : "", ot: o, k: fn.k || inp.dataset.k || "", k0: inp.dataset.k0191 || "", panel: $("fnFila"), inp }; }
    return null;
  }
  const stk = (obraId) => { const a = STK[String(obraId || "")]; if (!a) return ""; if (Date.now() - a.ts > VIDA) { delete STK[obraId]; return ""; } return a.txt; };
  const ponerStk = (obraId, txt) => { if (txt) STK[String(obraId || "")] = { txt, ts: Date.now() }; else delete STK[String(obraId || "")]; };
  // cámara de la barra: lo elegido (obraGps.ja) — si hay nombre escrito, manda ese
  function eligB(t, a) {
    if (off() || !t || !a || !a.obra) return;
    const id = String(a.obra.id), txt = stk(id); if (!txt) return;
    const r = reconocer(txt, id, {});
    const tp = a.ot ? tareaPara(a.ot, r, t.k) : { k: "", unidad: false };
    t.cat = r.cat; t.__n191 = txt;
    if (tp.unidad) { t.num = r.num; t.k = tp.k; t.tareaLbl = labelDe(a.ot, tp.k); }
    else { t.num = r.nombre; t.k = ""; t.tareaLbl = ""; }
    if (STK[id]) STK[id].ts = Date.now();
  }
  // Modo obra y cámara C (fotosAlToque.N): si hay nombre escrito, el input lleva ese
  function dsFn(inp, n) {
    if (off() || !inp || !n) return;
    if (inp.dataset.k0191 == null) inp.dataset.k0191 = n.k0 || inp.dataset.k || "";
    const o = otDe(n.ot); if (!o) return;
    const txt = stk(o.plazaId); if (!txt) { inp.dataset.kx191 = ""; return; }
    const r = reconocer(txt, o.plazaId, { porColumna: true });
    const k0 = n.k0 || inp.dataset.k0191 || "";
    const tp = tareaPara(o, r, n.k && n.k !== "" ? n.k : k0);
    inp.dataset.cat = r.cat;
    if (tp.unidad) { inp.dataset.k = tp.k; inp.dataset.fln = r.num; inp.dataset.fnSuelta = ""; inp.dataset.kx191 = ""; }
    else { inp.dataset.k = ""; inp.dataset.fln = r.nombre; inp.dataset.fnSuelta = "1"; inp.dataset.kx191 = tp.k || k0; }
    intentar(() => camApp().ponerQue(tp.unidad ? r.num : r.nombre, tp.unidad ? r.num : r.nombre), null);
    if (STK[o.plazaId]) STK[o.plazaId].ts = Date.now();
  }
  function nombreActual(x) {
    const txt = stk(x.obraId);
    if (txt) { const r = reconocer(txt, x.obraId, { porColumna: x.modo === "fn" }); return { b: r.nombre, s: r.conf ? (r.plano ? "✓ del plano" : "✓ reconocido") + " · sigue para las próximas" : "sigue para las próximas fotos", escrito: true }; }
    const b = x.panel.querySelector(".cb-nt b, .fn-nt b"), sm = x.panel.querySelector(".cb-nt small, .fn-nt small");
    return { b: b ? b.textContent.trim() : "Foto", s: sm ? sm.textContent.trim() : "", escrito: false };
  }
  function rapidos(x, actual) {
    const out = [], add = (n) => { n = String(n || "").trim(); if (n && !out.some((y) => nk(y) === nk(n))) out.push(n); };
    add(actual);
    const pl = planoDe(x.obraId), i = pl.findIndex((n) => nk(n) === nk(actual));
    if (i >= 0) { add(pl[i + 1]); add(pl[i + 2]); } else { const pri = x.ot && x.k ? arr(obj(x.ot.columnas)[x.k]) : []; pri.slice(0, 2).forEach(add); if (!pri.length) pl.slice(0, 2).forEach(add); }
    const ts = {}; pl.forEach((n) => { const p = partes(n); if (p && p.t) ts[p.t] = 1; });
    add(Object.keys(ts).length ? "Tablero T" + Object.keys(ts)[0] : "Tablero"); add(Object.keys(ts).length ? "PAT T" + Object.keys(ts)[0] : "PAT");
    recientes().slice(0, 3).forEach(add);
    return out.slice(0, 8);
  }
  function pintarBar() {
    if (off()) return;
    const cam = $("emaCam"); const x = ctxCam();
    if (!cam || !x) { const b = $("nmBar"); b && b.remove(); cam && cam.classList.remove("nm-on"); return; }
    let b = $("nmBar");
    if (!b) { b = document.createElement("div"); b.id = "nmBar"; b.className = "nm-bar"; cam.appendChild(b); }
    cam.classList.add("nm-on"); cam.classList.toggle("nm-fn", x.modo === "fn");
    const a = nombreActual(x), rq = rapidos(x, a.b);
    const h = `<div class="nm-b"><button type="button" class="nm-fl" data-nmc="prev" aria-label="Anterior">‹</button><button type="button" class="nm-nt" data-nmc="abrir" aria-label="Cambiar el nombre de la foto"><small>Nombre de la foto</small><b>${esc(a.b)}</b>${a.s ? `<i>${esc(a.s)}</i>` : ""}</button><button type="button" class="nm-esc" data-nmc="abrir">✎ Escribir</button><button type="button" class="nm-fl" data-nmc="next" aria-label="Siguiente">›</button></div>
<div class="nm-row">${rq.map((n) => `<button type="button" class="nm-q${nk(n) === nk(a.b) ? " on" : ""}" data-nmq="${esc(n)}">${esc(n)}</button>`).join("")}<button type="button" class="nm-q nm-gal" data-nmc="galeria">🖼 Galería</button></div>`;
    if (b.__h !== h) { const sl = (b.querySelector(".nm-row") || {}).scrollLeft || 0; b.innerHTML = h; b.__h = h; const rw = b.querySelector(".nm-row"); if (rw) rw.scrollLeft = sl; }
    // mirar el panel de antes (escondido): cuando cambia su nombre, se repinta la barra (nada de relojitos)
    if (C.obsP !== x.panel) { if (C.obsPo) C.obsPo.disconnect(); C.obsP = x.panel; C.obsPo = new MutationObserver(() => setTimeout(pintarBar, 0)); C.obsPo.observe(x.panel, { childList: true, subtree: true, characterData: true }); }
  }
  function aplicarAhora(x) {
    if (x.modo === "b") intentar(() => window.__camB.repintar(), null);
    else intentar(() => window.__fotoNombre.refrescar(), null);
    pintarBar();
  }
  function elegirNombre(txt) {
    const x = ctxCam(); if (!x) return;
    recordar(txt); ponerStk(x.obraId, txt); aplicarAhora(x);
  }
  new MutationObserver(() => {
    if (off()) return;
    const cam = $("emaCam");
    if (!cam) { if (C.obs) { C.obs.disconnect(); C.obs = null; } if (C.obsPo) { C.obsPo.disconnect(); C.obsPo = null; C.obsP = null; } return; }
    if (!C.obs || C.cam !== cam) { C.cam = cam; C.obs && C.obs.disconnect(); C.obs = new MutationObserver(() => { if (!$("nmBar") || !C.obsP || !document.contains(C.obsP)) pintarBar(); }); C.obs.observe(cam, { childList: true }); setTimeout(pintarBar, 0); }
  }).observe(document.body, { childList: true });
  window.addEventListener("click", (e) => {
    if (off()) return;
    const t = e.target; if (!t || !t.closest) return;
    const v = t.closest("#nmOv");
    if (v) {
      if (t === v || t.closest('[data-nm="x"]')) { e.preventDefault(); e.stopPropagation(); return cerrarHoja(); }
      if (t.closest('[data-nm="borrar"]')) { e.preventDefault(); const i = $("nmIn"); if (i) { i.value = ""; i.focus(); const r = $("nmRec"); r && (r.innerHTML = recHtml("")); } return; }
      const c = t.closest("[data-nmv]"); if (c) { e.preventDefault(); const i = $("nmIn"); if (i) i.value = c.dataset.nmv; return usar(c.dataset.nmv); }
      if (t.closest('[data-nm="usar"]')) { e.preventDefault(); return usar(); }
      return;
    }
    const bar = t.closest("#nmBar"); if (!bar) return;
    e.preventDefault(); e.stopPropagation();
    const x = ctxCam(); if (!x) return;
    const q = t.closest("[data-nmq]"); if (q) return elegirNombre(q.dataset.nmq);
    const a = t.closest("[data-nmc]"); if (!a) return;
    const acc = a.dataset.nmc;
    if (acc === "prev" || acc === "next") {   // ‹ ›: vuelve a lo de antes (la columna que sigue) y pasa
      ponerStk(x.obraId, "");
      const sel = x.modo === "b" ? '#cbPanel [data-cb="' + acc + '"]' : '#fnFila [data-fn="' + acc + '"]';
      const btn = document.querySelector(sel); btn && btn.click();
      return aplicarAhora(x);
    }
    if (acc === "abrir") {
      const ac = nombreActual(x);
      const o = obraDe(x.obraId);
      return pedirNombre({ valor: ac.escrito ? stk(x.obraId) : "", obraId: x.obraId, ot: x.ot, k: x.k, porColumna: x.modo === "fn", sub: o ? nomObra(o) : "", alUsar: (r, txt) => elegirNombre(txt) });
    }
    if (acc === "galeria") return galeria({ obraId: x.obraId, ot: x.ot, k: x.k || x.k0 || "", desde: "cam" });
  }, true);
  // después de cada foto, la barra (sin relojitos)
  window.addEventListener("change", (e) => { const t = e.target; if (off() || !t || t.type !== "file" || !$("emaCam")) return; setTimeout(pintarBar, 150); }, true);

  // ==================================================================================== EXIF (fecha y lugar de la foto)
  async function exif(f) {
    const out = { fecha: null, gps: null };
    try {
      const dv = new DataView(await f.slice(0, 196608).arrayBuffer());
      if (dv.getUint16(0) !== 0xffd8) return out;
      let p = 2;
      while (p < dv.byteLength - 4) {
        const mk = dv.getUint16(p), ln = dv.getUint16(p + 2);
        if (mk === 0xffe1 && dv.getUint32(p + 4) === 0x45786966) {
          const a = p + 10, le = dv.getUint16(a) === 0x4949;
          const u16 = (o) => dv.getUint16(a + o, le), u32 = (o) => dv.getUint32(a + o, le);
          const tag = (ifd, id) => { const n = u16(ifd); for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === id) return e; } return 0; };
          const ifd0 = u32(4);
          const ex = tag(ifd0, 0x8769);
          if (ex) { const ei = u32(ex + 8), d = tag(ei, 0x9003) || tag(ei, 0x9004); if (d) { const o = u32(d + 8); let s = ""; for (let i = 0; i < 19; i++) s += String.fromCharCode(dv.getUint8(a + o + i)); const m = s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/); if (m) { const D = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]); if (!isNaN(D)) out.fecha = D; } } }
          const g = tag(ifd0, 0x8825);
          if (g) {
            const gi = u32(g + 8);
            const rat3 = (e) => { if (!e) return null; const o = u32(e + 8); const v = (k) => { const nu = u32(o + k * 8), de = u32(o + k * 8 + 4); return de ? nu / de : 0; }; return v(0) + v(1) / 60 + v(2) / 3600; };
            const ref = (e) => (e ? String.fromCharCode(dv.getUint8(a + e + 8)) : "");
            let la = rat3(tag(gi, 2)), lo = rat3(tag(gi, 4));
            if (la != null && lo != null && (la || lo)) { if (ref(tag(gi, 1)) === "S") la = -la; if (ref(tag(gi, 3)) === "W") lo = -lo; out.gps = { lat: la, lng: lo, prec: 30, ts: out.fecha ? out.fecha.getTime() : Date.now(), exif: true }; }
          }
          return out;
        }
        if ((mk & 0xff00) !== 0xff00) break;
        p += 2 + ln;
      }
    } catch (e) { }
    return out;
  }

  // ==================================================================================== 🖼 Galería: fotos ya sacadas
  const G = { ctx: null, items: [], comun: "", corriendo: false, msg: "" };
  function galeria(ctx) {
    if (off()) return false;
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = true; i.style.display = "none"; i.id = "nmGalIn";
    i.addEventListener("change", () => { const fs = [].slice.call(i.files || []); i.remove(); if (fs.length) abrirGaleria(ctx, fs); });
    const v = $("nmGalIn"); v && v.remove(); document.body.appendChild(i); i.click();
    return true;
  }
  async function abrirGaleria(ctx, files) {
    G.ctx = Object.assign({}, ctx || {}); G.comun = stk(G.ctx.obraId) || ""; G.msg = ""; G.corriendo = false;
    G.items = files.filter((f) => /^image\//.test(f.type || "image/")).slice(0, 30).map((f, j) => ({ f, j, url: intentar(() => URL.createObjectURL(f), ""), nombre: "", fecha: new Date(f.lastModified || Date.now()), gps: null, ok: false }));
    pintarGal();
    for (const it of G.items) { const x = await exif(it.f); if (x.fecha) it.fecha = x.fecha; it.gps = x.gps; }
    pintarGal();
  }
  const cuando = (d) => { const h = d.toTimeString().slice(0, 5); const hoy = new Date(); const ay = new Date(Date.now() - 864e5); return d.toDateString() === hoy.toDateString() ? "hoy " + h : d.toDateString() === ay.toDateString() ? "ayer " + h : d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" }) + " " + h; };
  function nombreDe(it) { return it.nombre || G.comun || ""; }
  function cerrarGal() { const v = $("ngOv"); v && v.remove(); G.items.forEach((x) => intentar(() => URL.revokeObjectURL(x.url))); G.items = []; G.ctx = null; }
  function pintarGal() {
    if (!G.ctx) return;
    let v = $("ngOv");
    if (!v) { v = document.createElement("div"); v.id = "ngOv"; v.className = "v7-ov v7-arriba nm-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Agregar fotos del celu"); document.body.appendChild(v); }
    const o = obraDe(G.ctx.obraId), n = G.items.length, pend = G.items.filter((x) => !x.ok).length;
    const sinObra = !o;
    v.innerHTML = `<div class="v7-caja"><div class="v7-asa"></div><div class="v7-cab"><div><h3>${n} foto${n === 1 ? "" : "s"}${o ? " · " + esc(nomObra(o)) : ""}</h3><small>Agregar fotos del celu</small></div><button type="button" class="v7-x" data-ng="x" aria-label="Cerrar">✕</button></div>
<div class="ng-info">Se les pone la marca de la app: logo, obra, nombre, <b>la fecha y el lugar en que se sacaron</b> (si el celu los guardó) y quién las agrega.</div>
${sinObra ? `<div class="ng-info am">⚠ No sé de qué obra son. Elegí la obra en la cámara (o abrí el legajo) y volvé a tocar «🖼 Galería».</div>` : ""}
<button type="button" class="ng-comun" data-ng="comun"><span>Nombre para todas</span><b>${esc(G.comun || "tocá para ponerlo")} ✎</b></button>
<div class="ng-lista">${G.items.map((x) => `<div class="ng-f${x.ok ? " ok" : ""}"><img src="${esc(x.url)}" alt=""><div class="ng-t"><b>${esc(nombreDe(x) || "Sin nombre")}</b><small>sacada ${esc(cuando(x.fecha))}${x.gps ? " · con lugar" : ""}${x.ok ? " · ✓ agregada" : ""}</small></div>${x.ok ? "" : `<button type="button" class="ng-ed" data-ngi="${x.j}" aria-label="Cambiar el nombre de esta foto">✎</button>`}</div>`).join("")}</div>
<div id="ngMsg" class="v7-msg" role="status">${esc(G.msg)}</div>
${pend ? `<button type="button" class="btn-primary ng-ok" data-ng="agregar"${G.corriendo || sinObra ? " disabled" : ""}>${G.corriendo ? "Agregando…" : "Agregar las " + pend + " fotos"}</button>` : `<button type="button" class="btn-primary ng-ok" data-ng="x">Listo</button>`}</div>`;
  }
  async function agregarGal() {
    const c = G.ctx; if (!c || G.corriendo) return;
    const o = obraDe(c.obraId); if (!o) return;
    G.corriendo = true; pintarGal();
    const ot = c.ot && !cerrada(c.ot) ? otDe(c.ot.id) || c.ot : null, A = window.__mtAPI, por = per();
    let ok = 0, mal = 0;
    for (const it of G.items) {
      if (it.ok) continue;
      const txt = nombreDe(it) || "Foto";
      const r = reconocer(txt, o.id, { porColumna: !!c.k });
      const tp = ot ? tareaPara(ot, r, c.k) : { k: "", unidad: false };
      const k = tp.unidad ? tp.k : "", num = tp.unidad ? r.num : r.nombre, kx = !tp.unidad && ot ? tp.k || c.k || "" : "";
      const meta = { plazaId: String(o.id), plazaNombre: o.nombre || o.plazaNombre || "", otId: ot ? ot.id : "", otNumero: ot ? ot.numero || "" : "", k, tarea: k ? labelDe(ot, k) : "", cat: r.cat || "otra", num, por, origen: "galeria", titulo: (ot ? (ot.numero || "") + " · " : "") + num, __tcYa: 1, gal191: 1 };
      if (kx) { meta.otra171 = 1; meta.kx = kx; }
      if (it.gps) meta.__gps191 = it.gps;
      G.msg = `Agregando ${ok + mal + 1} de ${G.items.filter((x) => !x.ok).length + ok}…`; intentar(() => { const m = $("ngMsg"); m && (m.textContent = G.msg); });
      const ent = (adj, mini) => ({ ["campo.fotos." + Lk(adj)]: Object.assign({ por, ts: Date.now(), cat: meta.cat, num, mini: mini || "", gal191: 1 }, k ? { k, tarea: meta.tarea } : kx ? { otra171: 1, kx, tareaX: labelDe(ot, kx) } : {}) });
      try {
        const u = await window.guardarFotoObra(it.f, meta);
        if (ot && A && u && u.adjId) { const mini = u.mini ? await Promise.resolve(intentar(() => window.__miniChica(u.mini), u.mini)).catch(() => "") : ""; A.guardar(otDe(ot.id) || ot, ent(u.adjId, mini)); }
        it.ok = true; ok++;
      } catch (er) {
        if (er && er.enEspera && er.adjId) { if (ot && A) A.guardar(otDe(ot.id) || ot, ent(er.adjId, "")); it.ok = true; ok++; }
        else mal++;
      }
    }
    G.corriendo = false;
    G.msg = mal ? `⚠ ${mal} no se pudieron agregar (revisá la señal) · ${ok} agregadas` : `✓ ${ok} foto${ok === 1 ? "" : "s"} agregada${ok === 1 ? "" : "s"}${navigator.onLine === false ? " (quedan en el celu y se suben solas)" : ""}`;
    intentar(() => window.__lgFotosOlvidar && window.__lgFotosOlvidar(String(o.id)));
    intentar(() => { if ($("lgFotosSec") && typeof window.legajoRecargarFotos == "function") window.legajoRecargarFotos(String(o.id)); });
    intentar(() => A && A.redibujar && A.redibujar());
    intentar(() => window.__cuadrillaDia && window.__cuadrillaDia.pintar && window.__cuadrillaDia.pintar());
    pintarGal();
  }
  document.addEventListener("click", (e) => {
    const t = e.target; if (off() || !t || !t.closest) return;
    const v = t.closest("#ngOv"); if (!v) return;
    e.stopPropagation();
    if (t === v || t.closest('[data-ng="x"]')) { e.preventDefault(); return cerrarGal(); }
    if (G.corriendo) return;
    if (t.closest('[data-ng="comun"]')) { e.preventDefault(); return pedirNombre({ titulo: "Nombre para todas", valor: G.comun, obraId: G.ctx.obraId, ot: G.ctx.ot, k: G.ctx.k, porColumna: !!G.ctx.k, boton: "Usar para todas", alUsar: (r, txt) => { G.comun = txt; pintarGal(); } }); }
    const ed = t.closest("[data-ngi]"); if (ed) { e.preventDefault(); const it = G.items[+ed.dataset.ngi]; if (it) pedirNombre({ titulo: "Nombre de esta foto", valor: nombreDe(it), obraId: G.ctx.obraId, ot: G.ctx.ot, k: G.ctx.k, porColumna: !!G.ctx.k, boton: "Usar", alUsar: (r, txt) => { it.nombre = txt; pintarGal(); } }); return; }
    if (t.closest('[data-ng="agregar"]')) { e.preventDefault(); return agregarGal(); }
  }, true);
  // el legajo: «📷 Elegir o sacar fotos» pasa por esta hoja (nombre para todas, ✎ por foto, la marca)
  window.addEventListener("change", (e) => {
    const t = e.target; if (off() || !t || t.id !== "lgArchivo") return;
    const s = $("lgFotosSec"), fs = [].slice.call(t.files || []); if (!s || !fs.length) return;
    e.stopImmediatePropagation(); e.stopPropagation();
    t.value = ""; abrirGaleria({ obraId: s.dataset.plaza, ot: null, k: "", desde: "legajo" }, fs);
  }, true);

  // ==================================================================================== cada tarea: al menos 1 foto
  const fotosTarea = (o, k) => {
    const f = obj(obj(o && o.campo).fotos);
    return Object.keys(f).map((id) => Object.assign({ id }, f[id])).filter((x) => x && !x.borrada && (x.k === k || x.k === Lk(k) || (x.kx === k && (x.otra171 || x.gal191)))).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  };
  // diseño A (Ángel 06/12): «Fotos · N fotos», tira de fotos que se desliza, «📷 Sacar fotos» + 🖼 y las ideas en una línea
  function ideasDe(a, tomas) {
    if (!a) return "";
    if (tomas) { const l = intentar(() => arr(window.tomasDeTarea(a)), []).map((x) => x && x.t).filter(Boolean); if (l.length) return l.join(" · "); }
    return intentar(() => (window.ayudaFotoUnidad && window.ayudaFotoUnidad(a)) || "", "") || intentar(() => arr(window.tomasDeTarea(a)).map((x) => x && x.t).filter(Boolean).join(" · "), "");
  }
  function tiraHtml(l) {
    if (!l.length) return `<div class="nm-tira nm-tira-0">Todavía no hay fotos. Sacá las que quieras, con el nombre que quieras.</div>`;
    return `<div class="nm-tira">${l.slice().reverse().map((f) => `<figure>${f.mini ? `<img src="${esc(f.mini)}" data-ver="${esc(f.id)}" alt="${esc(f.num || "foto")}">` : `<img data-adj="${esc(f.id)}" alt="${esc(f.num || "foto")}">`}<figcaption>${esc(f.num || catTxt(f.cat))}</figcaption></figure>`).join("")}</div>`;
  }
  const cuentaTxt = (n) => (n ? n + " foto" + (n === 1 ? "" : "s") : "sin fotos");
  function bloqueTarea(o, tarea, tomas) {
    if (off() || !o || !tarea) return "";
    const l = fotosTarea(o, tarea.k), n = l.length, ab = !cerrada(o), id = ideasDe(tarea, tomas);
    return `<div class="nm-tf nm-a" data-nmk="${esc(tarea.k)}"><div class="nm-tf-cab"><b>Fotos</b><span class="${n ? "nm-ok" : "nm-cero"}">${cuentaTxt(n)}</span></div>${tiraHtml(l)}`
      + (ab ? `<div class="nm-tf-acc"><button type="button" class="btn-primary nm-sacar" data-nm191="sacar">📷 Sacar fotos</button><button type="button" class="nm-gal" data-nm191="galeria" aria-label="Agregar fotos de la galería del celu" title="Agregar fotos de la galería del celu">🖼</button></div>` : "")
      + (id ? `<div class="nm-ideas">💡 <b>Ideas:</b> ${esc(id)}</div>` : "")
      + `</div>`;
  }
  function envolverTarea(nombre, tomas) {
    const o0 = window[nombre]; if (typeof o0 != "function" || o0.__n191) return;
    const nf = function (t, a) {
      const h = o0.apply(this, arguments);
      if (off() || !h || !t || !a) return h;
      // lo de antes queda escondido: sus campos (la cámara de «＋ Otra foto») los usa «📷 Sacar fotos»
      return bloqueTarea(t, a, tomas) + `<div class="nm-viejo" hidden>${h}</div>`;
    };
    window.__heredar && window.__heredar(nf, o0); nf.__n191 = 1; window[nombre] = nf;
  }
  function envolverFaltan() {
    const F = window.mtFotosFaltan, T = window.mtFotosFaltaTxt;
    if (typeof F == "function" && !F.__n191) { const nf = function (o, p) { if (off() || !o || !p) return F.apply(this, arguments); return 0; }; window.__heredar && window.__heredar(nf, F); nf.__n191 = 1; window.mtFotosFaltan = nf; }
    if (typeof T == "function" && !T.__n191) { const nt = function () { return off() ? T.apply(this, arguments) : ""; }; window.__heredar && window.__heredar(nt, T); nt.__n191 = 1; window.mtFotosFaltaTxt = nt; }
    const P = window.__fotosFaltanPop;
    if (typeof P == "function" && !P.__n191) { const np = function (o, p) { if (!off()) C.ffp = { o, p }; return P.apply(this, arguments); }; window.__heredar && window.__heredar(np, P); np.__n191 = 1; window.__fotosFaltanPop = np; }
  }
  // ==================================================================================== pasar de tarea: los nombres arriba + ‹ › (opción B con flechas)
  const corto = (l) => { const w = String(l || "").replace(/\s*[(\[].*$/, "").replace(/\s+[—–-]\s+.*$/, "").trim().split(/\s+/).filter(Boolean); if (!w.length) return ""; let x = w[0]; if (x.length < 5 && w[1] && !/^(de|del|la|el|y|en)$/i.test(w[1])) x += " " + w[1]; return x.length > 16 ? x.slice(0, 15) + "…" : x; };
  function navHtml(o) {
    const A = window.__mtAPI, E = window.__envioTarea;
    const l = intentar(() => arr(A && A.tareas(o)), []);
    return l.map((x, i) => { const env = intentar(() => E && E.envDe && E.envDe(o, x.k), null); return { i, k: x.k, t: corto(x.label || labelK(x.k)), est: env ? (env.estado === "no" ? "no" : "ok") : "" }; });
  }
  function envolverCab() {
    const g = window.__mtTareaCab; if (typeof g != "function" || g.__n191) return;
    const n = function (o, p) {
      const r = g.apply(this, arguments) || "";
      if (off() || !o || !p || r.indexOf("mtc-dots") < 0) return r;
      const L = navHtml(o), on = L.findIndex((x) => x.k === p.k);
      if (L.length < 2 || on < 0) return r;
      const chips = L.map((x) => `<button type="button" data-mtcir="${x.i}" class="nm-tn-c${x.i === on ? " on" : ""}${x.est ? " " + x.est : ""}"${x.i === on ? ' aria-current="true"' : ""} aria-label="Tarea ${x.i + 1}: ${esc(x.t)}">${x.est === "ok" ? "✓ " : x.est === "no" ? "✕ " : ""}<i>${x.i + 1}</i> ${esc(x.t)}</button>`).join("");
      return String(r)
        .replace(/<div class="mtc-mid"><div class="mtc-cnt">([^<]*)<\/div><div class="mtc-dots">[\s\S]*?<\/div><\/div>/, `<div class="mtc-mid nm-tn-mid"><div class="nm-tn" data-nmtn="${on}">${chips}</div></div>`)
        .replace(/›<\/button><\/div>/, `›</button></div><div class="mtc-cnt nm-tn-cnt">TAREA ${on + 1} DE ${L.length}</div>`)
        .replace('class="mtc-nav no-print"', 'class="mtc-nav nm-tn-nav no-print"');
    };
    window.__heredar && window.__heredar(n, g); n.__n191 = 1; window.__mtTareaCab = n;
  }
  // la elegida queda en el medio de la fila (se corre sola, sin mover la página)
  function centrarTn() {
    if (off()) return;
    document.querySelectorAll("#mtApp .mt-tarea.mtc-on .nm-tn").forEach((f) => {
      const c = f.querySelector(".nm-tn-c.on"); if (!c || !f.clientWidth) return;
      const want = Math.max(0, c.offsetLeft - (f.clientWidth - c.offsetWidth) / 2);
      if (f.dataset.nmc === f.dataset.nmtn && Math.abs(f.scrollLeft - want) < 4) return;
      f.dataset.nmc = f.dataset.nmtn;
      if (Math.abs(f.scrollLeft - want) >= 2) { if (f.scrollTo && !matchMedia("(prefers-reduced-motion: reduce)").matches && f.dataset.nmv) f.scrollTo({ left: want, behavior: "smooth" }); else f.scrollLeft = want; }
      f.dataset.nmv = "1";
    });
  }
  window.addEventListener("click", (e) => { const t = e.target; if (t && t.closest && t.closest("#mtApp [data-mtc], #mtApp [data-mtcir]")) { setTimeout(centrarTn, 30); setTimeout(centrarTn, 250); setTimeout(centrarTn, 700); } }, true);
  setInterval(() => { if (!document.hidden && $("mtApp") && $("mtApp").offsetParent) centrarTn(); }, 1500);
  let tnObs = null;
  function vigiaTn() {
    const m = $("mtApp"); if (!m || tnObs || off()) return;
    let pend = 0;
    tnObs = new MutationObserver(() => { if (pend) return; pend = 1; requestAnimationFrame(() => { pend = 0; centrarTn(); }); });
    tnObs.observe(m, { childList: true, subtree: true });
    centrarTn();
  }
  const instalar = () => { if (!off()) window.__equipoMaxFotos = 1e6; envolverTarea("mtFotosLista", false); envolverTarea("mtTomasHtml", true); envolverFaltan(); envolverCab(); vigiaTn(); };
  instalar(); setTimeout(instalar, 1500); setTimeout(instalar, 5000);
  function sacarEnTarea(otId, k) {
    const o = otDe(otId); if (!o) return;
    pedirNombre({ obraId: o.plazaId, ot: o, k, porColumna: true, sub: labelDe(o, k), boton: "📷 Sacar la foto", alUsar: (r, txt) => {
      const tp = tareaPara(o, r, k);
      const ok = window.__otraFoto && !window.__v171No && window.__otraFoto.abrir(otId, k);
      if (!ok) return;
      const real = tp.unidad && tp.k === k && r.cat === "columna";
      window.__otraFoto.sacar(real ? "columna" : r.cat || "otra", real ? r.num : r.nombre);
    } });
  }
  document.addEventListener("click", (e) => {
    const t = e.target; if (off() || !t || !t.closest) return;
    const b = t.closest("[data-nm191]"); if (!b) return;
    const tr = b.closest(".mt-tarea[data-k]"), cd = b.closest(".mt-ot[data-ot]");
    const otId = (cd && cd.dataset.ot) || b.dataset.ot || "", k = (tr && tr.dataset.k) || b.dataset.k || "";
    if (!otId) return;
    e.preventDefault(); e.stopPropagation();
    const o = otDe(otId); if (!o) return;
    if (b.dataset.nm191 === "sacar") return sacarEnTarea(otId, k);
    if (b.dataset.nm191 === "galeria") return galeria({ obraId: o.plazaId, ot: o, k, desde: "mt" });
  }, true);
  // «⚠ Te falta 1 foto» › «📷 Sacar la que falta»: la hoja del nombre
  window.addEventListener("click", (e) => { const t = e.target; if (off() || !t || !t.closest || !t.closest('[data-ff="sacar"]') || !C.ffp) return; const x = C.ffp; C.ffp = null; setTimeout(() => sacarEnTarea(x.o.id, x.p.k), 60); });
  // Modo obra: las fotos de la tarea y «🖼 Galería»
  function obraHtml(a, t) {
    if (off() || !a || !t || !t.p || t.fase === "llegue") return "";
    const l = fotosTarea(a, t.p.k), n = l.length;
    return `<div class="nm-tf nm-a nm-tf-obra"><div class="nm-tf-cab"><b>Fotos de la tarea</b><span class="${n ? "nm-ok" : "nm-cero"}">${cuentaTxt(n)}</span></div>${n ? tiraHtml(l) : ""}<div class="nm-tf-acc"><button type="button" class="btn-ghost" data-nm191="galeria" data-ot="${esc(a.id)}" data-k="${esc(t.p.k)}">🖼 Agregar de la galería</button></div></div>`;
  }


  // ==================================================================================== cambiar el nombre de una foto ya sacada
  function puedeRenombrar(id) { return !off() && !!id && intentar(() => !!(window.__moverFoto && !window.__v152No && window.__moverFoto.puedeVer(id)), false); }
  async function renombrar(id, op) {
    op = op || {};
    if (!puedeRenombrar(id)) return false;
    const L = await intentar(() => window.__moverFoto.localizar(id), Promise.resolve(null)).catch(() => null);
    if (!L) return false;
    const a = L.antes, o = a.otId ? otDe(a.otId) : null;
    pedirNombre({ titulo: "Nombre de la foto", valor: a.num || "", obraId: a.plazaId, ot: o, k: a.k, porColumna: !!a.k || !!PIDE[a.cat], boton: "Cambiar el nombre", sub: [a.plazaNombre, a.otNumero].filter(Boolean).join(" · "), alUsar: async (r) => {
      const tp = o ? tareaPara(o, r, a.k) : { k: "", unidad: false };
      const dest = { cat: r.cat || "otra", num: tp.unidad ? r.num : r.nombre };
      if (o) dest.k = tp.unidad ? tp.k : a.k || "keep";
      const res = await window.__moverFoto.mover([id], dest, "Cambio de nombre: «" + (a.num || "") + "» → «" + dest.num + "»", {});
      const ok = res && res.ok;
      aviso(ok ? "✓ Nombre cambiado: «" + dest.num + "»" : "⚠ No se pudo cambiar: " + ((res && res.mal && res.mal[0] && res.mal[0].motivo) || "error"));
      if (ok) { intentar(() => op.alListo && op.alListo(dest.num)); intentar(() => window.__lgFotosPintar && window.__lgFotosPintar()); }
    } });
    return true;
  }
  let tA = null;
  function aviso(txt) {
    let d = $("nmToast"); if (!d) { d = document.createElement("div"); d.id = "nmToast"; d.className = "no-print"; d.setAttribute("role", "status"); document.body.appendChild(d); }
    d.textContent = txt; d.hidden = false; clearTimeout(tA); tA = setTimeout(() => { d.hidden = true; }, 4000);
  }

  // ==================================================================================== legajo › fotos ordenadas
  const KLG = "ema.lg.fotos191";
  const LG = { tab: intentar(() => localStorage.getItem(KLG), "") || "col", det: "", obra: "" };
  const fechaCorta = (f) => intentar(() => window.fechaCorta(f), f);
  function grupoDe(f, obraId, lista) {
    const cat = f.cat || "otra", num = String(f.num || "").trim();
    const r = reconocer(num || (cat === "tablero" ? "Tablero" : ""), obraId, { porColumna: !!PIDE[cat], lista, catDef: cat });
    if (r.conf && r.col) return { key: "c|" + nk(r.num), tit: r.num, orden: intentar(() => window.ordenPunto(r.num), 0) || r.col, det: r.detalle || (cat !== "columna" ? catTxt(cat) : "") };
    if (r.conf && r.cat === "tablero") return { key: "t|" + nk(r.num), tit: r.num, orden: 9e8, det: r.detalle };
    if (cat === "tablero") return { key: "t|tablero", tit: "Tablero", orden: 9e8, det: num };
    const malo = !!num && (PIDE[cat] || r.noExiste) && !r.conf;
    return { key: "o|", tit: "Otras de la obra", orden: 1e9, det: num || catTxt(cat), malo };
  }
  function thumb(f, cap, malo) {
    return `<button type="button" class="lg-foto nm-th${malo ? " nm-malo" : ""}" data-lgfoto="${esc(f.adjId)}" title="${esc([f.num, f.tarea, f.por, f.fecha].filter(Boolean).join(" · "))}">${f.mini ? `<img src="${esc(f.mini)}" alt="" loading="lazy">` : `<img data-lgadj="${esc(f.adjId)}" alt="">`}<span>${esc(cap || "")}</span></button>`;
  }
  function legajoHtml(obra, fotos) {
    if (off() || !obra) return null;
    LG.obra = String(obra.id);
    const lista = planoDe(obra.id);
    const tabs = `<div class="subtabs nm-lgt" role="tablist">${[["col", "Por columna"], ["tarea", "Por tarea"], ["dia", "Por día"]].map((x) => `<button type="button" class="subtab${LG.tab === x[0] ? " activo" : ""}" role="tab" aria-selected="${LG.tab === x[0]}" data-hdr="Obras" data-nmlg="${x[0]}">${x[1]}</button>`).join("")}</div>`;
    if (!fotos.length) return tabs + '<div class="ng-nota">Todavía no hay fotos de esta obra.</div>';
    const grupos = new Map(), malos = [];
    fotos.forEach((f) => {
      let g;
      if (LG.tab === "tarea") { const t0 = f.tarea || (f.k ? labelK(f.k) : "") || "Sin tarea"; const t = /^[a-z0-9_]+$/.test(t0) ? labelK(t0) : t0; g = { key: "k|" + nk(t), tit: t, orden: t === "Sin tarea" ? 1e9 : 0, det: f.num || catTxt(f.cat) }; }
      else if (LG.tab === "dia") { const d = String(f.fecha || "").slice(0, 10) || "sin fecha"; g = { key: "d|" + d, tit: d === "sin fecha" ? "Sin fecha" : fechaCorta(d), orden: -(Date.parse(d) || 0), det: f.num || catTxt(f.cat) }; }
      else { g = grupoDe(f, obra.id, lista); if (g.malo) malos.push(f); }
      if (!grupos.has(g.key)) grupos.set(g.key, { key: g.key, tit: g.tit, orden: g.orden, fotos: [] });
      const tt0 = f.tarea && f.tarea !== f.k ? f.tarea : f.k ? labelK(f.k) : ""; const tt = /^[a-z0-9_]+$/.test(tt0) ? labelK(tt0) : tt0;
      grupos.get(g.key).fotos.push({ f, det: g.det, malo: !!g.malo, tt, cap: g.det || (LG.tab === "col" ? String(tt).split(/\s[·(\-–]/)[0] : "") || f.num || catTxt(f.cat) });
    });
    const L = [...grupos.values()].sort((a, b) => a.orden - b.orden || String(a.tit).localeCompare(String(b.tit), "es", { numeric: true }));
    L.forEach((g) => g.fotos.sort((a, b) => String(a.f.fecha || "").localeCompare(String(b.f.fecha || ""))));
    const aviso = LG.tab === "col" && malos.length ? `<div class="nm-lgav" role="status">⚠ ${malos.length === 1 ? "1 foto con nombre que no se reconoce" : malos.length + " fotos con nombre que no se reconoce"}: ${malos.slice(0, 3).map((f) => "«" + esc(f.num) + "»").join(", ")}. ${puedeRenombrar(malos[0].adjId) ? "Tocá ✎ para decir qué columna es." : ""}</div>` : "";
    const det = LG.det && grupos.get(LG.det);
    if (det) {
      return tabs + `<div class="nm-lgd"><button type="button" class="btn-ghost nm-lgvolver" data-nmlgv="1">‹ Todas</button><h4>${esc(det.tit)} · ${det.fotos.length} foto${det.fotos.length === 1 ? "" : "s"}</h4></div><div class="nm-lgl">${det.fotos.map((x) => { const f = x.f; const tit = x.det || (LG.tab === "col" ? x.tt : "") || f.num || catTxt(f.cat); const sub = [tit === x.tt ? f.num || "" : x.tt, f.por || "", f.fecha ? fechaCorta(f.fecha) : ""].filter(Boolean).join(" · "); return `<div class="nm-lgr${x.malo ? " nm-malo" : ""}">${thumb(f, "", x.malo)}<div class="nm-lgtx"><b>${esc(tit)}</b><small>${esc(sub)}</small>${x.malo ? `<small class="nm-am">nombre que no se reconoce: «${esc(f.num)}»</small>` : ""}</div>${puedeRenombrar(f.adjId) ? `<button type="button" class="nm-lgren" data-nmren="${esc(f.adjId)}" aria-label="Cambiar el nombre">✎</button>` : ""}</div>`; }).join("")}</div>` + (det.key === "o|" ? aviso : "");
    }
    return tabs + aviso + L.map((g) => `<div class="nm-lgg"><button type="button" class="nm-lggh" data-nmlgg="${esc(g.key)}"><b>${esc(g.tit)}</b><span>${g.fotos.length} foto${g.fotos.length === 1 ? "" : "s"} ›</span></button><div class="nm-lgs">${g.fotos.map((x) => thumb(x.f, x.cap, x.malo)).join("")}</div></div>`).join("");
  }
  document.addEventListener("click", (e) => {
    const t = e.target; if (off() || !t || !t.closest || !t.closest("#lgFotos")) return;
    const tb = t.closest("[data-nmlg]"); if (tb) { e.preventDefault(); e.stopPropagation(); LG.tab = tb.dataset.nmlg; LG.det = ""; try { localStorage.setItem(KLG, LG.tab); } catch (x) { } return intentar(() => window.__lgFotosPintar()); }
    const gg = t.closest("[data-nmlgg]"); if (gg) { e.preventDefault(); e.stopPropagation(); LG.det = gg.dataset.nmlgg; return intentar(() => window.__lgFotosPintar()); }
    if (t.closest("[data-nmlgv]")) { e.preventDefault(); e.stopPropagation(); LG.det = ""; return intentar(() => window.__lgFotosPintar()); }
    const rn = t.closest("[data-nmren]"); if (rn) { e.preventDefault(); e.stopPropagation(); renombrar(rn.dataset.nmren); }
  }, true);
  // otra obra: arranca desde la lista
  document.addEventListener("click", (e) => { const t = e.target; if (t && t.closest && t.closest("[data-lgabrir]")) LG.det = ""; }, true);

  // ==================================================================================== 🖼 Galería de la cuadrilla (Ángel 06/12: «sacale el pañol… un ícono Galería con carpetas de las obras… como álbumes por nombres de las obras… ahí abajo en su barra»)
  // Un álbum por obra de sus órdenes (la de hoy primero). Adentro, Por columna · Por tarea · Por día. Tocar una foto = el visor de siempre
  // (Enviar / Elegir / Borrar / ✎ Nombre con los permisos de siempre). Lee: las fotos de sus órdenes (en memoria) y, al abrir un álbum,
  // las fichas de esa obra (UNA consulta por obra, guardada 3 min). No escribe nada.
  const GA = { abierta: false, obra: "", tab: intentar(() => localStorage.getItem("ema.gal191.tab"), "") || "col", q: "", cache: {}, cargando: {}, det: "" };
  const galOn = () => !off() && esCrew();
  const hoyISO = () => intentar(() => window.fechaAISO(new Date()), new Date().toISOString().slice(0, 10));
  const fechaDeTs = (ts) => intentar(() => window.fechaAISO(new Date(ts)), "");
  function fotosDeOts(obraId) {
    const out = [];
    ots().forEach((o) => {
      if (!o || String(o.plazaId) !== String(obraId) || o.estado === "Anulada") return;
      const f = obj(obj(o.campo).fotos);
      Object.keys(f).forEach((id) => { const x = f[id]; if (!x || x.borrada || x.tipo === "video") return; out.push({ adjId: id, mini: x.mini || "", cat: x.cat || "otra", num: x.num || "", k: x.k || x.kx || "", tarea: x.tarea || x.tareaX || "", por: x.por || "", ts: x.ts || 0, fecha: x.ts ? fechaDeTs(x.ts) : String(o.fecha || ""), otId: o.id }); });
    });
    return out;
  }
  function fotosAlbum(obraId) {
    const m = new Map();
    fotosDeOts(obraId).forEach((f) => m.set(f.adjId, f));
    const c = GA.cache[obraId];
    const bor = new Set(arr(obj(obraDe(obraId)).fotosBorradas).map(String));
    if (c) c.l.forEach((x) => {
      if (!x || x.tipo === "video" || x.tipo === "pdf" || x.borrada) return;
      const id = String(x.adjId || x.id); if (bor.has(id)) return;
      const viejo = m.get(id) || {};
      m.set(id, Object.assign({}, viejo, { adjId: id, mini: x.mini || viejo.mini || "", cat: x.cat || x.categoria || viejo.cat || "otra", num: x.num != null ? x.num : viejo.num || "", k: x.k || viejo.k || "", tarea: x.tarea || viejo.tarea || "", por: x.por || viejo.por || "", ts: x.ts || viejo.ts || 0, fecha: String(x.fecha || viejo.fecha || (x.ts ? fechaDeTs(x.ts) : "")).slice(0, 10) }));
    });
    return [...m.values()].filter((f) => !bor.has(String(f.adjId))).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }
  async function cargarAlbum(obraId, forzar) {
    const c = GA.cache[obraId];
    if (!forzar && c && Date.now() - c.t < 180000) return;
    if (GA.cargando[obraId] || typeof window.fbFotosObraDe != "function") return;
    GA.cargando[obraId] = 1;
    try { const l = await window.fbFotosObraDe(obraId); GA.cache[obraId] = { t: Date.now(), l: arr(l) }; }
    catch (e) { GA.cache[obraId] = { t: Date.now() - 150000, l: c ? c.l : [], err: 1 }; }
    GA.cargando[obraId] = 0;
    if (GA.abierta) pintarGa();
  }
  function albumes() {
    const hoy = hoyISO(), M = new Map();
    ots().forEach((o) => {
      if (!o || !o.plazaId || o.estado === "Anulada") return;
      const id = String(o.plazaId);
      if (!M.has(id)) M.set(id, { id, nombre: nomObra(obraDe(id) || o) || String(o.plazaNombre || "").toUpperCase() || "Obra", hoy: false, ult: "" });
      const a = M.get(id); const f = String(o.fecha || "").slice(0, 10);
      if (f === hoy) a.hoy = true;
      if (f && f <= hoy && f > a.ult) a.ult = f;
    });
    return [...M.values()].map((a) => { const l = fotosAlbum(a.id); const uf = l[0] && l[0].fecha ? String(l[0].fecha).slice(0, 10) : ""; return Object.assign(a, { n: l.length, tapas: l.slice(0, 3), ult: uf > a.ult ? uf : a.ult }); })
      .sort((a, b) => (b.hoy - a.hoy) || String(b.ult).localeCompare(String(a.ult)) || a.nombre.localeCompare(b.nombre, "es"));
  }
  const cuandoDia = (d) => { if (!d) return ""; const hoy = hoyISO(); const ay = fechaDeTs(Date.now() - 864e5); return d === hoy ? "hoy" : d === ay ? "ayer" : intentar(() => d.slice(8, 10) + "/" + d.slice(5, 7), d); };
  const imgDe = (f, cls) => f && f.mini ? `<img${cls ? ` class="${cls}"` : ""} src="${esc(f.mini)}" alt="" loading="lazy">` : `<span${cls ? ` class="${cls} g9-vacia"` : ' class="g9-vacia"'}></span>`;
  function listaHtml() {
    const q = nk(GA.q), L = albumes().filter((a) => !q || nk(a.nombre).indexOf(q) >= 0);
    L.slice(0, 8).forEach((a) => { if (!GA.cache[a.id] && !GA.cargando[a.id]) setTimeout(() => cargarAlbum(a.id), 0); });   // las tapas: UNA consulta por obra (guardada 3 min)
    const tarj = L.map((a) => `<button type="button" class="g9-alb" data-g191a="${esc(a.id)}" aria-label="${esc(a.nombre)}, ${a.n} fotos"><span class="g9-tapa${a.tapas.length > 1 ? " g9-t" + Math.min(3, a.tapas.length) : ""}">${a.tapas.length ? a.tapas.map((f) => imgDe(f)).join("") : '<span class="g9-vacia g9-sin">📷</span>'}${a.hoy ? '<b class="g9-hoy">HOY</b>' : ""}</span><span class="g9-nom">${esc(a.nombre)}</span><small>${a.n ? a.n + " foto" + (a.n === 1 ? "" : "s") : "sin fotos todavía"}${a.ult ? " · " + esc(cuandoDia(a.ult)) : ""}</small></button>`).join("");
    return `<div class="g9-cab"><h2>Galería</h2><button type="button" class="v7-x g9-x" data-g191="x" aria-label="Cerrar">✕</button></div>
<label class="g9-busca"><span aria-hidden="true">🔎</span><input type="search" id="g9Q" placeholder="Buscar obra" value="${esc(GA.q)}" autocomplete="off"></label>
${L.length ? `<div class="g9-grilla">${tarj}</div>` : `<div class="g9-nada">${GA.q ? "No hay ninguna obra con ese nombre." : "Todavía no tenés obras con fotos. Cuando te den una orden, la obra aparece acá."}</div>`}`;
  }
  function gruposAlbum(obraId, l) {
    const lista = planoDe(obraId), G = new Map();
    l.forEach((f) => {
      let g;
      if (GA.tab === "tarea") { const t0 = f.tarea || (f.k ? labelK(f.k) : "") || "Sin tarea"; const t = /^[a-z0-9_]+$/.test(t0) ? labelK(t0) : t0; g = { key: "k|" + nk(t), tit: t, orden: t === "Sin tarea" ? 1e9 : 0 }; }
      else if (GA.tab === "dia") { const d = String(f.fecha || "").slice(0, 10) || "sin fecha"; g = { key: "d|" + d, tit: d === "sin fecha" ? "Sin fecha" : intentar(() => window.fechaCorta(d), d), orden: -(Date.parse(d) || 0) }; }
      else g = grupoDe(f, obraId, lista);
      if (!G.has(g.key)) G.set(g.key, { key: g.key, tit: g.tit, orden: g.orden, fotos: [] });
      G.get(g.key).fotos.push(f);
    });
    const L = [...G.values()].sort((a, b) => a.orden - b.orden || String(a.tit).localeCompare(String(b.tit), "es", { numeric: true }));
    L.forEach((g) => g.fotos.sort((a, b) => (a.ts || 0) - (b.ts || 0)));
    return L;
  }
  function albumHtml(obraId) {
    const o = obraDe(obraId), nom = nomObra(o || {}) || (albumes().find((a) => a.id === obraId) || {}).nombre || "Obra";
    const l = fotosAlbum(obraId), c = GA.cache[obraId];
    const tabs = `<div class="subtabs g9-tabs" role="tablist">${[["col", "Por columna"], ["tarea", "Por tarea"], ["dia", "Por día"]].map((x) => `<button type="button" class="subtab${GA.tab === x[0] ? " activo" : ""}" role="tab" aria-selected="${GA.tab === x[0]}" data-hdr="Galería" data-g191t="${x[0]}">${x[1]}</button>`).join("")}</div>`;
    const G = gruposAlbum(obraId, l);
    GA.orden = [].concat(...G.map((g) => g.fotos));
    let i = 0;
    const cuerpo = l.length ? G.map((g) => `<section class="g9-gr"><div class="g9-grc"><b>${esc(g.tit)}</b><span>${g.fotos.length} foto${g.fotos.length === 1 ? "" : "s"}</span></div><div class="g9-fs">${g.fotos.map((f) => `<button type="button" class="g9-f" data-g191f="${i++}" aria-label="${esc(f.num || catTxt(f.cat))}">${imgDe(f)}${f.num ? `<span>${esc(f.num)}</span>` : ""}</button>`).join("")}</div></section>`).join("")
      : `<div class="g9-nada">${GA.cargando[obraId] || !c ? "Buscando las fotos…" : c.err ? "No se pudieron traer las fotos (¿sin señal?). Probá de nuevo en un rato." : "Todavía no hay fotos de esta obra."}</div>`;
    return `<div class="g9-cab g9-cab2"><div><button type="button" class="g9-volver" data-g191="volver">‹ Galería</button><h2>${esc(nom)}</h2></div><button type="button" class="v7-x g9-x" data-g191="x" aria-label="Cerrar">✕</button></div>${tabs}${GA.cargando[obraId] && l.length ? '<div class="g9-carga" role="status">Buscando más fotos…</div>' : ""}${cuerpo}`;
  }
  function pintarGa() {
    let v = $("g191Ov");
    if (!GA.abierta) { v && v.remove(); document.body.classList.toggle("g191-on", !!(window.__pt191 && window.__pt191.abierta())); return; }
    if (!v) { v = document.createElement("div"); v.id = "g191Ov"; v.className = "g191-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Galería"); document.body.appendChild(v); }
    document.body.classList.add("g191-on");
    const foco = document.activeElement && document.activeElement.id === "g9Q", pos = foco ? document.activeElement.selectionStart : 0;
    const h = GA.obra ? albumHtml(GA.obra) : listaHtml();
    if (v.__h !== h) { const sc = v.__obra === GA.obra ? v.scrollTop : 0; v.innerHTML = `<div class="g9-in">${h}</div>`; v.__h = h; v.__obra = GA.obra; v.scrollTop = sc; }
    if (foco) { const q = $("g9Q"); if (q) { q.focus(); intentar(() => q.setSelectionRange(pos, pos)); } }
    setTimeout(() => intentar(() => window.__navN1 && window.__navN1.pintar()), 0);
  }
  function abrirGa(obraId) {
    if (!galOn()) return false;
    if (typeof PT != "undefined" && PT.abierta) cerrarPt();
    GA.abierta = true; GA.obra = obraId ? String(obraId) : "";
    if (GA.obra) cargarAlbum(GA.obra);
    pintarGa(); const v = $("g191Ov"); v && (v.scrollTop = 0);
    return true;
  }
  function cerrarGa() { GA.abierta = false; GA.obra = ""; pintarGa(); setTimeout(() => intentar(() => window.__navN1 && window.__navN1.pintar()), 0); }
  document.addEventListener("click", (e) => {
    const t = e.target; if (!t || !t.closest) return;
    // otra pestaña de la barra: se cierra la galería
    const nb = t.closest("#navN1 [data-n1]"); if (nb && GA.abierta && nb.dataset.n1 !== "galeria") { cerrarGa(); return; }
    const v = t.closest("#g191Ov"); if (!v) return;
    if (t.closest('[data-g191="x"]')) { e.preventDefault(); if (GA.obra) { GA.obra = ""; pintarGa(); } else cerrarGa(); return; }
    if (t.closest('[data-g191="volver"]')) { e.preventDefault(); GA.obra = ""; pintarGa(); return; }
    const a = t.closest("[data-g191a]"); if (a) { e.preventDefault(); abrirGa(a.dataset.g191a); return; }
    const tb = t.closest("[data-g191t]"); if (tb) { e.preventDefault(); GA.tab = tb.dataset.g191t; try { localStorage.setItem("ema.gal191.tab", GA.tab); } catch (x) { } pintarGa(); return; }
    const f = t.closest("[data-g191f]"); if (f) {
      e.preventDefault();
      const o = obraDe(GA.obra), L = (GA.orden || []).map((x) => ({ id: x.adjId, mini: x.mini, titulo: x.num || catTxt(x.cat), sub: [o ? nomObra(o) : "", String(x.por || "").split(" ")[0], x.ts ? cuando(new Date(x.ts)) : x.fecha ? cuandoDia(String(x.fecha).slice(0, 10)) : ""].filter(Boolean).join(" · ") }));
      intentar(() => window.emaGaleria.abrir(L, +f.dataset.g191f));
    }
  }, true);
  document.addEventListener("input", (e) => { if (e.target && e.target.id === "g9Q") { GA.q = e.target.value; pintarGa(); } });
  // cambió algo (foto nueva, nombre cambiado, foto borrada): se vuelve a leer el álbum
  ["fotos-movidas"].forEach((ev) => document.addEventListener(ev, () => { if (GA.abierta && GA.obra) { cargarAlbum(GA.obra, true); pintarGa(); } }));
  setInterval(() => { if (GA.abierta && !document.hidden && !(window.emaGaleria && window.emaGaleria.abierta && window.emaGaleria.abierta())) pintarGa(); }, 4000);
  // el pañol no lo ven (Ángel): la barra pone «Galería» en su lugar (navBarra) y el menú esconde «Pañol»
  setInterval(() => { intentar(() => document.body.classList.toggle("g191-crew", galOn())); }, 1500);
  intentar(() => document.body.classList.toggle("g191-crew", galOn()));
  window.__gal191 = { on: galOn, abrir: abrirGa, cerrar: cerrarGa, abierta: () => GA.abierta, albumes, fotosAlbum, cargarAlbum, estado: () => ({ abierta: GA.abierta, obra: GA.obra, tab: GA.tab, q: GA.q, cache: Object.keys(GA.cache) }) };

  // ==================================================================================== ⭐ Puntos de la cuadrilla (Ángel 06/12: «que salga el tema de los puntos… y cada tarea… en la pantalla de inicio y en la barra»)
  // Lo mismo que cuenta Producción (__quincenas.calcular: lo aprobado) + lo de sus órdenes sin cerrar (puntosDeOrden, «a confirmar»);
  // cada tarea con su cuenta (__auditPuntos.explicarOrden, el texto «yo»). Sin plata. Solo lee lo que hay en memoria.
  const PT = { abierta: false, prev: false, obra: "", cache: null };
  const ptOn = () => !off() && esCrew() && !!window.__quincenas;
  const num1 = (n) => { const t = Math.round((+n || 0) * 10) / 10; return intentar(() => window.fmt(t, Number.isInteger(t) ? 0 : 1), String(t).replace(".", ",")); };
  const isoMenos = (iso, d) => { const D = new Date(iso + "T12:00:00"); D.setDate(D.getDate() - d); return intentar(() => window.fechaAISO(D), D.toISOString().slice(0, 10)); };
  const diaTxt = (f) => { const hoy = hoyISO(); if (f === hoy) return "Hoy"; if (f === isoMenos(hoy, 1)) return "Ayer"; const D = new Date(f + "T12:00:00"); return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][D.getDay()] + " " + f.slice(8, 10) + "/" + f.slice(5, 7); };
  const miClave = () => nk(yo().personaClave || per());
  const esMiaOt = (o) => { const c = miClave(); return !!o && (arr(o.personalNombres).some((x) => nk(x) === c) || arr(o.personal).some((x) => nk(typeof x == "string" ? x : x && x.nombre) === nk(per()))); };
  function ptDatos(prev) {
    const Q = window.__quincenas; if (!Q) return null;
    let q = Q.qInfo(Q.qDe(hoyISO())); if (prev) q = Q.qInfo(Q.qDe(isoMenos(q.desde, 1)));
    const firma = q.key + "|" + ots().length + "|" + ots().reduce((s, o) => s + ((o && o.cierre && o.cierre.cerradoTs) || 0) + Object.keys(obj(obj(o && o.campo).marcas)).length, 0);
    if (PT.cache && PT.cache.firma === firma && Date.now() - PT.cache.t < 15000) return PT.cache.d;
    const yoN = nk(per());
    const pe = intentar(() => arr(Q.calcular(q.desde, q.hasta).personas).find((x) => nk(x.nombre) === yoN), null) || { ordenes: [] };
    const apr = arr(pe.ordenes).map((x) => ({ numero: x.numero || "", fecha: String(x.fecha || ""), plaza: x.plaza || "", pts: +x.pts || 0, ok: true }));
    const yaN = new Set(apr.map((x) => x.numero));
    const esp = ots().filter((o) => o && esMiaOt(o) && o.estado !== "Anulada" && !(o.cierre && o.cierre.cerradoTs) && String(o.fecha || "") >= q.desde && String(o.fecha || "") <= q.hasta && String(o.fecha || "") <= hoyISO() && !yaN.has(o.numero))
      .map((o) => { const m = intentar(() => window.puntosDeOrden(o), null); const f = m ? arr(m.porPersona).find((b) => nk(b.nombre) === yoN) : null; return { numero: o.numero || "", fecha: String(o.fecha || ""), plaza: o.plazaNombre || "", pts: (f && +f.pts) || 0, ok: false }; });
    const lista = apr.concat(esp).map((x) => { const o = ots().find((y) => y && y.numero === x.numero) || null; return Object.assign(x, { o, obraId: o ? String(o.plazaId || "") : "", obraN: (o && nomObra(obraDe(o.plazaId) || o)) || String(x.plaza || "").toUpperCase() || "Sin obra" }); }).sort((a, b) => b.fecha.localeCompare(a.fecha));
    const tA = apr.reduce((s, x) => s + x.pts, 0), tE = esp.reduce((s, x) => s + x.pts, 0);
    const d = { q, lista, tA, tE, total: tA + tE, hoy: lista.filter((x) => x.fecha === hoyISO()).reduce((s, x) => s + x.pts, 0) };
    PT.cache = { firma, t: Date.now(), d };
    return d;
  }
  function tareasDe(x) {
    if (!x.o) return [];
    const e = intentar(() => window.__auditPuntos.explicarOrden(x.o.id, { persona: per() }), null);
    const det = e && e.suyos ? arr(e.suyos.detalle) : [];
    if (det.length) return det.map((t) => { const tt = String(t.tarea || ""); const todo = /^toda la orden$/i.test(tt); return { tarea: todo ? "Puntos de la orden (puestos por la oficina)" : CAP(tt), pts: +t.pts || 0, cuenta: String(t.yo || t.como || "").replace(/^[^:]*:\s*/, ""), todo }; });
    return intentar(() => arr(window.__mtAPI.tareas(x.o)), []).map((t) => ({ tarea: t.label || labelK(t.k), pts: null, cuenta: "" }));
  }
  const corta = (t) => String(t || "").replace(/\s*\(.*$/, "").trim();
  function enHoy(h) {
    if (!ptOn()) return h;
    const d = intentar(() => ptDatos(false), null); if (!d) return h;
    const dias = []; for (let f = d.q.desde; f <= d.q.hasta; f = isoMenos(f, -1)) dias.push(f);
    const porDia = {}; d.lista.forEach((x) => { porDia[x.fecha] = (porDia[x.fecha] || 0) + x.pts; });
    const mx = Math.max(1, ...Object.values(porDia));
    const barras = dias.map((f) => `<i class="${f === hoyISO() ? "h" : ""}${f > hoyISO() ? " fu" : ""}" style="height:${porDia[f] ? Math.max(8, Math.round(porDia[f] / mx * 100)) : 3}%" title="${esc(diaTxt(f))}: ${num1(porDia[f] || 0)}"></i>`).join("");
    const grupos = []; d.lista.forEach((x) => { let g = grupos.find((y) => y.fecha === x.fecha && y.obraN === x.obraN); if (!g) grupos.push(g = { fecha: x.fecha, obraN: x.obraN, pts: 0, xs: [] }); g.pts += x.pts; g.xs.push(x); });
    const ult = grupos.slice(0, 2).map((g) => { const ts = [].concat(...g.xs.map((x) => tareasDe(x).filter((t) => !t.todo).map((t) => corta(t.tarea)))).filter(Boolean); return `<button type="button" class="pt9-dia" data-pt191="abrir"><span><b>${esc(diaTxt(g.fecha))} · ${esc(g.obraN)}</b><small>${esc([...new Set(ts)].slice(0, 3).join(" · ") || "—")}</small></span><em>${!g.pts && g.xs.some((x) => !x.ok) ? '<i class="pt9-ac">a confirmar</i>' : num1(g.pts)}</em></button>`; }).join("");
    const card = `<section class="pt9-card"><div class="pt9-et">TUS PUNTOS · QUINCENA ${esc(d.q.desde.slice(8, 10))} AL ${esc(d.q.hasta.slice(8, 10) + "/" + d.q.hasta.slice(5, 7))}</div><div class="pt9-big">${num1(d.total)} <span>pts</span></div>${d.hoy ? `<span class="pt9-hoy">+${num1(d.hoy)} hoy</span>` : ""}${d.tE ? `<span class="pt9-pe">${num1(d.tE)} a confirmar</span>` : ""}<div class="pt9-bars" aria-hidden="true">${barras}</div><div class="pt9-bx"><span>${esc(d.q.desde.slice(8, 10) + "/" + d.q.desde.slice(5, 7))}</span><span>${esc(d.q.hasta.slice(8, 10) + "/" + d.q.hasta.slice(5, 7))}</span></div>${ult ? `<div class="pt9-ult">${ult}</div>` : ""}<button type="button" class="pt9-ver" data-pt191="abrir">Ver de qué son ›</button></section>`;
    return String(h).replace('<div class="cd-cu">', '<div class="cd-cu">' + card);
  }
  function ptListaHtml() {
    const d = ptDatos(PT.prev);
    const tabs = `<div class="subtabs g9-tabs" role="tablist"><button type="button" class="subtab${PT.prev ? "" : " activo"}" role="tab" aria-selected="${!PT.prev}" data-hdr="Puntos" data-pt191q="0">Esta quincena</button><button type="button" class="subtab${PT.prev ? " activo" : ""}" role="tab" aria-selected="${PT.prev}" data-hdr="Puntos" data-pt191q="1">La anterior</button></div>`;
    if (!d) return tabs + '<div class="g9-nada">No se pudieron contar los puntos.</div>';
    const O = new Map(); d.lista.forEach((x) => { const k = x.obraId || x.obraN; if (!O.has(k)) O.set(k, { k, n: x.obraN, pts: 0, pe: false, dias: new Set(), ts: new Set() }); const g = O.get(k); g.pts += x.pts; if (!x.ok) g.pe = true; g.dias.add(x.fecha); tareasDe(x).forEach((t) => t.tarea && !t.todo && g.ts.add(corta(t.tarea).toLowerCase())); });
    const L = [...O.values()].sort((a, b) => b.pts - a.pts), mx = Math.max(1, ...L.map((g) => g.pts));
    const diasCon = new Set(d.lista.map((x) => x.fecha)).size;
    return `<div class="g9-cab"><h2>⭐ Mis puntos</h2><button type="button" class="v7-x g9-x" data-pt191="x" aria-label="Cerrar">✕</button></div>${tabs}
<section class="pt9-card"><div class="pt9-et">${esc(d.q.rango || d.q.desde + " al " + d.q.hasta)} · ${diasCon} DÍA${diasCon === 1 ? "" : "S"} CON TAREA</div><div class="pt9-big">${num1(d.total)} <span>pts</span></div><div class="pt9-sub">${num1(d.tA)} aprobados${d.tE ? ` · <b class="pt9-am">${num1(d.tE)} a confirmar</b> (la oficina todavía no cerró la orden)` : ""}</div></section>
${L.length ? `<div class="pt9-secc">POR OBRA</div>` + L.map((g) => `<button type="button" class="pt9-ob" data-pt191o="${esc(g.k)}"><span class="pt9-obh"><b>${esc(g.n)}</b><em>${!g.pts && g.pe ? '<i class="pt9-ac">a confirmar</i>' : num1(g.pts)}</em></span><small>${g.dias.size} día${g.dias.size === 1 ? "" : "s"}${g.ts.size ? " · " + esc([...g.ts].slice(0, 4).join(", ")) : ""}</small><span class="pt9-barra"><i style="width:${Math.max(3, Math.round(g.pts / mx * 100))}%"></i></span></button>`).join("") : `<div class="g9-nada">Todavía no hay puntos en esta quincena.</div>`}
<button type="button" class="pt9-link" data-pt191="records">🔥 Mis récords ›</button>`;
  }
  function ptObraHtml() {
    const d = ptDatos(PT.prev), xs = d ? d.lista.filter((x) => (x.obraId || x.obraN) === PT.obra) : [];
    const tot = xs.reduce((s, x) => s + x.pts, 0), n = xs[0] ? xs[0].obraN : "";
    const secc = xs.map((x) => `<section class="pt9-ot"><div class="pt9-et">${esc(diaTxt(x.fecha).toUpperCase())} · ${esc(x.numero)}</div>${tareasDe(x).map((t) => `<div class="pt9-ta"><span><b>${esc(t.tarea)}</b>${t.cuenta ? `<small>${esc(t.cuenta)}</small>` : ""}<i class="pt9-est ${x.ok ? "ok" : "pe"}">${x.ok ? "✓ aprobado" : "a confirmar"}</i></span><em>${t.pts == null ? "" : num1(t.pts)}</em></div>`).join("") || `<div class="pt9-ta"><span><b>${esc(x.numero)}</b></span><em>${num1(x.pts)}</em></div>`}</section>`).join("");
    return `<div class="g9-cab g9-cab2"><div><button type="button" class="g9-volver" data-pt191="volver">‹ Mis puntos</button><h2>${esc(n)} · ${num1(tot)} pts</h2></div><button type="button" class="v7-x g9-x" data-pt191="x" aria-label="Cerrar">✕</button></div>${secc || '<div class="g9-nada">Nada en esta obra.</div>'}<button type="button" class="pt9-rec" data-pt191="reclamo">¿Te falta algo? Avisale a la oficina ›</button>`;
  }
  function pintarPt() {
    let v = $("pt191Ov");
    document.body.classList.toggle("g191-on", PT.abierta || GA.abierta);
    if (!PT.abierta) { v && v.remove(); return; }
    if (!v) { v = document.createElement("div"); v.id = "pt191Ov"; v.className = "g191-ov no-print"; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Mis puntos"); document.body.appendChild(v); }
    const h = PT.obra ? ptObraHtml() : ptListaHtml();
    if (v.__h !== h) { const sc = v.__o === PT.obra ? v.scrollTop : 0; v.innerHTML = `<div class="g9-in">${h}</div>`; v.__h = h; v.__o = PT.obra; v.scrollTop = sc; }
    setTimeout(() => intentar(() => window.__navN1 && window.__navN1.pintar()), 0);
  }
  function abrirPt() { if (!ptOn()) return false; if (GA.abierta) cerrarGa(); PT.abierta = true; PT.obra = ""; pintarPt(); return true; }
  function cerrarPt() { PT.abierta = false; PT.obra = ""; pintarPt(); setTimeout(() => intentar(() => window.__navN1 && window.__navN1.pintar()), 0); }
  document.addEventListener("click", (e) => {
    const t = e.target; if (!t || !t.closest) return;
    const nb = t.closest("#navN1 [data-n1]"); if (nb && PT.abierta && nb.dataset.n1 !== "puntos") { cerrarPt(); return; }
    const b = t.closest("[data-pt191]");
    if (b && b.dataset.pt191 === "abrir") { e.preventDefault(); e.stopPropagation(); abrirPt(); return; }
    if (!t.closest("#pt191Ov")) return;
    if (b) {
      e.preventDefault(); const a = b.dataset.pt191;
      if (a === "x") { if (PT.obra) { PT.obra = ""; pintarPt(); } else cerrarPt(); }
      else if (a === "volver") { PT.obra = ""; pintarPt(); }
      else if (a === "records") { cerrarPt(); intentar(() => window.__cuadrillaDia.ir("puntos")); }
      else if (a === "reclamo") { const n = (ptDatos(PT.prev).lista.find((x) => (x.obraId || x.obraN) === PT.obra) || {}); cerrarPt(); intentar(() => window.__asistenteAbrir("Me parece que me faltan puntos en " + (n.obraN || "una obra") + (n.numero ? " (" + n.numero + ")" : "") + ": ")); }
      return;
    }
    const q = t.closest("[data-pt191q]"); if (q) { e.preventDefault(); PT.prev = q.dataset.pt191q === "1"; PT.obra = ""; pintarPt(); return; }
    const o = t.closest("[data-pt191o]"); if (o) { e.preventDefault(); PT.obra = o.dataset.pt191o; pintarPt(); const v = $("pt191Ov"); v && (v.scrollTop = 0); }
  }, true);
  window.__pt191 = { on: ptOn, abrir: abrirPt, cerrar: cerrarPt, abierta: () => PT.abierta, datos: ptDatos, tareasDe, enHoy, estado: () => ({ abierta: PT.abierta, prev: PT.prev, obra: PT.obra }) };
  // la pestaña de la barra que está abierta como hoja (Galería o Puntos)
  window.__nav191 = () => (GA.abierta ? "galeria" : PT.abierta ? "puntos" : "");

  window.__nom191 = { on: () => !off(), reconocer, tareaPara, planoDe, pedirNombre, cerrarHoja, galeria, abrirGaleria, exif, eligB, dsFn, pintarBar, bloqueTarea, fotosTarea, obraHtml, renombrar, puedeRenombrar, legajoHtml, sacarEnTarea, elegirNombre, stk, recientes,
    estado: () => ({ hoja: H ? { titulo: H.titulo, obraId: H.obraId } : null, stk: JSON.parse(JSON.stringify(STK)), gal: G.ctx ? { n: G.items.length, ok: G.items.filter((x) => x.ok).length, msg: G.msg } : null, lg: Object.assign({}, LG), bar: !!$("nmBar") }) };
})();
