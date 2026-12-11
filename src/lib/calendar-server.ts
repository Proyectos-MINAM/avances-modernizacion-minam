import 'server-only';

import { createSign } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import snapshot from '@/data/calendar-snapshot.json';
import { includeConfirmedWorkSessions } from '@/data/confirmed-work-sessions';
import { includeIquitosDialogues } from '@/data/iquitos-dialogues';
import { includeUeDec14 } from '@/data/ue-dec14';
import {
  normalizeMeetings, parseReformaCalendarId, type CalendarAgendaResponse, type CalendarRawMeeting,
} from '@/lib/calendar-meetings';

/**
 * Acceso institucional de solo lectura. La conexión de Calendar en ChatGPT no
 * proporciona un token reutilizable en Vercel. Para habilitar lectura real, el
 * administrador debe compartir los calendarios con una identidad de servicio
 * autorizada y configurar las variables protegidas del servidor.
 */
const scope = 'https://www.googleapis.com/auth/calendar.events.readonly';
const origin = 'https://www.googleapis.com';
const tokenUrl = 'https://oauth2.googleapis.com/token';
const startOfProcess = '2026-09-01T00:00:00-05:00';
const endOfWindow = '2028-01-01T00:00:00-05:00';
const snapshotEvents = normalizeMeetings(snapshot.events as CalendarRawMeeting[]);

function base64url(value: string) {
  return Buffer.from(value).toString('base64url');
}

async function serviceAccountToken(email: string, key: string) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(JSON.stringify({
    iss: email, scope, aud: tokenUrl, iat: now, exp: now + 3500,
  }));
  const unsigned = header + '.' + claims;
  const signer = createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const jwt = unsigned + '.' + signer.sign(key, 'base64url');
  const response = await fetch(tokenUrl,{
    method: 'POST',
    headers: {'content-type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt}),
    cache:'no-store',
    signal:AbortSignal.timeout(12000),
  });
  if(!response.ok) throw new Error(`OAuth token request returned HTTP ${response.status}`);
  const data = await response.json() as {access_token?:string};
  if(!data.access_token)throw new Error('Google OAuth did not return a token');
  return data.access_token;
}

type GoogleEvent = {
  summary?:string; status?:'confirmed'|'tentative'|'cancelled';
  visibility?:string; eventType?:string;
  start?:{dateTime?:string;date?:string};
  end?:{dateTime?:string;date?:string};
};

async function refreshOAuthToken(clientId:string, clientSecret:string, refreshToken:string) {
  const response=await fetch(tokenUrl,{
    method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'refresh_token',client_id:clientId,client_secret:clientSecret,refresh_token:refreshToken}),
    cache:'no-store',signal:AbortSignal.timeout(12000),
  });
  if(!response.ok)throw new Error(`OAuth refresh returned HTTP ${response.status}`);
  const data=await response.json() as {access_token?:string};
  if(!data.access_token)throw new Error('Google OAuth did not return a token');
  return data.access_token;
}

