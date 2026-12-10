'use client';

import { useCallback, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, BarChart3, BookOpenText, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleDot,
  ClipboardCheck, Download, FileText, Flag, GitBranch, Handshake,
  Images, LayoutGrid, Layers3, ListChecks, Maximize2, MessageCircle,
  PieChart, Printer, ShieldCheck, Target, UsersRound, AlertTriangle,
  Building2, ExternalLink, Leaf, CalendarClock,
} from 'lucide-react';
import Aportes from './aportes';
import type {AportesData} from '@/lib/aportes';
import ReportDetailDrawer, { type ReportDetail } from './report-detail-drawer';
import {
  cifrasOficiales, hitosHojaRuta, mesasReales,
  reunionesCooperantesReales, espaciosDialogoReales, correspondenciaCooperantesMesas,
} from '@/data/minam-real';
import { auditCutoff, timelineExceptions, processSources } from '@/data/process-audit';

const slides = [
  { key:'panorama',short:'Panorama',label:'Panorama del proceso',icon:LayoutGrid },
  { key:'mesas',short:'Mesas',label:'Diagnóstico por mesas',icon:Layers3 },
  { key:'participacion',short:'Diálogo',label:'Participación ciudadana',icon:MessageCircle },
  { key:'cooperacion',short:'Cooperación',label:'Cooperación y reuniones',icon:Handshake },
  { key:'decisiones',short:'Decisiones',label:'Próximos hitos',icon:Flag },
] as const;

const total = hitosHojaRuta.length;
const realizados = hitosHojaRuta.filter(h=>h.tipo==='Realizado').length;
const enCurso = hitosHojaRuta.filter(h=>h.tipo==='En Curso').length;
const pendientes = hitosHojaRuta.filter(h=>h.tipo==='Pendiente').length;
const reunionesRealizadas = reunionesCooperantesReales.filter(r=>r.estado==='Realizada').length;
const reunionesPorConfirmar = reunionesCooperantesReales.filter(r=>r.estado==='Por confirmar').length;
const reunionesProgramadas = reunionesCooperantesReales.filter(r=>r.estado==='Programada'||r.estado==='Confirmada / Programada').length;
const dialogosRealizados = espaciosDialogoReales.filter(e=>e.estado==='Realizado');
const participaciones = dialogosRealizados.reduce((n,e)=>n+(e.asistentesReportados??0),0);
const cooperantes = ['Banco Mundial','BID','Unión Europea','GIZ','SERVIR'] as const;
const palette = ['#66b8e2','#d4ea98','#c9a9f0','#efbc6d','#90d9ca'];
const fmt = (date:string) => /^\d{4}-\d{2}-\d{2}$/.test(date)
  ? new Date(date+'T12:00:00').toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'})
  :date;

const photos = [
  {src:'/galerias/ED_Juventud_Presencial_20261117_1.jpeg',alt:'Espacio de diálogo con jóvenes, 17 de noviembre',caption:'Jóvenes · 17/11'},
  {src:'/galerias/ED_Academia_Presencial_20261124_1.jpeg',alt:'Espacio de diálogo con academia, 24 de noviembre',caption:'Academia · 24/11'},
  {src:'/galerias/ED_EspecialistasMINAM_Presencial_20261123_1.jpeg',alt:'Diálogo con especialistas ambientales, 23 de noviembre',caption:'Especialistas · 23/11'},
] as const;
const dialogueLabels:Record<string,string>={
  'ED-01':'Jóvenes · Pres.',
  'ED-02':'Jóvenes · Virtual',
  'ED-03':'ONG · Jornada 1',
  'ED-04':'ONG · Jornada 2',
  'ED-05':'Especialistas',
  'ED-06':'Academia',
  'ED-07':'Gobernanza',
};

function SectionHeading({ eyebrow,title,description,number }: {eyebrow:string;title:string;description:string;number:string}) {
  return <header className="er-section-head">
    <div><p className="er-overline"><span className="er-overline-mark"/> {eyebrow}</p>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
    <span className="er-watermark" aria-hidden="true">{number}</span>
  </header>;
}
function Caption({children}:{children:React.ReactNode}){return <p className="er-caption"><ShieldCheck size={13} aria-hidden="true"/>{children}</p>}

