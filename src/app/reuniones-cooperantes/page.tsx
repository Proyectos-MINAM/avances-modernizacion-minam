import Dashboard from '@/components/dashboard';
import CalendarAgenda from '@/components/calendar-agenda';
import { getCalendarAgenda } from '@/lib/calendar-server';
import '@/components/calendar-agenda.css';

export const dynamic = 'force-dynamic';
export default async function Page(){
  return <Dashboard section="reuniones-cooperantes"><CalendarAgenda initial={await getCalendarAgenda()} cooperationOnly/></Dashboard>;
}
