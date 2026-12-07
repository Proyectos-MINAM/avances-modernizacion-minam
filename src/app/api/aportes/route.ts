import {NextResponse} from 'next/server';
import {getAportes} from '@/lib/aportes-server';
export const dynamic='force-dynamic';
export async function GET(){const data=await getAportes();return NextResponse.json(data,{status:data.mode==='error'?503:200,headers:{'Cache-Control':'no-store'}});}