function ScopeNote() {
  return <div className="er-scope-note"><AlertTriangle size={17} aria-hidden="true"/>
    <p><strong>Corte documental: {auditCutoff}.</strong> Reporte de consulta basado en los registros disponibles, sujeto a validación institucional. No incorpora cambios posteriores de Drive ni Google Calendar. Un hito registrado como realizado no equivale a un porcentaje de avance físico.</p>
  </div>;
}

function Overview({onOpen}:{onOpen:(detail:ReportDetail)=>void}) {
  const stats = [
    {n:mesasReales.length,t:'Mesas de trabajo',s:'Ejes institucionales',icon:Layers3,c:'mint'},
    {n:cifrasOficiales.diagnosticosPreliminares,t:'Diagnósticos',s:'Registrados con actas',icon:ClipboardCheck,c:'sky'},
    {n:dialogosRealizados.length,t:'Espacios realizados',s:'Según consolidado',icon:MessageCircle,c:'violet'},
    {n:participaciones,t:'Participaciones',s:'Suma de sesiones; no personas únicas',icon:UsersRound,c:'sun'},
  ];
  return <div className="er-slide-body" data-report-slide="panorama">
    <div className="er-hero">
      <div className="er-hero-content">
        <div className="er-hero-kicker"><span/> MODERNIZACIÓN DEL SECTOR AMBIENTE</div>
        <h2>Del diagnóstico<br/><em>a las decisiones.</em></h2>
        <p>Una lectura ejecutiva de lo que se ha registrado, lo que está en marcha y los hitos que requieren validación.</p>
        <div className="er-hero-bottom">
          <span><CalendarClock size={18}/> Plazo normativo: 120 días</span>
          <span><Leaf size={18}/> D.S. N.° 012-2026-MINAM</span>
        </div>
      </div>
      <div className="er-hero-graphic">
        <div className="er-orbit er-orbit-one"/><div className="er-orbit er-orbit-two"/>
        <div className="er-hero-donut" style={{'--er-percent':`${realizados/total*100}%`} as React.CSSProperties}>
          <div className="er-hero-donut-center"><strong>{realizados}<small> / {total}</small></strong><span>hitos registrados<br/>como realizados</span></div>
        </div>
        <div className="er-floating-note"><CheckCircle2 size={16}/> Diagnóstico documentado</div>
      </div>
    </div>
    <div className="er-metrics-grid">
      {stats.map(({n,t,s,icon:Icon,c})=><div className={`er-metric er-metric-${c}`} key={t}>
        <span className="er-metric-icon"><Icon size={22}/></span>
        <div><strong>{n}</strong><h3>{t}</h3><p>{s}</p></div>
      </div>)}
    </div>
    <div className="er-bottom-grid">
      <div className="er-surface er-status-surface">
        <div className="er-card-head"><span><PieChart size={18}/> Estado de los hitos</span><small>Conteo, no avance físico</small></div>
        <div className="er-status-horizontal">
          {[{n:realizados,name:'Realizados',c:'#117a59'},{n:enCurso,name:'En curso',c:'#f0b558'},{n:pendientes,name:'Pendientes',c:'#93a7be'}].map(x=>
            <div className="er-status-part" key={x.name} style={{flex:x.n}}>
              <span style={{background:x.c}}/><strong>{x.n}</strong><small>{x.name}</small>
            </div>
          )}
        </div>
        <button type="button" className="er-inline-explore" data-report-open-panorama onClick={()=>onOpen({kind:'panorama'})}>Desglosar las etapas del proceso <ArrowRight size={15}/></button>
      </div>
      <div className="er-next-card">
        <span className="er-next-icon"><Target size={25}/></span>
        <div><span className="er-tiny-label">SIGUIENTE ENFOQUE</span><h3>Diseño de medidas y hoja de ruta</h3><p>La selección y validación final requieren conciliación documental con SG/OGPP.</p></div>
        <ArrowRight size={24} className="er-next-arrow"/>
      </div>
    </div>
    <div className="er-surface" style={{padding:'12px 16px'}}><strong>Actualización posterior al corte · 8 y 9 de diciembre</strong><p>Dos sesiones virtuales de OGPP, SG y GA (09:00–11:00 cada día) para continuar la convergencia de medidas de solución. Realización reportada por el equipo, con capturas internas recibidas. No implica aprobación final de las medidas.</p></div>
    <Caption>Fuente: cronograma institucional v3, documentos de mesas y consolidado de diálogos; corte documental {auditCutoff}. Actualización de sesiones: 09/12/2026.</Caption>
  </div>;
}

