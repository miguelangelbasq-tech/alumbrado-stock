// v201 · datos para t_v201 («📅 Día a día»), sobre datos193:
//  · Hoy: OT-2026-173 (Pablo y Pedro, Los Álamos) y OT-2026-193 (Juan y Mario, Las Acacias). Juan mandó la zanja (20 m) con
//    fotos a las 09:00 y 11:30 (un hueco de 2 h 30). Mario todavía no mandó nada.
//  · Nómina: + Hugo Ruiz (de vacaciones) y Oscar Vega (sin tarea).
//  · Ayer (o hoy si hoy empieza la quincena): OT-2026-150 de Pablo y Pedro CERRADA, excavación Col 1–6 con la hora de cada
//    columna (Pablo 30–40 min, Pedro 50–60): rendimiento. OT-2026-151 de Juan y Mario, mandada SIN cerrar: puntos frenados.
const { datos193 } = require('./datos193');
function datos201(op = {}) {
  const d = datos193(op), hoy = d.hoy, ahora = Date.now();
  const dia = new Date(hoy + 'T12:00:00'); if (![1, 16].includes(dia.getDate())) dia.setDate(dia.getDate() - 1);
  const ay = dia.toISOString().slice(0, 10);
  const ts = (f, hm) => new Date(f + 'T' + hm + ':00').getTime();
  const P = d.db.configEquipo.personal;
  P.lista = (P.lista || []).concat([{ nombre: 'Hugo Ruiz', rol: 'Ayudante', activo: true }, { nombre: 'Oscar Vega', rol: 'Ayudante', activo: true }]);
  if (P.nomina) P.nomina = P.nomina.concat([{ nombre: 'Hugo Ruiz', rol: 'Ayudante', activo: true }, { nombre: 'Oscar Vega', rol: 'Ayudante', activo: true }]);
  P.ausencias = [{ id: 'a1', persona: 'Hugo Ruiz', motivo: 'vacaciones', desde: hoy, hasta: hoy, por: 'lucia', ts: ahora }];
  const o = d.db.ordenesTrabajo.ot193;
  o.campo.fotos = {
    f1: { por: 'Juan Pérez', ts: ts(hoy, '09:00'), k: 'zanjeo', cat: 'zanja', num: 'Zanja 1', mini: '' },
    f2: { por: 'Juan Pérez', ts: ts(hoy, '11:30'), k: 'zanjeo', cat: 'zanja', num: 'Zanja 2', mini: '' } };
  o.campo.marcas = { zanjeo: { hecho: true, cant: 20, por: 'Juan Pérez', ts: ts(hoy, '11:35') } };
  o.campo.tareaEnv = { zanjeo: { 'juan perez': { estado: 'si', ts: ts(hoy, '11:35'), por: 'Juan Pérez' } } };
  const cols = (who, mins) => { const r = {}; mins.forEach((m, i) => { const n = i + 1 + (who === 'Pedro Gómez' ? 3 : 0); r['Col ' + n] = { num: 'Col ' + n, estado: 'si', por: who, min: m, finTs: ts(ay, '09:00') + i * 3600e3, ts: ts(ay, '09:00') + i * 3600e3 }; }); return r; };
  d.db.ordenesTrabajo.ot150 = { numero: 'OT-2026-150', fecha: ay, plazaId: 'p1', plazaNombre: 'Plaza Los Álamos', obraId: '4031', horaInicio: '08:00', horaFin: '16:00', cuadrilla: 'Pablo', responsable: 'Pablo Picone',
    personal: [{ nombre: 'Pablo Picone', rol: 'Oficial' }, { nombre: 'Pedro Gómez', rol: 'Ayudante' }], personalNombres: ['pablo picone', 'pedro gomez'], actividades: ['excavacion'], previsto: { excavacion: 6 },
    estado: 'Terminada', creado: ahora - 86400e3, ts: ahora - 86400e3,
    campo: { pasosObra: { excavacion: Object.assign(cols('Pablo Picone', [30, 35, 40]), cols('Pedro Gómez', [50, 55, 60])) } },
    cierre: { cerradoTs: ahora - 3600e3, fecha: ay, cantidades: { excavacion: 6 }, hecho: { excavacion: 6 }, horas: 8 } };
  d.db.ordenesTrabajo.ot151 = { numero: 'OT-2026-151', fecha: ay < hoy ? ay : hoy, plazaId: 'p2', plazaNombre: 'Plaza Las Acacias', obraId: '4040', horaInicio: '08:00', horaFin: '16:00', cuadrilla: 'Juan y Mario', responsable: 'Juan Pérez',
    personal: [{ nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Mario Díaz', rol: 'Oficial' }], personalNombres: ['juan perez', 'mario diaz'], actividades: ['zanjeo'], previsto: { zanjeo: 15 },
    estado: 'En curso', creado: ahora - 86400e3, ts: ahora - 86400e3,
    campo: { marcas: { zanjeo: { hecho: true, cant: 15, por: 'Juan Pérez' } }, tareaEnv: { zanjeo: { 'juan perez': { estado: 'si', ts: ts(ay, '15:00') } } }, enviados: { 'Juan Pérez': { ts: ts(ay, '15:10'), por: 'Juan Pérez' } } } };
  d.ayer = ay;
  return d;
}
module.exports = { datos201 };
