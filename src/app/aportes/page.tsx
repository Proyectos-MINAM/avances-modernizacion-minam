import Dashboard from '@/components/dashboard';
import Aportes from '@/components/aportes';
import {getAportes} from '@/lib/aportes-server';
export const dynamic='force-dynamic';
export default async function Page(){return <Dashboard section="aportes"><Aportes initial={await getAportes()}/></Dashboard>}
