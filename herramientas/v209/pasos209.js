// v209 · «Paso a paso de cada tarea» (Ángel 09/12/2026, el documento armado con SALEM: «esto es lo nuevo que hay que
// reemplazar»). Las 15 tareas con la ficha escrita usan el paso a paso nuevo: en el celu de la cuadrilla (📋 pasos), en la
// copia que se guarda en cada orden al emitir y en «Cuánto vale cada tarea». Lo que el documento deja «a confirmar»
// queda dicho así. Si después alguien corrige los pasos de una de estas tareas en Producción, manda lo corregido
// (configEquipo/baremo.pasos209.<tarea> = cuándo). Los puntos NO cambian (los del documento están «a confirmar»).
// Bandera __v209No = como la v208.
(function () {
  "use strict";
  if (window.__pasos209) return;
  const OFF = () => !!window.__v209No;
  const I = (f, d) => { try { const v = f(); return v === undefined ? d : v; } catch (e) { return d; } };
  const P = {};
  P.armado_luminaria = `1. Pedir el material y verificar que esté todo antes de empezar (prensacable de 3/4, cable 3×1,5, cinta de papel y marcador).
2. Tener a mano el plano y las especificaciones de la plaza.
3. Probar que la luminaria funcione antes de tocarla y sacar foto.
4. Agrandar el hueco del artefacto con la mecha escalonada para que entre el prensacable de 3/4.
5. Colocar el prensacable.
6. Sacar la instalación vieja de cable de la luminaria.
7. Conectar el cable nuevo 3×1,5, cortado al largo de la columna (5 m para 7 m; 7,5 m para 10 m).
8. Probar que funcione al final y sacar foto.
9. Sacar foto del prensacable puesto con el cable instalado.
10. Poner tu nombre en la luminaria con cinta de papel y marcador.
11. Guardarla en un lugar donde no se dañe.
12. Fotos obligatorias: la prueba antes, la prueba al final y el prensacable puesto con el cable.
13. Antes de mandar: funciona, el cable tiene el largo de la columna, el prensacable está firme y tiene tu nombre. Ojo: no empezar sin todo el material, no cortar el cable con otro largo, no dejarla sin nombre o donde se pueda dañar.`;
  P.armado_vinculo = `1. Verificar que estén todos los materiales y herramientas (vínculo, luminarias cableadas, bulones pasantes, cinta de papel y marcador; mecha y equipo de soldar).
2. Elegir las luminarias cableadas. Desde ahí sos responsable de ellas.
3. Perforar el vínculo y el artefacto sin dañar el cable.
4. Poner los bulones pasantes.
5. Centrar el vínculo.
6. Soldar.
7. Al terminar de soldar, probar las luminarias (el calor puede dañar el cable).
8. Poner tu nombre en el vínculo con cinta de papel y marcador.
9. Sacar las fotos con las luminarias probadas.
10. Dejar el vínculo en un lugar seguro.
11. Para que sume: centrado, perforado con bulones pasantes, soldado, luminarias funcionando, con nombre y en un lugar seguro. Si el vínculo falla, responde el que lo armó.`;
  P.replanteo = `1. Antes de salir: imprimir el plano de la obra y el checklist de la plaza (sale de la calculadora: columnas, tablero, metros vano a vano).
2. Cargar odómetro (rueda de medir), cinta y aerosol.
3. En la plaza, juntarse con la gente de la Municipalidad y de EPEC.
4. Ubicar el tablero y marcarlo con aerosol.
5. Arrancar desde el tablero y medir con el odómetro vano a vano, siguiendo el plano.
6. Marcar con aerosol el lugar de cada columna. Si va la gente de civil, marca además con la pala en el mismo lugar, para que la marca se vea mejor.
7. En el checklist, tildar cada columna y cada vano: «queda igual» o «se modifica». Si se modifica, anotar el cambio (metros o ubicación nueva).
8. Antes de irse, repasar los cambios con la Municipalidad y EPEC (a confirmar si firman algo).
9. Llevar el checklist a oficina para corregir la calculadora y el plano si hubo cambios (a confirmar).
10. Antes de mandar: cada columna del plano tiene su marca en el piso y la suma de los vanos medidos coincide con los metros de la calculadora, o la diferencia está anotada.`;
  P.excavacion = `1. Antes de salir: tener el unifilar, el plano general y el tipo constructivo de la obra.
2. Fijarse en el tipo constructivo qué va en cada pozo (PRFV 10 m, PRFV 7 m, poste o metálica) y sus medidas (a confirmar).
3. En la obra, vallar toda el área de trabajo. Sin vallado no se arranca.
4. Cavar cada pozo en la marca del replanteo, con las medidas del tipo constructivo.
5. Colocar el caño de acometida y el caño de desagüe como indica el tipo constructivo.
6. Medir el pozo terminado y sacar las fotos obligatorias.
7. Dejar el pozo listo para hormigonar (por lo general, el mismo día).
8. Fotos obligatorias de cada pozo: las medidas con la cinta a la vista (ancho, largo y profundidad), el caño de acometida y el caño de desagüe.
9. Antes de mandar: las medidas de cada pozo coinciden con el tipo constructivo y los dos caños están puestos. Todo prolijo.`;
  P.hormigonado = `1. Un día antes: avisar que al otro día se cava y se hormigona.
2. Si va con camión: pedir el hormigón el día antes. Si es a mano, no hace falta pedirlo.
3. En la obra, revisar que el área de trabajo siga vallada. Sin vallado no se arranca.
4. Revisar que el pozo tenga las medidas y los caños (acometida y desagüe) en su lugar.
5. Hormigonar la base según el tipo constructivo.
6. Al terminar, tapar lo hormigonado con una tabla que deje espacio para que el hormigón respire.
7. Sacar las fotos (base terminada y base tapada con la tabla; a confirmar).
8. La hora del hormigonado queda en la app: desde ahí corren las 72 horas.
9. Esperar 72 horas antes de izar la columna en esa base.
10. Ojo: no empezar sin vallar, no tapar sin dejar que respire, no izar antes de las 72 horas.`;
  P.zanjeo = `1. Antes de salir: tener del cálculo de la app (o del supervisor) la profundidad, los materiales y los cables de cada tramo. Sin esos datos no se arranca.
2. En la obra, vallar toda el área de trabajo.
3. Sacar las fotos del área vallada.
4. Zanjear tramo a tramo, de columna a columna, con la profundidad que indica la app.
5. Medir los metros reales de cada vano.
6. Anotar los metros de cada vano, tramo a tramo, con sus ganancias. Con eso se pide el cable: si faltan o están mal, se pide mal el cable.
7. Antes de mandar: la profundidad de cada tramo es la que indica la app y los metros de cada vano están anotados.`;
  const IZADO = `1. En el galpón, mirar en la app el plano general: qué columnas van, de qué altura y qué poste.
2. Cargar las columnas (hasta 12 de PRFV de 7 m por viaje, sin contar el poste). Anotar cuántas se cargaron y sacar una foto de la carga.
3. En la obra, revisar en la app qué bases están listas (72 horas cumplidas).
4. Revisar la acometida de cada base: cavar el pedazo y sacar el telgopor si hace falta. Marcar si lo hizo la cuadrilla o civil.
5. Dejar limpios los pozos de las fundaciones y el pozo del poste: es parte del trabajo. Si estaba muy sucio, marcar la casilla de limpieza.
6. Si la columna estaba tapada para pasar el cable, destaparla. Marcar quién la destapó.
7. Izar la columna con la grúa. En el poste, respetar la profundidad del tipo constructivo.
8. Pasar y subir el cable con la barquilla.
9. Poner la jabalina (ver la ficha de Puesta a tierra).
10. Poner el vínculo.
11. Dejar la columna lista para aplomar.
12. Conectar el tablerito de columna.
13. Limpiar el lugar.
14. Sacar las fotos y cargar las mediciones.
15. Tildar las casillas y anotar qué se hizo y qué falta. No se cierra la tarea si falta la jabalina, los cables o el vínculo.
16. Fotos obligatorias: la carga en el galpón, la jabalina, los cables subidos, las mediciones y el lugar limpio.`;
  P.montaje_prfv = IZADO;
  P.poste_tablero = IZADO;
  P.conexionado_tablerito = `1. Mirar en el plano qué fases van en esa columna, y en el tipo constructivo cómo va conectado.
2. Verificar que el tablerito esté en buen estado.
3. Conectar el chicote de 4×4 de 1 metro.
4. Conectar las fases según el plano.
5. Conectar los cables que bajan de la luminaria y el que sube.
6. Poner los identificadores de fase en todos los cables.
7. Ordenar todo con tiff, prolijo.
8. Verificar que las luminarias estén (a confirmar: puestas o que enciendan).
9. Sacar las fotos de los dos lados del tablerito, con las fases y los identificadores a la vista.
10. Si se ve algo raro, avisar. Cada uno es responsable de lo que arma.
11. Ojo: no conectar una fase distinta a la del plano ni dejar cables sin identificador.`;
  P.montaje_vinculo = `1. Antes de cargar, controlar que los cables de los vínculos estén bien. Si van a obra con cables mal, responde el que los lleva.
2. Llevar los vínculos a la obra (o recibirlos) y marcar quién los transportó.
3. Colocar el vínculo en la columna en la dirección que dice el plano.
4. Ajustarlo con los prisioneros, con la llave criquet.
5. Dejarlo aplomado. Si no queda bien aplomado, se restan o se anulan los puntos.
6. Sacar las fotos (el vínculo puesto, donde se vea la dirección y que está aplomado; a confirmar).
7. Antes de mandar: dirección según el plano, prisioneros ajustados y vínculo aplomado.`;
  P.pat = `1. Clavar la jabalina con la maza.
2. Colocar el toma cable CMC7 y ajustarlo con la prensa hidráulica.
3. Pasar el cable verde-amarillo por la columna y subirlo (a confirmar a qué se conecta arriba).
4. Medir la puesta a tierra y cargar la medición (valor máximo a confirmar).
5. Sacar las fotos: la jabalina con el toma cable puesto y el cable verde-amarillo subido.
6. Es la tarea que más se olvida: tiene que quedar con foto.`;
  P.colocacion_tablero = `1. Si el tablero se sube junto con el poste, lo hace la misma cuadrilla del izado (se tilda en el izado del poste).
2. Si se sube aparte: llevar las 2 barquillas.
3. Colocar la abrazadera para el rack en el poste.
4. Colocar el rack aislador.
5. Colocar el apoya escalera.
6. Subir y fijar el tablero (el orden de los pasos 3 a 6 está a confirmar).
7. Sacar las fotos (el tablero puesto, con el rack aislador y el apoya escalera a la vista; a confirmar).
8. Antes de mandar: el tablero, el rack aislador, la abrazadera y el apoya escalera están puestos y firmes.`;
  P.acometida_aerea = `1. Revisar si los racks con aislador están puestos. Si faltan, ponerlos y anotar cuántos.
2. Tender el preensamblado hasta el tablero.
3. Medir y anotar la distancia del preensamblado.
4. Dejar la ganancia y anotar cuánto se dejó.
5. Poner la espuma de poliuretano (a confirmar si va también en esta tarea).
6. Sacar las fotos (la acometida completa, los racks puestos y la entrada al tablero; a confirmar).
7. Antes de mandar: quedan anotados la cantidad de racks, la distancia y la ganancia.`;
  const INSP = `1. Llevar el plano y abrir el checklist de la plaza en la app.
2. Probar que enciendan todas las luces y el fotocontrol.
3. Revisar el tablero: estado y conexiones.
4. Recorrer columna por columna: aplomado, dirección del vínculo y que esté según plano.
5. Hacer las mediciones de cada columna y del tablero, y cargarlas.
6. Revisar que los materiales sean los que corresponden.
7. Revisar el estado de la plaza: piso, zanjas y veredas.
8. Sacar las fotos de todas las columnas, del tablero y de todas las tareas.
9. Si algo está mal o raro, sacar foto y anotarlo.
10. Cerrar el checklist.
11. Si algo está mal y no lo ven, después son responsables de no haberlo notado y se anulan o se restan los puntos.`;
  P.inspeccion_interna = INSP;
  P.inspeccion = INSP;

  const cat = () => I(() => (typeof ACTIVIDADES_CATALOGO != "undefined" ? ACTIVIDADES_CATALOGO : window.ACTIVIDADES_CATALOGO) || [], []);
  const editadas = () => I(() => (window.__baremoNube && window.__baremoNube.pasos209) || {}, {}) || {};
  function aplicar() {
    if (OFF()) return 0;
    const ed = editadas(); let n = 0;
    cat().forEach((t) => { if (t && P[t.id] && !ed[t.id] && t.pasos !== P[t.id]) { t.pasos = P[t.id]; n++; } });
    return n;
  }
  function envolverBaremo() {
    const f = window.aplicarBaremoDeLaNube;
    if (typeof f == "function" && !f.__p209) {
      const n = function () { const r = f.apply(this, arguments); aplicar(); return r; };
      window.__heredar && window.__heredar(n, f); n.__p209 = 1; window.aplicarBaremoDeLaNube = n;
    }
    const g = window.fbBaremoGuardar;
    if (typeof g == "function" && !g.__p209) {
      // corregir en Producción los pasos de una de estas tareas: queda lo corregido (y no lo pisa el documento)
      const n = function (patch) {
        try {
          if (!OFF() && patch && patch.pasos && typeof patch.pasos == "object") {
            const viejo = I(() => (window.__baremoNube && window.__baremoNube.pasos) || {}, {}) || {}, ed = Object.assign({}, editadas());
            let hay = false;
            Object.keys(P).forEach((k) => {
              const nv = patch.pasos[k];
              if (typeof nv == "string" && nv.trim() && nv.trim() !== P[k].trim() && nv !== viejo[k] && !ed[k]) { ed[k] = Date.now(); hay = true; }
            });
            if (hay) { patch = Object.assign({}, patch, { pasos209: ed }); window.__baremoNube = Object.assign({}, window.__baremoNube || {}, { pasos209: ed }); }
          }
        } catch (e) {}
        return g.call(this, patch);
      };
      window.__heredar && window.__heredar(n, g); n.__p209 = 1; window.fbBaremoGuardar = n;
    }
  }
  function tic() { envolverBaremo(); aplicar(); }
  tic(); setTimeout(tic, 0); document.addEventListener("DOMContentLoaded", tic); setTimeout(tic, 2000); setTimeout(tic, 8000);

  // ----------------------------------------------------------------- inspecciones: 15 puntos (Ángel 09/12: «la inspección
  // interna como la final vale 15 puntos»). No se cambia solo: tarjeta en Producción › Cuánto vale cada tarea con «Sí»
  // (por el mismo camino de la v154: historial con el motivo y auditoría). Las órdenes ya cerradas no cambian.
  const INSP_K = ["inspeccion_interna", "inspeccion"], PTS = 15;
  const vale = (k) => I(() => window.__auditPuntos.vigente(k), null);
  const pendientes = () => INSP_K.filter((k) => { const v = vale(k); return v != null && Math.abs(v - PTS) > 1e-9; });
  const ptS = { conf: false, msg: "", haciendo: false };
  function tarjetaPts() {
    const top = document.getElementById("v190Top"), pb = document.getElementById("prodPanelBaremo");
    let el = document.getElementById("pt209");
    const AP = window.__auditPuntos, ok = !OFF() && AP && AP.puedeBaremo && AP.puedeBaremo() && pb;
    const pend = ok ? pendientes() : [];
    if (!ok || (!pend.length && !ptS.msg)) { el && el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "pt209"; el.className = "card pt209 no-print"; (top && top.parentNode ? top.parentNode.insertBefore(el, top) : pb.insertBefore(el, pb.firstChild)); }
    const lab = (k) => I(() => (cat().find((t) => t.id === k) || {}).label, k) || k;
    let h = `<div class="pt209-t">🏷 Inspecciones: ${PTS} puntos cada una</div>`;
    if (pend.length) {
      h += `<div class="pt209-s">Pediste que la inspección interna y la final valgan ${PTS} puntos por visita.</div><ul class="pt209-l">${pend.map((k) => `<li>${esc(lab(k))}: <s>${String(vale(k)).replace(".", ",")}</s> → <b>${PTS}</b></li>`).join("")}</ul>`;
      h += ptS.conf ? `<div class="pt209-q">¿Seguro? Vale desde ahora: las órdenes ya cerradas quedan como están.</div><div class="pt209-a"><button type="button" class="btn-primary" data-pt209="si"${ptS.haciendo ? " disabled" : ""}>${ptS.haciendo ? "Guardando…" : "Sí, poner " + PTS}</button><button type="button" class="btn-ghost" data-pt209="no">Cancelar</button></div>` : `<div class="pt209-a"><button type="button" class="btn-primary" data-pt209="poner">Poner ${PTS} puntos</button></div>`;
    }
    if (ptS.msg) h += `<div class="pt209-m" role="status">${esc(ptS.msg)}</div>`;
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  async function ponerPts() {
    const AP = window.__auditPuntos; if (!AP) return;
    ptS.haciendo = true; tarjetaPts(); const out = [];
    for (const k of pendientes()) {
      const P = AP.planValor(k, PTS, "Ángel 09/12/2026: la inspección interna y la final valen " + PTS + " puntos");
      if (P.err) { out.push(P.err); continue; }
      const r = await AP.aplicarValor(P); out.push(r.ok ? "✅ " + P.label + ": " + PTS : r.err);
    }
    ptS.haciendo = false; ptS.conf = false; ptS.msg = out.join(" · "); tarjetaPts();
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest("[data-pt209]"); if (!b) return;
    ev.preventDefault(); const a = b.dataset.pt209;
    if (a === "poner") { ptS.conf = true; ptS.msg = ""; } else if (a === "no") ptS.conf = false; else if (a === "si") return ponerPts();
    tarjetaPts();
  });
  setInterval(() => { const pb = document.getElementById("prodPanelBaremo"); if (pb && pb.offsetParent) tarjetaPts(); }, 1500);
  window.__pt209 = { pendientes, poner: ponerPts, tarjeta: tarjetaPts, PTS };
  window.__pasos209 = { P, aplicar, editadas, ids: () => Object.keys(P) };
})();
