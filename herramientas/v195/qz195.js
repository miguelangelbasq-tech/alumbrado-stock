// v195 · Puntos por quincena por sector (Ángel 07/12/2026: «solo necesito saber la quincena de la gente de alumbrado o
// agregamos un filtro: civil, alumbrado, oficina»). Solo filtra lo que se MUESTRA (pantalla, planilla, recibos, Excel y el
// total); cerrar la quincena sigue cerrando a todos. El sector sale de la nómina (Personal del equipo, v179).
(function () {
  "use strict";
  if (window.__v195No) return;
  const LS = "ema.qz.sector";
  const intentar = (f, d) => { try { return f(); } catch (e) { return d; } };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const nk = (t) => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  let sel = intentar(() => localStorage.getItem(LS), "") || "alumbrado";
  let ultimo = null;
  // los sectores de Personal del equipo (v179); si ese módulo no está, la misma tabla acá
  const SECT = [["alumbrado", "Alumbrado", "💡"], ["civil", "Civil", "🧱"], ["ilicitos", "Ilícitos", "🚨"], ["contratista", "Contratista", "🤝"], ["oficina", "Oficina", "🏢"], ["direccion", "Dirección", "📊"], ["panol", "Pañol", "📦"]];
  function claveSec(t) {
    const q = nk(t); if (!q) return "";
    if (SECT.some((s) => s[0] === q)) return q;
    if (/ilici/.test(q)) return "ilicitos"; if (/alumbr/.test(q)) return "alumbrado"; if (/civil/.test(q)) return "civil";
    if (/contrat|tercer/.test(q)) return "contratista"; if (/oficina|administr/.test(q)) return "oficina";
    if (/direcc|gerenc|due[nñ]o|presiden/.test(q)) return "direccion"; if (/pa[nñ]ol|deposito/.test(q)) return "panol";
    return "";
  }
  const S = () => window.__sec179 || { SECT, de: (p) => claveSec(p && p.sector) || "alumbrado", enTab: (k, sec, civ) => k === "todos" || k === sec || (k === "civil" && sec === "alumbrado" && !!civ) };
  const TABS = () => [["todos", "Todos", ""]].concat(S().SECT);
  function nomina() {
    const m = new Map();
    intentar(() => (typeof window.nominaEquipo == "function" ? window.nominaEquipo() || [] : []), []).forEach((p) => {
      if (p && p.nombre) m.set(nk(p.nombre), p);
    });
    return m;
  }
  // sector de una persona por su nombre: el de la nómina; si no está, Alumbrado (como «sin sector» en la v179)
  function secDe(nombre, nom) {
    const p = (nom || nomina()).get(nk(nombre));
    const s = S();
    return { sec: s.de(p || {}), civ: !!(p && p.equipoCivil), enNom: !!p };
  }
  const va = (k, x) => S().enTab(k, x.sec, x.civ);
  function filtrarLista(l, k) {
    k = k || sel;
    if (k === "todos" || !Array.isArray(l)) return l;
    const nom = nomina();
    return l.filter((p) => va(k, secDe(p.nombre, nom)));
  }
  function filtrarTodo(l) { ultimo = l; return filtrarLista(l); }
  function cuentas(l) {
    const nom = nomina(), c = {};
    TABS().forEach((t) => { c[t[0]] = (l || []).filter((p) => va(t[0], secDe(p.nombre, nom))).length; });
    return c;
  }
  // s = lo que arma la quincena ({personas, …}); devuelve una copia con solo el sector elegido
  function filtrar(s) {
    if (!s || !Array.isArray(s.personas)) return s;
    ultimo = s.personas;
    if (sel === "todos") return s;
    const ps = filtrarLista(s.personas);
    const ids = new Set();
    ps.forEach((p) => (p.ordenes || []).forEach((o) => ids.add(o.numero || o.id || o.fecha + o.plaza)));
    const r = Object.assign({}, s, { personas: ps, cerradas: ids.size, __filtro195: true });
    if (Array.isArray(s.ajustes)) r.ajustes = filtrarLista(s.ajustes);
    if (Array.isArray(s.cambios)) r.cambios = filtrarLista(s.cambios);
    if (s.cierre && Array.isArray(s.cierre.ajustes)) r.cierre = Object.assign({}, s.cierre, { ajustes: filtrarLista(s.cierre.ajustes) });
    return r;
  }
  function barra(todas) {
    const l = todas || ultimo || [];
    const c = cuentas(l);
    if (!TABS().some((t) => t[0] === sel)) sel = "alumbrado";
    const tabs = TABS().filter((t) => t[0] === "todos" || t[0] === sel || c[t[0]]);
    const tot = c.todos || 0, n = c[sel] || 0;
    return `<div class="card qz195 no-print"><div class="subtabs qz195-tabs" role="tablist" aria-label="Sector">${tabs
      .map((t) => `<button type="button" role="tab" class="subtab${t[0] === sel ? " activo" : ""}" aria-selected="${t[0] === sel}" data-qzs="${t[0]}">${t[2] ? t[2] + " " : ""}${esc(t[1])} <span class="qz195-n">${c[t[0]] || 0}</span></button>`)
      .join("")}</div>${sel !== "todos" ? `<div class="qz195-nota" role="status">Mostrando solo <b>${esc(titulo())}</b>: ${n} de ${tot} persona(s). La planilla, los recibos y el Excel salen solo con ellos. <b>Cerrar la quincena cierra a todos.</b></div>` : ""}</div>`;
  }
  function titulo() { const t = TABS().find((x) => x[0] === sel); return t ? t[1] : "Todos"; }
  const sufijo = () => (sel === "todos" ? "" : " · " + titulo());
  const visible = (id) => { const e = document.getElementById(id); return !!(e && e.style.display !== "none" && e.offsetParent); };
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest && ev.target.closest("[data-qzs]");
    if (!b) return;
    sel = b.dataset.qzs;
    intentar(() => localStorage.setItem(LS, sel));
    if (typeof window.renderQuincenas == "function") window.renderQuincenas(visible("prodPanelTotal") ? "total" : undefined);
  });
  window.__qz195 = { filtrar, filtrarLista, filtrarTodo, barra, sufijo, secDe, cuentas, sel: () => sel, poner: (k) => { sel = k; } };
})();
