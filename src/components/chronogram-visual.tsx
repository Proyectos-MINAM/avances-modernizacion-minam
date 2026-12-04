'use client';

import { useState } from 'react';
import {
  ArrowRight, BookOpenCheck, CalendarClock, CalendarDays, Check,
  ChevronRight, ClipboardCheck, Clock3, FileCheck2, Flag, GitFork, Handshake,
  Layers3, Leaf, ListChecks, MessagesSquare, SearchCheck, Sparkles, Target,
  UsersRound
} from 'lucide-react';
import type { HitoHojaRuta } from '@/data/minam-real';
import { cifrasOficiales, espaciosDialogoReales, hitosHojaRuta, mesasReales } from '@/data/minam-real';
import { cn } from '@/lib/utils';

const prominentIds = [8, 9, 11, 16, 17, 18, 20, 19, 23];
const featuredLabels: Record<number, string> = {
  8: 'Lineamientos y plan general',
  9: 'Instalación de las mesas',
  11: 'Árboles de problemas',
  16: 'Diagnósticos validados',
  17: 'Informe de los 70 días',
  18: 'Diálogo ciudadano',
  20: 'Validación de reformas',
  19: 'Selección de medidas',
  23: 'Informe final del proceso',
};

const featuredIcons = [BookOpenCheck, UsersRound, GitFork, ClipboardCheck, FileCheck2, MessagesSquare, Target, Layers3, Flag];
const featured = prominentIds.map(id => hitosHojaRuta.find(h => h.numero === id)!).filter(Boolean);
const formatDay = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date)
  ? new Date(date + 'T12:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' })
  : date;
const prettyDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date)
  ? new Date(date + 'T12:00:00').toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
  : date;
const statusLabel = (status: HitoHojaRuta['tipo']) => status === 'Realizado' ? 'Realizado' : status === 'En Curso' ? 'En curso' : 'Pendiente';
const statusColor = (status: HitoHojaRuta['tipo']) => status === 'Realizado'
  ? 'bg-[#e7f7ed] text-[#08764d] border-[#c5e5d0]'
  : status === 'En Curso'
    ? 'bg-[#fff3db] text-[#966207] border-[#f5dc9e]'
    : 'bg-[#eaf2ff] text-[#24599b] border-[#cbdcf5]';

const checkpoints = [20, 19, 21].map(id => hitosHojaRuta.find(h => h.numero === id)!).filter(Boolean);
const totalRealizados = hitosHojaRuta.filter(h => h.tipo === 'Realizado').length;
const totalEnCurso = hitosHojaRuta.filter(h => h.tipo === 'En Curso').length;
const totalPendientes = hitosHojaRuta.filter(h => h.tipo === 'Pendiente').length;

