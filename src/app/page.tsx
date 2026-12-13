import Dashboard from '@/components/dashboard';
import ExecutiveHome from '@/components/executive-home';
import {getCalendarAgenda} from '@/lib/calendar-server';
export const dynamic='force-dynamic';

export default async function Page() {
  const agenda=await getCalendarAgenda();
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  return <Dashboard section="inicio"><ExecutiveHome agenda={agenda} today={today}/></Dashboard>;
}
