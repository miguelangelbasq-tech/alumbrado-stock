// v190 · datos para t_v190 (una sola tarea de cada cosa). Sobre datos158 (PLAZA BULEVARES con sus órdenes):
//  · una tarea propia «Acometida» (por metro, 0,5 pts) que repite a «Acometida aérea / subterránea al tablero»;
//  · OT-2026-390 (hoy, emitida) con dos tareas VIEJAS: «Acometida EPEC → tablero» (acometida) y «Armado y colocación de
//    tablero» (tablero) → se ve, se edita con el aviso y se cierra con sus puntos de siempre;
//  · OT-2026-391 (hace 3 días, cerrada) con «acometida» y sus puntos guardados (6) → no cambian;
//  · Pablo (pañol).
const { DOM } = require('./h');
const { datos158 } = require('./datos158');
function datos190(op = {}) {
  const d = datos158(op);
  const hoy = d.hoy, dia = (n) => { const x = new Date(hoy + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  d.cuentas['pan@' + DOM] = { pass: 'clave123', uid: 'uPan' };
  d.db.usuarios.uPan = { email: 'pan@' + DOM, usuario: 'pan', nombre: 'Pablo Pañol', rol: 'panol', activo: true };
  const per = [{ nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Pedro Gómez', rol: 'Ayudante' }], pn = ['juan perez', 'pedro gomez'];
  const base = { plazaId: 'b1', plazaNombre: 'PLAZA BULEVARES', obraId: '4019', horaInicio: '07:30', horaFin: '15:30', cuadrilla: 'Juan y Pedro', responsable: 'Juan Pérez', personal: per, personalNombres: pn, actividadesManuales: [], notas: '' };
  d.db.ordenesTrabajo.o390 = Object.assign({}, base, { numero: 'OT-2026-390', fecha: hoy, actividades: ['acometida', 'tablero'], previsto: { acometida: 1, tablero: 1 }, estado: 'Emitida', creado: Date.now() - 3600e3 });
  const f3 = dia(-3), t3 = new Date(f3 + 'T18:00:00').getTime();
  d.db.ordenesTrabajo.o391 = Object.assign({}, base, { numero: 'OT-2026-391', fecha: f3, actividades: ['acometida'], previsto: { acometida: 1 }, estado: 'Terminada', creado: t3 - 864e5,
    cierre: { cerradoTs: t3, fecha: f3, cantidades: { acometida: 1 }, horas: 8, avanceItems: [], puntos: { total: 6, ts: t3, renglones: [{ k: 'acometida', tarea: 'Acometida EPEC → tablero', cant: 1, un: 'acometida', ptsUnit: 6, pts: 6 }], porPersona: [{ nombre: 'Juan Pérez', rol: 'Oficial', pts: 3.75 }, { nombre: 'Pedro Gómez', rol: 'Ayudante', pts: 2.25 }] } } });
  const b = d.db.configEquipo.baremo = Object.assign({}, d.db.configEquipo.baremo || {});
  if (!op.sinPropia) {
    b.tareasPropias = [{ id: 'propia_acometida1', label: 'Acometida', un: 'metro', pts: 0.5, pasos: '', fase: 'Tablero, acometida y puesta a tierra' }];
    b.baremo = Object.assign({}, b.baremo || {}, { propia_acometida1: { un: 'metro', pts: 0.5 } });
  }
  return d;
}
module.exports = { datos190 };
