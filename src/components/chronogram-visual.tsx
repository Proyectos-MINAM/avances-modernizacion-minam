'use client';

import { useMemo, useState } from 'react';
import {
  ArrowRight, BookOpenCheck, CalendarClock, CalendarDays, Check,
  ChevronRight, ClipboardCheck, Clock3, FileCheck2, Flag, GitFork, Handshake,
  Layers3, Leaf, ListChecks, MessagesSquare, SearchCheck, Sparkles, Target,
  UsersRound, Search, FilterX, ExternalLink
} from 'lucide-react';
import type { HitoHojaRuta } from '@/data/minam-real';
import { cifrasOficiales, espaciosDialogoReales, hitosHojaRuta, mesasReales } from '@/data/minam-real';
import { confirmedWorkSessions } from '@/data/confirmed-work-sessions';
import { cn } from '@/lib/utils';
import { driveFile } from '@/data/documentary';
import { auditCutoff, processSources, timelineExceptions } from '@/data/process-audit';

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
const formatDay = (date: string) => {
  const match = /^\d{4}-(\d{2})-(\d{2})(?: al (\d{2})(?:\/(\d{2}))?)?$/.exec(date);
  if (!match) return date;
  const [, month, day, lastDay, lastMonth] = match;
  if (!lastDay) return `${day}/${month}`;
  return lastMonth ? `${day}/${month}–${lastDay}/${lastMonth}` : `${day}–${lastDay}/${month}`;
};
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

type FiltroEstado = 'todos' | HitoHojaRuta['tipo'];
const mesKey = (fecha: string) => /^\d{4}-\d{2}/.test(fecha) ? fecha.slice(0, 7) : fecha.slice(0, 4);
const nombreMes = (key: string) => /^\d{4}-\d{2}$/.test(key)
  ? new Date(key + '-01T12:00:00').toLocaleDateString('es-PE', { month: 'long', year: 'numeric' })
  : key === '2027' ? 'Posterior / por definir' : key;
const todosOrdenados = [...hitosHojaRuta].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.numero - b.numero);
const mesesDisponibles = [...new Set(todosOrdenados.map(h => mesKey(h.fecha)))];

