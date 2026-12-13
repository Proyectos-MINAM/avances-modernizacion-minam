'use client';

import {useMemo,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,CalendarDays,ChevronLeft,ChevronRight,FileText,Handshake,Layers,MessageSquare,CheckCircle2,Clock3,GitFork,UsersRound} from 'lucide-react';
import {cifrasOficiales,espaciosDialogoReales,hitosHojaRuta,mesasReales} from '@/data/minam-real';
import {meetingState,type CalendarAgendaResponse} from '@/lib/calendar-meetings';
import {Card,Pill} from './ui';

const localDay=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Lima',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const add=(day:string,n:number)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const label=(day:string)=>new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'short',timeZone:'America/Lima'}).format(new Date(day+'T12:00:00-05:00'));
const hour=(s:string)=>new Intl.DateTimeFormat('es-PE',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'America/Lima'}).format(new Date(s));
const monday=(day:string)=>add(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7));

export function WeeklyAgenda({agenda,today,compact=false}:{agenda:CalendarAgendaResponse;today:string;compact?:boolean}){
  const [week,setWeek]=useState(()=>monday(today));
  const [category,setCategory]=useState('Todas');
  const [authority,setAuthority]=useState('Todas');
  const days=Array.from({length:7},(_,i)=>add(week,i));
  const events=agenda.events.filter(e=>days.includes(localDay(new Date(e.start)))&&e.calendarStatus!=='cancelled');
  const filtered=events.filter(e=>(category==='Todas'||e.category===category)&&(authority==='Todas'||new RegExp('\\b'+authority+'\\b','i').test(e.title+' '+e.organization)|| (e.key==='dialogo-gremios-20261215'&&['SM','SG'].includes(authority)))).sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
  return <Card className="p-4 sm:p-6" >
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-ink">Agenda semanal</h2>
      <div className="flex items-center gap-2">
        <button aria-label="Semana anterior" onClick={()=>setWeek(add(week,-7))} className="rounded border border-border p-2"><ChevronLeft size={17}/></button>
        <span className="text-xs font-semibold capitalize">{label(week)} – {label(days[6])}</span>
        <button aria-label="Semana siguiente" onClick={()=>setWeek(add(week,7))} className="rounded border border-border p-2"><ChevronRight size={17}/></button>
        <button onClick={()=>setWeek(monday(today))} className="rounded border border-border px-2 py-2 text-xs">Hoy</button>
      </div>
    </div>
    <div className="my-4 flex flex-wrap gap-2">
      <label className="text-xs font-semibold text-muted">Categoría <select aria-label="Categoría semanal" value={category} onChange={e=>setCategory(e.target.value)} className="ml-1 rounded border border-border bg-white p-2 text-ink">{['Todas','Cooperación','Mesas técnicas','Espacios de diálogo','Coordinación'].map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="text-xs font-semibold text-muted">Autoridad <select aria-label="Autoridad semanal" value={authority} onChange={e=>setAuthority(e.target.value)} className="ml-1 rounded border border-border bg-white p-2 text-ink">{['Todas','SM','SG'].map(c=><option key={c}>{c}</option>)}</select></label>
    </div>
    <div className={compact?'space-y-3':'grid gap-3 md:grid-cols-2 xl:grid-cols-3'}>
      {days.map(day=>{const items=filtered.filter(e=>localDay(new Date(e.start))===day);return <section key={day} className="rounded-lg border border-border p-3" data-week-day={day}>
        <div className="mb-2 flex justify-between gap-2"><h3 className="text-sm font-bold capitalize text-pine">{label(day)}</h3><span className="text-xs text-muted">{items.length}</span></div>
        {items.length===0?<p className="text-xs text-muted">Sin actividades</p>:items.map(e=><div key={e.key} data-week-event={e.key} className="border-t border-border py-2">
          <p className="text-xs font-semibold text-pine">{hour(e.start)}{!e.endUnspecified?' – '+hour(e.end):''}</p><p className="text-sm leading-snug text-ink">{e.title}</p>
          <span className="text-xs text-muted">{e.category}</span>{e.calendarStatus==='tentative'&&<span className="ml-2"><Pill tone="warning">Por confirmar</Pill></span>}
        </div>)}
      </section>})}
    </div>
    <Link href="/agenda" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pine">Agenda completa <ArrowRight size={16}/></Link>
  </Card>;
}

export function MesaMatrix(){
  const [q,setQ]=useState('');
  const [selected,setSelected]=useState<number|null>(null);
  const rows=mesasReales.filter(m=>[m.nombre,m.lider,m.cooperante,String(m.id)].join(' ').toLowerCase().includes(q.toLowerCase()));
  return <Card className="p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-ink">Seguimiento de mesas</h2><input aria-label="Buscar mesa" placeholder="Buscar mesa o responsable" value={q} onChange={e=>setQ(e.target.value)} className="max-w-full rounded border border-border px-3 py-2 text-sm"/></div>
    <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-[#f1f6f4] text-xs text-muted"><tr>{['Mesa','Líder','Cooperante','Árbol','Diagnóstico','Detalle'].map(t=><th key={t} className="p-3">{t}</th>)}</tr></thead><tbody>
      {rows.map(m=><tr key={m.id} data-matrix-row={m.id} className="border-b border-border"><td className="p-3 font-semibold"><span className="text-pine">{m.id}. </span>{m.nombre}</td><td className="p-3">{m.lider}</td><td className="p-3">{m.cooperante}</td><td className="p-3"><Pill tone={m.arbolAprobado?'success':'neutral'}>{m.arbolAprobado?'Aprobado':'Sin aprobación registrada'}</Pill></td><td className="p-3"><Pill tone={m.diagnosticoPreliminar?'success':'neutral'}>{m.diagnosticoPreliminar?'Registrado':'Sin registro'}</Pill></td><td className="p-3"><button className="font-semibold text-pine" aria-expanded={selected===m.id} onClick={()=>setSelected(selected===m.id?null:m.id)}>Ver</button></td></tr>)}
    </tbody></table></div>
    {rows.length===0&&<p className="py-4 text-sm text-muted">No se encontraron mesas.</p>}
    {selected!==null&&mesasReales.filter(m=>m.id===selected).map(m=><div key={m.id} className="mt-4 rounded-lg bg-[#f1f6f4] p-4"><h3 className="font-bold">{m.nombre}</h3><p className="mt-2 text-sm">{m.estadoTrabajo}</p><Link href="/mesas" className="mt-3 inline-flex gap-2 text-sm font-semibold text-pine">Información general <ArrowRight size={16}/></Link></div>)}
  </Card>;
}

export default function ExecutiveHome({agenda,today}:{agenda:CalendarAgendaResponse;today:string}){
  const now=new Date(today+'T00:00:00-05:00');
  const next=useMemo(()=>agenda.events.filter(e=>Date.parse(e.start)>=now.getTime()&&e.calendarStatus!=='cancelled').sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)).slice(0,5),[agenda,today]);
  const stats=[{n:mesasReales.length,t:'Mesas de trabajo',href:'/matriz-mesas',Icon:Layers},{n:cifrasOficiales.sesionesMesas+cifrasOficiales.sesionesMinistro,t:'Sesiones realizadas',href:'/sesiones',Icon:CalendarDays},{n:espaciosDialogoReales.filter(e=>e.estado==='Realizado').length,t:'Diálogos realizados',href:'/espacios-dialogo',Icon:MessageSquare},{n:cifrasOficiales.arbolesAprobados,t:'Árboles de problemas',href:'/arboles-problemas',Icon:GitFork},{n:cifrasOficiales.cooperantes,t:'Organismos de apoyo',href:'/cooperantes',Icon:Handshake}];
  const pending=hitosHojaRuta.filter(h=>h.tipo!=='Realizado');
  return <div className="space-y-5" data-testid="executive-home">
    <section className="rounded-xl bg-[#174d3c] p-5 text-white sm:p-8">
      <p className="text-xs font-semibold tracking-wider text-[#d2e6dc]">MODERNIZACIÓN INSTITUCIONAL</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Panel ejecutivo</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#e0eee6]"><span>{cifrasOficiales.decretoSupremo}</span><span>Plazo: {cifrasOficiales.fechaFin}</span></div>
    </section>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{stats.map(({n,t,href,Icon})=><Link key={t} href={href} className="rounded-xl border border-border bg-white p-4 hover:border-pine"><Icon size={20} className="text-pine"/><strong className="mt-3 block text-3xl text-ink">{n}</strong><span className="text-xs font-semibold text-muted">{t}</span></Link>)}</div>
    <div className="grid gap-5 xl:grid-cols-2">
      <Card className="p-5"><h2 className="text-lg font-bold">Próximas actividades</h2><div className="mt-3 divide-y divide-border">{next.length?next.map(e=><div key={e.key} className="flex gap-3 py-3"><div className="min-w-[80px] text-xs font-semibold text-pine">{label(localDay(new Date(e.start)))}<br/>{hour(e.start)}</div><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{e.title}</p>{e.calendarStatus==='tentative'&&<Pill tone="warning">Por confirmar</Pill>}</div></div>):<p className="py-3 text-sm text-muted">Sin actividades próximas registradas.</p>}</div><Link href="/agenda-semanal" className="mt-3 inline-flex gap-2 text-sm font-semibold text-pine">Ver semana <ArrowRight size={16}/></Link></Card>
      <Card className="p-5"><h2 className="text-lg font-bold">Estado del proceso</h2><div className="mt-4 grid grid-cols-3 gap-2">{(['Realizado','En Curso','Pendiente'] as const).map(s=><div key={s} className="rounded-lg bg-[#f1f6f4] p-3"><strong className="block text-2xl text-pine">{hitosHojaRuta.filter(h=>h.tipo===s).length}</strong><span className="text-xs">{s==='En Curso'?'En curso':s==='Realizado'?'Hitos realizados':'Pendientes'}</span></div>)}</div><h3 className="mt-5 text-sm font-bold">Hitos en seguimiento</h3>{pending.slice(0,4).map(h=><div key={h.numero} className="flex items-start gap-3 border-b border-border py-3"><Clock3 size={16} className="mt-1 shrink-0 text-pine"/><div className="flex-1 text-sm">{h.titulo}<p className="text-xs text-muted">{h.entidadResponsable}</p></div><Pill tone={h.tipo==='En Curso'?'warning':'neutral'}>{h.tipo==='En Curso'?'En curso':'Pendiente'}</Pill></div>)}<Link href="/cronograma" className="mt-3 inline-flex gap-2 text-sm font-semibold text-pine">Cronograma completo <ArrowRight size={16}/></Link></Card>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">{[{t:'Centro de Reportes',href:'/reporteria',Icon:FileText},{t:'Matriz de mesas',href:'/matriz-mesas',Icon:UsersRound},{t:'Documentos de gobernanza',href:'/gobernanza',Icon:FileText}].map(({t,href,Icon})=><Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 font-semibold text-pine"><Icon size={20}/><span className="flex-1 text-sm">{t}</span><ArrowRight size={16}/></Link>)}</div>
  </div>;
}