export default function ChronogramVisual({ onShowDetailed }: { onShowDetailed: () => void }) {
  const [selected, setSelected] = useState<number>(18);
  const active = featured.find(h => h.numero === selected) ?? featured[0];
  const [showDetails, setShowDetails] = useState(true);

  const stats = [
    { icon: UsersRound, number: mesasReales.length, title: 'Mesas de trabajo', caption: 'Instaladas el 7 de octubre', tone: 'green' },
    { icon: GitFork, number: cifrasOficiales.arbolesAprobados, title: 'Árboles de problemas', caption: 'Validados por la IDP', tone: 'blue' },
    { icon: CalendarDays, number: cifrasOficiales.sesionesMesas + cifrasOficiales.sesionesMinistro, title: 'Sesiones reportadas', caption: 'Informe de los primeros 70 días', tone: 'gold' },
    { icon: MessagesSquare, number: espaciosDialogoReales.filter(e => e.estado === 'Realizado').length, title: 'Espacios de diálogo', caption: 'Encuentros realizados', tone: 'purple' },
    { icon: Handshake, number: cifrasOficiales.cooperantes, title: 'Organismos de apoyo', caption: 'BM, BID, UE, GIZ y SERVIR', tone: 'teal' },
  ];

  return (
    <div className="chronovisual space-y-6" data-testid="cronograma-visual">
      <section className="relative isolate overflow-hidden rounded-[20px] border border-[#d8e9df] bg-white shadow-[0_15px_40px_rgba(27,75,61,.07)]" aria-labelledby="cronovisual-title">
        <div className="relative min-h-[180px] overflow-hidden bg-gradient-to-br from-[#f8fdf8] via-white to-[#eaf8f2] px-6 pb-8 pt-8 md:px-9 md:py-9">
          <svg className="pointer-events-none absolute -right-8 bottom-0 h-full w-[67%] opacity-95 md:w-[51%]" viewBox="0 0 650 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="visual-mountains" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d7ebdf"/>
                <stop offset="100%" stopColor="#84c5a7"/>
              </linearGradient>
              <linearGradient id="visual-trees" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#48a27b"/>
                <stop offset="100%" stopColor="#18674c"/>
              </linearGradient>
            </defs>
            <circle cx="542" cy="61" r="70" fill="#e8f2ca"/>
            <path d="M0 210 L160 65 L234 143 L332 20 L455 172 L532 86 L680 205 L680 280 L0 280Z" fill="#dcece9"/>
            <path d="M96 220 L250 100 L302 151 L381 55 L510 207 L578 112 L670 199 L670 260 L96 260Z" fill="url(#visual-mountains)"/>
            <path d="M332 20 L369 73 L351 66 L339 74 L317 52Z M381 55 L400 83 L389 79 L379 85 L365 79Z" fill="#f8fffc"/>
            <path d="M0 232 Q180 183 322 220 T650 192 L650 250 L0 250Z" fill="#92cdb7"/>
            <path d="M0 246 Q130 207 255 238 T650 219 L650 270 L0 270Z" fill="url(#visual-trees)"/>
            {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${295+i*42},${202+(i%3)*7})`}>
              <path d="M0 0 L13 -28 L26 0Z M5 -12 L13 -37 L21 -12Z" fill="#207454" opacity=".85"/>
              <path d="M13 0 V12" stroke="#176044" strokeWidth="3"/>
            </g>)}
          </svg>
          <div className="relative z-10 max-w-[780px]">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#b9dcc9] bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.13em] text-[#1a6e4b]">
              <Leaf size={13}/> Proceso de modernización <span className="h-1.5 w-1.5 rounded-full bg-[#36a66b]"/>
            </div>
            <h1 id="cronovisual-title" className="max-w-[690px] text-[27px] font-extrabold leading-[1.14] tracking-[-.035em] text-[#153a2d] sm:text-[33px] xl:text-[39px]">
              Modernización y Reorganización del Sector Ambiental
            </h1>
            <p className="mt-3 max-w-[630px] text-[13px] leading-relaxed text-[#476156] sm:text-sm">
              D.S. N.° 012-2026-MINAM · Plazo normativo de 120 días calendario, del 17/09/2026 al 15/01/2027
            </p>
          </div>
        </div>
        <div className="relative z-10 grid gap-3 border-t border-[#d9ede3] bg-white/85 p-4 sm:grid-cols-2 md:p-5 lg:grid-cols-5">
          {stats.map(({icon:Icon,number,title,caption,tone})=>(
            <div key={title} className={cn('chronovisual-stat min-w-0 rounded-[14px] border px-3.5 py-4',`chronovisual-stat--${tone}`)}>
              <div className="flex items-center gap-3">
                <span className="chronovisual-stat-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"><Icon size={22} strokeWidth={2}/></span>
                <div className="text-[28px] font-extrabold leading-none tracking-[-.04em] tabular-nums sm:text-[31px]">{number}</div>
              </div>
              <h2 className="mt-3 text-[12px] font-bold leading-snug">{title}</h2>
              <p className="mt-1 text-[11px] leading-snug text-[#5d716e]">{caption}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-[18px] border border-[#d4e7dd] bg-white shadow-[0_10px_30px_rgba(31,70,54,.055)]" aria-labelledby="chronovisual-milestones-title">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#10614a] via-[#197d5b] to-[#2c896f] px-5 py-5 text-white sm:px-7">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#c8f2de]"><CalendarClock size={15}/> Ruta institucional</div>
            <h2 id="chronovisual-milestones-title" className="text-xl font-extrabold tracking-[-.02em] sm:text-[24px]">Hitos principales del proceso</h2>
            <p className="mt-1 text-xs text-[#e0f3e8]">Selección de 9 hitos relevantes de los {hitosHojaRuta.length} registrados. Selecciona un punto para consultar su estado.</p>
          </div>
          <button type="button" onClick={onShowDetailed} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/25">
            <ListChecks size={17}/> Consultar los {hitosHojaRuta.length} hitos <ArrowRight size={15}/>
          </button>
        </div>

        <div className="p-4 pb-3 sm:px-6 sm:pt-7">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-[11px] text-[#567168]">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#16805a]"/> Realizado</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#e4a62d]"/> En curso</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2 border-[#4784ce] bg-white"/> Pendiente</span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#fff4d8] px-2.5 py-1 font-bold text-[#85600c]"><Sparkles size={12}/> Etapa activa: diseño de reformas</span>
          </div>
          <div className="overflow-x-auto pb-2" role="region" aria-label="Nueve hitos principales. Desplaza horizontalmente en pantallas pequeñas." tabIndex={0}>
            <div className="chronovisual-rail min-w-[995px]" data-testid="hitos-principales">
              <div className="chronovisual-line" aria-hidden="true"/>
              {featured.map((h,index)=>{
                const Icon = featuredIcons[index];
                const done = h.tipo === 'Realizado';
                const current = h.tipo === 'En Curso';
                return <button
                  type="button"
                  key={h.numero}
                  aria-pressed={active.numero === h.numero}
                  data-featured-hito={h.numero}
                  onClick={()=>{setSelected(h.numero);setShowDetails(true)}}
                  className={cn('chronovisual-milestone group relative flex min-w-0 flex-col items-center gap-2 px-1 pb-2 pt-1 text-center transition',active.numero===h.numero?'is-selected':'')}
                >
                  <span className={cn('rounded-full px-2 py-1 text-[11px] font-extrabold tabular-nums',done?'bg-[#e3f4e8] text-[#116b49]':current?'bg-[#fff2d7] text-[#8e5b0a]':'bg-[#eaf2fc] text-[#316bb0]')}>{formatDay(h.fecha)}</span>
                  <span className={cn('chronovisual-dot relative z-10 my-1 flex h-9 w-9 items-center justify-center rounded-full border-[3px] shadow-sm',done?'border-[#16805a] bg-[#16805a] text-white':current?'border-[#e2a62d] bg-[#e2a62d] text-white':'border-[#4784ce] bg-white text-[#4784ce]')}>
                    {done?<Check size={18} strokeWidth={3}/>:current?<Clock3 size={17}/>:<span className="h-2 w-2 rounded-full bg-[#4784ce]"/>}
                  </span>
                  <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl',done?'bg-[#e6f5ec] text-[#1b865a]':current?'bg-[#fff4dd] text-[#b47709]':'bg-[#eaf2fc] text-[#346eb5]')}><Icon size={20}/></span>
                  <span className="min-h-[45px] text-[11px] font-bold leading-[1.35] text-[#2f4640]">{featuredLabels[h.numero]}</span>
                </button>;
              })}
            </div>
          </div>
          {showDetails && (
            <div className="mt-2 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-[#cfe2d7] bg-[#f5faf7] px-4 py-4" data-testid="hito-destacado">
              <div className="max-w-[820px]">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[.1em] text-[#4b7463]">Hito {String(active.numero).padStart(2,'0')}</span>
                  <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-bold',statusColor(active.tipo))}>{statusLabel(active.tipo)}</span>
                  <span className="text-[11px] text-[#57756a]">{prettyDate(active.fecha)}</span>
                </div>
                <h3 className="text-[14px] font-extrabold text-[#234639]">{active.titulo}</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[#46645a]">{active.descripcion}</p>
                <p className="mt-2 text-[11px] font-semibold text-[#346a51]">Responsable: {active.entidadResponsable}</p>
              </div>
              <button type="button" aria-label="Cerrar detalle del hito" onClick={()=>setShowDetails(false)} className="text-xs font-semibold text-[#446958] underline underline-offset-2 hover:text-[#183f2d]">Cerrar detalle</button>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="chronovisual-phases-title">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-6 w-1 rounded-full bg-[#22a16c]"/>
          <h2 id="chronovisual-phases-title" className="text-lg font-extrabold tracking-[-.02em] text-[#213e32]">Fases del proceso</h2>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {[
            {icon:SearchCheck, title:'Diagnóstico y evidencia',detail:'12 diagnósticos validados por la IDP el 10/11',label:'Validada',color:'green'},
            {icon:Layers3,title:'Diseño de reformas',detail:'Identificación de medidas y espacios de diálogo en desarrollo',label:'En curso',color:'blue'},
            {icon:Flag,title:'Hoja de ruta e informe final',detail:'Consolidación, conformidades y aprobación final pendientes',label:'Pendiente',color:'purple'}
          ].map(({icon:Icon,title,detail,label,color})=>(
            <div key={title} className={cn('chronovisual-phase relative flex gap-4 overflow-hidden rounded-[15px] border px-5 py-5',`chronovisual-phase--${color}`)}>
              <span className="chronovisual-phase-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"><Icon size={23}/></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                  <h3 className="text-[14px] font-extrabold leading-snug">{title}</h3>
                  <span className="chronovisual-phase-pill whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold">{label}</span>
                </div>
                <p className="mt-2 text-[12px] leading-relaxed">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[.9fr_1.1fr]">
        <section className="rounded-[18px] border border-[#dbe7df] bg-white p-5 shadow-[0_8px_25px_rgba(26,68,53,.04)] sm:p-6" aria-labelledby="chronovisual-status-title">
          <div className="mb-5 flex items-center gap-2"><ListChecks className="text-[#178058]" size={20}/><h2 id="chronovisual-status-title" className="text-base font-extrabold text-[#213b30]">Estado de los hitos registrados</h2></div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full" style={{background:`conic-gradient(#148361 0% ${(totalRealizados/hitosHojaRuta.length)*100}%, #e6edf0 ${(totalRealizados/hitosHojaRuta.length)*100}% 100%)`}}>
              <div className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full bg-white text-center">
                <strong className="text-[30px] font-black leading-none tabular-nums text-[#155b41]">{totalRealizados}<span className="text-lg text-[#6c8176]">/{hitosHojaRuta.length}</span></strong>
                <span className="mt-1 text-[11px] font-semibold text-[#516e61]">Realizados</span>
              </div>
            </div>
            <div className="min-w-[190px] flex-1 space-y-4">
              {[{n:totalRealizados,name:'Realizados',color:'#148361'},{n:totalEnCurso,name:'En curso',color:'#d49a21'},{n:totalPendientes,name:'Pendientes',color:'#6e98c5'}].map(x=>(
                <div key={x.name}>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#3d5548]"><span>{x.name}</span><strong className="tabular-nums">{x.n}</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#e9eff0]"><div className="h-full rounded-full" style={{width:`${x.n/hitosHojaRuta.length*100}%`,background:x.color}}/></div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-5 rounded-lg bg-[#f4f8f6] px-3 py-2.5 text-[11px] leading-relaxed text-[#597163]">
            Este indicador cuenta hitos por estado. <strong>No es un porcentaje de avance físico ni presupuestal del proceso.</strong>
          </p>
        </section>

        <section className="rounded-[18px] border border-[#dbe7df] bg-white p-5 shadow-[0_8px_25px_rgba(26,68,53,.04)] sm:p-6" aria-labelledby="chronovisual-next-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2"><CalendarClock className="text-[#2879b5]" size={20}/><h2 id="chronovisual-next-title" className="text-base font-extrabold text-[#213b30]">Seguimiento prioritario</h2></div>
            <button onClick={onShowDetailed} type="button" className="inline-flex items-center gap-1 text-xs font-bold text-[#187a50] hover:underline">Cronograma completo <ChevronRight size={16}/></button>
          </div>
          <div className="space-y-2">
            {checkpoints.map(h=>(
              <div key={h.numero} className="flex items-center gap-3 rounded-xl border border-[#e2eae5] bg-[#fcfdfc] p-3">
                <div className="w-[63px] shrink-0 rounded-lg bg-[#eaf4ed] px-2 py-2 text-center text-xs font-extrabold text-[#1c6850] tabular-nums">{formatDay(h.fecha)}</div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold leading-snug text-[#29453b]">{h.titulo}</p>
                  <span className="mt-1 block text-[11px] text-[#658074]">{h.entidadResponsable}</span>
                </div>
                <span className={cn('hidden shrink-0 rounded-full border px-2 py-1 text-[10px] font-bold sm:block',statusColor(h.tipo))}>{h.numero===20?'Por validar':statusLabel(h.tipo)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#6b7e72]">
            La validación IDP indicada para el 27/11 permanece pendiente de confirmación documental y difiere del cronograma v3.
          </p>
        </section>
      </div>
    </div>
  );
}