export default function ChronogramVisual() {
  const [selected, setSelected] = useState<number>(18);
  const active = featured.find(h => h.numero === selected) ?? featured[0];
  const [showDetails, setShowDetails] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos');
  const [filtroMes, setFiltroMes] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [hitoCatalogo, setHitoCatalogo] = useState<number | null>(null);
  const hitosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLocaleLowerCase('es');
    return todosOrdenados.filter(h =>
      (filtroEstado === 'todos' || h.tipo === filtroEstado)
      && (filtroMes === 'todos' || mesKey(h.fecha) === filtroMes)
      && (!q || [h.titulo, h.descripcion, h.entidadResponsable, h.fecha, String(h.numero)]
        .some(value => value.toLocaleLowerCase('es').includes(q)))
    );
  }, [filtroEstado, filtroMes, busqueda]);
  const hitoActivoCatalogo = hitosFiltrados.find(h => h.numero === hitoCatalogo) ?? hitosFiltrados[0];
  const resetFiltros = () => { setFiltroEstado('todos'); setFiltroMes('todos'); setBusqueda(''); setHitoCatalogo(null); };

  const stats = [
    { icon: UsersRound, number: mesasReales.length, title: 'Mesas de trabajo', caption: 'Instaladas el 7 de octubre', tone: 'green' },
    { icon: GitFork, number: cifrasOficiales.arbolesAprobados, title: 'Árboles de problemas', caption: 'Validados por la IDP', tone: 'blue' },
    { icon: CalendarDays, number: cifrasOficiales.sesionesMesas + cifrasOficiales.sesionesMinistro + confirmedWorkSessions.length, title: 'Sesiones reportadas', caption: '57 del informe + '+confirmedWorkSessions.length+' sesiones posteriores', tone: 'gold' },
    { icon: MessagesSquare, number: espaciosDialogoReales.filter(e => e.estado === 'Realizado').length, title: 'Espacios de diálogo', caption: 'Encuentros realizados', tone: 'purple' },
    { icon: Handshake, number: cifrasOficiales.cooperantes, title: 'Organismos de apoyo', caption: 'BM, BID, UE, GIZ y SERVIR', tone: 'teal' },
  ];

  return (
    <div className="chronovisual space-y-6" data-testid="cronograma-visual">
      <section className="relative isolate overflow-hidden rounded-[20px] border border-[#d8e9df] bg-white shadow-[0_15px_40px_rgba(27,75,61,.07)]" aria-labelledby="cronovisual-title">
        <div className="grid items-center gap-6 bg-gradient-to-br from-[#f8fdf8] via-white to-[#eaf8f2] px-6 py-7 md:px-9 xl:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#b9dcc9] bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.13em] text-[#1a6e4b]"><Leaf size={13}/> Proceso de modernización</span>
            <h1 id="cronovisual-title" className="mt-4 text-[27px] font-extrabold leading-[1.14] tracking-[-.035em] text-[#153a2d] sm:text-[33px] xl:text-[39px]">Modernización y Reorganización del Sector Ambiental</h1>
            <p className="mt-4 text-sm font-semibold text-[#345649]">Decreto Supremo N.° 012-2026-MINAM</p>
            <div className="mt-3 flex items-start gap-3 border-t border-[#d8e9df] pt-3 text-[#153a2d]">
              <CalendarDays size={23} className="mt-1 shrink-0 text-[#23734f]"/>
              <div><p className="text-base font-bold">120 días calendario</p><p className="mt-1 text-sm text-[#476156]">17 de septiembre de 2026 – 15 de enero de 2027</p></div>
            </div>
          </div>
          <div className="relative isolate mx-auto aspect-[1.55] w-full max-w-[580px]" data-testid="modernizacion-fotografias">
            <div className="absolute left-[18%] top-[2%] z-10 aspect-[1.48] w-[68%] rotate-[3deg] overflow-hidden rounded-[3px] border-[5px] border-white bg-white shadow-lg">
              <img src="/modernizacion-paisaje.webp" alt="Bosque y río amazónico" className="absolute left-1/2 top-1/2 w-[119%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[-3deg]" />
            </div>
            <div className="absolute bottom-[4%] left-[1%] z-20 aspect-[1.48] w-[52%] rotate-[-5deg] overflow-hidden rounded-[3px] border-[5px] border-white bg-white shadow-lg">
              <img src="/modernizacion-fauna.webp" alt="Fauna silvestre en el bosque" className="absolute left-1/2 top-1/2 w-[119%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[4deg]" />
            </div>
            <div className="absolute bottom-[1%] right-[1%] z-30 aspect-[1.48] w-[52%] rotate-[4deg] overflow-hidden rounded-[3px] border-[5px] border-white bg-white shadow-lg">
              <img src="/modernizacion-territorio.webp" alt="Reunión de trabajo territorial" className="absolute left-1/2 top-1/2 w-[124%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[3deg]" />
            </div>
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

      <section className="rounded-xl border border-[#d8e9df] bg-white p-5">
        <h2 className="font-bold text-[#153a2d]">Avance del 8 y 9 de diciembre de 2026</h2>
        <p className="mt-2 text-sm text-[#476156]">Dos sesiones de trabajo virtuales de OGPP, SG y GA, de 09:00 a 11:00, para continuar la convergencia de medidas de solución. Realización reportada por el equipo; evidencias internas recibidas.</p>
        <a href="/agenda" className="mt-3 inline-block text-sm font-bold text-[#23734f]">Consultar agenda de reuniones</a>
      </section>
      <section className="rounded-[16px] border border-[#e8d8ac] bg-gradient-to-r from-[#fffbec] to-[#fffefa] p-4 sm:px-6 sm:py-5" data-testid="auditoria-hitos" aria-labelledby="cronovisual-audit-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[.11em] text-[#9a6a1f]">Verificación documental · {auditCutoff}</p>
            <h2 id="cronovisual-audit-title" className="mt-1 text-[17px] font-extrabold text-[#674a22]">Hitos con fechas por conciliar</h2>
            <p className="mt-1 max-w-3xl text-[12px] leading-relaxed text-[#715f46]">
              La presentación de trabajo del 04/12 incorpora una secuencia de referencia distinta de la hoja de ruta anterior.
              Se conservan los estados que no tienen acta nueva: <strong>no se marca un hito como realizado solamente porque su fecha haya pasado</strong>.
            </p>
          </div>
          <a href={processSources.bid.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#eddaa8] bg-white px-3 py-2 text-[11px] font-bold text-[#835b1b] hover:bg-[#fff3d9]">Presentación 04/12 <ExternalLink size={15}/></a>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {timelineExceptions.map(item=>(
            <details key={item.code} className="rounded-xl border border-[#efdfbd] bg-white px-3 py-3">
              <summary className="cursor-pointer text-[11px] font-extrabold text-[#684a24]">
                <span className="mr-2 rounded-md bg-[#fff1d2] px-2 py-1 text-[10px]">{item.code}</span>{item.label}
              </summary>
              <p className="mt-3 text-[11px] leading-relaxed text-[#655743]">{item.finding}</p>
            </details>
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
          <a href="#todos-los-hitos" onClick={resetFiltros} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/30 bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/25">
            <ListChecks size={17}/> Consultar los {hitosHojaRuta.length} hitos <ArrowRight size={15}/>
          </a>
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
            <a href="#todos-los-hitos" onClick={resetFiltros} className="inline-flex items-center gap-1 text-xs font-bold text-[#187a50] hover:underline">Cronograma completo <ChevronRight size={16}/></a>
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

      <section id="todos-los-hitos" className="scroll-mt-24 overflow-hidden rounded-[18px] border border-[#d6e7dd] bg-white shadow-[0_10px_30px_rgba(31,70,54,.055)]" aria-labelledby="cronovisual-catalog-title" data-testid="catalogo-hitos">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#f0faf4] via-[#f9fcfa] to-[#eff6ff] px-5 py-5 sm:px-7">
          <div>
            <div className="mb-1 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#2c7859]">
              <ListChecks size={15}/> Seguimiento completo
            </div>
            <h2 id="cronovisual-catalog-title" className="text-[21px] font-extrabold tracking-[-.025em] text-[#214536] sm:text-[24px]">Los 24 hitos del proceso</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#5c7165]">
              Busca una actividad, filtra por mes o estado y consulta su responsable, descripción y fecha.
            </p>
          </div>
          <div className="rounded-xl border border-[#d0e4d7] bg-white px-4 py-3 text-center">
            <strong className="block text-[24px] font-extrabold leading-none text-[#197653] tabular-nums">{hitosFiltrados.length}<span className="text-sm text-[#7b9286]">/{hitosHojaRuta.length}</span></strong>
            <span className="mt-1 block text-[10px] font-semibold text-[#536f5e]">hitos visibles</span>
          </div>
        </div>

        <div className="space-y-4 border-y border-[#dfebe4] bg-[#fbfdfb] px-4 py-4 sm:px-6" data-testid="filtros-cronograma">
          <div role="group" aria-label="Filtrar hitos por estado" className="flex flex-wrap gap-2">
            {([
              ['todos', 'Todos', hitosHojaRuta.length],
              ['Realizado', 'Realizados', totalRealizados],
              ['En Curso', 'En curso', totalEnCurso],
              ['Pendiente', 'Pendientes', totalPendientes],
            ] as const).map(([value,label,total])=>(
              <button key={value} type="button" data-hito-estado={value} aria-pressed={filtroEstado===value}
                onClick={()=>{setFiltroEstado(value);setHitoCatalogo(null)}}
                className={cn('min-h-10 rounded-lg border px-3.5 py-2 text-[12px] font-bold transition',
                  filtroEstado===value
                    ? 'border-[#197a56] bg-[#197a56] text-white shadow-sm'
                    : 'border-[#d6e7dd] bg-white text-[#496358] hover:border-[#70ac8a] hover:bg-[#f1f8f3]')}
              >{label} <span className="ml-1 tabular-nums opacity-80">({total})</span></button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[200px] flex-1" htmlFor="busqueda-hitos">
              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#628275]"/>
              <span className="sr-only">Buscar hitos por nombre, descripción o responsable</span>
              <input id="busqueda-hitos" data-hito-busqueda type="search" value={busqueda} onChange={e=>{setBusqueda(e.target.value);setHitoCatalogo(null)}}
                placeholder="Buscar hito o responsable..." className="h-11 w-full rounded-lg border border-[#d0e3d6] bg-white py-2 pl-10 pr-3 text-sm text-[#254d39] outline-none transition placeholder:text-[#85988e] focus:border-[#278c63] focus:ring-2 focus:ring-[#d3eadb]"/>
            </label>
            <label className="flex min-w-[190px] flex-1 items-center gap-2 rounded-lg border border-[#d0e3d6] bg-white px-3 text-[#426a54] sm:max-w-[260px]">
              <CalendarDays size={17} className="shrink-0"/>
              <span className="sr-only">Filtrar hitos por mes</span>
              <select data-hito-mes aria-label="Filtrar hitos por mes" value={filtroMes} onChange={e=>{setFiltroMes(e.target.value);setHitoCatalogo(null)}}
                className="h-[42px] min-w-0 flex-1 appearance-none bg-transparent pr-2 text-[12px] font-semibold text-[#38584a] outline-none">
                <option value="todos">Todos los meses</option>
                {mesesDisponibles.map(key=>(
                  <option value={key} key={key}>{nombreMes(key)} ({todosOrdenados.filter(h=>mesKey(h.fecha)===key).length})</option>
                ))}
              </select>
              <ChevronRight size={14} className="rotate-90"/>
            </label>
            {(filtroEstado!=='todos'||filtroMes!=='todos'||busqueda) && (
              <button type="button" onClick={resetFiltros} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#d0e3d6] bg-white px-3 text-xs font-bold text-[#47715b] hover:bg-[#eff7f2]">
                <FilterX size={16}/> Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {hitosFiltrados.length > 0 ? (
          <div className="grid min-w-0 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,.98fr)]">
            <div className="chronovisual-catalog-list max-h-[680px] min-w-0 overflow-y-auto border-b border-[#dfebe4] bg-[#fcfefd] lg:border-b-0 lg:border-r" aria-label="Listado de hitos filtrados">
              {hitosFiltrados.map(h=>(
                <button type="button" key={h.numero} data-hito={h.numero} data-estado={h.tipo} aria-pressed={hitoActivoCatalogo?.numero===h.numero}
                  onClick={()=>setHitoCatalogo(h.numero)}
                  className={cn('chronovisual-catalog-row group flex w-full items-start gap-3 border-b border-[#e6eee9] px-4 py-4 text-left transition last:border-b-0 hover:bg-[#f0f8f3] sm:px-5',
                    hitoActivoCatalogo?.numero===h.numero?'is-selected bg-[#edf7f1]':'')}
                >
                  <span className={cn('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-[12px] font-extrabold tabular-nums',
                    h.tipo==='Realizado'?'border-[#c8e7d3] bg-[#dff4e8] text-[#11774e]':
                    h.tipo==='En Curso'?'border-[#f4dfaf] bg-[#fff1d2] text-[#95600b]':
                    'border-[#d2e1f4] bg-[#eaf2fe] text-[#356dab]')}>
                    {h.tipo==='Realizado'?<Check size={20} strokeWidth={3}/>:String(h.numero).padStart(2,'0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#436959]">{formatDay(h.fecha)}</span>
                      <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold',statusColor(h.tipo))}>{statusLabel(h.tipo)}</span>
                    </span>
                    <span className="block text-[13px] font-extrabold leading-snug text-[#29483b]">{h.titulo}</span>
                    <span className="mt-1 block text-[11px] leading-snug text-[#6b8475]">{h.entidadResponsable}</span>
                  </span>
                  <ChevronRight size={18} className="mt-3 shrink-0 text-[#598670] transition group-hover:translate-x-0.5"/>
                </button>
              ))}
            </div>
            {hitoActivoCatalogo && (
              <article className="min-w-0 bg-white p-5 sm:p-7 lg:sticky lg:top-4 lg:self-start" data-testid="detalle-hito-completo" aria-live="polite">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#eaf6ee] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.1em] text-[#20704f]">Hito {String(hitoActivoCatalogo.numero).padStart(2,'0')}</span>
                  <span className={cn('rounded-full border px-3 py-1 text-[11px] font-bold',statusColor(hitoActivoCatalogo.tipo))}>{statusLabel(hitoActivoCatalogo.tipo)}</span>
                </div>
                <div className="mb-4 flex items-center gap-2 text-[13px] font-semibold text-[#4c7460]"><CalendarDays size={17}/>{prettyDate(hitoActivoCatalogo.fecha)}</div>
                <h3 className="text-[19px] font-extrabold leading-snug tracking-[-.02em] text-[#203e30] sm:text-[22px]">{hitoActivoCatalogo.titulo}</h3>
                <p className="mt-4 text-[13px] leading-[1.75] text-[#50685c]">{hitoActivoCatalogo.descripcion}</p>
                <div className="mt-6 rounded-xl border border-[#d8e8dc] bg-[#f4faf6] p-4">
                  <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.08em] text-[#416f58]"><UsersRound size={17}/> Responsable registrado</div>
                  <p className="text-[13px] font-bold text-[#28523a]">{hitoActivoCatalogo.entidadResponsable}</p>
                </div>
                <p className="mt-5 text-xs leading-relaxed text-[#718477]">Las fechas y estados provienen de registros de seguimiento; un hito pendiente no se considera realizado por el solo transcurso de su fecha.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href="https://drive.google.com/file/d/1qWbKEJP3VikO1zti6DjkCkr2sw2PwmWP/view" target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#14754f] underline-offset-2 hover:underline">Cronograma v3 <ExternalLink size={14}/></a>
                  <a href={driveFile('1EcNQ6CqNCZPwBHqVn9dVEvFX1knW5Wnd')} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#256da5] underline-offset-2 hover:underline">Consultar lineamientos <ExternalLink size={14}/></a>
                </div>
              </article>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center" data-testid="sin-hitos">
            <Search size={28} className="text-[#8ca89a]"/>
            <h3 className="text-[15px] font-bold text-[#3c5d4a]">No hay hitos que coincidan con los filtros</h3>
            <p className="text-xs text-[#667a70]">Prueba otro mes, estado o término de búsqueda.</p>
            <button type="button" onClick={resetFiltros} className="rounded-lg bg-[#197a56] px-4 py-2.5 text-xs font-bold text-white">Mostrar los 24 hitos</button>
          </div>
        )}
        <p className="border-t border-[#e0ebe5] bg-[#fbfdfb] px-5 py-3 text-[11px] leading-relaxed text-[#637b6a] sm:px-7">
          Fuente: seguimiento institucional y cronograma v3. La validación IDP indicada para el 27/11 permanece pendiente de acta; el cronograma v3 plantea una ventana distinta (11–17/12). Los estados no equivalen a avance físico.
        </p>
      </section>
    </div>
  );
}