function TablesSlide({mesa,setMesa,onOpen}:{mesa:number;setMesa:(id:number)=>void;onOpen:(detail:ReportDetail)=>void}) {
  const m = mesasReales.find(x=>x.id===mesa)??mesasReales[0];
  return <div className="er-slide-body" data-report-slide="mesas">
    <SectionHeading eyebrow="02 · DIAGNÓSTICO" number="02" title="11 mesas. Una agenda de transformación." description="Una visión integral del trabajo técnico: 11 mesas, 12 árboles y 12 diagnósticos registrados."/>
    <div className="er-three-numbers">
      <div><span className="er-number-icon"><Layers3 size={23}/></span><strong>11</strong><p>Mesas instaladas</p></div>
      <div><span className="er-number-icon"><GitBranch size={23}/></span><strong>12</strong><p>Árboles de problemas</p></div>
      <div><span className="er-number-icon"><BookOpenText size={23}/></span><strong>12</strong><p>Diagnósticos preliminares</p></div>
    </div>
    <div className="er-mesas-layout">
      <div className="er-mesas-grid" aria-label="Seleccionar una mesa">
        {mesasReales.map(item=><button key={item.id} type="button" data-report-mesa={item.id}
          className={`er-mesa-tile ${mesa===item.id?'is-selected':''}`} aria-pressed={mesa===item.id} onClick={()=>setMesa(item.id)}>
          <span className="er-mesa-index">{String(item.id).padStart(2,'0')}</span>
          <span className="er-mesa-name">{item.nombre}</span>
          <span className="er-mesa-mini"><Check size={12}/> Diagnóstico registrado</span>
        </button>)}
      </div>
      <div className="er-mesa-detail" data-testid="mesa-report-detail">
        <div className="er-detail-top"><span>MESA {String(m.id).padStart(2,'0')}</span><span className="er-detail-flag">Ficha técnica</span></div>
        <span className="er-mesa-mark"><Layers3 size={29}/></span>
        <h3>{m.nombre}</h3>
        <p className="er-detail-label">RESPONSABLE</p><p className="er-detail-data">{m.lider}</p>
        <p className="er-detail-label">ACOMPAÑAMIENTO</p><p className="er-detail-data">{m.cooperante}</p>
        <div className="er-detail-snapshot"><span>ESTADO DOCUMENTAL MÁS RECIENTE</span><p>{m.estadoTrabajo}</p></div>
        <div className="er-detail-indicators">
          <span><CheckCircle2 size={17}/> Árbol registrado</span>
          <span><CheckCircle2 size={17}/> Diagnóstico registrado</span>
        </div>
        <button type="button" data-report-open-mesa className="er-detail-open" onClick={()=>onOpen({kind:'mesa',id:m.id})}>Ver problema, avances y evidencias <ArrowRight size={16}/></button>
        <Link className="er-text-link" href="/mesas">Consultar información de mesas <ArrowRight size={15}/></Link>
      </div>
    </div>
    <Caption>Las fichas reflejan estados documentados, no porcentajes de ejecución. La fecha de aprobación de los árboles necesita conciliación del acta.</Caption>
  </div>;
}

