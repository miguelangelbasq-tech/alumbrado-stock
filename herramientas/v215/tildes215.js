// v215 · «Que no vuelva a tildarse» (Ángel 14/12): cada celu y cada compu mide cuándo la app se queda trabada
// (tareas de más de 200 ms, con PerformanceObserver «longtask», sin tocar nada de la app) y en qué pantalla.
// Lo del día viaja en el latido de presencia (presencia.disp.tildes) y el Supervisor de la oficina avisa
// «El celu de Juan se tildó…» con la pantalla. No lee ni escribe nada nuevo en la base. Bandera __v215No.
(function () {
  if (window.__v215No) return;
  const LS = "ema.tildes", MIN = 200;
  const hoy = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  let st = null;
  try { st = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) { }
  const nuevo = () => ({ d: hoy(), n: 0, ms: 0, peor: 0, peorDonde: "", peorTs: 0, donde: {} });
  if (!st || st.d !== hoy()) st = nuevo();
  let vista = "inicio", sucio = false;
  const NOM = { inicio: "Inicio", parte: "Órdenes", mistareas: "Mis tareas", calc: "Calculadora", obras: "Obras", avance: "Avance de obra", mapa: "Mapa", stock: "Pañol", produccion: "Producción", gastos: "Gastos", informe: "Informes", plan: "Planificación", registro: "Registrar obra", usuarios: "Usuarios", perfil: "Perfil", tablero: "Mi tablero", normas: "Normas", guias: "Guías" };
  const donde = () => {
    try {
      if (document.body && document.body.classList.contains("ec-abierta")) return "Cámara";
      if (document.body && document.body.classList.contains("inicio-crew") && vista === "inicio") return "Hoy (cuadrilla)";
    } catch (e) { }
    return NOM[vista] || vista || "?";
  };
  function anotar(ms, ts) {
    if (st.d !== hoy()) st = nuevo();
    const w = donde();
    st.n++; st.ms += Math.round(ms);
    const x = st.donde[w] || (st.donde[w] = { n: 0, ms: 0 });
    x.n++; x.ms += Math.round(ms);
    if (ms > st.peor) { st.peor = Math.round(ms); st.peorDonde = w; st.peorTs = Date.now(); }
    sucio = true;
  }
  try {
    const po = new PerformanceObserver((l) => { l.getEntries().forEach((e) => { if (e.duration >= MIN) anotar(e.duration, e.startTime); }); });
    po.observe({ entryTypes: ["longtask"] });
  } catch (e) { return; }   // navegador sin «longtask»: no se mide
  setInterval(() => { if (!sucio) return; sucio = false; try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) { } }, 10000);
  // en qué pantalla está (sin cambiar lo que hace mostrarVista)
  (function envolver() {
    const f = window.mostrarVista;
    if (typeof f != "function") return setTimeout(envolver, 1000);
    if (f.__t215) return;
    const n = function (k) { if (k) vista = String(k); return f.apply(this, arguments); };
    window.__heredar && window.__heredar(n, f);
    n.__t215 = 1; window.mostrarVista = n;
  })();
  const resumen = () => {
    if (st.d !== hoy()) st = nuevo();
    const top = Object.keys(st.donde).map((k) => [k, st.donde[k]]).sort((a, b) => b[1].ms - a[1].ms).slice(0, 3)
      .map(([k, v]) => k + " " + v.n + " · " + (v.ms / 1000).toFixed(1).replace(".", ",") + " s").join(" | ");
    return { d: st.d, n: st.n, ms: st.ms, peor: st.peor, peorDonde: st.peorDonde, peorTs: st.peorTs, top };
  };
  // lo que viaja en el latido de presencia (lo ve el Supervisor)
  (function engancharDisp() {
    const t = window.__dispExtra;
    if (t && t.__t215) return;
    const n = function () { const a = (typeof t == "function" ? t.apply(this, arguments) : null) || {}; a.tildes = resumen(); return a; };
    t && window.__heredar && window.__heredar(n, t);
    n.__t215 = 1; window.__dispExtra = n;
  })();
  setInterval(() => { const t = window.__dispExtra; if (!t || !t.__t215) { const v = t; const n = function () { const a = (typeof v == "function" ? v.apply(this, arguments) : null) || {}; a.tildes = resumen(); return a; }; v && window.__heredar && window.__heredar(n, v); n.__t215 = 1; window.__dispExtra = n; } }, 5000);
  const UMBRAL_MS = 30000, UMBRAL_PEOR = 2000;   // a confirmar: más de 30 s trabado en el día o una de 2 s
  function supHallazgos() {
    const l = [];
    try {
      const pr = window.__presenciaDatos, ahora = Date.now(), d = hoy();
      const msDe = (t) => (t && t.toMillis ? t.toMillis() : t && t.seconds ? t.seconds * 1000 : Number(t) || 0);
      const con = pr && typeof pr == "object" ? Object.keys(pr).map((k) => pr[k]).filter((p) => p && p.disp && p.disp.tildes && p.disp.tildes.d === d && ahora - msDe(p.ts || p.local) < 864e5 && (p.disp.tildes.ms >= UMBRAL_MS || p.disp.tildes.peor >= UMBRAL_PEOR)) : [];
      if (con.length) {
        con.sort((a, b) => b.disp.tildes.ms - a.disp.tildes.ms);
        const s = (x) => (x / 1000).toFixed(1).replace(".", ",") + " s";
        const peor = con[0].disp.tildes;
        l.push({ g: peor.ms >= 120000 || peor.peor >= 5000 ? "rojo" : "ambar", cat: "Equipo", t: `La app se trabó en ${con.length} aparato(s) hoy`,
          s: con.slice(0, 8).map((p) => { const t = p.disp.tildes; return `${p.nombre || p.usuario || "?"}${p.disp.modelo ? " (" + p.disp.modelo + ")" : ""}: ${t.n} veces, ${s(t.ms)} en total, la peor ${s(t.peor)} en ${t.peorDonde}${t.top ? " · " + t.top : ""}`; }).join(" — ") + ". Pasale esta lista a quien arregla la app: dice en qué pantalla se trabó.", ir: null, obraId: "" });
      }
    } catch (e) { }
    return l;
  }
  window.__tildes215 = { resumen, supHallazgos, anotar, estado: () => st, UMBRAL_MS, UMBRAL_PEOR };
})();
