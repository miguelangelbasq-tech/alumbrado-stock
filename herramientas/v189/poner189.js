(function () {
  "use strict";
  // v189 · escribir solo si cambió. Varias partes de la app reescribían su HTML igual con cada aviso de la base o de los
  // vigías del menú: los botones de adentro se rearmaban (se pierde el clic que empieza en el viejo y termina en el nuevo,
  // y el mouse «pierde» el botón). Con window.__v189No escribe siempre, como antes.
  window.__poner189 = function (el, h) {
    if (!el) return;
    h = h == null ? "" : String(h);
    if (!window.__v189No && el.__h189 === h && (h === "" ? !el.firstChild : !!el.firstChild)) return;
    el.innerHTML = h;
    el.__h189 = h;
  };
  window.__texto189 = function (el, x) {
    if (!el) return;
    x = x == null ? "" : String(x);
    if (!window.__v189No && el.textContent === x) return;
    el.textContent = x;
  };
})();