function DialogueSlide({onOpen,aportes}:{onOpen:(detail:ReportDetail)=>void;aportes:AportesData}) {
  const max=Math.max(...dialogosRealizados.map(d=>d.asistentesReportados??0));
  return <div className="er-slide-body" data-report-slide="participacion">
    <SectionHeading eyebrow="03 · PARTICIPACIÓN" number="03" title="La reforma también se construye escuchando." description="Encuentros confirmados y participación reportada por sesión. Evidencia visual de jornadas ya registradas."/>
    <div className="er-dialogue-top">
      <div className="er-dialogue-big"><span className="er-tiny-label">PARTICIPACIONES REPORTADAS</span><strong>{participaciones}</strong><p>7 encuentros realizados</p>
        <div className="er-tag-row"><span><CheckCircle2 size={14}/> {dialogosRealizados.length} realizados</span><span><CalendarDays size={14}/> {espaciosDialogoReales.filter(x=>x.estado==='Programado').length} programados</span><span><AlertTriangle size={14}/> {espaciosDialogoReales.filter(x=>x.estado==='Por confirmar').length} por confirmar</span></div>
      </div>
      <div className="er-dialogue-bars">
        <div className="er-card-head"><span><BarChart3 size={18}/> Asistencia por sesión</span><small>Selecciona una barra para explorar</small></div>
        <div className="er-attendance-chart" aria-label="Participación por sesión">
          {dialogosRealizados.map((d,i)=><button type="button" className="er-attendance-column" key={d.id} title={d.grupoActor} data-report-dialogue={d.id} aria-label={`Ver detalle de ${d.grupoActor}`} onClick={()=>onOpen({kind:'dialogo',id:d.id})}>
            <strong>{d.asistentesReportados??0}</strong><div className="er-attendance-track"><span style={{height:`${(d.asistentesReportados??0)/max*100}%`,background:['#278767','#4a94ca','#9f7fc3','#d6a15b'][i%4]}}/></div><small className="er-attendance-label">{dialogueLabels[d.id]??d.grupoActor}</small><span className="er-attendance-date">{fmt(d.fecha).slice(0,6)}</span>
          </button>)}
        </div>
        <button type="button" className="er-inline-explore" data-report-open-dialogue onClick={()=>onOpen({kind:'dialogo',id:dialogosRealizados[0].id})}>Ver participantes y objetivos por encuentro <ArrowRight size={15}/></button>
      </div>
    </div>
    <div className="er-photo-grid">
      {photos.map(photo=><figure key={photo.src} className="er-photo">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 100vw, 33vw" className="object-cover"/>
        <figcaption><Images size={14}/>{photo.caption}</figcaption>
      </figure>)}
    </div>
    <Aportes initial={aportes} compact/>
    <Caption>La suma de 89 asistencias no equivale a 89 personas distintas. Hay dos diferencias pendientes de conciliar entre el consolidado y las listas nominales. Fotografías del archivo de espacios de diálogo.</Caption>
  </div>;
}

