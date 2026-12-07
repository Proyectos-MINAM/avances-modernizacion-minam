'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronRight, CircleAlert,
  ExternalLink, FileText, GitBranch, Handshake,
  Layers3, MessageCircle, ShieldCheck, X,
} from 'lucide-react';
import {
  cifrasOficiales, espaciosDialogoReales, hitosHojaRuta,
  mesasReales, reunionesCooperantesReales,
} from '@/data/minam-real';
import { participacionDialogos } from '@/data/dialogue-participation';
import { diagnosisProblems } from '@/data/documentary';
import { sourcesForMesa } from '@/data/evidence';
import { auditCutoff, processSources, timelineExceptions } from '@/data/process-audit';

export type ReportDetail =
  | { kind: 'panorama' }
  | { kind: 'mesa'; id: number }
  | { kind: 'dialogo'; id: string }
  | { kind: 'cooperacion'; organismo: string }
  | { kind: 'hito'; numero: number };

const formatDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date)
  ? new Date(date+'T12:00:00').toLocaleDateString('es-PE', {day:'2-digit',month:'long',year:'numeric'})
  :date;

function SourceLink({href,children}:{href:string;children:React.ReactNode}) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="er-dr-source"><FileText size={15}/>{children}<ExternalLink size={13}/></a>;
}

function Value({label,children}:{label:string;children:React.ReactNode}) {
  return <div className="er-dr-value"><span>{label}</span><p>{children}</p></div>;
}

function Note({children}:{children:React.ReactNode}) {
  return <div className="er-dr-note"><ShieldCheck size={17}/><p>{children}</p></div>;
}

function OverviewDetails() {
  const total=hitosHojaRuta.length;
  const phases=[
    {label:'Diagnóstico',value:cifrasOficiales.arbolesAprobados,unit:'árboles de problemas',desc:'12 diagnósticos preliminares y 11 mesas de trabajo registrados.',color:'#168b63'},
    {label:'Participación',value:espaciosDialogoReales.filter(e=>e.estado==='Realizado').length,unit:'espacios realizados',desc:'Participaciones contabilizadas por sesión, no personas únicas.',color:'#4c88b9'},
    {label:'Decisiones',value:hitosHojaRuta.filter(h=>h.tipo==='En Curso').length,unit:'hitos en curso',desc:'La selección de medidas y el ciclo de diálogo permanecen en curso.',color:'#c08b38'},
  ];
  return <>
    <p className="er-dr-lead">El reporte distingue las actividades registradas de la evidencia disponible. Las cifras sirven para orientar preguntas y decisiones, no para calcular un avance físico global.</p>
    <div className="er-dr-phase-grid">{phases.map(p=><article key={p.label} className="er-dr-phase" style={{borderLeftColor:p.color}}>
      <span>{p.label}</span><div><strong>{p.value}</strong><b>{p.unit}</b></div><p>{p.desc}</p>
    </article>)}</div>
    <div className="er-dr-section-head"><span>LOS 24 HITOS POR ESTADO</span><small>Corte {auditCutoff}</small></div>
    <div className="er-dr-status-grid">
      {(['Realizado','En Curso','Pendiente'] as const).map((status,i)=><div key={status}><strong>{hitosHojaRuta.filter(h=>h.tipo===status).length}<small>/{total}</small></strong><span style={{color:['#167c58','#bf872a','#6283a4'][i]}}>{status==='Realizado'?'Realizados':status==='En Curso'?'En curso':'Pendientes'}</span></div>)}
    </div>
    <Note>Los hitos H-11, H-17, H-19 y H-20 requieren conciliación de cronología. No se sustituye la fecha registrada por la de una presentación sin acta confirmatoria.</Note>
    <div className="er-dr-source-list">
      <SourceLink href={processSources.cronograma.url}>Cronograma del proceso v3</SourceLink>
      <SourceLink href={processSources.bid.url}>Presentación de trabajo 04/12</SourceLink>
      <SourceLink href={processSources.agenda.url}>Agenda de eventos 27/11</SourceLink>
    </div>
    <Link href="/cronograma" className="er-dr-primary">Ver los 24 hitos en la plataforma <ArrowRight size={16}/></Link>
  </>;
}

