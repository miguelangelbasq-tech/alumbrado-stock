(function () {
  "use strict";
  // v192 · Reservas por obra, desplegable de verdad (Ángel 06/12: «la lista tiene que ser desplegable. Solamente tiene que aparecer
  // el nombre de las obras y desplegar y ahí ver todo… si no tengo que deslizar todo»). Las obras arrancan cerradas (antes, con una
  // sola obra se abría sola) y adentro de cada obra cada reserva es UNA línea (número · estado · cuántos materiales · para quién ·
  // para cuándo) que se abre al tocarla con todo lo de siempre (materiales y botones). Lo abierto se recuerda en la sesión.
  // Apagado con __v192No.
  if (window.__rs192) return;
  const off = () => !!window.__v192No;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[a]);
  const K = "ema.rs192.abiertas";
  let AB = {}; try { AB = JSON.parse(sessionStorage.getItem(K) || "{}") || {}; } catch (e) { AB = {}; }
  const EST = { solicitada: ["⏳ Por aprobar", "am"], pendiente: ["Para preparar", "az"], alistando: ["Alistando", "az"], parcial: ["Lista en parte", "az"], lista: ["✓ Lista para retirar", "vd"], entregada: ["Entregada", "gr"], rechazada: ["Rechazada", "rj"], anulada: ["Anulada", "gr"] };
  const fC = (f) => { f = String(f || ""); return /^\d{4}-\d\d-\d\d/.test(f) ? f.slice(8, 10) + "/" + f.slice(5, 7) : f; };
  window.__rs192 = function (r, card) {
    const h = card(r);
    if (off() || !r) return h;
    const id = String(r.id || r.numero || ""), e = EST[r.estado] || [r.estado || "", "gr"], n = (Array.isArray(r.items) ? r.items : []).length;
    const para = r.paraQuien || r.para || "";
    const sub = [n + " material" + (n === 1 ? "" : "es"), para ? "para " + para : "", r.fechaNecesaria ? "para el " + fC(r.fechaNecesaria) : ""].filter(Boolean).join(" · ");
    return `<details class="rs192" data-rs192="${esc(id)}"${AB[id] ? " open" : ""}><summary><span class="rs192-n">${esc(r.numero || "Reserva")}</span><span class="rs192-tx"><i class="rs192-e ${e[1]}">${esc(e[0])}</i><small>${esc(sub)}</small></span><span class="rs192-fl" aria-hidden="true">▾</span></summary>${h}</details>`;
  };
  document.addEventListener("toggle", (ev) => {
    const d = ev.target; if (!d || !d.dataset || d.dataset.rs192 == null) return;
    if (d.open) AB[d.dataset.rs192] = 1; else delete AB[d.dataset.rs192];
    try { sessionStorage.setItem(K, JSON.stringify(AB)); } catch (e) { }
  }, true);
})();
