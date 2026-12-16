import 'server-only';
import {unstable_cache} from 'next/cache';
import {aggregateAportes,emptyAportes} from './aportes';
const load=unstable_cache(async()=>{
 const {GOOGLE_SHEETS_CLIENT_ID:client_id,GOOGLE_SHEETS_CLIENT_SECRET:client_secret,GOOGLE_SHEETS_REFRESH_TOKEN:refresh_token,GOOGLE_SHEETS_ID:id,GOOGLE_SHEETS_TAB:tab}=process.env;
 if(!client_id||!client_secret||!refresh_token||!id||!tab)return emptyAportes('no-configurado');
 const token=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id,client_secret,refresh_token,grant_type:'refresh_token'}),cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!token.ok)throw new Error('Sheets OAuth HTTP '+token.status);
 const {access_token}=await token.json();if(!access_token)throw new Error('Sheets token missing');
 const q=new URLSearchParams({majorDimension:'COLUMNS',valueRenderOption:'UNFORMATTED_VALUE'});
 for(const col of ['A','B','J','N'])q.append('ranges',"'"+tab.replaceAll("'","''")+"'!"+col+"1:"+col);
 const res=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(id)+'/values:batchGet?'+q,{headers:{Authorization:'Bearer '+access_token},cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw new Error('Sheets API HTTP '+res.status);
 const data=await res.json();const cols=data.valueRanges?.map((r:{values?:unknown[][]})=>r.values?.[0]||[]);
 if(!cols||cols.length!==4||!['Código de registro','Fecha de registro','Departamento','Eje temático'].every((h,i)=>cols[i][0]===h))throw new Error('Sheets header mismatch');
 const result=aggregateAportes(cols,new Date().toISOString());
 return result;
},['minam-aportes-v4-aggregate-only'],{revalidate:300});
export async function getAportes(){try{return await load();}catch(e){console.error('Aportes sync:',e instanceof Error?e.message:'unknown');return emptyAportes('error');}}
