/**
 * Sanitización y conciliación de eventos de dos calendarios OGPP.
 * No expone IDs de Google, invitados, ubicaciones, enlaces privados ni descripciones.
 * Un evento agendado NO acredita una reunión realizada.
 */
export type CalendarSource = 'ogpp' | 'reforma';
export type MeetingCategory = 'Cooperación' | 'Mesas técnicas' | 'Espacios de diálogo' | 'Coordinación';
export type MeetingState = 'Programada' | 'En curso' | 'Finalizada en agenda' | 'Por confirmar' | 'Cancelada' | 'Realizada';

export interface CalendarRawMeeting {
  summary: string;
  start: string;
  end: string;
  status?: 'confirmed' | 'tentative' | 'cancelled' | null;
  source: CalendarSource;
  visibility?: string | null;
  event_type?: string | null;
}

export interface CalendarMeeting {
  key: string;
  title: string;
  start: string;
  end: string;
  category: MeetingCategory;
  organization: string;
  mesa: number | null;
  calendarStatus: 'confirmed' | 'tentative' | 'cancelled';
  sources: CalendarSource[];
  timeConflict?: boolean;
  documented?: boolean;
  endUnspecified?: boolean;
}

export interface CalendarAgendaResponse {
  events: CalendarMeeting[];
  mode: 'instantanea' | 'automatico' | 'error';
  lastSync: string;
  error?: string;
  sourceCount: number;
}

const fold = (value: string) => value.toLocaleLowerCase('es')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/\s+/g, ' ').trim();

const roomOnly = /modernizacion y reorganizacion sala ogpp/;
const explicitlyRelevant = /moderniz|reorganiz|reforma|dialogo|cooperac|banco mundial|\bbid\b|\bbm\b|\bgiz\b|union europea|\bue\b|\bmesa\s*[0-9]|\beje\s*[0-9]|\breu de mesas\b|diagnostic|arbol|juventud|gremio|alternativa|ponderacion|facilitador|espacio web para participacion|problemas comunes|coordinaciones myr|certificacion ambiental/;

export function isRelevantMeeting(event: CalendarRawMeeting): boolean {
  if (!event.summary?.trim() || !event.start || !event.end) return false;
  if (event.visibility === 'private' || event.visibility === 'confidential') return false;
  if (event.event_type && !['default', ''].includes(event.event_type)) return false;
  const title = fold(event.summary);
  if (roomOnly.test(title)) return false;
  if (event.source === 'reforma') return true;
  return explicitlyRelevant.test(title);
}

export function organizationOf(summary: string): string {
  const title = fold(summary);
  if (/banco mundial|\bbm\b/.test(title)) return 'Banco Mundial';
  if (/\bbid\b/.test(title)) return 'BID';
  if (/union europea|\bue\b/.test(title)) return 'Unión Europea';
  if (/\bgiz\b/.test(title)) return 'GIZ';
  if (/\bservir\b/.test(title)) return 'SERVIR';
  return 'MINAM / Coordinación';
}

export function mesaOf(summary: string): number | null {
  const title = fold(summary);
  const match = title.match(/\b(?:mesa|eje)\s*(?:tecnica\s*)?(\d{1,2})\b/);
  const mesa = match ? Number(match[1]) : null;
  return mesa !== null && mesa >= 1 && mesa <= 11 ? mesa : null;
}

export function categoryOf(summary: string): MeetingCategory {
  const title = fold(summary);
  if (/espacio de dialogo con|dialogo con actores|dialogo con ong|dialogo con academia|dialogo con representantes/.test(title))
    return 'Espacios de diálogo';
  if (organizationOf(summary) !== 'MINAM / Coordinación') return 'Cooperación';
  if (/mesa|eje\s*\d|diagnostic|arbol|ponderacion|alternativas de medidas/.test(title)) return 'Mesas técnicas';
  return 'Coordinación';
}