function CooperationSlide({organismo,setOrganismo,onOpen}:{organismo:string;setOrganismo:(value:string)=>void;onOpen:(detail:ReportDetail)=>void}) {
  const filtered=organismo==='Todos'?reunionesCooperantesReales:reunionesCooperantesReales.filter(r=>r.organismo===organismo);
  const latest=[...filtered].sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.id.localeCompare(a.id))[0];
  const byOrg=cooperantes.map((name,i)=>({name,n:reunionesCooperantesReales.filter(r=>r.organismo===name).length,c:palette[i]}));
  const max=Math.max(...byOrg.map(x=>x.n));
  return <div className="er-slide-body" data-report-slide="cooperacion">
    <SectionHeading eyebrow="04 · ARTICULACIÓN" number="04" title="Cooperación que acompaña las decisiones." description="Cinco organismos con actividad registrada. Se distinguen las reuniones ejecutadas de las aún no acreditadas."/>
    <div className="er-coop-metrics">
      <div><Handshake size={26}/><strong>{cifrasOficiales.cooperantes}</strong><span>organismos de apoyo</span></div>
      <div><CalendarDays size={26}/><strong>{reunionesCooperantesReales.length}</strong><span>reuniones registradas</span></div>
      <div><CheckCircle2 size={26}/><strong>{reunionesRealizadas}</strong><span>realizadas según registro</span></div>
      <div><AlertTriangle size={26}/><strong>{reunionesPorConfirmar}</strong><span>por confirmar</span></div>
    </div>
    <div className="er-coop-layout">
      <div className="er-surface er-coop-bars">
        <div className="er-card-head"><span><BarChart3 size={18}/> Reuniones por organismo</span><small>Selecciona para filtrar</small></div>
        {byOrg.map(x=><button type="button" key={x.name} onClick={()=>setOrganismo(x.name)} aria-pressed={organismo===x.name}
          data-report-coop={x.name} className={`er-coop-row ${organismo===x.name?'is-selected':''}`}>
          <span>{x.name}</span><div className="er-coop-bar"><i style={{width:`${x.n/Math.max(1,max)*100}%`,background:x.c}}/></div><strong>{x.n}</strong>
        </button>)}
        <button type="button" className="er-coop-reset" onClick={()=>setOrganismo('Todos')}><Check size={15}/> Ver todos los organismos</button>
      </div>
      <div className="er-coop-context">
        <span className="er-tiny-label">LECTURA DE LA AGENDA</span>
        <h3>{organismo==='Todos'?'Todas las reuniones registradas':organismo}</h3>
        <p>Registro de reuniones consultables</p><strong className="er-coop-count">{filtered.length}</strong>
        <div className="er-coop-state">
          <span style={{background:'#238464',flex:filtered.filter(x=>x.estado==='Realizada').length||.01}}/>
          <span style={{background:'#e9b14b',flex:filtered.filter(x=>x.estado==='Por confirmar').length||.01}}/>
          <span style={{background:'#95a7bd',flex:filtered.filter(x=>x.estado==='Programada'||x.estado==='Confirmada / Programada').length||.01}}/>
        </div>
        <div className="er-coop-legend">
          <span><i style={{background:'#238464'}}/> Realizadas: {filtered.filter(x=>x.estado==='Realizada').length}</span>
          <span><i style={{background:'#e9b14b'}}/> Por confirmar: {filtered.filter(x=>x.estado==='Por confirmar').length}</span>
          <span><i style={{background:'#95a7bd'}}/> Programadas: {filtered.filter(x=>x.estado==='Programada'||x.estado==='Confirmada / Programada').length}</span>
        </div>
        {latest&&<div className="er-coop-latest"><span>REGISTRO MÁS RECIENTE</span><b>{fmt(latest.fecha)} · {latest.estado}</b><p>{latest.tema}</p></div>}
        <button type="button" className="er-inline-explore" data-report-open-cooperation onClick={()=>onOpen({kind:'cooperacion',organismo})}>Desglosar reuniones y acuerdos <ArrowRight size={15}/></button>
        <Link href="/reuniones-cooperantes" className="er-text-link">Ver registro de reuniones <ArrowRight size={15}/></Link>
        <Link href="/agenda?tipo=Cooperaci%C3%B3n" className="er-text-link">Explorar agenda Calendar: historial y próximas <CalendarDays size={15}/></Link>
      </div>
    </div>
    <div className="er-coop-footer"><span><Building2 size={17}/> {correspondenciaCooperantesMesas.length} vínculos organismo–mesa</span><span><ShieldCheck size={17}/> La agenda no confirma por sí sola la ejecución</span><span><CalendarDays size={17}/> {reunionesProgramadas} programadas</span></div>
    <Caption>Este panel conserva las cifras documentales del registro de cooperación al {auditCutoff}. La agenda de Google Calendar se consulta por separado; sus horarios no acreditan ejecución ni se suman automáticamente a las reuniones realizadas.</Caption>
  </div>;
}

