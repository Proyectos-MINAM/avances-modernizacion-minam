'use client';

import type { ReactNode } from 'react';
import {
  ArrowUpRight, BadgeCheck, BookOpen, CalendarCheck, CalendarDays,
  CheckCheck, Compass, FileArchive, FileCheck2, FilePenLine,
  GitFork, Handshake, Layers3, Leaf, MessageCircle, ShieldCheck, UsersRound,
} from 'lucide-react';
import {
  arbolesProblemasReal, correspondenciaCooperantesMesas, espaciosDialogoReales,
  perfilesCooperantes, reunionesCooperantesReales, sesionesReales,
} from '@/data/minam-real';
import { auditCutoff, processSources } from '@/data/process-audit';

type Accent = 'forest' | 'blue' | 'violet' | 'amber' | 'teal';
type SectionSpec = {
  eyebrow: string;
  accent: Accent;
  source: string;
  date: string;
  sourceUrl?: string;
  note: string;
  visualTag: string;
  icon: typeof Leaf;
};

const sectionSpec: Record<string, SectionSpec> = {
  'ayuda-memoria': {
    eyebrow:'Memoria institucional',accent:'blue',icon:BookOpen,
    source:'Ayuda Memoria institucional',date:'23/11/2026',
    note:'Documento histórico: no representa automáticamente los avances posteriores a su fecha de corte.',
    visualTag:'Antecedentes y decisiones',
  },
  mesas: {
    eyebrow:'Gobernanza técnica',accent:'forest',icon:Layers3,
    source:'Integrantes, cooperantes y estado · actualización BID',date:'04/12/2026',
    sourceUrl:processSources.bid.url,
    note:'Las 11 temáticas siguen referenciadas en la presentación del 04/12; los avances individuales proceden de documentos anteriores.',
    visualTag:'11 ejes de transformación',
  },
  sesiones: {
    eyebrow:'Actividad de las mesas',accent:'blue',icon:CalendarCheck,
    source:'Informe parcial de los primeros 70 días',date:'17/11/2026',
    note:'Las 57 sesiones corresponden al informe parcial, no a una cuenta verificada en tiempo real.',
    visualTag:'Actividad institucional',
  },
  'arboles-problemas': {
    eyebrow:'Diagnóstico sectorial',accent:'violet',icon:GitFork,
    source:'Árboles y actas · presentación de trabajo BID',date:'04/12/2026',
    sourceUrl:processSources.bid.url,
    note:'La fuente más reciente mantiene 12 árboles; la fecha exacta de aprobación (16/10 vs. al 17/10) requiere acta.',
    visualTag:'Problemas, causas y efectos',
  },
  diagnosticos: {
    eyebrow:'Diagnóstico y evidencia',accent:'teal',icon:FileCheck2,
    source:'Diagnósticos con acta y seguimiento de mesas',date:'04/12/2026',
    sourceUrl:processSources.bid.url,
    note:'Se mantienen los 12 diagnósticos documentados. No se encontraron nuevas aprobaciones que alteren su estado.',
    visualTag:'Evidencia para decidir',
  },
  'cuadro-correspondencia': {
    eyebrow:'Articulación internacional',accent:'blue',icon:Compass,
    source:'Asignaciones de cooperantes / agenda',date:'27/11/2026',
    sourceUrl:processSources.agenda.url,
    note:'13 vínculos organismo–mesa; una reunión adicional no equivale a reasignación oficial.',
    visualTag:'Red de apoyo por mesa',
  },
  cooperantes: {
    eyebrow:'Alianzas y asistencia técnica',accent:'teal',icon:Handshake,
    source:'Directorio documental de cooperantes',date:'21/11/2026',
    note:'Los perfiles BID se ocultan por instrucción de SG; sus reuniones siguen en el registro.',
    visualTag:'Expertos por organismo',
  },
  'reuniones-cooperantes': {
    eyebrow:'Seguimiento de la cooperación',accent:'amber',icon:CalendarDays,
    source:'Agenda de reforma y coordinación con cooperantes',date:'27/11/2026',
    sourceUrl:processSources.agenda.url,
    note:'Revisado el 04/12: las sesiones previstas para el 01–04/12 siguen sin acreditación de ejecución.',
    visualTag:'Reuniones, acuerdos y pendientes',
  },
  'espacios-dialogo': {
    eyebrow:'Participación multiactor',accent:'violet',icon:MessageCircle,
    source:'Consolidado de diálogo / agenda / presentación para pueblos indígenas',date:'04/12/2026',
    sourceUrl:processSources.pueblos.url,
    note:'Siete encuentros confirmados y 89 participaciones reportadas; la convocatoria indígena del 04/12 requiere acta.',
    visualTag:'Escuchar para reformar',
  },
  gobernanza: {
    eyebrow:'Transparencia documental',accent:'blue',icon:FileArchive,
    source:'Agenda de eventos, cronograma v3 y expedientes',date:'27/11/2026',
    sourceUrl:processSources.agenda.url,
    note:'Catálogo de referencias, no certificación de que cada versión se encuentre aprobada y vigente.',
    visualTag:'Normativa y trazabilidad',
  },
  actualizar: {
    eyebrow:'Gestión de avances',accent:'amber',icon:FilePenLine,
    source:'Formulario de la plataforma',date:'04/12/2026',
    note:'Formulario de demostración: no tiene persistencia institucional. La edición efectiva requiere un backend autorizado.',
    visualTag:'Datos con responsabilidad',
  },
};

