  // ---------- v190 · una sola tarea de cada cosa (Ángel 06/12: «tengo 2 acometidas… deja uno solo»). Antes de crear una tarea,
  //  proponer_tarea_nueva mira las que ya existen (parecidas_existentes); si el nombre ya está entero en una, no arma la tarjeta y
  //  le pide al modelo que proponga usar esa (salvo es_otra: true). Las viejas retiradas ya no se eligen (tareaDe).
  if (!window.__v190No && window.__v190) (function ia190() {
    var V = window.__v190, base = H.proponer_tarea_nueva;
    if (typeof base == "function") {
      H.proponer_tarea_nueva = function (a) {
        a = a || {};
        var par = [];
        try { par = V.parecidasExistentes(String(a.nombre || "") , 3).map(function (x) { return { tarea: x.tarea, id: x.k, unidad: x.un, puntos: x.pts, usadaEnOrdenes: x.usos, mismoNombre: !!x.igual }; }); } catch (e) { par = []; }
        if (!a.es_otra && par.length && par[0].mismoNombre && (typeof puedeAcciones != "function" || puedeAcciones())) {
          return { r: { yaExiste: true, parecidas_existentes: par, instruccion: "Ya hay una tarea que es eso: «" + par[0].tarea + "» (" + par[0].puntos + " pts por " + par[0].unidad + "). NO la crees: decile que use esa (en Llenar orden). Si la persona dice que es otra cosa distinta, volvé a llamar a proponer_tarea_nueva con es_otra: true." } };
        }
        var r = base(a);
        try { if (r && r.r && par.length) r.r.parecidas_existentes = par; } catch (e) { }
        return r;
      };
      for (var i = 0; i < TOOLS.length; i++) {
        var t = TOOLS[i];
        if (t && t.name === "proponer_tarea_nueva" && t.input_schema && t.input_schema.properties) {
          t.input_schema.properties.es_otra = { type: "boolean", description: "true solo si la persona ya dijo que NO es ninguna de las parecidas_existentes (que es otra cosa)" };
          t.description += " Antes mira las tareas que YA EXISTEN (parecidas_existentes): si ya hay una igual no la crea y propone usar esa.";
        }
      }
    }
  })();
