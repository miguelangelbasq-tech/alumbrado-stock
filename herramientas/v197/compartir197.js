/* v197 · Compartir la ubicación de una obra desde la compu (Ángel 07/12: «en mapas de la app desde la computadora no se puede
   compartir mediante link o WhatsApp como en el cel»). En el celu «📤 Compartir» abre el menú del aparato (WhatsApp, etc.).
   En la compu ese menú no trae WhatsApp (o no existe y solo se copiaba con un alert): acá abre la hoja #cm197Ov con
   💬 WhatsApp (wa.me → WhatsApp Web o la app de la compu), 📋 Copiar el link, 📋 Copiar todo, 🧭 Abrir en Google Maps,
   ✉ Mail y «Más opciones» (el menú del aparato, si hay). En el celu y en la app de Android, como siempre. Apagado con __v197No. */
(function () {
  "use strict";
  if (window.__v197No) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function enCompu() {
    if (window.__cm197Forzar === "cel") return false;
    if (window.__cm197Forzar === "pc") return true;
    if (window.__cargador || (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return false;
    let fino = false;
    try { fino = matchMedia("(pointer:fine)").matches && !matchMedia("(pointer:coarse)").matches; } catch (e) { }
    return fino || window.innerWidth > 900;
  }
  function datos(id) {
    const lista = typeof avanceObras !== "undefined" ? avanceObras : window.avanceObras || [];
    const a = (lista || []).find((n) => n.id === id);
    if (!a || a.lat == null || a.lng == null) return null;
    const link = "https://www.google.com/maps/search/?api=1&query=" + a.lat + "," + a.lng;
    const nom = window.__fmtNombre && window.__fmtNombre.obra ? window.__fmtNombre.obra(a.nombre) : a.nombre;
    const txt = nom + (a.obraId ? " (obra " + a.obraId + ")" : "") + (a.direccion ? "\n📍 " + a.direccion : "") + (a.barrio ? "\n" + a.barrio : "") + "\n" + link;
    return { a, nom, link, txt };
  }
  function cerrar() { const v = $("cm197Ov"); v && v.remove(); }
  function msg(t) { const m = $("cm197Msg"); if (m) m.textContent = t; }
  async function copiar(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) { }
    try { const x = document.createElement("textarea"); x.value = t; x.style.position = "fixed"; x.style.opacity = "0"; document.body.appendChild(x); x.select(); const ok = document.execCommand("copy"); x.remove(); return ok; } catch (e) { return false; }
  }
  function abrir(id) {
    const D = datos(id);
    if (!D) return false;
    cerrar();
    const v = document.createElement("div");
    v.id = "cm197Ov"; v.className = "v7-ov v7-arriba no-print";
    v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", "Compartir ubicación");
    const mail = "mailto:?subject=" + encodeURIComponent("Ubicación: " + D.nom) + "&body=" + encodeURIComponent(D.txt);
    const mas = navigator.share ? `<button type="button" class="btn-ghost" data-cm197="mas">⋯ Más opciones</button>` : "";
    v.innerHTML = `<div class="v7-caja cm197-caja"><div class="v7-cab"><div><h3>📤 Compartir ubicación</h3><small>${esc(D.nom)}</small></div><button type="button" class="v7-x" data-cm197="x" aria-label="Cerrar">✕</button></div>
<pre class="cm197-txt">${esc(D.txt)}</pre>
<div class="cm197-acc">
<a class="btn-primary cm197-wa" href="https://wa.me/?text=${encodeURIComponent(D.txt)}" target="_blank" rel="noopener" data-cm197="wa">💬 WhatsApp</a>
<button type="button" class="btn-ghost" data-cm197="link">🔗 Copiar el link</button>
<button type="button" class="btn-ghost" data-cm197="todo">📋 Copiar todo</button>
<a class="btn-ghost" href="${esc(D.link)}" target="_blank" rel="noopener">🧭 Abrir en Google Maps</a>
<a class="btn-ghost" href="${esc(mail)}">✉ Mail</a>
${mas}</div>
<div class="cm197-ayuda">WhatsApp abre WhatsApp Web (o la app de la compu) con el mensaje listo: elegís a quién y mandás.</div>
<div id="cm197Msg" class="cm197-msg" role="status" aria-live="polite"></div></div>`;
    document.body.appendChild(v);
    v.addEventListener("click", async (e) => {
      if (e.target === v) return cerrar();
      const b = e.target.closest && e.target.closest("[data-cm197]"); if (!b) return;
      const q = b.dataset.cm197;
      if (q === "x") return cerrar();
      if (q === "link") msg((await copiar(D.link)) ? "✓ Link copiado. Pegalo donde quieras (Ctrl+V)." : "No se pudo copiar: seleccioná el texto de arriba.");
      if (q === "todo") msg((await copiar(D.txt)) ? "✓ Copiado el nombre, la dirección y el link." : "No se pudo copiar: seleccioná el texto de arriba.");
      if (q === "wa") msg("Abriendo WhatsApp…");
      if (q === "mas") { try { await navigator.share({ title: D.nom, text: D.txt }); cerrar(); } catch (er) { if (!(er && er.name === "AbortError")) msg("El menú de la compu no anduvo: usá WhatsApp o Copiar."); } }
    });
    return true;
  }
  const orig = window.compartirUbicacionPlaza;
  if (typeof orig === "function") {
    const n = function (id) { if (enCompu() && abrir(id)) return; return orig.apply(this, arguments); };
    window.__heredar && window.__heredar(n, orig);
    window.compartirUbicacionPlaza = n;
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("cm197Ov")) cerrar(); }, true);
  window.__cm197 = { abrir, cerrar, enCompu, datos };
})();