export function SectionVisualHeading({
  section,title,subtitle,action,
}:{
  section:string;title:string;subtitle?:string;action?:ReactNode;
}) {
  const spec=sectionSpec[section] ?? sectionSpec.mesas;
  const Icon=spec.icon;
  return (
    <section className={`minam-story minam-story--${spec.accent}`} data-section-story={section} aria-labelledby={`section-title-${section}`}>
      <div className="minam-story-bg" aria-hidden="true">
        <svg viewBox="0 0 510 280" preserveAspectRatio="xMidYMid slice" role="presentation">
          <circle cx="395" cy="59" r="76" fill="currentColor" opacity=".13"/>
          <path d="M-20 225 L96 83 L177 153 L255 45 L364 174 L447 92 L535 213 V300 H-20Z" fill="currentColor" opacity=".14"/>
          <path d="M-20 240 L129 136 L214 205 L301 97 L428 203 L510 136 V300 H-20Z" fill="currentColor" opacity=".13"/>
          <path d="M-20 260 C115 192 208 259 301 218 C379 183 447 204 530 185 V310 H-20Z" fill="currentColor" opacity=".14"/>
          {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${230+i*36},${229+(i%3)*5})`} fill="currentColor" opacity=".3">
            <path d="M0 0L12-30L24 0H0ZM4-13L12-40L20-13H4Z"/><path d="M12 0V9" stroke="currentColor" strokeWidth="3"/>
          </g>)}
        </svg>
      </div>
      <div className="minam-story-body">
        <div className="minam-story-eyebrow"><span className="minam-story-eyeicon"><Icon size={16}/></span> {spec.eyebrow}</div>
        <h1 id={`section-title-${section}`} className="minam-story-title">{title}</h1>
        {subtitle && <p className="minam-story-subtitle">{subtitle}</p>}
        <div className="minam-story-metadata">
          <span className="minam-story-stamp"><BadgeCheck size={15}/> Corte documental: {spec.date}</span>
          <span className="minam-story-stamp"><ShieldCheck size={15}/> Revisión de fuentes: {auditCutoff}</span>
          {spec.sourceUrl && <a className="minam-story-link" href={spec.sourceUrl} target="_blank" rel="noopener noreferrer">
            Consultar respaldo <ArrowUpRight size={14}/>
          </a>}
        </div>
        <p className="mt-2 text-[10.5px] leading-snug text-[#668074]">Fuente principal: {spec.source}</p>
      </div>
      <div className="minam-story-aside">
        <div className="minam-story-aside-icon"><Icon size={29} strokeWidth={1.8}/></div>
        <p className="minam-story-tag">{spec.visualTag}</p>
        <p className="minam-story-note">{spec.note}</p>
        {action && <div className="minam-story-action">{action}</div>}
      </div>
    </section>
  );
}

type BarItem = {label:string,count:number,color:string};
const landscapeConfigs: Record<string,{title:string;description:string;items:BarItem[]}> = {
  sesiones:{
    title:'Distribución de registros consultables',
    description:'Desglose de las fichas presentes en el sistema. No equivale a las 57 sesiones totales del informe parcial.',
    items:[
      {label:'Sesiones de mesa',count:sesionesReales.filter(s=>s.tipo==='Sesión de Mesa').length,color:'#249465'},
      {label:'Sesiones con Ministro',count:sesionesReales.filter(s=>s.tipo==='Sesión con Ministro').length,color:'#387dbd'},
      {label:'Validación IDP',count:sesionesReales.filter(s=>s.tipo==='Validación IDP').length,color:'#9673cc'},
      {label:'Coordinación cooperante',count:sesionesReales.filter(s=>s.tipo==='Coordinación Cooperante').length,color:'#d7a34d'},
    ],
  },
  'cuadro-correspondencia': {
    title:'Mapa de articulación por organismo',
    description:'Cada segmento representa un vínculo de apoyo declarado para una mesa. No equivale al número de cooperantes distintos.',
    items:['Banco Mundial','BID','Unión Europea','GIZ','SERVIR'].map((label,i)=>({
      label,count:correspondenciaCooperantesMesas.filter(x=>x.organismoCooperante===label).length,
      color:['#2e77c0','#29a486','#b682c5','#e3a33c','#7a8b9c'][i],
    })),
  },
  'reuniones-cooperantes': {
    title:'Estado documental de las reuniones',
    description:'Las sesiones del 01–04/12 cuya realización no está acreditada figuran «Por confirmar».',
    items:[
      {label:'Realizadas',count:reunionesCooperantesReales.filter(x=>x.estado==='Realizada').length,color:'#26865e'},
      {label:'Por confirmar',count:reunionesCooperantesReales.filter(x=>x.estado==='Por confirmar').length,color:'#e1a63e'},
      {label:'Programadas',count:reunionesCooperantesReales.filter(x=>x.estado==='Programada'||x.estado==='Confirmada / Programada').length,color:'#6c95c7'},
    ],
  },
  'espacios-dialogo': {
    title:'Participación: realización y próximos encuentros',
    description:'89 participaciones reportadas en siete sesiones realizadas; no implica 89 personas únicas.',
    items:[
      {label:'Realizados',count:espaciosDialogoReales.filter(x=>x.estado==='Realizado').length,color:'#269769'},
      {label:'Por confirmar',count:espaciosDialogoReales.filter(x=>x.estado==='Por confirmar').length,color:'#e1a63e'},
      {label:'Programados',count:espaciosDialogoReales.filter(x=>x.estado==='Programado').length,color:'#668fce'},
    ],
  },
  cooperantes: {
    title:'Perfiles disponibles por organismo',
    description:'El directorio omite los perfiles del BID por instrucción expresa; los acuerdos y reuniones permanecen en sus apartados.',
    items:['Banco Mundial','Unión Europea','GIZ','SERVIR'].map((label,i)=>({
      label,count:perfilesCooperantes.filter(x=>x.organismo===label).length,
      color:['#2977bd','#b58bca','#24a58a','#7896ab'][i],
    })),
  },
  'arboles-problemas': {
    title:'Diagnóstico estructurado',
    description:'Los 12 árboles registrados corresponden a las 11 mesas. La vinculación de evidencia a cada causa debe validarse individualmente.',
    items:[
      {label:'Árboles con ficha',count:arbolesProblemasReal.length,color:'#3a86bd'},
      {label:'Mesas con doble árbol',count:1,color:'#b995ca'},
    ],
  },
};

export function SectionVisualLandscape({section}:{section:string}) {
  const cfg=landscapeConfigs[section];
  if(!cfg) return null;
  const total=cfg.items.reduce((n,x)=>n+x.count,0);
  return <section className="minam-landscape" data-section-landscape={section} aria-label={cfg.title}>
    <div className="minam-landscape-head">
      <div>
        <span className="minam-landscape-eyebrow"><CheckCheck size={15}/> Lectura rápida</span>
        <h2 className="minam-landscape-title">{cfg.title}</h2>
        <p className="minam-landscape-caption">{cfg.description}</p>
      </div>
      <div className="minam-landscape-total"><strong>{total}</strong><span>registros representados</span></div>
    </div>
    <div className="minam-landscape-bar" role="img" aria-label={cfg.items.map(x=>`${x.label}: ${x.count}`).join('; ')}>
      {cfg.items.filter(x=>x.count>0).map(x=><span key={x.label} style={{width:`${x.count/total*100}%`,background:x.color}}/>)}
    </div>
    <div className="minam-landscape-key">
      {cfg.items.map(x=><span key={x.label} className="minam-landscape-keyitem">
        <i aria-hidden="true" style={{background:x.color}}/><span>{x.label}</span><strong className="tabular-nums">{x.count}</strong>
      </span>)}
    </div>
  </section>;
}
