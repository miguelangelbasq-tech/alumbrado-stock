// v191 · datos para t_v191 (sobre datos165: PLAZA LOS ÁLAMOS Col 1–8, OT-2026-165 de hoy de Juan y Pedro: pozo Col 6–8, izaje
// Col 2–3, zanja 10 m). Suma:
//  · PLAZA SAN PABLO (p3) con plano «T1 · C1 · Col 1…4» y «T1 · C2 · Col 5…8» (para reconocer y el legajo).
//  · Fotos viejas de LOS ÁLAMOS en fotosObra: «Col 4» (columna, pozo), «T1 · C1 · Col 4» (izaje), «4» (luminaria), «Tablero» y
//    «la de la esquina» (columna: no se reconoce) y «Medidor» (otra).
const { DOM } = require('./h');
const { datos165 } = require('./datos165');
function datos191(op = {}) {
  const d = datos165(op), hoy = d.hoy, ahora = Date.now();
  const p3 = [1, 2, 3, 4].map((n) => 'T1 · C1 · Col ' + n).concat([5, 6, 7, 8].map((n) => 'T1 · C2 · Col ' + n));
  d.db.avanceObras.p3 = { nombre: 'Plaza San Pablo', plazaNombre: 'Plaza San Pablo', obraId: '4050', tipo: 'plaza', lat: -31.45, lng: -64.21, creado: ahora, valorItems: [{ id: 1, itemPliego: '5', cantidad: 8, cantidadAvanzada: 0 }], puntos: p3 };
  const mini = 'data:image/gif;base64,R0lGODlhAQABAIAAAHqfxgAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==';
  const F = (id, cat, num, k, tarea, por, dias) => { const f = new Date(Date.now() - (dias || 0) * 864e5).toISOString().slice(0, 10); d.db.fotosObra[id] = { plazaId: 'p1', plazaNombre: 'Plaza Los Álamos', cat, num, k: k || '', tarea: tarea || '', adjId: id, mini, ts: ahora - (dias || 0) * 864e5, fecha: f, por: por || 'Juan Pérez', usuario: 'juan@' + DOM }; d.db.adjuntos[id] = { tipo: 'obra', plazaId: 'p1', plazaNombre: 'Plaza Los Álamos', cat, num, dataUrl: mini }; };
  d.db.fotosObra = d.db.fotosObra || {}; d.db.adjuntos = d.db.adjuntos || {};
  if (!op.sinViejas191) {
    F('fv1', 'columna', 'Col 4', 'excavacion', 'Excavación de pozo', 'Juan Pérez', 3);
    F('fv2', 'columna', 'T1 · C1 · Col 4', 'montaje_prfv', 'Montaje (izaje) de columna PRFV', 'Pedro Gómez', 2);
    F('fv3', 'luminaria', '4', '', '', 'Lucía Fernández', 1);
    F('fv4', 'tablero', 'Tablero', '', '', 'Juan Pérez', 1);
    F('fv5', 'columna', 'la de la esquina', '', '', 'Juan Pérez', 1);
    F('fv6', 'otra', 'Medidor', '', '', 'Juan Pérez', 1);
  }
  return d;
}
module.exports = { datos191 };
