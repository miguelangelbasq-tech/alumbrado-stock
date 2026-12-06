(function () {
  "use strict";
  // v189 · El tablero de Órdenes no salta (pedido de Ángel 06/12/2026: «empieza a titilar, tenés que perseguir el botón con
  // el mouse para apretarlo»). Con cada cambio de una orden el tablero se rearma y lo que otros módulos le ponen a cada
  // tarjeta llegaba después, con sus relojitos: la verificación de la v150 (hasta 1 s), «⭐ Puntos» (0,9 s) y «✏ Corregir
  // cierre» (1 s). Mientras tanto la tarjeta quedaba más corta y todos los botones de abajo subían y bajaban.
  // Ahora, apenas aparecen tarjetas nuevas en #otTablero (MutationObserver: corre antes de que se dibuje la pantalla), se
  // ponen esas piezas (los módulos se anotan en window.__tb189Deco). Los relojitos de cada módulo siguen como estaban.
  // Apagado con window.__v189No.
  if (window.__v189No) return;
  const D = (window.__tb189Deco = window.__tb189Deco || []);
  let corriendo = false, veces = 0;
  function correr() {
    if (corriendo) return;
    corriendo = true; veces++;
    try { D.forEach((f) => { try { f(); } catch (e) { console.warn("[tableroQuieto189]", e); } }); } finally { corriendo = false; }
  }
  const tarjeta = (n) => n && n.nodeType === 1 && (n.classList.contains("ot-tb-card") || (n.querySelector && !!n.querySelector(".ot-tb-card")));
  const mo = new MutationObserver((ms) => {
    for (let i = 0; i < ms.length; i++) { const a = ms[i].addedNodes; for (let j = 0; j < a.length; j++) if (tarjeta(a[j])) { correr(); return; } }
  });
  function enganchar() {
    const t = document.getElementById("otTablero");
    if (!t) return false;
    if (!t.__mo189) { mo.observe(t, { childList: true, subtree: true }); t.__mo189 = 1; correr(); }
    return true;
  }
  if (!enganchar()) { const i = setInterval(() => { if (enganchar()) clearInterval(i); }, 1000); }
  // Planificación pendiente (v187 · v189): al abrirla se dibuja en el mismo toque (sin mostrar la de antes)
  const mv = window.mostrarVista;
  if (typeof mv == "function" && !mv.__q189) {
    const n = function (v) {
      const r = mv.apply(this, arguments);
      if (v === "plan") try { window.__pl187 && window.__pl187.pendientes && window.__pl187.pendientes(); } catch (e) { }
      return r;
    };
    window.__heredar && window.__heredar(n, mv); n.__q189 = 1; window.mostrarVista = n;
  }
  window.__tbQuieto189 = { correr, estado: () => ({ deco: D.length, veces }) };
})();
