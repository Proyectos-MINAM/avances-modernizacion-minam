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
  return [...events.filter(e=>!iquitosAgenda.some(s=>e.key===s.key ||
    (e.category===s.category && Date.parse(e.start)===Date.parse(s.start) &&
    Date.parse(e.end)===Date.parse(s.end) && /iquitos/i.test(e.title+' '+e.organization)))),
    ...iquitosAgenda].sort((a,b)=>Date.parse(b.start)-Date.parse(a.start));
}