function DecisionsSlide({onOpen}:{onOpen:(detail:ReportDetail)=>void}) {
  const important=[19,20,21,23].map(id=>hitosHojaRuta.find(h=>h.numero===id)!).filter(Boolean);
  return <div className="er-slide-body" data-report-slide="decisiones">
    <SectionHeading eyebrow="05 · SIGUIENTE FASE" number="05" title="Lo que sigue necesita decisiones claras." description="Cuatro hitos estratégicos y los puntos que deben confirmarse antes de presentar avances como definitivos."/>
    <div className="er-roadmap">
      {important.map((h,i)=><div key={h.numero} className="er-roadmap-step">
        <div className={`er-step-number er-step-${i}`}>{String(i+1).padStart(2,'0')}</div>
        <div className="er-step-connector"/>
        <div className="er-step-body"><span className="er-step-date"><CalendarDays size={13}/> {fmt(h.fecha)}</span><h3>{h.titulo}</h3><small>{h.entidadResponsable}</small><span className={`er-step-status ${h.tipo==='En Curso'?'in-progress':'upcoming'}`}>{h.tipo==='En Curso'?'En curso':'Pendiente'}</span><button type="button" className="er-step-open" data-report-open-hito={h.numero} onClick={()=>onOpen({kind:'hito',numero:h.numero})}>Ver detalle <ArrowRight size={14}/></button></div>
      </div>)}
    </div>
    <div className="er-decision-bottom">
      <div className="er-decision-panel"><div className="er-card-head"><span><AlertTriangle size={18}/> Documentación por conciliar</span><small>Antes de validar el informe</small></div>
        <div className="er-warning-list">
          {timelineExceptions.map(x=><button type="button" key={x.code} data-report-alert={x.code} onClick={()=>onOpen({kind:'hito',numero:Number(x.code.slice(2))})}><span>{x.code}</span><p>{x.label}</p><CircleDot size={14}/></button>)}
        </div>
      </div>
      <div className="er-report-conclusion"><span className="er-conclusion-icon"><Flag size={28}/></span><span className="er-tiny-label">MENSAJE PARA LA DECISIÓN</span><h3>La prioridad es convertir el diagnóstico en una hoja de ruta validada.</h3><p>La diferencia entre fechas y actividades será visible hasta que existan actas o una actualización institucional aprobada.</p>
        <a href={processSources.bid.url} target="_blank" rel="noopener noreferrer" className="er-conclusion-link">Ver presentación de trabajo · 04/12 <ExternalLink size={15}/></a>
      </div>
    </div>
    <Caption>Las fechas muestran el registro actual del cronograma y pueden diferir de propuestas posteriores. Fuente y alcance documentados en la auditoría del {auditCutoff}.</Caption>
  </div>;
}

