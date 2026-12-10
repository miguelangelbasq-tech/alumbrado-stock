// v212 · fotos por columna en Mis tareas (Ángel 09/12: «si son 12 columnas no sale indicado… tiene que distinguirse
// columna 1, columna 2… que saquen varias fotos o las que quieran de esa columna y yo pueda identificar de qué columna
// es… el nombre no se tiene que imponer, se sugiere: renombrar tiene que salir en cada cosa de fotos»).
// En la tarjeta A (v203): un cuadro por CADA columna de la tarea (antes solo las primeras 4), con el nombre sugerido
// («Columna 1», o el del plano), «✎ Nombre» en cada cuadro (antes de sacar: elegís otro nombre; con foto: cambia el
// nombre de las fotos de esa columna) y «📷 +» para sumar las fotos que quieran a esa columna. Cada foto se guarda con
// su columna (como siempre). Bandera __v212No.
(function () {
  "use strict";
  const off = () => !!window.__v212No;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const intentar = (f, d) => { try { return f(); } catch (e) { return d; } };
  const PRE = { columna: "Col", caja: "Caja", luminaria: "Luminaria", jabalina: "Jabalina", pat: "PAT", vinculo: "Vínculo", tablerito: "Tablerito" };
  // el nombre sugerido de la fila «o» cuando la obra no tiene plano: Col 1, Col 2… (o Caja 1, Luminaria 1…)
  function def(cat, o, prev, Z) {
    if (off()) return prev ? Z(prev) : "";
    const p = PRE[cat] || (cat ? String(intentar(() => window.catFotoTxt ? window.catFotoTxt(cat) : cat, cat)).replace(/^./, (c) => c.toUpperCase()) : "Col");
    if (p === "Col") return prev ? Z(prev) || "Col " + (o + 1) : "Col " + (o + 1);
    const m = prev && String(prev).match(/^(.*?)\s*(\d+)$/);
    return m && m[1] === p ? p + " " + (+m[2] + 1) : p + " " + (o + 1);
  }
  const ver = (n) => { const m = String(n || "").match(/^Col\s*(\d+)$/i); return m ? "Columna " + m[1] : String(n || ""); };
  function slots(R, o, a) {
    const ay = R.length > 1 ? `<div class="f212-ay">Una por cada ${a && /col/i.test(String(R[0] && R[0].n)) ? "columna" : "cosa"}: tocá el cuadro para sacarle la foto. «✎ Nombre» si es otra; «📷 +» para sumarle más fotos.</div>` : "";
    return ay + `<div class="a3-slots${R.length > 6 ? " f212-muchas" : ""}">${R.map((r, i) => {
      const n = ver(r.n), cnt = (r.ids || []).length;
      const s = r.ok
        ? `<div class="a3-slot ok${r.sub ? " a3-sub" : ""}">${r.img}${cnt > 1 ? `<i class="f212-n">${cnt} fotos</i>` : ""}<span>${esc(n)}</span></div>`
        : `<button type="button" class="a3-slot" data-a3i="${i}" aria-label="Sacar la foto de ${esc(r.n || "la columna")}"><span class="ic">📷</span>${esc(n || "¿Cuál es?")}</button>`;
      const b = r.ok
        ? `<div class="f212-b">${r.sub ? "" : `<button type="button" class="f212-ico" data-f212="ren" data-f212i="${i}" aria-label="Cambiar el nombre de ${esc(n)}">✎</button>`}<button type="button" class="f212-mas" data-f212="mas" data-f212i="${i}" aria-label="Otra foto de ${esc(n)}">📷 + foto</button></div>`
        : `<div class="f212-b"><button type="button" data-f212="ren" data-f212i="${i}" aria-label="Cambiar el nombre de ${esc(n || "la columna")}">✎ Nombre</button></div>`;
      return `<div class="f212-c">${s}${b}</div>`;
    }).join("")}</div>`;   // «✓ N de M con foto» lo pone la tarjeta A
  }
  const otDe = (id) => intentar(() => (window.ordenesTrabajo || ordenesTrabajo || []).find((x) => String(x.id) === String(id)), null);
  const redibujar = () => intentar(() => window.__mtAPI && window.__mtAPI.redibujar && window.__mtAPI.redibujar());
  // antes de sacar: el nombre que quieras para esa fila (queda puesto hasta que se saca la foto)
  function nombrePendiente(fila) {
    const b = fila.querySelector(".fl-nom-btn"); if (!b) return false;
    const flk = b.dataset.flk || "", fli = b.dataset.fli, otId = flk.split("|")[0], k = flk.split("|").slice(1).join("|");
    const o = otDe(otId), actual = ((b.querySelector("b") || {}).textContent || "").replace("¿Cuál es?", "");
    const N = window.__nom191;
    if (!N || !N.pedirNombre || !window.__flH) { b.click(); return true; }   // sin el de la v191: la hoja de siempre
    return N.pedirNombre({ titulo: "Nombre de la foto", valor: actual, obraId: o && o.plazaId, ot: o, k, porColumna: true, boton: "Usar este nombre", foco: true,
      alUsar: (r, txt) => {
        const nom = (r && r.conf && r.num) ? r.num : String(txt || "").trim();
        if (!nom) return;
        window.__flH[flk + "|" + fli] = nom; redibujar();
      } });
  }
  // con foto: cambia el nombre de TODAS las fotos de esa columna
  async function nombreHecho(ids, actual, otId, k) {
    const N = window.__nom191, M = window.__moverFoto;
    if (!ids.length || !N || !M || !N.puedeRenombrar || !N.puedeRenombrar(ids[0])) { aviso("No podés cambiar el nombre de estas fotos."); return; }
    const o = otDe(otId);
    N.pedirNombre({ titulo: "Nombre de las fotos de " + ver(actual), valor: actual, obraId: o && o.plazaId, ot: o, k, porColumna: true, boton: ids.length > 1 ? "Cambiar las " + ids.length + " fotos" : "Cambiar el nombre",
      alUsar: async (r, txt) => {
        const nom = (r && r.conf && r.num) ? r.num : String(txt || "").trim(); if (!nom || nom === actual) return;
        const tp = o && N.tareaPara ? intentar(() => N.tareaPara(o, r, k), { k: "", unidad: false }) : { k: "", unidad: false };
        const dest = { cat: (r && r.cat) || "otra", num: tp.unidad ? r.num : nom };
        if (o) dest.k = tp.unidad ? tp.k : k || "keep";
        const res = await intentar(() => M.mover(ids, dest, "Cambio de nombre: «" + actual + "» → «" + dest.num + "»", {}), Promise.resolve(null)).catch(() => null);
        aviso(res && res.ok ? "✓ Nombre cambiado: «" + ver(dest.num) + "»" : "⚠ No se pudo cambiar el nombre" + (res && res.mal && res.mal[0] && res.mal[0].motivo ? ": " + res.mal[0].motivo : ""));
        redibujar();
      } });
  }
  let tA = null;
  function aviso(txt) {
    let d = document.getElementById("f212Toast");
    if (!d) { d = document.createElement("div"); d.id = "f212Toast"; d.className = "no-print"; d.setAttribute("role", "status"); d.style.cssText = "position:fixed;left:16px;right:16px;bottom:96px;z-index:10070;background:#0D1424;color:#fff;border-radius:14px;padding:12px 14px;font:600 14px var(--disp,inherit);text-align:center"; document.body.appendChild(d); }
    d.textContent = txt; d.hidden = false; clearTimeout(tA); tA = setTimeout(() => { d.hidden = true; }, 4000);
  }
  document.addEventListener("click", (ev) => {
    const t = ev.target; if (off() || !t || !t.closest) return;
    const b = t.closest("#mtApp [data-f212]"); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    const c = b.closest(".mt-tarea"), f = c && c.querySelectorAll(".nm-viejo .fl-filas > .fl-fila")[+b.dataset.f212i];
    if (!f) return aviso("No encontré esa columna: usá «📷 Sacar fotos».");
    if (b.dataset.f212 === "mas") { const l = f.querySelector("label.fl-cam-mas") || f.querySelector("label.fl-cam"); return l ? l.click() : aviso("Esa columna ya tiene todas las fotos."); }
    if (!f.classList.contains("hecha")) return nombrePendiente(f);
    const ids = [].slice.call(f.querySelectorAll("img.fl-mini")).map((x) => x.dataset.ver || x.dataset.adj || "").filter(Boolean);
    const nom = (((f.querySelector(".fl-nom") || {}).firstChild || {}).textContent || "").replace(/^✅\s*/, "").trim();
    const flk = (f.closest(".fl-caja") || {}).dataset ? f.closest(".fl-caja").dataset.flk || "" : "";
    nombreHecho(ids, nom, flk.split("|")[0], flk.split("|").slice(1).join("|"));
  }, true);
  window.__v212Def = def;
  window.__f212 = { slots, def, ver, nombrePendiente, nombreHecho };
})();
