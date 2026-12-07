// v199 · Remitos y facturas a la vista (Ángel 07/12/2026: «cuando ponemos los precios con escanear con la foto… tiene que
// quedar registrado esa factura, la foto o el PDF… cuando entrás al material y te sale el precio, ver el remito, los
// últimos, así como la galería… que te lleva a la galería, al álbum ese… para oficina también tiene que estar una galería
// así como hicimos para cuadrillas, con los álbumes»).
// - Cada remito/factura cargado con la IA (entrada, «💲 Solo precios» o completar) guarda su foto o PDF (ya lo hacía
//   la v138, salvo «completar» con solo precios) y ahora además: la miniatura de cada página (en el adjunto y en el
//   resumen) y los códigos del pañol que tiene (`codigos`, para encontrarlo desde la ficha del material).
// - Ficha del material (#pfModal): «🧾 Remitos y facturas» con los últimos (miniatura, proveedor, N°, fecha, precio de
//   ESE material); tocar uno abre la Galería en el álbum «Remitos y facturas», en ese remito.
// - Galería (la de la cuadrilla, v191) también para Administración, Oficina, Pañol y Dirección (menú «🖼 Galería»):
//   un álbum por obra + el álbum «🧾 Remitos y facturas» (por mes / por proveedor, buscador, cada remito con sus páginas).
// Lee: los resúmenes por mes (una consulta por mes, de a 6) y, desde la ficha, UNA consulta por código. No borra nada.
(function () {
  "use strict";
  const off = () => !!window.__v199No;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[a]);
  const nk = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const arr = (x) => (Array.isArray(x) ? x : []);
  const intentar = (fn, def) => { try { return fn(); } catch (e) { return def; } };
  const yo = () => intentar(() => (window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || {}, {}) || {};
  const rol = () => String(yo().rol || "");
  const perm = (h) => intentar(() => (window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "oculto"), "oculto");
  const esCrew = () => /^(cuadrilla|operario)$/.test(rol()) || intentar(() => !!(window.__cuadrilla && window.__cuadrilla.esCrew && window.__cuadrilla.esCrew()), false);
  // quién ve la galería de la oficina y los remitos de la ficha (con precios): admin, oficina, pañol, Dirección (o quien edita el pañol)
  const ve = () => !off() && !window.__v191No && !esCrew() && !!window.__fbUser && (/^(admin|oficina|panol|direccion)$/.test(rol()) || perm("stock") === "editar");
  const db = () => (window.firebase && firebase.firestore ? firebase.firestore() : null);
  const money = (n) => intentar(() => (typeof formatMoney == "function" ? formatMoney(n) : "$ " + n), "$ " + n);
  const fechaTxt = (d) => { d = String(d || "").slice(0, 10); return /^\d{4}-\d\d-\d\d$/.test(d) ? d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4) : ""; };
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const mesTxt = (m) => (/^\d{4}-\d\d$/.test(m) ? MESES[+m.slice(5) - 1] + " " + m.slice(0, 4) : "Sin fecha");
  const mesAtras = (k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - k); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
  const provN = (p) => intentar(() => window.__remitoFoto.provN(p), nk(p));
  const numN = (n) => intentar(() => window.__remitoFoto.numN(n), String(n || "").replace(/[^0-9a-z]/gi, ""));
  const claveDe = (p, n) => provN(p) + "|" + numN(n);

  // ------------------------------------------------------------------ al guardar: miniatura y códigos
  const MINI = {};
  function miniDe(dataUrl, lado) {
    return new Promise((res) => {
      try {
        const im = new Image();
        im.onload = () => { try { const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.6)); } catch (e) { res(""); } };
        im.onerror = () => res(""); im.src = dataUrl;
      } catch (e) { res(""); }
    });
  }
  function codigos(renglones, prev) {
    const s = new Set(arr(prev).map(String));
    arr(renglones).forEach((r) => { if (r && r.codigo != null && r.codigo !== "" && !r.afuera) s.add(String(r.codigo)); });
    return [...s];
  }
  window.__rm199cod = (o, prev) => codigos(o, prev);
  window.__rm199minis = (ids, prev) => arr(ids).map((id, i) => MINI[id] || arr(prev)[i] || "");
  function envolver() {
    const f = window.fbAdjuntoGuardar;
    if (typeof f != "function" || f.__rm199) return;
    const n = async function (doc) {
      if (off() || !doc || typeof doc != "object") return f.apply(this, arguments);
      try {
        if (doc.tipo === "remito" && !doc.mini && /^data:image\//.test(doc.dataUrl || "")) { const m = await miniDe(doc.dataUrl, 160); if (m) doc.mini = m; }
        if (doc.tipo === "remitoRes") { doc.codigos = codigos(doc.renglones); doc.minis = window.__rm199minis(doc.fotoIds); }
      } catch (e) { }
      const id = await f.apply(this, arguments);
      try {
        if (id && doc.tipo === "remito" && doc.mini) MINI[id] = doc.mini;
        if (id && doc.tipo === "remitoRes") { RM.items.set(id, Object.assign({ id }, doc)); RM.cod = {}; }
      } catch (e) { }
      return id;
    };
    intentar(() => window.__heredar && window.__heredar(n, f));
    n.__rm199 = 1; window.fbAdjuntoGuardar = n;
  }
  envolver(); setInterval(envolver, 3000);

  // ------------------------------------------------------------------ los remitos (de la base y de los movimientos)
  const RM = { items: new Map(), meses: 0, cargando: false, err: false, cod: {}, q: "", tab: intentar(() => localStorage.getItem("ema.rm199.tab"), "") || "mes", sel: "", filtro: "" };
  async function cargar(forzar, mas) {
    if (RM.cargando || !db()) return;
    if (!forzar && !mas && RM.meses && Date.now() - (RM.t || 0) < 180000) return;
    RM.cargando = true;
    const n = mas ? 6 : Math.max(6, RM.meses || 0), desde = mas ? RM.meses : 0;
    try {
      for (let k = desde; k < desde + n; k++) {
        const s = await db().collection("adjuntos").where("tipo", "==", "remitoRes").where("mes", "==", mesAtras(k)).get();
        s.forEach((d) => RM.items.set(d.id, Object.assign({ id: d.id }, d.data())));
      }
      RM.meses = Math.max(RM.meses, desde + n); RM.err = false; RM.t = Date.now();
    } catch (e) { RM.err = true; }
    RM.cargando = false;
  }
  async function cargarCod(cod) {
    const c = RM.cod[cod];
    if (c && (c.cargando || Date.now() - c.t < 180000)) return;
    RM.cod[cod] = { t: Date.now(), cargando: 1 };
    try {
      const s = await db().collection("adjuntos").where("codigos", "array-contains", String(cod)).limit(30).get();
      s.forEach((d) => { const x = d.data(); if (x && x.tipo === "remitoRes") RM.items.set(d.id, Object.assign({ id: d.id }, x)); });
      RM.cod[cod] = { t: Date.now() };
    } catch (e) { RM.cod[cod] = { t: Date.now() - 150000, err: 1 }; }
  }
  function norm(x) {
    const fotos = arr(x.fotoIds);
    return { id: x.id, prov: String(x.proveedor || "").trim(), num: String(x.numero || x.remito || "").trim(), fecha: String(x.fecha || "").slice(0, 10), ts: x.ts || 0, modo: x.modo || "entrada", moneda: x.moneda || "ARS", total: x.total || 0, fotoIds: fotos, minis: arr(x.minis), pdf: !!x.pdf, renglones: arr(x.renglones), por: x.por || "", codigos: arr(x.codigos).length ? arr(x.codigos).map(String) : codigos(x.renglones), doc: x };
  }
  // entradas del pañol con la foto del remito que no tienen su resumen (las de antes de la v138, o meses sin leer)
  function deMovimientos() {
    const G = new Map();
    intentar(() => arr(window.stockMovimientos), []).forEach((m) => {
      if (!m || m.tipo !== "entrada" || m.anulado || !(m.fotoId || arr(m.fotoIds).length)) return;
      const k = claveDe(m.proveedor, m.remito);
      if (!G.has(k)) G.set(k, { id: "mov:" + k, prov: String(m.proveedor || "").trim(), num: String(m.remito || "").trim(), fecha: String(m.fecha || "").slice(0, 10), ts: m.ts || 0, modo: "entrada", moneda: "ARS", total: 0, fotoIds: arr(m.fotoIds).length ? arr(m.fotoIds).slice() : [m.fotoId], minis: [], pdf: false, renglones: [], codigos: [], movs: [] });
      const g = G.get(k); g.movs.push(m); g.codigos.push(String(m.codigo));
      g.renglones.push({ codigo: m.codigo, desc: m.desc, cant: m.cantidad, un: m.un, precioDespues: m.precioUnit != null ? m.precioUnit : null, mov: m.numero || "" });
    });
    return [...G.values()];
  }
  function todos() {
    const L = [...RM.items.values()].map(norm), claves = new Set(L.map((r) => claveDe(r.prov, r.num)));
    deMovimientos().forEach((g) => { if (!claves.has(claveDe(g.prov, g.num))) L.push(g); });
    return L.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || (b.ts || 0) - (a.ts || 0));
  }
  const delCodigo = (cod) => todos().filter((r) => r.codigos.indexOf(String(cod)) >= 0 || r.renglones.some((x) => String(x.codigo) === String(cod)));
  function precioDe(r, cod) {
    const x = r.renglones.find((y) => String(y.codigo) === String(cod)) || {};
    if (x.precioDespues != null && isFinite(x.precioDespues)) return { v: x.precioDespues, txt: "sin IVA" };
    const n0 = numN(r.num), p0 = provN(r.prov);
    const m = arr(r.movs).find((y) => String(y.codigo) === String(cod)) || intentar(() => arr(window.stockMovimientos).find((y) => y && y.tipo === "entrada" && !y.anulado && String(y.codigo) === String(cod) && y.precioUnit != null && numN(y.remito) === n0 && provN(y.proveedor) === p0), null);
    if (m && m.precioUnit != null) return { v: m.precioUnit, txt: "sin IVA" };
    if (x.precio != null && isFinite(x.precio)) return { v: x.precio, txt: r.moneda === "USD" ? "U$S, del remito" : "del remito" };
    return null;
  }
  const esPdf = (r, i) => r.pdf && i === r.fotoIds.length - 1;
  function tapa(r, i, cls) {
    i = i || 0;
    if (r.minis[i]) return `<img class="${cls || ""}" src="${esc(r.minis[i])}" alt="" loading="lazy">`;
    return `<span class="${cls || ""} rm9-tile">${esPdf(r, i) ? "📄<small>PDF</small>" : r.fotoIds.length ? "🧾<small>" + (r.fotoIds.length > 1 ? "pág. " + (i + 1) : "foto") + "</small>" : "🧾<small>sin foto</small>"}</span>`;
  }

  // ------------------------------------------------------------------ ficha del material
  function fichaHtml(cod) {
    const L = delCodigo(cod), c = RM.cod[cod] || {};
    const tarj = L.slice(0, 4).map((r) => { const p = precioDe(r, cod); return `<button type="button" class="rm9-c" data-rm9c="${esc(r.id)}" data-rm9cod="${esc(cod)}">${tapa(r, 0, "rm9-img")}<span class="rm9-tx"><b>${esc(r.prov || "Sin proveedor")}</b><small>N° ${esc(r.num || "—")} · ${esc(fechaTxt(r.fecha) || "sin fecha")}</small>${p ? `<small class="rm9-pr">${esc(money(p.v))} <i>${esc(p.txt)}</i></small>` : ""}</span></button>`; }).join("");
    return `<div class="rm9-t"><b>🧾 Remitos y facturas</b>${L.length ? `<button type="button" class="rm9-link" data-rm9="todos" data-rm9cod="${esc(cod)}">${L.length > 4 ? "Ver los " + L.length + " en la Galería ›" : "Ver en la Galería ›"}</button>` : ""}</div>${L.length ? `<div class="rm9-tira">${tarj}</div>` : `<p class="rm9-nada">${c.cargando || RM.cargando ? "Buscando los remitos…" : "Todavía no hay remitos ni facturas cargados con foto para este material."}</p>`}`;
  }
  async function decorarFicha() {
    const m = $("pfModal"); if (!m || !ve()) return;
    const f = m.querySelector("#pfFoto[data-cod]"), cod = f && f.dataset.cod; if (!cod) return;
    let b = $("rm199Box");
    if (!b) { const fo = m.querySelector(".pf-form"); if (!fo) return; b = document.createElement("div"); b.id = "rm199Box"; b.className = "rm9-box"; fo.parentNode.insertBefore(b, fo); }
    b.dataset.cod = cod;
    const pintar = () => { if ($("rm199Box") === b && b.dataset.cod === cod) { const h = fichaHtml(cod); if (b.__h !== h) { b.innerHTML = h; b.__h = h; } } };
    pintar();
    await Promise.all([cargarCod(cod), cargar(false)]);
    pintar();
  }
  intentar(() => new MutationObserver((l) => { if (l.some((x) => [].some.call(x.addedNodes, (n) => n.id === "pfModal"))) setTimeout(decorarFicha, 0); }).observe(document.body, { childList: true }));

  // ------------------------------------------------------------------ el álbum «Remitos y facturas» dentro de la Galería
  function extra(q) {
    if (!ve()) return [];
    const L = todos(), nom = "🧾 REMITOS Y FACTURAS";
    if (q && nk(nom).indexOf(nk(q)) < 0 && "remitos facturas".indexOf(nk(q)) < 0) return [];
    const tapas = L.filter((r) => r.minis[0]).slice(0, 3).map((r) => ({ mini: r.minis[0] }));
    return [{ id: "__remitos", nombre: nom, hoy: false, ult: "", n: L.length, tapas, sub: RM.cargando && !L.length ? "buscando…" : L.length ? L.length + " remito" + (L.length === 1 ? "" : "s") + (L[0] && L[0].fecha ? " · el último " + fechaTxt(L[0].fecha) : "") : "todavía ninguno" }];
  }
  function filtrados() {
    const q = nk(RM.q);
    return todos().filter((r) => (!RM.filtro || r.codigos.indexOf(RM.filtro) >= 0 || r.renglones.some((x) => String(x.codigo) === RM.filtro)) && (!q || nk([r.prov, r.num, fechaTxt(r.fecha)].concat(r.renglones.map((x) => (x.codigo || "") + " " + (x.desc || ""))).join(" ")).indexOf(q) >= 0));
  }
  const cab = (tit, volver) => `<div class="g9-cab g9-cab2"><div>${volver}<h2>${tit}</h2></div><button type="button" class="v7-x g9-x" data-g191="x" aria-label="Cerrar">✕</button></div>`;
  function listaHtml() {
    const L = filtrados(), G = new Map();
    L.forEach((r) => { const k = RM.tab === "prov" ? nk(r.prov) || "~" : String(r.fecha).slice(0, 7) || "~"; if (!G.has(k)) G.set(k, { tit: RM.tab === "prov" ? r.prov || "Sin proveedor" : mesTxt(String(r.fecha).slice(0, 7)), l: [] }); G.get(k).l.push(r); });
    const grupos = [...G.entries()].sort((a, b) => (RM.tab === "prov" ? a[0].localeCompare(b[0], "es") : b[0].localeCompare(a[0]))).map((e) => e[1]);
    const tarj = (r) => { const p = RM.filtro ? precioDe(r, RM.filtro) : null; return `<button type="button" class="rm9-r" data-rm9r="${esc(r.id)}">${tapa(r, 0, "rm9-rimg")}<span class="rm9-tx"><b>${esc(r.prov || "Sin proveedor")}</b><small>N° ${esc(r.num || "—")} · ${esc(fechaTxt(r.fecha) || "sin fecha")}</small><small>${r.modo === "precios" ? "💲 Solo precios" : "📦 Entrada"}${r.renglones.length ? " · " + r.renglones.length + " renglón" + (r.renglones.length === 1 ? "" : "es") : ""}${r.fotoIds.length > 1 ? " · " + r.fotoIds.length + " págs." : ""}</small>${p ? `<small class="rm9-pr">${esc(money(p.v))} <i>${esc(p.txt)}</i></small>` : r.total ? `<small class="rm9-pr">total ${esc(r.moneda === "USD" ? "U$S " + r.total : money(r.total))}</small>` : ""}</span></button>`; };
    const filtro = RM.filtro ? `<div class="rm9-filtro">Solo los del código <b>${esc(RM.filtro)}</b>${esc(intentar(() => { const p = (window.catalogoCompleto ? catalogoCompleto() : []).find((x) => String(x.codigo) === RM.filtro); return p ? " · " + p.desc : ""; }, ""))} <button type="button" class="rm9-link" data-rm9="sinfiltro">Ver todos ✕</button></div>` : "";
    const tabs = `<div class="subtabs g9-tabs" role="tablist">${[["mes", "Por mes"], ["prov", "Por proveedor"]].map((x) => `<button type="button" class="subtab${RM.tab === x[0] ? " activo" : ""}" role="tab" aria-selected="${RM.tab === x[0]}" data-rm9t="${x[0]}">${x[1]}</button>`).join("")}</div>`;
    const cuerpo = L.length ? grupos.map((g) => `<section class="g9-gr"><div class="g9-grc"><b>${esc(g.tit)}</b><span>${g.l.length}</span></div><div class="rm9-lista">${g.l.map(tarj).join("")}</div></section>`).join("")
      : `<div class="g9-nada">${RM.cargando ? "Buscando los remitos…" : RM.err ? "No se pudieron traer los remitos (¿sin señal?). Probá de nuevo en un rato." : RM.q || RM.filtro ? "No hay remitos que coincidan." : "Todavía no hay remitos ni facturas cargados con la foto en estos meses."}</div>`;
    return cab("🧾 Remitos y facturas", '<button type="button" class="g9-volver" data-g191="volver">‹ Galería</button>') + tabs + filtro +
      `<label class="g9-busca"><span aria-hidden="true">🔎</span><input type="search" id="rm9Q" placeholder="Buscar: proveedor, N°, producto, código" value="${esc(RM.q)}" autocomplete="off"></label>` +
      (RM.cargando && L.length ? '<div class="g9-carga" role="status">Buscando más remitos…</div>' : "") + cuerpo +
      (RM.meses < 36 ? `<div class="rm9-mas"><button type="button" class="btn-ghost" data-rm9="mas"${RM.cargando ? " disabled" : ""}>Ver meses anteriores (hasta ${esc(mesTxt(mesAtras(RM.meses || 6)))})</button></div>` : "");
  }
  function detalleHtml(r) {
    const pags = r.fotoIds.map((id, i) => `<button type="button" class="g9-f rm9-pag" data-rm9p="${i}" aria-label="${esPdf(r, i) ? "Ver el PDF" : "Ver la página " + (i + 1)}">${tapa(r, i, "")}<span>${esPdf(r, i) ? "PDF" : r.fotoIds.length > 1 ? "Pág. " + (i + 1) : "Foto"}</span></button>`).join("");
    const pr = (v) => (v == null || !isFinite(v) ? "—" : r.moneda === "USD" ? "U$S " + v : money(v));
    const filas = r.renglones.map((x) => `<tr${RM.filtro && String(x.codigo) === RM.filtro ? ' class="rm9-on"' : ""}><td class="mono">${x.codigo != null && x.codigo !== "" ? esc(x.codigo) : "—"}</td><td>${esc(x.desc || "")}</td><td>${x.cant != null ? esc(x.cant) + " " + esc(x.un || "") : ""}</td><td>${x.precioDespues != null ? esc(money(x.precioDespues)) + ' <small>sin IVA</small>' : x.precio != null ? esc(pr(x.precio)) : "—"}</td></tr>`).join("");
    return cab(esc(r.prov || "Sin proveedor") + " · N° " + esc(r.num || "—"), '<button type="button" class="g9-volver" data-rm9="lista">‹ Remitos y facturas</button>') +
      `<div class="rm9-det"><p class="rm9-dato">${esc(fechaTxt(r.fecha) || "sin fecha")} · ${r.modo === "precios" ? "💲 Solo precios (no movió el stock)" : "📦 Entrada al pañol"}${r.total ? " · total " + esc(pr(r.total)) : ""}${r.por ? " · cargado por " + esc(String(r.por).split("@")[0]) : ""}</p>
${r.fotoIds.length ? `<div class="g9-fs rm9-pags">${pags}</div>` : `<p class="rm9-nada">Este remito se cargó sin guardar la foto.</p>`}
${filas ? `<div class="rm9-tw"><table class="rh-tabla"><thead><tr><th>Código</th><th>Dice el remito</th><th>Cant.</th><th>Precio</th></tr></thead><tbody>${filas}</tbody></table></div>` : ""}
${r.doc ? '<div class="v7-acc"><button type="button" class="btn-ghost" data-rm9="hoja">🖨 Ver como hoja / imprimir</button></div>' : ""}</div>`;
  }
  function albumHtml() {
    if (!RM.meses && !RM.cargando) setTimeout(() => cargar(false).then(repintar), 0);
    const r = RM.sel && todos().find((x) => x.id === RM.sel);
    return r ? detalleHtml(r) : listaHtml();
  }
  const repintar = () => intentar(() => window.__gal191 && window.__gal191.pintar && window.__gal191.pintar());
  async function abrirRemito(id, cod) {
    const pf = $("pfModal"); if (pf) intentar(() => { const x = pf.querySelector('[data-pf="cerrar"], .pf-x, [aria-label="Cerrar"]'); x ? x.click() : pf.remove(); }), $("pfModal") && $("pfModal").remove();
    RM.filtro = cod ? String(cod) : ""; RM.sel = id || ""; RM.q = "";
    if (!window.__gal191 || !window.__gal191.abrir("__remitos")) return false;
    if (cod) cargarCod(cod).then(repintar);
    return true;
  }
  function verPagina(r, i) {
    const id = r.fotoIds[i]; if (!id) return;
    if (esPdf(r, i)) { intentar(() => (window.__archivosNube && window.__archivosNube.verPdf ? window.__archivosNube.verPdf(id) : window.verAdjunto(id))); return; }
    const L = r.fotoIds.map((x, j) => ({ x, j })).filter((o) => !esPdf(r, o.j)).map((o) => ({ id: o.x, mini: r.minis[o.j] || "", titulo: (r.prov || "Remito") + " · N° " + (r.num || "—"), sub: (r.fotoIds.length > 1 ? "Página " + (o.j + 1) + " · " : "") + fechaTxt(r.fecha) }));
    intentar(() => window.emaGaleria.abrir(L, Math.max(0, L.findIndex((o) => o.id === id))));
  }
  document.addEventListener("click", (e) => {
    const t = e.target; if (!t || !t.closest || off()) return;
    const c = t.closest("#rm199Box [data-rm9c], #rm199Box [data-rm9='todos']");
    if (c) { e.preventDefault(); e.stopPropagation(); abrirRemito(c.dataset.rm9c || "", c.dataset.rm9cod || ""); return; }
    if (!t.closest("#g191Ov")) return;
    const b = t.closest("[data-rm9],[data-rm9t],[data-rm9r],[data-rm9p]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.rm9t) { RM.tab = b.dataset.rm9t; intentar(() => localStorage.setItem("ema.rm199.tab", RM.tab)); return repintar(); }
    if (b.dataset.rm9r) { RM.sel = b.dataset.rm9r; repintar(); const v = $("g191Ov"); v && (v.scrollTop = 0); return; }
    if (b.dataset.rm9p != null && b.dataset.rm9p !== "") { const r = todos().find((x) => x.id === RM.sel); if (r) verPagina(r, +b.dataset.rm9p); return; }
    const a = b.dataset.rm9;
    if (a === "lista") { RM.sel = ""; return repintar(); }
    if (a === "sinfiltro") { RM.filtro = ""; return repintar(); }
    if (a === "mas") { cargar(false, true).then(repintar); return repintar(); }
    if (a === "hoja") { const r = todos().find((x) => x.id === RM.sel); if (r && r.doc) intentar(() => window.__remitoFoto.verRemito(Object.assign({ id: r.id }, r.doc))); }
  }, true);
  document.addEventListener("input", (e) => {
    if (!e.target || e.target.id !== "rm9Q") return;
    const pos = e.target.selectionStart; RM.q = e.target.value; repintar();
    const q = $("rm9Q"); if (q && document.activeElement !== q) { q.focus(); intentar(() => q.setSelectionRange(pos, pos)); }
  });
  // al cerrar el álbum o volver a la lista de álbumes, se olvida el remito abierto
  document.addEventListener("click", (e) => { const t = e.target; if (t && t.closest && t.closest('#g191Ov [data-g191="volver"], #g191Ov [data-g191="x"]')) { RM.sel = ""; RM.filtro = ""; } }, true);

  // ------------------------------------------------------------------ «🖼 Galería» en el menú (oficina, admin, pañol, Dirección)
  function menu() {
    const L = $("menuLista"); if (!L) return;
    let b = $("menuGaleria199");
    if (!ve()) { if (b) b.style.display = "none"; return; }
    if (!b) {
      const ref = $("menuCamara"); if (!ref) return;
      b = document.createElement("button"); b.type = "button"; b.className = "menu-item"; b.id = "menuGaleria199";
      b.innerHTML = '<span class="menu-ico">🖼</span>Galería';
      ref.insertAdjacentElement("afterend", b);
    } else if (b.previousElementSibling !== $("menuCamara") && $("menuCamara")) $("menuCamara").insertAdjacentElement("afterend", b);
    if (b.style.display) b.style.display = "";
  }
  document.addEventListener("click", (e) => {
    const t = e.target; if (!t || !t.closest || !t.closest("#menuGaleria199")) return;
    e.preventDefault(); intentar(() => window.cerrarMenuLateral && window.cerrarMenuLateral());
    RM.sel = ""; RM.filtro = ""; intentar(() => window.__gal191 && window.__gal191.abrir());
  });
  intentar(() => { const L = $("menuLista"); L && new MutationObserver(() => menu()).observe(L, { childList: true }); });
  setInterval(menu, 2500); setTimeout(menu, 0);
  document.addEventListener("permisos-listos", () => setTimeout(menu, 0));

  window.__g199 = { on: ve, extra, albumHtml, cargar: (f) => cargar(f), cargarCod, todos, delCodigo, precioDe, abrirRemito, codigos, estado: () => ({ meses: RM.meses, n: RM.items.size, cargando: RM.cargando, err: RM.err, sel: RM.sel, filtro: RM.filtro, tab: RM.tab, q: RM.q }) };
})();