async function calendarEvents(token: string, calendarId: string, source: 'ogpp'|'reforma') {
  const events:CalendarRawMeeting[]=[];
  let tokenPage:string|undefined;
  for(let page=0;page<12;page++){
    const params=new URLSearchParams({
      singleEvents:'true',showDeleted:'true',timeMin:startOfProcess,timeMax:endOfWindow,
      timeZone:'America/Lima',maxResults:'250',
      fields:'nextPageToken,items(summary,status,start,end,visibility,eventType)',
    });
    if(tokenPage)params.set('pageToken',tokenPage);
    const response=await fetch(`${origin}/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,{
      headers:{authorization:`Bearer ${token}`},cache:'no-store',signal:AbortSignal.timeout(18000),
    });
    if(!response.ok)throw new Error(`Google Calendar ${source} returned HTTP ${response.status}`);
    const data=await response.json() as {items?:GoogleEvent[];nextPageToken?:string};
    for(const entry of data.items||[]){
      // Nunca enviar IDs, nombres de asistentes, descripción, ubicaciones o links privados.
      if(!entry.start?.dateTime || !entry.end?.dateTime || !entry.summary)continue;
      events.push({
        source,summary:entry.summary,start:entry.start.dateTime,end:entry.end.dateTime,
        status:entry.status,visibility:entry.visibility,event_type:entry.eventType,
      });
    }
    if(!data.nextPageToken)return events;
    tokenPage=data.nextPageToken;
  }
  throw new Error(`Calendar ${source} exceeded pagination guard`);
}

function sanitizedLiveTitle(summary:string):string {
  const title=summary.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  if(title.includes('convergencia')) return 'Sesión de trabajo: convergencia de medidas de solución';
  const mesa=title.match(/\b(?:mesa|eje)\s*(?:tecnica\s*)?(\d{1,2})\b/)?.[1];
  if(title.includes('banco mundial')||/\bbm\b/.test(title))
    return 'Coordinación con Banco Mundial'+(mesa?` · Mesa ${mesa}`:'');
  if(/\bbid\b/.test(title))
    return 'Coordinación con BID'+(mesa?` · Mesa ${mesa}`:'');
  if(/union europea|\bue\b/.test(title))
    return 'Coordinación con Unión Europea'+(mesa?` · Mesa ${mesa}`:'');
  if(/\bgiz\b/.test(title))
    return 'Coordinación con GIZ'+(mesa?` · Mesa ${mesa}`:'');
  if(title.includes('espacio de dialogo')||title.includes('dialogo con'))
    return 'Espacio de diálogo del proceso de modernización';
  if(mesa)return `Sesión técnica · Mesa ${mesa}`;
  return 'Coordinación del proceso de modernización';
}

const loadLiveCalendar=unstable_cache(async()=>{
  const id=parseReformaCalendarId(process.env.GOOGLE_CALENDAR_IDS!);
  const token=process.env.GOOGLE_OAUTH_REFRESH_TOKEN
    ? await refreshOAuthToken(process.env.GOOGLE_OAUTH_CLIENT_ID!,process.env.GOOGLE_OAUTH_CLIENT_SECRET!,process.env.GOOGLE_OAUTH_REFRESH_TOKEN)
    : await serviceAccountToken(process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT_EMAIL!,process.env.GOOGLE_CALENDAR_PRIVATE_KEY!.replace(/\\n/g,'\n'));
  const reforma=await calendarEvents(token,id,'reforma');
  return {
    fetchedAt:new Date().toISOString(),
    events:normalizeMeetings(reforma).map(x=>({
      ...x,title:sanitizedLiveTitle(x.title),
    })),
  };
},['minam-calendar-agenda-v3-reforma'],{revalidate:900});

export async function getCalendarAgenda():Promise<CalendarAgendaResponse>{
  const base:CalendarAgendaResponse={
    events:includeUeDec14(includeIquitosDialogues(includeConfirmedWorkSessions(snapshotEvents))),mode:'instantanea',lastSync:snapshot.snapshotDate,sourceCount:2,
  };
  const oauthConfigured=Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID&&process.env.GOOGLE_OAUTH_CLIENT_SECRET&&process.env.GOOGLE_OAUTH_REFRESH_TOKEN);
  const serviceConfigured=Boolean(process.env.GOOGLE_CALENDAR_SERVICE_ACCOUNT_EMAIL&&process.env.GOOGLE_CALENDAR_PRIVATE_KEY);
  const configured=Boolean(process.env.GOOGLE_CALENDAR_IDS&&(process.env.GOOGLE_OAUTH_REFRESH_TOKEN?oauthConfigured:serviceConfigured));
  if(!configured)return base;
  try {
    const {events,fetchedAt}=await loadLiveCalendar();
    return {events:includeUeDec14(includeIquitosDialogues(includeConfirmedWorkSessions(events))),mode:'automatico',lastSync:fetchedAt,sourceCount:1};
  }catch(error){
    // Fallar ruidosamente en logs y en UI; no disfrazar un error de sincronización.
    console.error('[MINAM Calendar] Live synchronization failed:',error);
    return {...base,mode:'error',
      error:'No se pudo sincronizar Google Calendar. Se muestra la instantánea documental incluida en la plataforma.',
    };
  }
}