export default function ExecutiveReport({aportes}:{aportes:AportesData}) {
  const [index,setIndex]=useState(0);
  const [mode,setMode]=useState<'presentacion'|'informe'>('presentacion');
  const [mesa,setMesa]=useState(1);
  const [organismo,setOrganismo]=useState<string>('Todos');
  const [infoOpen,setInfoOpen]=useState(false);
  const [detail,setDetail]=useState<ReportDetail|null>(null);
  const openDetail=useCallback((next:ReportDetail)=>setDetail(next),[]);
  const closeDetail=useCallback(()=>setDetail(null),[]);
  const pages = useMemo(()=>[
    <Overview key="panorama" onOpen={openDetail}/>,
    <TablesSlide key="mesas" mesa={mesa} setMesa={setMesa} onOpen={openDetail}/>,
    <DialogueSlide key="participacion" onOpen={openDetail} aportes={aportes}/>,
    <CooperationSlide key="cooperacion" organismo={organismo} setOrganismo={setOrganismo} onOpen={openDetail}/>,
    <DecisionsSlide key="decisiones" onOpen={openDetail}/>,
  ],[mesa,organismo,openDetail,aportes]);
  const goTo=(i:number)=>setIndex(Math.max(0,Math.min(slides.length-1,i)));

  return <div className="er-app" data-testid="executive-reporter">
    <header className="er-topbar">
      <div className="er-topbar-title"><span className="er-tiny-label">MODERNIZACIÓN INSTITUCIONAL</span><strong>Centro de Reportes <span>Ejecutivos</span></strong></div>
      <div className="er-topbar-actions">
        <button type="button" onClick={()=>setInfoOpen(v=>!v)} aria-expanded={infoOpen} className="er-info-button"><ShieldCheck size={17}/><span>Fuentes</span><ChevronDown size={15}/></button>
        <button type="button" className="er-print-button" data-testid="report-print" onClick={()=>window.print()}><Printer size={18}/><span>Imprimir / PDF</span></button>
      </div>
    </header>
    {infoOpen && <section className="er-info-panel"><strong><ShieldCheck size={17}/> Fuentes y alcance de los datos</strong><p>Los indicadores proceden de los registros del proceso de modernización, con corte documental {auditCutoff}. El bloque de aportes en participación ciudadana consulta Google Sheets y tiene su propio corte de actualización. La información de seguimiento debe contrastarse con las actas institucionales; el reporte no sustituye su validación. El botón Imprimir / PDF abre las opciones de impresión del navegador.</p><div><a href={processSources.cronograma.url} target="_blank" rel="noopener noreferrer">Cronograma v3 <ExternalLink size={13}/></a><a href={processSources.bid.url} target="_blank" rel="noopener noreferrer">Presentación 04/12 <ExternalLink size={13}/></a></div></section>}
    <div className="er-workspace">
      <aside className="er-rail" aria-label="Navegación del reporte">
        <p className="er-rail-heading">LAS CINCO VISTAS</p>
        <div className="er-rail-menu">
          {slides.map((item,i)=>{const Icon=item.icon;return <button key={item.key} type="button" data-report-tab={item.key} onClick={()=>goTo(i)} aria-pressed={index===i} className={`er-rail-tab ${index===i?'is-active':''}`}>
            <span className="er-rail-n">{String(i+1).padStart(2,'0')}</span><Icon size={18}/><span>{item.label}</span>{index===i&&<span className="er-rail-dot"/>}
          </button>})}
        </div>
        <div className="er-rail-divider"/>
        <p className="er-rail-heading">VISUALIZACIÓN</p>
        <div className="er-view-switch" role="group" aria-label="Modo de visualización">
          <button type="button" data-report-mode="presentacion" aria-pressed={mode==='presentacion'} onClick={()=>setMode('presentacion')}><Maximize2 size={16}/> Presentación</button>
          <button type="button" data-report-mode="informe" aria-pressed={mode==='informe'} onClick={()=>setMode('informe')}><FileText size={16}/> Informe completo</button>
        </div>
        <div className="er-rail-footer"><span className="er-rail-footer-icon"><ShieldCheck size={19}/></span><p>Información con trazabilidad.<br/><strong>Corte: {auditCutoff}</strong></p></div>
      </aside>
      <main className={`er-main ${mode==='informe'?'er-mode-all':'er-mode-single'}`}>
        <div className="er-main-head">
          <div><p className="er-tiny-label">INFORME EJECUTIVO · MODERNIZACIÓN DEL SECTOR AMBIENTE</p><h1>{mode==='informe'?'Lectura integral del proceso':slides[index].label}</h1></div>
          <div className="er-slide-breadcrumb"><span>{mode==='informe'?'05':'0'+(index+1)}</span> / 05 <span className="er-breadcrumb-text">LÁMINAS</span></div>
        </div>
        {mode==='informe'&&<ScopeNote/>}
        <div className="er-slide-stack">
          {pages.map((page,i)=><section key={slides[i].key} data-report-page={slides[i].key} className={`er-slide er-slide-${slides[i].key} ${index===i?'is-active':''}`}>
            <div className="er-slide-top"><span className="er-document-tag"><span/> INFORME DE MODERNIZACIÓN</span><span>MINAM · {auditCutoff}</span></div>
            {page}
            <footer className="er-slide-footer"><span>MINISTERIO DEL AMBIENTE · MODERNIZACIÓN INSTITUCIONAL</span><span>{String(i+1).padStart(2,'0')} / 05</span></footer>
          </section>)}
        </div>
        <div className="er-bottom-toolbar">
          <div className="er-bottom-caption"><span className="er-bottom-green-dot"/><span>Corte documental: {auditCutoff}. Datos sujetos a validación institucional.</span></div>
          {mode==='presentacion'?<div className="er-pager">
            <button type="button" data-report-prev onClick={()=>goTo(index-1)} disabled={index===0} aria-label="Lámina anterior"><ChevronLeft size={19}/></button>
            <div className="er-pager-dots">{slides.map((item,i)=><button key={item.key} type="button" onClick={()=>goTo(i)} aria-label={`Ir a lámina ${i+1}`} aria-current={index===i?'step':undefined} className={index===i?'is-active':''}/>)}</div>
            <button type="button" data-report-next onClick={()=>goTo(index+1)} disabled={index===slides.length-1} aria-label="Lámina siguiente"><span>Siguiente</span><ChevronRight size={19}/></button>
          </div>:<button type="button" className="er-back-to-slides" onClick={()=>setMode('presentacion')}><Maximize2 size={15}/> Ver como presentación</button>}
        </div>
      </main>
    </div>
    <ReportDetailDrawer detail={detail} onClose={closeDetail}/>
  </div>;
}