function MesaDetails({id}:{id:number}) {
  const mesa=mesasReales.find(m=>m.id===id);
  if(!mesa)return <p>Esta mesa no se encuentra en los registros del corte actual.</p>;
  const docs=sourcesForMesa(id);
  return <>
    <p className="er-dr-lead">{mesa.nombre}</p>
    <div className="er-dr-kpi-row"><span><GitBranch size={18}/>{id===11?'2 árboles':'Árbol registrado'}</span><span><CheckCircle2 size={18}/>Diagnóstico preliminar</span></div>
    <div className="er-dr-section-head"><span>PROBLEMA PRIORIZADO EN EL DIAGNÓSTICO</span></div>
    <blockquote className="er-dr-quote">{diagnosisProblems[id-1]}</blockquote>
    <Value label="Responsable registrado">{mesa.lider}</Value>
    <Value label="Cooperante asignado">{mesa.cooperante}</Value>
    <div className="er-dr-section-head"><span>ÚLTIMO ESTADO DOCUMENTAL</span></div>
    <p className="er-dr-body">{mesa.estadoTrabajo}</p>
    <Note>Las carpetas documentales reúnen referencias por mesa. Una evidencia individual no se considera automáticamente prueba de todas las causas del árbol.</Note>
    {docs && <div className="er-dr-source-list">
      <SourceLink href={docs.diagnosisFolder}>Carpeta de diagnósticos</SourceLink>
      <SourceLink href={docs.evidenceFolder}>Evidencias de la mesa</SourceLink>
      <SourceLink href={docs.narrative}>Narrativa del diagnóstico</SourceLink>
    </div>}
    <Link href="/mesas" className="er-dr-primary">Abrir ficha completa de mesas <ArrowRight size={16}/></Link>
  </>;
}

function DialogueDetails({initialId}:{initialId:string}) {
  const [selected,setSelected]=useState(initialId);
  const d=espaciosDialogoReales.find(x=>x.id===selected)??espaciosDialogoReales[0];
  const participants=participacionDialogos[d.id];
  return <>
    <p className="er-dr-lead">Selecciona uno de los encuentros para consultar asistentes reportados, objetivo y representantes institucionales. No se publican nóminas individuales.</p>
    <div className="er-dr-pills" role="group" aria-label="Espacios de diálogo realizados">
      {espaciosDialogoReales.filter(x=>x.estado==='Realizado').map(x=><button key={x.id} type="button" data-detail-dialog={x.id} aria-pressed={selected===x.id}
        onClick={()=>setSelected(x.id)}>{x.id.replace('ED-','')} · {x.grupoActor.split('—')[0].trim().slice(0,18)}</button>)}
    </div>
    <div className="er-dr-focus-card">
      <span className="er-dr-pill-date"><CalendarDays size={14}/>{formatDate(d.fecha)}</span>
      <h3>{d.grupoActor}</h3>
      <div className="er-dr-big-number">{d.asistentesReportados??'—'}<span>participaciones reportadas</span></div>
      <div className="er-dr-row"><span>{d.modalidad}</span><span>Estado: {d.estado}</span></div>
    </div>
    <Value label="Objetivo">{d.objetivo}</Value>
    <Value label="Asistentes consignados">{participants?.asistentes??d.participantes}</Value>
    <Value label="Facilitación">{d.facilitacion}</Value>
    {participants?.nota&&<div className="er-dr-alert"><CircleAlert size={18}/><p>{participants.nota}</p></div>}
    <Note>La suma de participaciones de los siete encuentros es 89. Una persona puede haber asistido a más de una sesión.</Note>
    <Link href="/espacios-dialogo" className="er-dr-primary">Consultar todos los espacios y galerías <ArrowRight size={16}/></Link>
  </>;
}

function CooperationDetails({organismo}:{organismo:string}) {
  const records=reunionesCooperantesReales
    .filter(r=>organismo==='Todos'||r.organismo===organismo)
    .sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.id.localeCompare(a.id));
  const [selected,setSelected]=useState(records[0]?.id);
  const meeting=records.find(r=>r.id===selected)??records[0];
  if(!meeting)return <p>No hay reuniones registradas para el organismo seleccionado.</p>;
  const happened=records.filter(r=>r.estado==='Realizada').length;
  const unconfirmed=records.filter(r=>r.estado==='Por confirmar').length;
  const scheduled=records.length-happened-unconfirmed;
  return <>
    <p className="er-dr-lead">{organismo==='Todos'?'Todas las organizaciones':organismo}: {records.length} reuniones con fecha y estado documentados. Revisa una para conocer su tema y el resultado consignado.</p>
    <div className="er-dr-status-grid">
      <div><strong>{happened}</strong><span>Realizadas</span></div>
      <div><strong>{unconfirmed}</strong><span>Por confirmar</span></div>
      <div><strong>{scheduled}</strong><span>Programadas</span></div>
    </div>
    <div className="er-dr-section-head"><span>BITÁCORA REGISTRADA</span><small>{records.length} fichas</small></div>
    <div className="er-dr-meeting-list" role="group" aria-label="Reuniones del organismo">
      {records.map(r=><button type="button" key={r.id} data-detail-meeting={r.id} aria-pressed={meeting.id===r.id}
        onClick={()=>setSelected(r.id)}>
        <span><b>{r.organismo}</b><small>{formatDate(r.fecha)}</small></span>
        <span className="er-dr-meeting-status">{r.estado}</span>
        <ChevronRight size={14}/>
      </button>)}
    </div>
    <div className="er-dr-focus-card">
      <span className="er-dr-pill-date"><CalendarDays size={14}/>{formatDate(meeting.fecha)} · {meeting.id}</span>
      <h3>{meeting.organismo} — {meeting.tipo}</h3>
      <span className="er-dr-meeting-label">{meeting.estado}</span>
      <p>{meeting.tema}</p>
    </div>
    <Value label="Acuerdos o constancia documental">{meeting.acuerdos}</Value>
    <Note>Una cita agendada o cuya fecha ya pasó no se contabiliza como realizada sin confirmación o acta.</Note>
    <div className="er-dr-source-list"><SourceLink href={processSources.agenda.url}>Agenda de trabajo 27/11</SourceLink></div>
    <Link href="/reuniones-cooperantes" className="er-dr-primary">Abrir bitácora completa <ArrowRight size={16}/></Link>
  </>;
}

