import type { CalendarMeeting } from '@/lib/calendar-meetings';

export const confirmedWorkSessions: CalendarMeeting[] = ['08','09'].map(day=>({
  key: 'documented-convergencia-202612'+day,
  title: 'Sesión de trabajo: convergencia de medidas de solución',
  start: '2026-12-'+day+'T09:00:00-05:00',
  end: '2026-12-'+day+'T11:00:00-05:00',
  category: 'Mesas técnicas',
  organization: 'OGPP, SG y GA',
  mesa: null,
  calendarStatus: 'confirmed',
  sources: [],
  documented: true,
}));

export function includeConfirmedWorkSessions(events: CalendarMeeting[]): CalendarMeeting[] {
  const remaining=events.filter(e=>!confirmedWorkSessions.some(s=>
    Date.parse(e.start)===Date.parse(s.start) && Date.parse(e.end)===Date.parse(s.end)
    && /convergencia/i.test(e.title)));
  return [...remaining,...confirmedWorkSessions].sort((a,b)=>Date.parse(b.start)-Date.parse(a.start));
}
