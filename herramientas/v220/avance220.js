(function () {
  "use strict";
  // v220 · «Avance de obra e itemizado» (Ángel 15/12: «avance de obra cambialo a avance de obra e itemizado… hay otro ítem
  // de itemizado, sacalo, solo vale el que está adentro de avance de obra… todo lo que tenga que ver con eso dejalo dentro»).
  // En el menú: el nombre nuevo y sin «Itemizado», «Gantt» ni «Certificación del mes»; adentro de la pantalla, junto a
  // «Avance de obra · Itemizado 2026 · Itemizado de contratista», las pestañas «📅 Gantt» y «📑 Certificación del mes».
  // Bandera __v220No.
  if (window.__v220No) return;
  const $ = (i) => document.getElementById(i);
  const NOMBRE = "Avance de obra e itemizado";
  const nivel = (h) => { try { return window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "ver"; } catch (e) { return "ver"; } };
  const veAvance = () => nivel("avance") !== "oculto";
  const hay = { gantt: () => !!$("menuGantt186") && !!window.__gt186, cert: () => !!$("menuCert") && !!window.__certMensual };
  let redir = 0;
  function clases() {
    document.documentElement.classList.toggle("v220", true);
    document.documentElement.classList.toggle("v220m", veAvance());
  }
  // las pestañas nuevas al lado de las de siempre (la fila la rearma su módulo: se vuelven a poner)
  function pestanas() {
    const s = $("subtabsAvance");
    if (!s) return;
    const quiero = [];
    if (hay.gantt()) quiero.push(["gantt", "📅 Gantt"]);
    if (hay.cert()) quiero.push(["cert", "📑 Certificación del mes"]);
    const ya = [...s.querySelectorAll("[data-av220]")].map((b) => b.dataset.av220).join(",");
    if (ya === quiero.map((q) => q[0]).join(",")) return;
    s.querySelectorAll("[data-av220]").forEach((b) => b.remove());
    quiero.forEach(([k, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "subtab av220";
      b.dataset.av220 = k;
      b.textContent = t;
      s.appendChild(b);
    });
  }
  // antes que el clic de las pestañas de siempre (que buscan su panel por data-sub)
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("#subtabsAvance [data-av220]");
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      if (b.dataset.av220 === "gantt") window.__gt186 && window.__gt186.abrir({});
      else window.__certMensual && window.__certMensual.abrir();
    } catch (er) { console.warn("[v220]", er); }
  }, true);
  // el otro «Itemizado» (la hoja del menú) lleva al de adentro de Avance de obra
  function envolverIz() {
    const z = window.__iz186;
    if (!z || z.__v220) return;
    const orig = z.abrir;
    z.abrir = function () {
      const o = arguments[0] || {};
      // el acta de inicio del contrato se carga en «Nuestra zona» de esa hoja: esa sigue abriéndose
      if (window.__v220No || o.acta || !veAvance() || typeof window.irAlItemizado != "function") return orig.apply(this, arguments);
      redir++;
      try { window.cerrarMenuLateral && cerrarMenuLateral(); } catch (e) {}
      window.irAlItemizado();
    };
    z.__v220 = 1;
  }
  function tic() {
    try { clases(); pestanas(); envolverIz(); } catch (e) { console.warn("[v220]", e); }
  }
  try {
    const s = $("subtabsAvance");
    s && new MutationObserver(() => pestanas()).observe(s, { childList: true });
  } catch (e) {}
  document.addEventListener("permisos-listos", () => setTimeout(tic, 30));
  const mv = window.mostrarVista;
  if (typeof mv == "function") {
    const n = function () { const r = mv.apply(this, arguments); setTimeout(tic, 0); return r; };
    (window.__heredar && window.__heredar(n, mv), (window.mostrarVista = n));
  }
  setInterval(tic, 2000);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", tic) : tic();
  window.__av220 = { tic, NOMBRE, estado: () => ({ redirigidas: redir, pestanas: [...document.querySelectorAll("#subtabsAvance [data-av220]")].map((b) => b.dataset.av220) }) };
})();
