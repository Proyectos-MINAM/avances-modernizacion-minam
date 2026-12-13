import assert from 'node:assert/strict';
import snapshot from '../src/data/calendar-snapshot.json' with {type:'json'};
import {iquitosAgenda,iquitosDialogues,includeIquitosDialogues} from '../src/data/iquitos-dialogues.ts';
import {ueDec14Records,includeUeDec14,conapDialogue} from '../src/data/ue-dec14.ts';
import {
  parseReformaCalendarId,normalizeMeetings,meetingState,isRelevantMeeting,organizationOf,categoryOf,mesaOf,
} from '../src/lib/calendar-meetings.ts';

let tests=0;
const check=(name,fn)=>{fn();tests++;console.log('PASS',name)};
const raw=snapshot.events;
const meetings=normalizeMeetings(raw);
const cutoff=new Date('2026-12-07T00:05:00-05:00');
check('UE 14/12: dos ejes, sin duplicar Eje 3, cruce de diálogo identificado',()=>{
  const result=includeUeDec14(meetings);
  assert.equal(result.length,meetings.length+3);
  assert.equal(includeUeDec14(result).length,result.length);
  assert.equal(ueDec14Records.filter(r=>r.estado==='Programada').length,3);
  assert.equal(conapDialogue.facilitacion,'Sorobabel (GIZ)');
  assert.equal(conapDialogue.modalidad,'Virtual');
  assert.equal(conapDialogue.estado,'Programado');
  assert.equal(conapDialogue.asistentesReportados,undefined);
  assert.equal(result.filter(e=>e.title.includes('CONAP')).length,1);
  assert.equal(result.filter(e=>e.title.includes('Sala MINAM')&&e.start.startsWith('2026-12-14')).length,0);
  const monday=result.filter(e=>e.start.startsWith('2026-12-14'));
  assert.equal(monday.length,5);
  const bid=monday.find(e=>e.key==='bid-20261214-1700');
  assert(bid&&bid.endUnspecified&&bid.calendarStatus==='tentative');
  assert.equal(monday.find(e=>e.key==='giz-sm-20261214-1100').organization,'GIZ');
  const e3=monday.find(e=>e.mesa===3),e9=monday.find(e=>e.mesa===9);
  assert(e3&&e9);
  assert.equal(monday.filter(e=>e.key!==e3.key&&Date.parse(e.start)<Date.parse(e3.end)&&Date.parse(e.end)>Date.parse(e3.start)).length,1);
  assert.equal(monday.filter(e=>e.key!==e9.key&&Date.parse(e.start)<Date.parse(e9.end)&&Date.parse(e.end)>Date.parse(e9.start)).length,0);
});

check('Programación definitiva 14–16: diez actividades, una tentativa',()=>{
  const extra={...meetings[0],key:'extra',start:'2026-12-16T12:00:00-05:00',end:'2026-12-16T13:00:00-05:00'};
  const result=includeUeDec14(includeIquitosDialogues([...meetings,extra]));
  const days=result.filter(e=>['2026-12-14','2026-12-15','2026-12-16'].includes(e.start.slice(0,10)));
  assert.equal(days.length,10);
  assert.equal(days.filter(e=>e.category==='Cooperación').length,4);
  assert.equal(days.filter(e=>e.category==='Espacios de diálogo').length,6);
  assert.equal(days.filter(e=>e.calendarStatus==='confirmed').length,9);
  assert.equal(days.filter(e=>e.calendarStatus==='tentative').length,1);
  assert(!days.some(e=>e.key==='extra'||e.title.includes('Poder Ejecutivo')));
});

check('Iquitos: cuatro encuentros programados, sin duplicados ni asistencia inventada',()=>{
  const combined=includeIquitosDialogues(meetings);
  assert.equal(combined.length,meetings.length+4);
  assert.equal(includeIquitosDialogues(combined).length,combined.length);
  assert.equal(iquitosDialogues.length,4);
  for(const d of iquitosDialogues){
    assert.equal(d.estado,'Programado');
    assert.equal(d.asistentesReportados,undefined);
    assert.equal(d.lugar,'Sede IIAP, Iquitos');
  }
  for(const e of iquitosAgenda){
    assert.equal(e.category,'Espacios de diálogo');
    assert.equal(meetingState(e,new Date('2026-12-11T10:00:00-05:00')),'Programada');
    assert.equal(meetingState(e,new Date('2026-12-17T10:00:00-05:00')),'Finalizada en agenda');
    assert.equal(Date.parse(e.end)-Date.parse(e.start),e.key.endsWith('ed-14')?7200000:3600000);
  }
});

