import { NextResponse } from 'next/server';
import { getCalendarAgenda } from '@/lib/calendar-server';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(){
  const data=await getCalendarAgenda();
  return NextResponse.json(data,{
    headers:{'cache-control':'public, max-age=0, s-maxage=300, stale-while-revalidate=300'},
  });
}
