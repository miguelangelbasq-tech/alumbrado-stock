// v193 · datos para t_v193 («🤝 Ayudar»), sobre datos173:
//  · OT-2026-173 de hoy en PLAZA LOS ÁLAMOS (p1): Pablo y Pedro, armado de luminaria y excavación repartidas 5 + 5.
//  · OT-2026-193 de hoy en PLAZA LAS ACACIAS (p2): Juan y Mario. «Zanjeo» 20 m para los dos; «Armado del tablero» 1 de Mario.
//    Juan no puede seguir con la zanja (falta material) y quiere ayudar: en su obra (el tablero de Mario) o en Los Álamos.
const { datos173 } = require('./datos173');
function datos193(op = {}) {
  const d = datos173(op), hoy = d.hoy, ahora = Date.now();
  const ts = (hm) => new Date(hoy + 'T' + hm + ':00').getTime();
  const lleg = (n) => ({ ts: ts('08:05'), por: n, lat: -31.40, lng: -64.20, acc: 8, dist: 10, enObra: true });
  const seg = (n) => ({ items: { casco: true, arnes: true, guantes: true, botines: true, conos: true, equipo: true }, ts: ts('07:55'), ok: true, por: n });
  d.db.ordenesTrabajo.ot193 = { numero: 'OT-2026-193', fecha: hoy, plazaId: 'p2', plazaNombre: 'Plaza Las Acacias', obraId: '4040', horaInicio: '08:00', horaFin: '16:00',
    cuadrilla: 'Juan y Mario', responsable: 'Juan Pérez', personal: [{ nombre: 'Juan Pérez', rol: 'Oficial' }, { nombre: 'Mario Díaz', rol: 'Oficial' }], personalNombres: ['juan perez', 'mario diaz'],
    actividades: ['zanjeo', 'armado_tablero'], previsto: { zanjeo: 20, armado_tablero: 1 }, actividadesManuales: [], asignada: { armado_tablero: 'Mario Díaz' },
    supervisor: { uid: 'uLucia', email: 'lucia@ema-alumbrado.app', nombre: 'Lucía Fernández' }, estado: 'Emitida', creado: ahora - 3600e3, ts: ahora - 3600e3, creadoPor: 'lucia@ema-alumbrado.app',
    campo: { llegada: { 'juan perez': lleg('Juan Pérez'), 'mario diaz': lleg('Mario Díaz') }, seguridad: { 'juan perez': seg('Juan Pérez'), 'mario diaz': seg('Mario Díaz'), epp: true, baliza: true, herram: true, corte: true } } };
  if (op.juanTermino) d.db.ordenesTrabajo.ot193.campo.enviados = { 'Juan Pérez': { ts: ahora - 600e3, por: 'Juan Pérez' } };
  return d;
}
module.exports = { datos193 };
