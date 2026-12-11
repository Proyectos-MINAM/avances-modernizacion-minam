import type { CalendarMeeting } from '../lib/calendar-meetings';
import type { ReunionCooperanteReal, EspacioDialogoReal } from './minam-real';

const meetings = [{mesa:3,start:'15:00',end:'16:00',id:'RC-26'},{mesa:9,start:'16:00',end:'17:00',id:'RC-27'}] as const;
export const ueDec14Records: ReunionCooperanteReal[] = meetings.map(m=>({
  id:m.id,fecha:'2026-12-14',organismo:'Unión Europea',tipo:'Mesa Técnica',
  tema:`Eje ${m.mesa}: reunión de SM con consultores de la Unión Europea (${m.start}–${m.end}).`,
  acuerdos:'',participantesMINAM:'SM',estado:'Programada',
}));
export const ueDec14Agenda: CalendarMeeting[] = meetings.map(m=>({
  key:'ue-sm-20261214-eje-'+m.mesa,title:`SM – Unión Europea · Eje ${m.mesa}`,
  start:'2026-12-14T'+m.start+':00-05:00',end:'2026-12-14T'+m.end+':00-05:00',
  category:'Cooperación',organization:'Unión Europea',mesa:m.mesa,calendarStatus:'confirmed',sources:['reforma'],
}));
export const conapDialogue:EspacioDialogoReal={
  id:'ED-16',grupoActor:'CONAP',fecha:'2026-12-14',
  objetivo:'Espacio de diálogo con CONAP en el marco de la modernización del sector ambiental.',
  facilitacion:'',estado:'Programado',participantes:'CONAP',modalidad:'Virtual',horario:'15:00–16:00',
};
const dialogue:CalendarMeeting={
  key:'dialogo-20261214-1500',title:'Espacio de diálogo con CONAP · Virtual',start:'2026-12-14T15:00:00-05:00',end:'2026-12-14T16:00:00-05:00',
  category:'Espacios de diálogo',organization:'MINAM / Coordinación',mesa:null,calendarStatus:'confirmed',sources:['reforma'],
};
const executive:CalendarMeeting={
  key:'dialogo-20261214-1100',title:'SM – Actores del Poder Ejecutivo · Sala MINAM',start:'2026-12-14T11:00:00-05:00',end:'2026-12-14T12:00:00-05:00',
  category:'Espacios de diálogo',organization:'MINAM / Coordinación',mesa:null,calendarStatus:'cancelled',sources:['reforma'],
};
export function includeUeDec14(events:CalendarMeeting[]):CalendarMeeting[]{
  const additions=[...ueDec14Agenda,dialogue,executive];
  const remaining=events.filter(e=>!additions.some(s=>e.key===s.key||(e.category===s.category&&e.organization===s.organization&&e.mesa===s.mesa&&Date.parse(e.start)===Date.parse(s.start)&&Date.parse(e.end)===Date.parse(s.end))));
  return [...remaining,...additions.map(s=>({...s,sources:[...new Set([...s.sources,...events.filter(e=>e.category===s.category&&e.organization===s.organization&&e.mesa===s.mesa&&Date.parse(e.start)===Date.parse(s.start)&&Date.parse(e.end)===Date.parse(s.end)).flatMap(e=>e.sources)])]}))].sort((a,b)=>Date.parse(b.start)-Date.parse(a.start));
}
