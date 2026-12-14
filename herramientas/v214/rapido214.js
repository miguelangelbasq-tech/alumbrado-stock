// v214 · el tablero de Órdenes y la app de la oficina sin tildarse (Ángel 14/12: «en el tablero de OT se está tildando»).
// Cada cambio de una orden (la cuadrilla manda una foto, una marca) redibujaba el historial completo de órdenes y la
// tabla de etapas, aunque estuvieran escondidos (otra subpestaña u otra
// pantalla): con muchas órdenes, casi medio segundo congelado por cada cambio. Ahora cada uno se dibuja solo si está a la
// vista; si no, queda pendiente y se dibuja apenas se muestra (al tocar la pestaña o la pantalla). Nada se escribe.
// Bandera __v214No.
(function () {
  "use strict";
  if (window.__v214No) return;
  // función → el elemento que dibuja (si no está a la vista, se deja para después)
  const QUE = { renderOt: "otBody", renderHistorialEtapasTabla: "historialEtapasBody" };
  const PEND = new Set(), saltos = {};
  // si no existe, que la función haga lo suyo; lo medido se guarda hasta el próximo turno (no se fuerza el dibujo varias veces)
  let VIS = null;
  const visible = (id) => {
    if (!VIS) { VIS = new Map(); setTimeout(() => { VIS = null; }, 0); }
    if (VIS.has(id)) return VIS.get(id);
    const e = document.getElementById(id), v = !e || e.offsetParent !== null; VIS.set(id, v); return v;
  };
  function envolver(nombre) {
    const o = window[nombre]; if (typeof o != "function") return false; if (o.__v214) return true;
    const n = function () {
      if (!visible(QUE[nombre])) { PEND.add(nombre); saltos[nombre] = (saltos[nombre] || 0) + 1; return; }
      PEND.delete(nombre); return o.apply(this, arguments);
    };
    window.__heredar && window.__heredar(n, o); n.__v214 = 1; window[nombre] = n; return true;
  }
  const enganchar = () => Object.keys(QUE).map(envolver).every(Boolean);
  if (!enganchar()) { let i = 0; const t = setInterval(() => { if (enganchar() || ++i > 40) clearInterval(t); }, 500); }
  function pendientes() {
    if (!PEND.size) return;
    VIS = null;
    Array.from(PEND).forEach((nombre) => { if (visible(QUE[nombre])) { PEND.delete(nombre); try { window[nombre](); } catch (e) { console.warn("[v214]", nombre, e); } } });
  }
  setInterval(pendientes, 500);
  // al tocar una pestaña o cambiar de pantalla, lo pendiente se dibuja en el mismo toque (no espera al relojito)
  document.addEventListener("click", () => { if (PEND.size) setTimeout(pendientes, 0); }, true);
  const mv = window.mostrarVista;
  if (typeof mv == "function" && !mv.__v214) {
    const n = function () { const r = mv.apply(this, arguments); try { pendientes(); } catch (e) { } return r; };
    window.__heredar && window.__heredar(n, mv); n.__v214 = 1; window.mostrarVista = n;
  }
  window.__rapido214 = { pendientes, estado: () => ({ pend: Array.from(PEND), saltos: Object.assign({}, saltos) }) };
})();
