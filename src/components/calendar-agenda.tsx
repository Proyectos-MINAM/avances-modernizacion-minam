'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, CalendarDays, CalendarCheck2, CalendarClock,
  Check, ChevronDown, CircleAlert, CircleCheck, Clock3, FilterX,
  Handshake, Layers3, MessageCircle, Search, ShieldCheck, Users2,
} from 'lucide-react';
import {
  meetingState,type CalendarAgendaResponse,type CalendarMeeting,type MeetingCategory,type MeetingState,
} from '@/lib/calendar-meetings';

const categories:MeetingCategory[]=['Cooperación','Mesas técnicas','Espacios de diálogo','Coordinación'];
const categoryIcons={Cooperación:Handshake,'Mesas técnicas':Layers3,'Espacios de diálogo':MessageCircle,Coordinación:Users2};
const categoryColors={Cooperación:'#3c81bc','Mesas técnicas':'#26846c','Espacios de diálogo':'#906ec0',Coordinación:'#c5903b'};
const formatDate=(value:string,opts:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat('es-PE',{timeZone:'America/Lima',...opts}).format(new Date(value));
const monthKey=(value:string)=>value.slice(0,7);
const monthLabel=(value:string)=>{
  const [year,month]=value.split('-').map(Number);
  return new Intl.DateTimeFormat('es-PE',{month:'long',year:'numeric'}).format(new Date(year,month-1,5));
};

function statusDescription(status:MeetingState){
  if(status==='Realizada')return 'Realización reportada por el equipo; captura de sesión recibida. Evidencia interna no publicada.';
  return status==='Finalizada en agenda'?'Finalizó el horario previsto; no acredita realización':
    status==='En curso'?'En el horario agendado':
    status==='Programada'?'Evento futuro en Google Calendar':
    status==='Por confirmar'?'Invitación tentativa en el calendario':
    'Evento cancelado en el calendario';
}

function AgendaCard({item,now}:{item:CalendarMeeting;now:Date}){
  const [open,setOpen]=useState(false);
  const state=meetingState(item,now);
  const Icon=categoryIcons[item.category];
  return <article className={`ca-item ca-item--${state==='Programada'?'future':state==='Finalizada en agenda'?'past':'pending'}`} data-agenda-event={item.key} data-agenda-category={item.category}>
    <button type="button" className="ca-item-toggle" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>
      <div className="ca-date-mark"><strong>{formatDate(item.start,{day:'2-digit'})}</strong><span>{formatDate(item.start,{month:'short'})}</span></div>
      <div className="ca-item-icon" style={{color:categoryColors[item.category]}}><Icon size={20}/></div>
      <div className="ca-item-primary">
        <span className="ca-item-type">{item.category}{item.mesa?' · Mesa '+item.mesa:''}</span>
        <h3>{item.title}</h3>
        <p><Clock3 size={13}/>{formatDate(item.start,{hour:'2-digit',minute:'2-digit',hour12:true})} – {formatDate(item.end,{hour:'2-digit',minute:'2-digit',hour12:true})}</p>
      </div>
      <span className={`ca-state ca-state--${state==='Programada'?'future':state==='Finalizada en agenda'?'past':'other'}`}>{state}</span>
      <ChevronDown size={18} className={`ca-item-chevron ${open?'is-open':''}`}/>
    </button>
    {open&&<div className="ca-item-details">
      <div><span>Organismo o ámbito</span><strong>{item.organization}</strong></div>
      <div><span>Fuentes de la agenda</span><strong>{item.documented?'Reporte del equipo y evidencia de sesión':item.sources.map(s=>s==='ogpp'?'Calendario OGPP':'Calendario Reforma').join(' + ')}</strong></div>
      <div><span>Verificación</span><strong>{statusDescription(state)}</strong></div>
      {item.timeConflict&&<div><span>Horarios distintos</span><strong>Los calendarios muestran horas de término diferentes. Confirmar horario exacto con OGPP.</strong></div>}
      {(Date.parse(item.end)-Date.parse(item.start)>12*3600*1000)&&<div><span>Duración por conciliar</span><strong>El calendario muestra una duración superior a 12 horas. Revisar si fue un error de programación.</strong></div>}
      <p><ShieldCheck size={14}/> Se muestran únicamente datos generales del evento. No se publican invitados, enlaces privados ni descripciones.</p>
    </div>}
  </article>;
}

export default function CalendarAgenda({initial,cooperationOnly=false}:{initial:CalendarAgendaResponse;cooperationOnly?:boolean}){
  const [sourceData,setData]=useState(initial);
  const data=useMemo(()=>cooperationOnly?{...sourceData,events:sourceData.events.filter(e=>e.category==='Cooperación')}:sourceData,[sourceData,cooperationOnly]);
  const [now,setNow]=useState(new Date());
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('Todos');
  const [organization,setOrganization]=useState('Todos');
  const [when,setWhen]=useState<'todos'|'historicos'|'proximos'>('todos');
  const [month,setMonth]=useState('todos');
  const [loadError,setLoadError]=useState(false);

  useEffect(()=>{
    let mounted=true;
    const reload=async()=>{
      if(document.hidden)return;
      try{
        const response=await fetch('/api/agenda',{cache:'no-store'});
        if(!response.ok)throw new Error('Agenda endpoint HTTP '+response.status);
        const result=await response.json() as CalendarAgendaResponse;
        if(mounted){setData(result);setNow(new Date());setLoadError(false)}
      }catch(error){console.error('[MINAM] No se pudo consultar la agenda:',error);if(mounted)setLoadError(true)}
    };
    // Relectura automática de la API de solo lectura cada 15 minutos.
    const timer=window.setInterval(reload,15*60*1000);
    return ()=>{mounted=false;clearInterval(timer)};
  },[]);

  useEffect(()=>{
    const type=new URLSearchParams(window.location.search).get('tipo');
    if(!cooperationOnly&&type&&categories.includes(type as MeetingCategory))setCategory(type);
  },[cooperationOnly]);

  const months=useMemo(()=>[...new Set(data.events.map(e=>monthKey(e.start)))].sort().reverse(),[data.events]);
  const organizations=useMemo(()=>[...new Set(data.events.map(e=>e.organization))].sort(),[data.events]);
  const counts=useMemo(()=>{
    const historic=data.events.filter(e=>['Finalizada en agenda','Realizada'].includes(meetingState(e,now))).length;
    const future=data.events.filter(e=>meetingState(e,now)==='Programada').length;
    return {historic,future,double:data.events.filter(e=>e.sources.length>1).length};
  },[data.events,now]);
  const matching=useMemo(()=>{
    const q=query.trim().toLocaleLowerCase('es');
    return data.events.filter(e=>{
      const state=meetingState(e,now);
      if(when==='historicos'&&!['Finalizada en agenda','Realizada'].includes(state))return false;
      if(when==='proximos'&&['Finalizada en agenda','Realizada'].includes(state))return false;
      if(category!=='Todos'&&e.category!==category)return false;
      if(organization!=='Todos'&&e.organization!==organization)return false;
      if(month!=='todos'&&monthKey(e.start)!==month)return false;
      return !q||[e.title,e.organization,e.category,String(e.mesa??'')].join(' ').toLocaleLowerCase('es').includes(q);
    }).sort((a,b)=>b.start.localeCompare(a.start));
  },[data.events,now,query,category,organization,when,month]);
  const grouped=useMemo(()=>Object.entries(matching.reduce<Record<string,CalendarMeeting[]>>((acc,item)=>{
    (acc[monthKey(item.start)]??=[]).push(item);return acc;
  },{})).sort(([a],[b])=>b.localeCompare(a)),[matching]);
  const categoryTotals=useMemo(()=>categories.map(c=>({name:c,n:data.events.filter(e=>e.category===c).length})),[data.events]);
  const reset=()=>{setQuery('');setCategory('Todos');setOrganization('Todos');setMonth('todos');setWhen('todos')};
  const isSnapshot=data.mode!=='automatico';

  return <div className="ca-app" data-testid="minam-agenda">
    <div className="ca-main">
      <section className="ca-hero">
        <div className="ca-hero-body">
          <span className="ca-eyebrow"><CalendarDays size={17}/> SEGUIMIENTO INSTITUCIONAL</span>
          <h1>{cooperationOnly?'Agenda de cooperación':'Agenda de reuniones'}</h1>
          <p>Reuniones históricas y próximas, consolidadas desde los calendarios de OGPP y Reforma del Sector Ambiental.</p>
          <div className="ca-source-line"><ShieldCheck size={16}/>
            {data.mode==='automatico'?'Sincronización institucional activa':data.mode==='error'?'Error de sincronización — usando última lectura guardada':'Lectura documental guardada · 07/12/2026'}
          </div>
        </div>
        <div className="ca-hero-figure"><span>REUNIONES IDENTIFICADAS</span><strong>{data.events.length}</strong><p>Eventos únicos tras consolidación de calendarios</p></div>
      </section>
      {(isSnapshot||loadError)&&<div className="ca-alert" role="status"><CircleAlert size={18}/><p>
        {data.mode==='error'||loadError?'La consulta automática no está disponible. Se muestran los registros de la última lectura verificada.':
          'Esta versión muestra una lectura de Google Calendar del 7 de diciembre. La actualización automática desde Vercel necesita configurar la identidad institucional de lectura.'}
        {' '}Los horarios pasados no acreditan por sí solos que se celebró una reunión.
      </p></div>}
      <div className="ca-stats">
        <div><span className="ca-stat-icon"><CalendarCheck2 size={22}/></span><strong>{counts.historic}</strong><h2>Históricas</h2><p>Realizadas reportadas y finalizadas en agenda</p></div>
        <div><span className="ca-stat-icon"><CalendarClock size={22}/></span><strong>{counts.future}</strong><h2>Programadas</h2><p>Con fecha posterior a la consulta actual</p></div>
        <div><span className="ca-stat-icon"><Layers3 size={22}/></span><strong>{data.sourceCount}</strong><h2>Calendarios fuente</h2><p>{data.mode === "automatico" ? "Reforma del Sector Ambiental" : "OGPP y Reforma · instantánea histórica"}</p></div>
        <div><span className="ca-stat-icon"><Check size={22}/></span><strong>{counts.double}</strong><h2>Coincidencias unificadas</h2><p>{data.mode === "automatico" ? "Fuente única" : "Detectadas en ambos calendarios"}</p></div>
      </div>
      <section className="ca-chart" aria-labelledby="ca-chart-title">
        <div className="ca-chart-heading"><div><span>LECTURA RÁPIDA</span><h2 id="ca-chart-title">Distribución de la agenda</h2></div><small>Reuniones únicas por categoría</small></div>
        <div className="ca-chart-track" role="img" aria-label={categoryTotals.map(c=>c.name+': '+c.n).join('; ')}>
          {categoryTotals.filter(x=>x.n>0).map(c=><span key={c.name} style={{background:categoryColors[c.name],width:`${100*c.n/data.events.length}%`}}/>)}
        </div>
        <div className="ca-chart-legend">
          {categoryTotals.map(c=><button key={c.name} type="button" onClick={()=>setCategory(category===c.name?'Todos':c.name)}
            aria-pressed={category===c.name}><i style={{background:categoryColors[c.name]}}/>{c.name}<strong>{c.n}</strong></button>)}
        </div>
      </section>
      <section className="ca-explorer" aria-labelledby="ca-explore-title">
        <div className="ca-explorer-heading">
          <div><span>EXPLORADOR CRONOLÓGICO</span><h2 id="ca-explore-title">Historial y próximas reuniones</h2><p>Filtra por tipo de reunión, organismo y período. Selecciona una ficha para consultar sus fuentes.</p></div>
          <span className="ca-results"><strong>{matching.length}</strong> de {data.events.length}</span>
        </div>
        <div className="ca-tabs" role="group" aria-label="Período de la agenda">
          {([['todos','Todas'],['historicos','Históricas'],['proximos','Próximas']] as const).map(([key,label])=>
            <button key={key} type="button" data-agenda-period={key} aria-pressed={when===key} onClick={()=>setWhen(key)}>{label}</button>)}
        </div>
        <div className="ca-filters">
          <label className="ca-search"><Search size={17}/><input data-agenda-query value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar reunión, cooperante o mesa…" aria-label="Buscar reuniones"/></label>
          {!cooperationOnly&&<label><span>Tipo de actividad</span><select aria-label="Filtrar por tipo" value={category} onChange={e=>setCategory(e.target.value)}>
            <option value="Todos">Todas las categorías</option>
            {categories.map(c=><option key={c} value={c}>{c}</option>)}
          </select></label>}
          <label><span>Organismo</span><select aria-label="Filtrar por organismo" value={organization} onChange={e=>setOrganization(e.target.value)}>
            <option value="Todos">Todos los organismos</option>
            {organizations.map(o=><option key={o} value={o}>{o}</option>)}
          </select></label>
          <label><span>Mes</span><select data-agenda-month aria-label="Filtrar por mes" value={month} onChange={e=>setMonth(e.target.value)}>
            <option value="todos">Todos los meses</option>
            {months.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}
          </select></label>
          <button className="ca-clear" type="button" onClick={reset}><FilterX size={17}/> Limpiar</button>
        </div>
        <div className="ca-list">
          {grouped.map(([month,items])=><section key={month} className="ca-month">
            <div className="ca-month-header"><h3>{monthLabel(month)}</h3><span>{items.length} {items.length===1?'registro':'registros'}</span></div>
            <div className="ca-month-items">{items.map(event=><AgendaCard key={event.key} item={event} now={now}/>)}</div>
          </section>)}
          {matching.length===0&&<div className="ca-empty"><Search size={27}/><h3>Sin reuniones con estos filtros</h3><p>Prueba otro mes, organismo o término de búsqueda.</p><button onClick={reset} type="button">Mostrar toda la agenda</button></div>}
        </div>
      </section>
      <footer className="ca-bottom"><p><CircleCheck size={16}/> Datos de agenda: no sustituyen actas, listas de asistencia ni el registro de cumplimiento.</p><Link href="/sesiones">Ver sesiones técnicas <ArrowRight size={16}/></Link></footer>
    </div>
  </div>;
}
