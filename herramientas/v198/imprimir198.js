// v198 · «🖨 Imprimir» en Producción › Cuánto vale cada tarea (Ángel 07/12: «necesito imprimir cuánto vale cada tarea»).
// Hoja A4 con las tareas que se usan hoy, por rubro: tarea, se mide en y puntos por unidad (lo guardado). Sin plata.
(function () {
  if (window.__v198No) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return isFinite(n) ? n : 0; };
  const fN = (n) => (typeof fmt === "function" ? fmt(n, Number.isInteger(n) ? 0 : 2) : String(n));
  function filas() {
    const B = (typeof window.baremoActual === "function" && window.baremoActual()) || {};
    const cat = typeof ACTIVIDADES_CATALOGO !== "undefined" ? ACTIVIDADES_CATALOGO : [];
    const vistas = {}, out = [];
    const ret = (k) => { try { return !!(window.__v190 && window.__v190.retirada(k)); } catch (e) { return false; } };
    const baja = (k) => { try { const p = window.__tareaNueva2 && window.__tareaNueva2.propiaDe && window.__tareaNueva2.propiaDe(k); return !!(p && p.t159 && p.t159.baja); } catch (e) { return false; } };
    const faseDe = (k) => { try { return (typeof metaDeTarea === "function" && metaDeTarea(k).fase) || "Otras tareas"; } catch (e) { return "Otras tareas"; } };
    const add = (k, label) => {
      if (vistas[k] || ret(k) || baja(k)) return; vistas[k] = 1;
      const b = B[k] || {}; if (b.pts == null && !label) return;
      out.push({ k, label: label || b.label || k, un: b.un || "unidad", pts: num(b.pts), fase: faseDe(k) });
    };
    // solo las del catálogo (lo mismo que muestra la pantalla): una tarea propia borrada puede quedar en el baremo con su id
    cat.forEach((t) => add(t.id, t.label));
    return out.filter((f) => !/^Tareas viejas/.test(f.fase));
  }
  function html() {
    const F = filas(), orden = (typeof FASES_TAREA !== "undefined" ? FASES_TAREA : []).slice();
    F.forEach((f) => { if (orden.indexOf(f.fase) < 0) orden.push(f.fase); });
    let h = `<div class="sub">Puntos por unidad guardados en la app. ${F.length} tareas.</div>`;
    orden.forEach((fa) => {
      const L = F.filter((f) => f.fase === fa); if (!L.length) return;
      h += `<h3 style="margin:16px 0 0;font-size:13.5px;color:#28285e;">${esc(fa)}</h3><table><thead><tr><th style="width:62%">Tarea</th><th>Se mide en</th><th style="text-align:right;">Puntos por unidad</th></tr></thead><tbody>` +
        L.map((f) => `<tr><td>${esc(f.label)}</td><td>${esc(f.un)}</td><td style="text-align:right;">${esc(fN(f.pts))}</td></tr>`).join("") + "</tbody></table>";
    });
    return h + `<div class="foot">1 punto = 1 hora-hombre efectiva × la dificultad de la tarea. Los puntos de la orden se reparten por lo que se hizo.</div>`;
  }
  function imprimir() {
    if (typeof window.abrirHojaImpresion !== "function") return;
    window.abrirHojaImpresion("Cuánto vale cada tarea", html(), "Producción");
  }
  window.__imp198 = { filas, html, imprimir };
})();
