import type { EspacioDialogoReal } from './minam-real';
import type { CalendarMeeting } from '../lib/calendar-meetings';

const sessions = [
  {
    id: 'ED-17', start: '08:30', end: '09:30',
    grupoActor: 'Iquitos — Actores del sector ambiental',
    participantes: 'Actores del sector ambiental.',
  },
  {
    id: 'ED-14', start: '10:00', end: '12:00',
    grupoActor: 'Iquitos — Mujeres, juventudes, ONG, sociedad civil y PPIIOO',
    participantes: 'Mujeres; juventudes; ONG; sociedad civil; representantes de pueblos indígenas u originarios (PPIIOO).',
  },
  {
    id: 'ED-15', start: '15:00', end: '16:00',
    grupoActor: 'Iquitos — Gremios',
    participantes: 'Gremios.',
  },
  {
    id: 'ED-18', start: '16:30', end: '17:30',
    grupoActor: 'Iquitos — Actores del Ejecutivo, academia y colegios profesionales',
    participantes: 'Actores del Ejecutivo; academia; colegios profesionales.',
  },
] as const;

export const iquitosDialogues: EspacioDialogoReal[] = sessions.map(s=>({
  id: s.id, grupoActor: s.grupoActor, fecha: '2026-12-16',
  objetivo: 'Espacio de diálogo territorial en el marco de la modernización del sector ambiental.',
  facilitacion: '', estado: 'Programado', participantes: s.participantes,
  modalidad: 'Presencial', horario: s.start+'–'+s.end, lugar: 'Sede IIAP, Iquitos',
}));

export const iquitosAgenda: CalendarMeeting[] = sessions.map(s=>({
  key: 'dialogo-iquitos-'+s.id.toLowerCase(), title: 'Espacio de diálogo: '+s.grupoActor,
  start: '2026-12-16T'+s.start+':00-05:00', end: '2026-12-16T'+s.end+':00-05:00',
  category: 'Espacios de diálogo', organization: 'Sede IIAP, Iquitos', mesa: null,
  calendarStatus: 'confirmed', sources: [],
}));

export function includeIquitosDialogues(events: CalendarMeeting[]): CalendarMeeting[] {
  const gremios:CalendarMeeting={
    key:'dialogo-gremios-20261215',title:'Espacio de diálogo con gremios · Desayuno empresarial',
    start:'2026-12-15T08:00:00-05:00',end:'2026-12-15T10:00:00-05:00',
    category:'Espacios de diálogo',organization:'MINAM / Coordinación',mesa:null,calendarStatus:'confirmed',sources:['reforma'],
  };
  return [...events.filter(e=>!['2026-12-15','2026-12-16'].includes(e.start.slice(0,10))),
    gremios,...iquitosAgenda].sort((a,b)=>Date.parse(b.start)-Date.parse(a.start));
}
