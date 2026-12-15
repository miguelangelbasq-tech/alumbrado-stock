(function () {
  "use strict";
  // v218 · «Órdenes de trabajo» ordenado (Ángel 15/12: «el ítem Cerrar OT tiene que estar dentro de Órdenes, que haya un
  // solo ítem… adentro tiene que haber uno solo para cerrar OT… todas las cosas que sean de OT dejalas dentro de este
  // ítem… más fácil y entendible»; eligió además el tablero con 4 pestañas, 2 botones por orden y una sola forma de crear).
  //  · Menú: «Cerrar por tarea», «Pedidos de ayuda», «Planificación semanal» y «Día a día del equipo» salen del menú y
  //    quedan como pestañas de Órdenes (los que no ven Órdenes, como siempre).
  //  · Un solo cierre: todo lo que abría el cierre de antes (Revisar y cerrar, Cerrar con esto, el Inicio, «Órdenes que
  //    seguís», el Día a día, «⚡ Cerrar esa tarea», el asistente) abre «Cerrar por tarea» en esa orden. El cierre de antes
  //    queda solo por adentro (lo usa «Cerrar por tarea» para guardar, body.cd-auto); sin «Abrir el cierre de antes» ni
  //    «Cerrar el día por voz» en el tablero.
  //  · Tablero: Hoy · Para cerrar (con lo de días anteriores) · Próximas (con la sugerida de mañana) · Cerradas (con las
  //    anuladas y el historial).
  //  · Cada orden: «✅ Cerrar» (o lo principal) y «📸 Avance» a la vista; lo demás en «⋯ Más».
  //  · «＋ Nueva orden»: Orden de una obra / Repartir la obra por persona / Traer la sugerida de mañana.
  // Nada se escribe en la base. Apagado con window.__v218No.
  if (window.__v218No) return;
  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const I = (f) => { try { return f(); } catch (e) { return undefined; } };
  const nivel = (h) => I(() => (window.PERMISOS && PERMISOS.permiso ? PERMISOS.permiso(h) : "oculto")) || "oculto";
  const rol = () => String(I(() => ((window.PERMISOS && PERMISOS.yo && PERMISOS.yo()) || window.__usuarioDoc || {}).rol) || "");
  const veOrdenes = () => nivel("parte") !== "oculto" && !I(() => window.__cuadrilla && window.__cuadrilla.esCrew && window.__cuadrilla.esCrew());
  const editaOrdenes = () => nivel("parte") === "editar" && ["cuadrilla", "operario", "panol", "mirar", "direccion"].indexOf(rol()) < 0;
  const ots = () => I(() => (typeof ordenesTrabajo != "undefined" && Array.isArray(ordenesTrabajo) ? ordenesTrabajo : [])) || [];
  const cerrada = (o) => !!(o && ((o.cierre && o.cierre.cerradoTs) || o.estado === "Terminada"));
  const ct206 = () => (window.__ct206 && !window.__v206No ? window.__ct206 : null);
  const puedeCerrar = () => { const c = ct206(); return !!(c && I(() => c.puede())); };

  // ------------------------------------------------------------------ menú: lo de órdenes adentro de «Órdenes»
  function clases() {
    const h = document.documentElement;
    if (!h.classList.contains("v218")) h.classList.add("v218");
    const m = veOrdenes();
    if (h.classList.contains("v218m") !== m) h.classList.toggle("v218m", m);
  }

  // ------------------------------------------------------------------ pestañas de Órdenes
  const tieneAyuda = () => !!$("menuAyuda193") && !!(window.__ay193 && window.__ay193.ofiHoja);
  const tieneDia = () => !!$("menuDia201") && !!(window.__dia201 && window.__dia201.abrir);
  const tienePlan = () => nivel("plan") !== "oculto";
  const tieneRep = () => !!(window.__rp194 && I(() => window.__rp194.puede()));
  const tieneMan = () => !!(window.__man186 && I(() => window.__man186.ve()));
  window.__ot218Tabs = function (base) {
    const lab = (k) => { const x = (base || []).find((b) => b[0] === k); return x ? x[1] : ""; };
    const L = [["tablero", lab("tablero") || "📋 Tablero"]];
    if (puedeCerrar()) L.push(["cerrar218", "✅ Cerrar"]);
    if (editaOrdenes()) L.push(["nueva", "＋ Nueva orden"]);
    L.push(["seguimiento", lab("seguimiento") || "📌 Seguimiento"]);
    if (tienePlan()) L.push(["plan218", "🗓 Planificación"]);
    if (tieneDia()) L.push(["dia218", "📅 Día a día"]);
    if (tieneAyuda()) {
      const n = I(() => parseInt(($("menuAyuda193").querySelector(".ay9-bd") || {}).textContent, 10)) || 0;
      L.push(["ayuda218", "🤝 Ayuda" + (n ? " (" + n + ")" : "")]);
    }
    return L;
  };
  function ir(k) {
    if (k === "cerrar218") { const c = ct206(); c && c.abrir({}); return true; }
    if (k === "plan218") { I(() => window.mostrarVista("plan")); return true; }
    if (k === "dia218") { I(() => window.__dia201.abrir({})); return true; }
    if (k === "ayuda218") { I(() => window.__ay193.ofiHoja()); return true; }
    return false;
  }
  window.__ot218Clic = function (k, actual) {
    if (ir(k)) return true;
    if (k === "nueva" && actual !== "nueva") return nueva();
    return false;
  };

  // ------------------------------------------------------------------ «＋ Nueva orden»: una sola puerta
  function nueva() {
    const rep = tieneRep(), man = tieneMan();
    if (!rep && !man) return false;   // solo hay una forma: el formulario de siempre
    const v = $("on218Ov"); v && v.remove();
    const d = document.createElement("div");
    d.id = "on218Ov"; d.className = "v7-ov v7-arriba"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Nueva orden");
    d.innerHTML = `<div class="v7-caja on218"><div class="v7-asa"></div><div class="on218-cab"><b>＋ Nueva orden</b><button type="button" class="btn-ghost on218-x" data-on218="x" aria-label="Cerrar">✕</button></div>
<p class="on218-sub">¿Cómo la querés armar?</p>
<button type="button" class="on218-op" data-on218="simple"><span>📝</span><span><b>Orden de una obra</b><small>Elegís la obra, la gente y las tareas (Llenar orden).</small></span></button>
${rep ? `<button type="button" class="on218-op" data-on218="rep"><span>👥</span><span><b>Repartir la obra por persona</b><small>Quién hace qué, sus columnas y su horario. Sale una sola orden por obra.</small></span></button>` : ""}
${man ? `<button type="button" class="on218-op" data-on218="man"><span>🗓</span><span><b>Traer la sugerida de mañana</b><small>La arma la app con lo que falta en cada obra; la revisás y la emitís.</small></span></button>` : ""}
</div>`;
    document.body.appendChild(d);
    I(() => d.querySelector(".on218-op").focus());
    return true;
  }
  function nuevaElegir(a) {
    const v = $("on218Ov"); v && v.remove();
    if (a === "simple") I(() => window.irSubOrdenes("nueva"));
    else if (a === "rep") I(() => window.__rp194.abrir({ desde: "nueva" }));
    else if (a === "man") { I(() => window.irSubOrdenes("tablero")); I(() => window.__tableroSub.ir("prox")); }
  }

  // ------------------------------------------------------------------ tablero: 4 pestañas
  const TB = { man: true, anul: false };
  window.__ot218Tb = function (t, n, a, D, m, w) {
    const mapa = { atras: "revisar", manana: "prox", anul: "cerr" };
    if (mapa[a.tab]) a.tab = mapa[a.tab];
    const nRev = t.revisar.length + t.atras.length, nCer = t.cerr.length + t.anul.length, man = tieneMan();
    if (["obra", "revisar", "prox", "cerr"].indexOf(a.tab) < 0) a.tab = nRev ? "revisar" : "obra";
    const tabs = [["obra", "🔧 Hoy", t.obra.length], ["revisar", "🔔 Para cerrar", nRev], ["prox", "📅 Próximas", t.prox.length], ["cerr", "✅ Cerradas", nCer]];
    const ayuda = {
      obra: "Las órdenes de hoy que la cuadrilla está haciendo.",
      revisar: "Lo que la cuadrilla ya mandó y lo de días anteriores sin cerrar. Tocá «✅ Cerrar» en cada orden.",
      prox: "La orden sugerida de mañana y las órdenes de los próximos días: tocá un día del calendario.",
      cerr: "Las cerradas, de la más nueva a la más vieja. Abajo, las anuladas y el historial completo.",
    };
    let r = `<div class="tb-subs" role="tablist">${tabs.map(([k, s, c]) => `<button type="button" role="tab" data-tbs="${k}" class="${a.tab === k ? "on" : ""}${k === "revisar" && t.revisar.length ? " alerta" : ""}${k === "revisar" && t.atras.length && !t.revisar.length ? " mal" : ""}" aria-selected="${a.tab === k}">${s} <b>${c}</b></button>`).join("")}</div><div class="tb-ayuda">${m(ayuda[a.tab])}</div>`;
    const grid = (e, s) => (e.length ? `<div class="tb-grid">${e.map((i) => n(i, s)).join("")}</div>` : "");
    if (a.tab === "obra") return r + (t.obra.length ? grid(t.obra, "obra") : '<div class="tb-vacio">Hoy no hay órdenes en obra.</div>');
    if (a.tab === "revisar") {
      if (!nRev) return r + '<div class="tb-vacio">Nada para cerrar. Cuando la cuadrilla mande, aparece acá. 👌</div>';
      r += grid(t.revisar, "revisar");
      if (t.atras.length) r += `<div class="tb-dia-t ot218-atras">⚠ De días anteriores, sin cerrar · ${t.atras.length}</div>` + grid(t.atras, "atras");
      return r;
    }
    if (a.tab === "prox") {
      if (man) r += `<details class="ot218-man" data-ot218det="man"${TB.man ? " open" : ""}><summary>🗓 Mañana · la orden sugerida${I(() => window.__man186.n()) ? " (" + window.__man186.n() + ")" : ""}</summary>${I(() => window.__man186.html()) || ""}</details>`;
      const e = {};
      t.prox.forEach((i) => { (e[i.fecha] = e[i.fecha] || []).push(i); });
      const s = Object.keys(e).sort();
      if ((!a.dia || !e[a.dia])) a.dia = s[0] || null;
      if (!a.mes) a.mes = (a.dia || new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10)).slice(0, 7);
      r += D(e);
      if (s.length) { if (a.dia) r += `<div class="tb-dia-t">📅 ${m(w(a.dia))} · ${e[a.dia].length} ${e[a.dia].length === 1 ? "orden" : "órdenes"}</div>` + grid(e[a.dia], "prox"); }
      else r += '<div class="tb-vacio">No hay órdenes emitidas para los próximos días.</div>';
      return r;
    }
    // cerradas
    const c = a.cuantas || 24;
    r += t.cerr.length ? grid(t.cerr.slice(0, c), "cerr") : '<div class="tb-vacio">Todavía no hay órdenes cerradas.</div>';
    if (t.cerr.length > c) r += `<button type="button" class="btn-ghost tb-mas" data-tbmas>Ver ${Math.min(24, t.cerr.length - c)} más (quedan ${t.cerr.length - c})</button>`;
    if (t.anul.length) r += `<details class="ot218-anul" data-ot218det="anul"${TB.anul ? " open" : ""}><summary>🚫 Anuladas · ${t.anul.length}</summary>${grid(t.anul, "anulada")}</details>`;
    r += `<button type="button" class="btn-ghost ot218-hist" data-ot218hist>🗂 Buscar en el historial completo</button>`;
    return r;
  };

  // ------------------------------------------------------------------ cada orden: 2 botones + «⋯ Más»
  const VER = new Set();
  function decorar() {
    const tb = $("otTablero"); if (!tb) return;
    tb.querySelectorAll(".ot-tb-card").forEach((card) => {
      const acc = card.querySelector(":scope > .acc"); if (!acc) return;
      const id = card.dataset.otid || "";
      const cer = acc.querySelector(':scope > [data-ota="cerrar"]');
      if (cer && cer.textContent !== "✅ Cerrar") { cer.textContent = "✅ Cerrar"; cer.title = "Revisar cada tarea y cerrar la orden (puntos y avance)"; }
      const pri = cer || acc.querySelector(":scope > .pe-btn") || acc.querySelector(':scope > [data-ota="editar"]');
      const ava = acc.querySelector(':scope > [data-ota="avance"]');
      [pri, ava].forEach((b) => b && !b.classList.contains("ot218-v") && b.classList.add("ot218-v"));
      let mas = acc.querySelector(":scope > .ot218-mas");
      const hay = [...acc.children].some((x) => x !== mas && !x.classList.contains("ot218-v")) || !!card.querySelector(".hv-acc");
      if (!hay) { mas && mas.remove(); return; }
      const abierto = VER.has(id);
      if (!mas) { mas = document.createElement("button"); mas.type = "button"; mas.className = "btn-ghost ot218-mas"; acc.appendChild(mas); }
      const tx = abierto ? "▴ Menos" : "⋯ Más";
      if (mas.textContent !== tx) mas.textContent = tx;
      if (mas.getAttribute("aria-expanded") !== String(abierto)) mas.setAttribute("aria-expanded", String(abierto));
      if (card.classList.contains("ot218-ver") !== abierto) card.classList.toggle("ot218-ver", abierto);
    });
  }
  (window.__tb189Deco = window.__tb189Deco || []).push(decorar);

  // ------------------------------------------------------------------ un solo cierre: todo lleva a «Cerrar por tarea»
  let redirigidas = 0;
  function envolver() {
    const f = window.abrirCierreOt;
    if (typeof f != "function" || f.__ot218) return;
    const n = function (id) {
      try {
        if (!window.__v218No && !document.body.classList.contains("cd-auto") && !window.__ct206Viejo && !window.__ot218Pasa && puedeCerrar()) {
          const o = ots().find((x) => x && x.id === id);
          if (o && o.estado !== "Anulada" && !cerrada(o)) {
            redirigidas++;
            document.body.classList.remove("sc-solo");
            I(() => window.cerrarMenuLateral && window.cerrarMenuLateral());
            ct206().abrir({ ot: id });
            return;
          }
        }
      } catch (e) { }
      return f.apply(this, arguments);
    };
    window.__heredar && window.__heredar(n, f);
    n.__ot218 = 1;
    window.abrirCierreOt = n;
  }

  // ------------------------------------------------------------------ Planificación: volver a Órdenes
  function volverPlan() {
    const v = $("viewPlanificacion"); if (!v) return;
    const on = document.documentElement.classList.contains("v218m");
    let b = $("pl218");
    if (!on) { b && b.remove(); return; }
    if (!b) v.insertAdjacentHTML("afterbegin", `<button type="button" class="btn-ghost no-print" id="pl218" data-ot218volver>‹ Órdenes de trabajo</button>`);
  }

  // ------------------------------------------------------------------ toques
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t || window.__v218No) return;
    const nb = t.closest('#otTablero [data-ota="nueva"]');
    if (nb && editaOrdenes() && nueva()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const o = t.closest("[data-on218]");
    if (o) { e.preventDefault(); if (o.dataset.on218 === "x") { const v = $("on218Ov"); v && v.remove(); } else nuevaElegir(o.dataset.on218); return; }
    if (t.id === "on218Ov") { t.remove(); return; }
    const mas = t.closest("#otTablero .ot218-mas");
    if (mas) {
      e.preventDefault(); e.stopImmediatePropagation();
      const card = mas.closest(".ot-tb-card"), id = card && card.dataset.otid; if (!id) return;
      VER.has(id) ? VER.delete(id) : VER.add(id); decorar(); return;
    }
    if (t.closest("#otTablero [data-ot218hist]")) { e.preventDefault(); I(() => window.irSubOrdenes("historial")); return; }
    if (t.closest("[data-ot218volver]")) { e.preventDefault(); I(() => window.mostrarVista("parte")); return; }
  }, true);
  document.addEventListener("toggle", (e) => {
    const d = e.target; if (!d || !d.dataset || !d.dataset.ot218det) return;
    TB[d.dataset.ot218det] = d.open;
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("on218Ov")) $("on218Ov").remove(); });

  function tic() { if (window.__v218No) return; clases(); envolver(); volverPlan(); decorar(); }
  tic();
  setInterval(tic, 1500);
  document.addEventListener("permisos-listos", () => setTimeout(tic, 0));
  document.addEventListener("DOMContentLoaded", () => setTimeout(tic, 0));
  window.__ot218 = { tabs: window.__ot218Tabs, clic: window.__ot218Clic, tb: window.__ot218Tb, nueva, nuevaElegir, decorar, envolver, estado: () => ({ redirigidas, ver: [...VER], tb: Object.assign({}, TB) }) };
})();