function MilestoneDetails({numero}:{numero:number}) {
  const h=hitosHojaRuta.find(x=>x.numero===numero);
  if(!h)return <p>No se encontró este hito en la hoja de ruta.</p>;
  const exception=timelineExceptions.find(e=>e.code===`H-${h.numero}`);
  return <>
    <div className="er-dr-focus-card"><span className="er-dr-pill-date"><CalendarDays size={14}/>{formatDate(h.fecha)}</span>
      <h3>{h.titulo}</h3><span className="er-dr-meeting-label">{h.tipo}</span>
    </div>
    <Value label="Descripción del hito">{h.descripcion}</Value>
    <Value label="Responsable">{h.entidadResponsable}</Value>
    {exception&&<div className="er-dr-alert"><CircleAlert size={18}/><p><strong>Por conciliar: </strong>{exception.finding}</p></div>}
    <Note>Los hitos son registros de seguimiento. No se muestra un porcentaje de avance físico sin criterios de medición y evidencia aprobados.</Note>
    <div className="er-dr-source-list">
      <SourceLink href={processSources.cronograma.url}>Cronograma v3</SourceLink>
      {exception&&<SourceLink href={processSources.bid.url}>Presentación 04/12 (referencia, no acta)</SourceLink>}
    </div>
    <Link href="/cronograma" className="er-dr-primary">Revisar los 24 hitos <ArrowRight size={16}/></Link>
  </>;
}

export default function ReportDetailDrawer({detail,onClose}:{
  detail:ReportDetail|null;
  onClose:()=>void;
}) {
  const closeRef=useRef<HTMLButtonElement>(null);
  const panelRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!detail)return;
    const oldOverflow=document.body.style.overflow;
    const previousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;
    document.body.style.overflow='hidden';
    closeRef.current?.focus();
    const onKey=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();onClose();return}
      if(e.key!=='Tab')return;
      const controls=[...(panelRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex="0"]')??[])].filter(el=>el.getClientRects().length>0);
      if(!controls.length)return;
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    };
    document.addEventListener('keydown',onKey);
    return ()=>{
      document.body.style.overflow=oldOverflow;
      document.removeEventListener('keydown',onKey);
      previousFocus?.focus();
    };
  },[detail,onClose]);
  if(!detail)return null;
  const title=detail.kind==='panorama'?'Lectura ampliada del proceso'
    :detail.kind==='mesa'? `Mesa ${String(detail.id).padStart(2,'0')} · detalle`
    :detail.kind==='dialogo'?'Participación por encuentro'
    :detail.kind==='cooperacion'?'Detalle de reuniones'
    :'Detalle del hito';
  const Icon=detail.kind==='mesa'?Layers3:detail.kind==='dialogo'?MessageCircle:detail.kind==='cooperacion'?Handshake:detail.kind==='hito'?CalendarDays:GitBranch;
  return <div className="er-dr-overlay" data-testid="report-detail-drawer">
    <button type="button" className="er-dr-backdrop" aria-label="Cerrar información detallada" onClick={onClose}/>
    <aside ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="er-dr-title" className="er-dr-panel">
      <div className="er-dr-header">
        <span className="er-dr-icon"><Icon size={22}/></span>
        <div><span className="er-dr-eyebrow">EXPLORACIÓN DOCUMENTAL · {auditCutoff}</span><h2 id="er-dr-title">{title}</h2></div>
        <button type="button" ref={closeRef} className="er-dr-close" onClick={onClose} aria-label="Cerrar panel de detalle"><X size={20}/></button>
      </div>
      <div className="er-dr-content" key={detail.kind==='mesa'? `mesa-${detail.id}`:detail.kind==='dialogo'?detail.id:detail.kind==='cooperacion'?detail.organismo:detail.kind==='hito'?detail.numero:'panorama'}>
        {detail.kind==='panorama'&&<OverviewDetails/>}
        {detail.kind==='mesa'&&<MesaDetails id={detail.id}/>}
        {detail.kind==='dialogo'&&<DialogueDetails initialId={detail.id}/>}
        {detail.kind==='cooperacion'&&<CooperationDetails organismo={detail.organismo}/>}
        {detail.kind==='hito'&&<MilestoneDetails numero={detail.numero}/>}
      </div>
      <div className="er-dr-bottom"><ShieldCheck size={14}/> Información registrada, no certificación institucional del avance.</div>
    </aside>
  </div>;
}
