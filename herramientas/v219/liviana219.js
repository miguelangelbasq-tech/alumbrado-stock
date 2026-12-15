(function () {
  "use strict";
  // v219 · El celu de la cuadrilla arranca liviano: lo que es solo de la oficina (guías y normas, orden sugerida, gastos,
  // certificación, Gantt, carpetas, Supervisor, informes…) queda guardado sin leer al abrir y se lee por atrás unos segundos
  // después de que aparece «Hoy». Para la oficina, el pañol, Dirección y «solo mirar» todo corre igual que siempre, en el
  // mismo lugar y orden. Bandera __v219No.
  const L = { lazy: false, motivo: "", pend: [], hechos: [], t0: Date.now(), inicio: 0, fin: 0, todo: 0, recarga: 0 };
  const OFI = ["registro", "parte", "avance", "informe", "gastos", "produccion", "obras"],
    DEF = { inicio: "ver", calc: "ver", plan: "ver", mapa: "ver", stock: "ver", normas: "ver", mistareas: "editar", guias: "ver" },
    niv = (l, h) => (l.ajustes && l.ajustes[h]) || DEF[h] || "oculto";
  // la misma cuenta que la entrada rápida de la cuadrilla (v086): cuadrilla u operario, con persona y sin nada de la oficina
  function esCrew(l) {
    if (!l || l.activo === false || l.pendiente || (l.rol !== "cuadrilla" && l.rol !== "operario")) return false;
    if (!String(l.personaClave || "").trim()) return false;
    if (OFI.some((h) => niv(l, h) !== "oculto")) return false;
    if (["inicio", "calc", "plan", "mapa", "stock", "normas"].some((h) => niv(l, h) === "editar")) return false;
    return true;
  }
  try {
    if (window.__v219No) L.motivo = "apagado";
    else if (window.__l219Forzar) ((L.lazy = true), (L.motivo = "forzado"));
    else if (sessionStorage.getItem("ema.l219.no")) L.motivo = "recargado";
    else {
      const uid = localStorage.getItem("ema.ultimoUid") || "";
      const pf = uid ? JSON.parse(localStorage.getItem("ema.perfil." + uid) || "null") : null;
      if (esCrew(pf)) ((L.lazy = true), (L.motivo = "cuadrilla"));
      else L.motivo = pf ? "no es cuadrilla" : "sin perfil";
    }
  } catch (e) {
    L.lazy = false;
  }
  function correr(id) {
    const el = document.getElementById(id);
    if (!el || el.__l219) return;
    el.__l219 = 1;
    const s = document.createElement("script");
    s.textContent = el.textContent;
    s.setAttribute("data-l219-de", id);
    (el.parentNode || document.head).insertBefore(s, el.nextSibling);
    L.hechos.push(id);
  }
  // cada parte guardada llama a esto en su lugar: la oficina la corre ahí mismo (igual que antes); la cuadrilla la deja para después
  window.__l219c = function (id) {
    if (!L.lazy) return correr(id);
    L.pend.indexOf(id) < 0 && L.pend.push(id);
  };
  function todo() {
    if (!L.pend.length) return;
    L.todo = L.todo || Date.now();
    while (L.pend.length) {
      const id = L.pend.shift();
      try {
        correr(id);
      } catch (e) {
        console.warn("[v219]", id, e);
      }
    }
    L.fin = Date.now();
  }
  const camara = () => !!(document.body && document.body.classList.contains("ec-abierta"));
  function sig() {
    window.requestIdleCallback ? requestIdleCallback(paso, { timeout: 1500 }) : setTimeout(paso, 200);
  }
  function paso() {
    if (!L.pend.length) return void (L.fin = L.fin || Date.now());
    if (camara()) return void setTimeout(paso, 2500);   // con la cámara abierta no se lee nada pesado
    const id = L.pend.shift();
    try {
      correr(id);
    } catch (e) {
      console.warn("[v219]", id, e);
    }
    L.pend.length ? setTimeout(sig, 120) : (L.fin = Date.now());
  }
  function arrancar() {
    if (L.inicio || !L.pend.length) return;
    L.inicio = Date.now();
    sig();
  }
  // v219: tablas grandes de pantallas escondidas (pañol, precios del contratista) que se armaban al abrir la app aunque nadie
  // las mirara: se dejan para cuando se abre esa pantalla (para todos; la pantalla se arma igual al abrirla)
  const OC = {};
  window.__oculto219 = function (vista, clave, fn) {
    if (window.__v219No || window.__renderSiempre) return false;
    const v = document.getElementById(vista);
    if (!v || v.style.display !== "none") return false;
    OC[clave] = { vista, fn };
    return true;
  };
  function ocultosAhora() {
    Object.keys(OC).forEach((k) => {
      const o = OC[k],
        v = document.getElementById(o.vista);
      if (!v || v.style.display === "none") return;
      delete OC[k];
      try {
        o.fn();
      } catch (e) {
        console.warn("[v219]", k, e);
      }
    });
  }
  window.__ocultos219 = { correr: ocultosAhora, pendientes: () => Object.keys(OC) };
  document.addEventListener("DOMContentLoaded", () => {
    const mv = window.mostrarVista;
    if (typeof mv != "function") return;
    const n = function () {
      const r = mv.apply(this, arguments);
      Object.keys(OC).length && setTimeout(ocultosAhora, 0);
      return r;
    };
    (window.__heredar && window.__heredar(n, mv), (window.mostrarVista = n));
    setInterval(() => Object.keys(OC).length && ocultosAhora(), 1500);
  });
  window.__l219 = {
    lazy: () => L.lazy,
    pendientes: () => L.pend.slice(),
    cargarTodo: todo,
    arrancar,
    esCrew,
    estado: () => ({
      lazy: L.lazy,
      motivo: L.motivo,
      pendientes: L.pend.slice(),
      hechos: L.hechos.slice(),
      inicio: L.inicio ? L.inicio - L.t0 : 0,
      fin: L.fin ? L.fin - L.t0 : 0,
      todo: L.todo ? L.todo - L.t0 : 0,
    }),
  };
  if (!L.lazy) return;
  const VISTAS_CREW = { inicio: 1, mistareas: 1, mapa: 1, perfil: 1, plaza: 1 };
  function listo() {
    // «Hoy» de la cuadrilla (o Mis tareas) ya está a la vista: 1,5 s después empieza a leer lo de la oficina por atrás
    const a = document.getElementById("cdApp"),
      b = document.getElementById("mtApp");
    const ve = (x) => x && x.offsetParent && (x.textContent || "").length > 40;
    return ve(a) || ve(b);
  }
  document.addEventListener("DOMContentLoaded", () => {
    // si abre algo que no es de la cuadrilla (Guías, Normas…), se lee todo antes de mostrarlo
    const mv = window.mostrarVista;
    if (typeof mv == "function") {
      const n = function (v) {
        try {
          L.pend.length && !VISTAS_CREW[String(v)] && todo();
        } catch (e) {}
        return mv.apply(this, arguments);
      };
      (window.__heredar && window.__heredar(n, mv), (window.mostrarVista = n));
    }
    let k = 0;
    const r = setInterval(() => {
      if (L.inicio || !L.pend.length) return clearInterval(r);
      ++k;
      if (listo()) (clearInterval(r), setTimeout(arrancar, 1500));
      else if (k >= 24) (clearInterval(r), arrancar());   // 12 s como mucho
    }, 500);
  });
  // la persona resultó no ser de la cuadrilla (otro usuario en este celu, cambió el rol): se vuelve a abrir completa una vez
  document.addEventListener("permisos-listos", () => {
    try {
      const y = window.PERMISOS && PERMISOS.yo && PERMISOS.yo();
      if (!y || esCrew(y) || window.__l219Forzar) return;
      if (!sessionStorage.getItem("ema.l219.no")) {
        sessionStorage.setItem("ema.l219.no", "1");
        L.recarga = 1;
        location.reload();
      } else todo();
    } catch (e) {
      todo();
    }
  });
})();
