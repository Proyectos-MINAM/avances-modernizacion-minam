import type { EspacioDialogoReal } from './minam-real';
import type { CalendarMeeting } from '../lib/calendar-meetings';

const sessions = [
  {
    id: 'ED-14', start: '09:00', end: '11:00',
    grupoActor: 'Iquitos — Mujeres, juventudes, academia y sociedad civil',
    participantes: 'Mujeres; juventudes; academia (Facultad de Derecho y Facultad Forestal de la Universidad Nacional de la Amazonía Peruana); ONG y sociedad civil.',
  },
  {
    id: 'ED-15', start: '15:00', end: '17:00',
    grupoActor: 'Iquitos — Gremios, sector público y colegios profesionales',
    participantes: 'Gremios; servidores públicos (comisario, Ministerio Público, Fiscalía de Delitos Ambientales, Poder Judicial, Indecopi, OSIPTEL, Osinergmin, SUNASS y Defensoría del Pueblo); Gerencia de Comercialización, para extender la convocatoria a emprendedores; Gerencia de Desarrollo y Saneamiento Ambiental; alcaldes de San Juan Bautista, Belén y Punchana; Gobierno Regional de Loreto; Colegio de Abogados y Colegio de Ingenieros.',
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
