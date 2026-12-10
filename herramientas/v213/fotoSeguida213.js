// v213 · la cámara queda abierta en la misma columna (Ángel 10/12: «si en la luminaria 1 tengo que sacar más de una
// foto… tocar "+ foto" cada vez es muy tedioso»). En Mis tareas (tarjeta A), tocar el cuadro de una columna abre la
// cámara de la app y la deja abierta: cada disparo es otra foto de ESA columna. Arriba, «‹ Luminaria 1 · 3 fotos ›»
// para pasar a la siguiente sin cerrar y «✓ Listo» para salir. Por dentro: el mismo input de la fila con ecSeguir
// (la cámara le entrega cada foto) y, al pasar de columna, el nombre (data-fln / data-fli) y la marca (ponerQue).
// Bandera __v213No.
(function () {
  "use strict";
  const off = () => !!window.__v213No;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const intentar = (f, d) => { try { return f(); } catch (e) { return d; } };
  const cam = () => window.camaraApp;
  const ver = (n) => { const m = String(n || "").match(/^Col\s*(\d+)$/i); return m ? "Columna " + m[1] : String(n || ""); };
  let S = null;   // {inp, rows[{n, fli, base}], i, add{nombre: N}, pend, flk}
  function filas(caja) {
    return [].slice.call(caja.querySelectorAll(".fl-filas > .fl-fila")).map((f) => {
      const i = f.querySelector("input.mt-foto-t");
      return { n: (i && i.dataset.fln) || "", fli: (i && i.dataset.fli) || "", base: f.querySelectorAll("img.fl-mini").length };
    }).filter((r) => r.n);
  }
  function cuenta(r) { return r.base + (S.add[r.n] || 0); }
  function pintar() {
    const c = document.getElementById("emaCam"); if (!c || !S) return;
    let b = document.getElementById("f213Bar");
    if (!b) { b = document.createElement("div"); b.id = "f213Bar"; b.className = "no-print"; c.appendChild(b); }
    const r = S.rows[S.i], n = cuenta(r);
    const h = `<button type="button" data-f213="prev" aria-label="Anterior"${S.i > 0 ? "" : " disabled"}>‹</button>`
      + `<div class="f213-t" aria-live="polite"><b>${esc(ver(r.n))}</b><small>${S.pend > 0 ? "guardando…" : n ? n + (n === 1 ? " foto" : " fotos") + " · sacá las que quieras" : "sacá las que quieras"}</small></div>`
      + `<button type="button" data-f213="next" aria-label="Siguiente"${S.i < S.rows.length - 1 ? "" : " disabled"}>›</button>`
      + `<button type="button" class="f213-listo" data-f213="listo">✓ Listo</button>`;
    if (b.__h !== h) { b.innerHTML = h; b.__h = h; }
  }
  function armar() {
    if (off() || S) return;
    const inp = intentar(() => cam().inp(), null);
    if (!inp || !inp.classList || !inp.classList.contains("mt-foto-t")) return;
    const caja = inp.closest(".fl-caja"), t = inp.closest(".mt-tarea");
    if (!caja || !t || !t.classList.contains("a3-u") || !inp.dataset.fln) return;
    const rows = filas(caja), i = rows.findIndex((r) => r.n === inp.dataset.fln);
    if (i < 0) return;
    inp.dataset.ecSeguir = "1";
    S = { inp, rows, i, add: {}, pend: 0, flk: caja.dataset.flk };
    const app = document.getElementById("mtApp"); vig.observe(app || caja, { attributes: true, subtree: true, attributeFilter: ["data-ec-seguir"] });
    pintar();
  }
  function soltar() {
    if (!S) return;
    vig.disconnect();
    if (S.inp.dataset.ecSeguir) S.inp.dataset.ecSeguir = "";
    S = null;
    intentar(() => window.__mtAPI && window.__mtAPI.redibujar && window.__mtAPI.redibujar());
  }
  // Mis tareas se redibuja nodo por nodo y le vuelve a poner al input los atributos de la plantilla (sin ecSeguir, con
  // el nombre de su fila): mientras la cámara está abierta se lo devolvemos, y el nombre se fija justo al guardar la foto
  function sync() {
    if (!S) return;
    const i = intentar(() => cam().inp(), null);
    if (i && i !== S.inp && i.classList && i.classList.contains("mt-foto-t")) S.inp = i;
    if (S.inp.dataset.ecSeguir !== "1") S.inp.dataset.ecSeguir = "1";
  }
  function nombrar(x) { const r = S.rows[S.i]; if (x.dataset.fln !== r.n) x.dataset.fln = r.n; if (x.dataset.fli !== r.fli) x.dataset.fli = r.fli; }
  const vig = new MutationObserver(() => { if (S) sync(); });
  window.addEventListener("change", (e) => {
    const x = e.target; if (!S || !x || !x.classList || !x.classList.contains("mt-foto-t") || !x.files || !x.files[0]) return;
    // si Mis tareas se redibujó, la foto llega al input equivalente (fotoSegura v109): vale cualquiera de la misma tarea
    const cj = x.closest && x.closest(".fl-caja"); if (x !== S.inp && (!cj || cj.dataset.flk !== S.flk)) return;
    nombrar(x); const n = x.dataset.fln; S.add[n] = (S.add[n] || 0) + 1; S.pend = Math.max(0, S.pend - 1); pintar();
  }, true);
  function ir(d) {
    if (!S) return;
    const j = Math.max(0, Math.min(S.rows.length - 1, S.i + d)); if (j === S.i) return;
    const hacer = () => {
      if (!S) return;
      sync(); S.i = j; const r = S.rows[j]; nombrar(S.inp);
      intentar(() => cam().ponerQue(r.n, ver(r.n)));
      pintar();
    };
    if (S.pend > 0) {   // la foto que se acaba de sacar todavía no llegó: que no se vaya con el nombre de la otra
      const t0 = Date.now(), v = () => { if (!S) return; if (S.pend <= 0 || Date.now() - t0 > 6000) { S.pend = 0; hacer(); } else setTimeout(v, 120); }; pintar(); v();
    } else hacer();
  }
  new MutationObserver(() => {
    const c = document.getElementById("emaCam");
    if (c && !S) armar();
    if (!c && S) soltar();
  }).observe(document.body, { childList: true });
  document.addEventListener("pointerdown", (e) => { if (S && e.target && e.target.closest && e.target.closest('#emaCam [data-ec="disparar"]')) { sync(); S.pend++; pintar(); } }, true);
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("#f213Bar [data-f213]"); if (!b || !S) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.dataset.f213;
    if (a === "prev") return ir(-1);
    if (a === "next") return ir(1);
    if (a === "listo") { const fin = () => intentar(() => cam().cerrar()); if (S.pend > 0) { const t0 = Date.now(), v = () => (S && S.pend > 0 && Date.now() - t0 < 6000 ? setTimeout(v, 120) : fin()); v(); } else fin(); }
  }, true);
  window.__f213 = { inp: () => S && S.inp, estado: () => S && { nombre: S.rows[S.i].n, i: S.i, total: S.rows.length, add: Object.assign({}, S.add), pend: S.pend }, ir };
})();