export function safeMeetingTitle(summary: string): string {
  return summary.trim().replace(/\s+/g, ' ')
    .replace(/https?:\/\/\S+/gi, '[enlace omitido]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[correo omitido]')
    .replace(/(?:\+?51\s*)?\b\d{9,}\b/g, '[dato omitido]')
    .slice(0, 150);
}

function normalizeTitle(title: string): string {
  return fold(title).replace(/[^a-z0-9]/g, '');
}

function hasMinisterialActor(summary: string): boolean {
  return /\bsm\b|\bministro\b|\bdespacho ministerial\b/.test(fold(summary));
}

function meetingDuplicateKey(raw: CalendarRawMeeting) {
  const start = raw.start.slice(0, 16);
  const org = organizationOf(raw.summary);
  const mesa = mesaOf(raw.summary);
  // Duplicados semánticos entre el calendario general y el de Reforma:
  // p. ej. «SM - Banco Mundial» vs «Reunión Banco Mundial con SM».
  // Preservar reuniones simultáneas de distintas mesas.
  if (org !== 'MINAM / Coordinación' && (mesa !== null || hasMinisterialActor(raw.summary))) {
    return `${start}|org:${org}|mesa:${mesa??'-'}|sm:${hasMinisterialActor(raw.summary)?1:0}`;
  }
  return `${start}|title:${normalizeTitle(raw.summary)}`;
}

function simpleHash(s: string): string {
  let h = 2166136261;
  for(let i=0;i<s.length;i++){h ^= s.charCodeAt(i);h=Math.imul(h,16777619)}
  return (h >>> 0).toString(36);
}

export function normalizeMeetings(events: CalendarRawMeeting[]): CalendarMeeting[] {
  const map = new Map<string, CalendarMeeting>();
  const sorted = [...events].sort((a,b)=>a.start.localeCompare(b.start) || a.summary.localeCompare(b.summary));
  for (const event of sorted) {
    if (!isRelevantMeeting(event)) continue;
    if (!Number.isFinite(Date.parse(event.start)) || !Number.isFinite(Date.parse(event.end))) continue;
    const key = meetingDuplicateKey(event);
    const existing = map.get(key);
    if(existing) {
      if(existing.end !== event.end) existing.timeConflict=true;
      if (!existing.sources.includes(event.source)) existing.sources.push(event.source);
      // Se conserva el título de Reforma cuando ambos calendarios refieren al mismo evento.
      if(event.source === 'reforma') {
        existing.title = safeMeetingTitle(event.summary);
        existing.end = event.end;
      }
      if(event.status === 'cancelled') existing.calendarStatus = 'cancelled';
      continue;
    }
    map.set(key,{
      key: 'cal-'+simpleHash(key),
      title: safeMeetingTitle(event.summary),
      start:event.start,
      end:event.end,
      category: categoryOf(event.summary),
      organization: organizationOf(event.summary),
      mesa: mesaOf(event.summary),
      calendarStatus:event.status||'confirmed',
      sources:[event.source],
    });
  }
  return [...map.values()].sort((a,b)=>b.start.localeCompare(a.start)||a.title.localeCompare(b.title));
}

export function meetingState(meeting: CalendarMeeting, now = new Date()): MeetingState {
  if(meeting.documented) return 'Realizada';
  if(meeting.calendarStatus==='cancelled') return 'Cancelada';
  if(meeting.calendarStatus==='tentative') return 'Por confirmar';
  const start = Date.parse(meeting.start), end = Date.parse(meeting.end);
  if(now.getTime()<start) return 'Programada';
  if(now.getTime()<end) return 'En curso';
  return 'Finalizada en agenda';
}

/** La lectura en vivo se limita al calendario específico de Reforma. */
export function parseReformaCalendarId(value: string): string {
  const id=value.trim();
  if (!id || /[,\s]/.test(id) || id.toLowerCase() === "primary") throw new Error("Exactly one explicit Reforma calendar ID is required");
  return id;
}
