export const excludedAporteCodes = new Set(['MINAM-2026-00001','MINAM-2026-00002']);
export type AporteFicha={axis:string;name:string;email:string;region:string;text:string};
export type Count = {label:string; count:number};
export type AportesData = {mode:'automatico'|'no-configurado'|'error'; lastSync:string|null; total:number|null; ejes:Count[]; regiones:Count[]; meses:Count[]; fichas?:AporteFicha[]};
export const emptyAportes=(mode:AportesData['mode']):AportesData=>({mode,lastSync:null,total:null,ejes:[],regiones:[],meses:[]});
const regions=['Amazonas','Áncash','Apurímac','Arequipa','Ayacucho','Cajamarca','Callao','Cusco','Huancavelica','Huánuco','Ica','Junín','La Libertad','Lambayeque','Lima','Loreto','Madre de Dios','Moquegua','Pasco','Piura','Puno','San Martín','Tacna','Tumbes','Ucayali'];
const norm=(s:unknown)=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function counts(values:string[]):Count[]{const m=new Map<string,number>();for(const v of values)m.set(v,(m.get(v)||0)+1);return [...m].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label));}
function suppress(values:Count[]):Count[]{const visible=values.filter(v=>v.count>=5);const other=values.filter(v=>v.count<5).reduce((n,v)=>n+v.count,0);return other>=5?[...visible,{label:'Otros / agrupados',count:other}]:visible;}
export function aggregateAportes(columns:unknown[][],now:string):AportesData{
 const [codes=[],dates=[],departments=[],axes=[]]=columns;
 const seen=new Set<string>();const ejes:string[]=[],regiones:string[]=[],meses:string[]=[];
 for(let i=1;i<codes.length;i++){const code=String(codes[i]??'').trim();if(!code||excludedAporteCodes.has(code.toUpperCase())||seen.has(code))continue;seen.add(code);
 const axis=norm(axes[i]);const match=axis.match(/^(?:eje(?: tematico)?\s*)?(\d{1,2})(?:\s|[.:)\-]|$)/);const n=Number(match?.[1]);ejes.push(n>=1&&n<=11?'Eje '+n:'Sin clasificación');
 regiones.push(regions.find(r=>norm(r)===norm(departments[i]))||'Sin clasificación');
 const d=dates[i];let month='Sin fecha';if(typeof d==='number'&&d>40000&&d<80000)month=new Date(Date.UTC(1899,11,30)+Math.floor(d)*86400000).toISOString().slice(0,7);meses.push(month);
 }
 return {mode:'automatico',lastSync:now,total:seen.size,ejes:suppress(counts(ejes)),regiones:suppress(counts(regiones)),meses:suppress(counts(meses)).sort((a,b)=>a.label.localeCompare(b.label))};
}
