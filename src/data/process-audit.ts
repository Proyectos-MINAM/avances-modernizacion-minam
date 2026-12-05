/**
 * Matriz de vigencia del tablero: revisión documental 04/12/2026 (hora Lima).
 * No sustituye las actas oficiales. «Revisado» no significa «formalmente aprobado».
 *
 * Fuentes consultadas:
 * - Cronograma v3 modificado el 25/11/2026
 * - Agenda Reforma del 27/11/2026
 * - Consolidado de diálogo + invitados/asistentes aportados el 02/12/2026
 * - Presentación para reunión con BID, versión 04/12/2026
 * - Presentación a pueblos indígenas, versión 04/12/2026
 */
export const processSources = {
  cronograma: {
    name: 'Cronograma del Proceso de Modernización v3',
    date: '25/11/2026',
    url: 'https://drive.google.com/file/d/1qWbKEJP3VikO1zti6DjkCkr2sw2PwmWP/view',
  },
  agenda: {
    name: 'Agenda de eventos del Proceso de Modernización',
    date: '27/11/2026',
    url: 'https://docs.google.com/document/d/1MOIS3RUH8S9qjShtxHg2g5sOqKdshvSlvePd1udzNds/edit',
  },
  bid: {
    name: 'Avances y agenda de trabajo con el equipo consultor BID',
    date: '04/12/2026',
    url: 'https://drive.google.com/file/d/1BwD77eibEWhFtNQDT-Pps9JAxjnGoopI/view',
  },
  pueblos: {
    name: 'Presentación Pueblos Indígenas MINAM v2',
    date: '04/12/2026',
    url: 'https://drive.google.com/file/d/1olkGdFyeSy7vSTQBqzr-korAz4dLwOx0/view',
  },
} as const;

export const auditCutoff = '04/12/2026';

export const timelineExceptions = [
  {
    code: 'H-11',
    label: 'Aprobación de árboles',
    finding: 'El registro de seguimiento indica 16/10; la presentación del 04/12 señala 12 árboles aprobados al 17/10. Es necesario corroborar el acta y la fecha efectiva antes de cambiar el hito.',
  },
  {
    code: 'H-19',
    label: 'Listado y selección de alternativas',
    finding: 'La presentación del 04/12 muestra «listado de alternativas» el 30/11 y «aportes del diálogo y dirimencia» el 11/12. No se encontró un acta que acredite los resultados del 30/11 ni precise la equivalencia con el hito de selección.',
  },
  {
    code: 'H-20',
    label: 'Instancia Directiva del Proceso',
    finding: 'SG indicó 27/11 como fecha de validación, pero no hay acta verificada. La presentación del 04/12 señala «IDP prioriza propuestas y hoja de ruta» el 17/12; podría ser una sesión distinta. Requiere conciliación.',
  },
  {
    code: 'H-17',
    label: 'Informe y control de avance de los 70 días',
    finding: 'El informe de avance está registrado como realizado el 17/11. La presentación del 04/12 sitúa un «control de avance (día 70)» el 26/11: pueden ser actividades diferentes, por lo que no se trasladó la fecha.',
  },
] as const;

export const auditPending = [
  'Actas IDP y resultado de la validación comunicada para el 27/11; confirmar la diferencia con la priorización del 17/12.',
  'Acta, entregable y fecha efectiva del listado de alternativas presentado para el 30/11.',
  'Confirmación de sesiones con UE programadas el 01, 02 y 04/12: sin evidencia de realización, acuerdos ni participantes.',
  'Acta y lista de asistentes del diálogo indígena (grupo 02) previsto el 04/12; la presentación preparada no acredita ejecución.',
  'Ratificación de fechas del resto de espacios indígenas y resultado de los encuentros previstos para diciembre.',
  'Conciliación de asistencia en el diálogo de jóvenes virtuales (20 frente a 19 registros) y ONG grupo 1 (5 frente a 6).',
  'Validación del cronograma de los 24 hitos por SG/OGPP: el archivo v3 mantiene fecha de modificación 25/11.',
] as const;
