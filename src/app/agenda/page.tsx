import type { Metadata } from 'next';
import CalendarAgenda from '@/components/calendar-agenda';
import Dashboard from '@/components/dashboard';
import { getCalendarAgenda } from '@/lib/calendar-server';
import '@/components/calendar-agenda.css';

export const metadata:Metadata={
  title:'Agenda de reuniones · Modernización MINAM',
  description:'Agenda histórica y futura de reuniones institucionales, mesas técnicas, cooperación y espacios de diálogo del proceso de modernización.',
};

export const runtime='nodejs';
export const dynamic='force-dynamic';

export default async function AgendaPage(){
  return <Dashboard section="agenda"><CalendarAgenda initial={await getCalendarAgenda()}/></Dashboard>;
}