check('79 registros de dos fuentes y 58 actividades únicas',()=>{
  assert.equal(raw.length,79);
  assert.equal(meetings.length,58);
  assert.equal(meetings.filter(x=>x.sources.length===2).length,21);
});
check('Historial desde octubre y reuniones futuras en diciembre',()=>{
  const months=Object.fromEntries(['2026-10','2026-11','2026-12'].map(m=>[m,meetings.filter(x=>x.start.startsWith(m)).length]));
  assert.deepEqual(months,{'2026-10':8,'2026-11':40,'2026-12':10});
  assert.equal(meetings.filter(x=>meetingState(x,cutoff)==='Finalizada en agenda').length,54);
  assert.equal(meetings.filter(x=>meetingState(x,cutoff)==='Programada').length,4);
});
check('No se infiere estado realizada ni se importa una reserva de sala',()=>{
  assert(!meetings.some(e=>e.title.toLowerCase().includes('sala ogpp') && !e.title.toLowerCase().includes('reunión')));
  assert(!meetings.some(e=>meetingState(e,cutoff)==='Realizada'));
  assert(!isRelevantMeeting({summary:'Modernización y Reorganización Sala OGPP',start:'2026-12-07T09:00:00-05:00',end:'2026-12-07T13:00:00-05:00',source:'ogpp'}));
});
check('Privacidad y omisión de datos identificables',()=>{
  assert(!isRelevantMeeting({summary:'Reunión BID secreta',start:raw[0].start,end:raw[0].end,visibility:'private',source:'reforma'}));
  assert(meetings.every(e=>!e.title.includes('@')&&!e.title.includes('https://')));
  assert(meetings.every(e=>!('location' in e)&&!('attendees' in e)&&!('hangout_link' in e)&&!('description' in e)));
});
check('Clasificación de cooperantes y mesas',()=>{
  assert.equal(organizationOf('SM- Unión Europea modernización Eje 3'),'Unión Europea');
  assert.equal(mesaOf('Seguimiento técnico Mesa 10'),10);
  assert.equal(categoryOf('Espacio de diálogo con actores juveniles'),'Espacios de diálogo');
  assert.equal(categoryOf('MESA 3 - REUNIÓN CON COOPERANTE UE'),'Cooperación');
  assert.equal(meetings.filter(x=>x.category==='Cooperación').length,22);
});
check('Se detecta un conflicto de hora final UE Mesa 3 y se unifica la reunión BM con SM',()=>{
  const ue=meetings.filter(e=>e.start.startsWith('2026-12-02T17:00')&&e.organization==='Unión Europea');
  assert.equal(ue.length,1);
  assert.equal(ue[0].timeConflict,true);
  const bm=meetings.filter(e=>e.start.startsWith('2026-12-07T15:00')&&e.organization==='Banco Mundial');
  assert.equal(bm.length,1);
  assert.equal(bm[0].sources.length,2);
});
check('Tentativa, cancelación y próxima cita no cuentan como realizadas',()=>{
  const base=meetings[0];
  assert.equal(meetingState({...base,calendarStatus:'tentative'},cutoff),'Por confirmar');
  assert.equal(meetingState({...base,calendarStatus:'cancelled'},cutoff),'Cancelada');
  assert.equal(meetingState({...base,start:'2026-12-20T10:00:00-05:00',end:'2026-12-20T11:00:00-05:00',calendarStatus:'confirmed'},cutoff),'Programada');
});
check('Fuente única explícita Reforma',()=>{
  assert.equal(parseReformaCalendarId(' reforma@example.invalid '),'reforma@example.invalid');
  for(const value of ['', 'primary','a,b','a a']) assert.throws(()=>parseReformaCalendarId(value));
});
console.log('RESULT',tests,'test suites PASS');
