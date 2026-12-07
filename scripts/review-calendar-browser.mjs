import assert from 'node:assert/strict';

const base=process.env.CALENDAR_TEST_ORIGIN||'http://127.0.0.1:3793';
const port=process.env.CALENDAR_DEBUG_PORT||'9327';
const tabs=await(await fetch(`http://127.0.0.1:${port}/json`)).json();
const tab=tabs.find(t=>t.type==='page');
assert(tab,'No hay pestaña de Chrome CDP');
const socket=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(resolve=>socket.onopen=resolve);
let index=0,passed=0,failed=0;
const tasks=new Map(),exceptions=[];
socket.onmessage=e=>{
  const msg=JSON.parse(e.data);
  if(msg.id){const handler=tasks.get(msg.id);tasks.delete(msg.id);handler?.(msg)}
  else if(msg.method==='Runtime.exceptionThrown')exceptions.push(msg.params.exceptionDetails?.text);
};
const call=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++index;tasks.set(id,r=>r.error?reject(new Error(r.error.message)):resolve(r.result));
  socket.send(JSON.stringify({id,method,params}));
});
const js=async expression=>{
  const response=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(response.exceptionDetails)throw new Error(response.exceptionDetails.text);
  return response.result.value;
};
const sleep=n=>new Promise(resolve=>setTimeout(resolve,n));
const go=async path=>{
  await call('Page.navigate',{url:base+path});
  for(let i=0;i<45;i++){await sleep(150);if(await js('document.readyState==="complete"&&document.querySelector("main")!=null'))break}
  await sleep(220);
};
const click=selector=>js(`document.querySelector(${JSON.stringify(selector)}).click()`);
const count=selector=>js(`document.querySelectorAll(${JSON.stringify(selector)}).length`);
const test=async(name,fn)=>{try{await fn();passed++;console.log('PASS',name)}catch(error){failed++;console.log('FAIL',name,error.message)}};

await call('Page.enable');await call('Runtime.enable');
await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
await go('/agenda');
await test('Datos de lectura y aviso explícito de instantánea',async()=>{
  assert.equal(await count('[data-testid="minam-agenda"]'),1);
  assert(await js('document.querySelector("main").textContent.includes("58")'));
  assert(await js('document.querySelector("main").textContent.includes("21")'));
  assert(await js('document.querySelector("main").textContent.includes("Lectura documental guardada")'));
  assert(await js('document.querySelector("main").textContent.includes("actualización automática")'));
  assert.equal(await count('[data-agenda-event]'),58);
});
await test('Tres meses históricos y datos sin duplicar',async()=>{
  assert.equal(await count('.ca-month'),3);
  assert.equal(await count('.ca-chart-legend button'),4);
  assert.equal(await count('[data-agenda-category="Cooperación"]'),22);
  assert.equal(await count('[data-agenda-category="Espacios de diálogo"]'),10);
});
await test('Pestañas de fechas incluyen todas las pasadas, no solo próximas',async()=>{
  await click('[data-agenda-period="historicos"]');await sleep(70);
  assert.equal(await count('[data-agenda-event]'),54);
  await click('[data-agenda-period="proximos"]');await sleep(70);
  assert.equal(await count('[data-agenda-event]'),4);
  await click('[data-agenda-period="todos"]');await sleep(70);
  assert.equal(await count('[data-agenda-event]'),58);
});
await test('Filtros por tipo, organismo, mes y búsqueda',async()=>{
  await click('.ca-chart-legend button');await sleep(70);
  assert.equal(await count('[data-agenda-event]'),22);
  await click('.ca-clear');await sleep(70);
  await js("(()=>{const el=document.querySelector('[data-agenda-month]');el.value='2026-10';el.dispatchEvent(new Event('change',{bubbles:true}))})()");await sleep(80);
  assert.equal(await count('[data-agenda-event]'),8);
  await click('.ca-clear');await sleep(50);
  await js("(()=>{const el=document.querySelector('[data-agenda-query]');const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;setter.call(el,'banco mundial');el.dispatchEvent(new Event('input',{bubbles:true}))})()");await sleep(70);
  assert(await count('[data-agenda-event]')>0);
  await click('.ca-clear');await sleep(50);
  assert.equal(await count('[data-agenda-event]'),58);
});
await test('Detalle, dos fuentes y divergencia de horario UE',async()=>{
  const eu=await js('([...document.querySelectorAll("[data-agenda-event]")].find(x=>x.textContent.includes("MESA 3 - REUNIÓN PRESENCIAL SALA SG CON COOPERANTE UE"))?.getAttribute("data-agenda-event"))');
  assert(eu,'Falta reunión UE del 02/12');
  await click(`[data-agenda-event="${eu}"] .ca-item-toggle`);await sleep(70);
  assert(await js(`document.querySelector('[data-agenda-event="${eu}"] .ca-item-details').textContent.includes("horas de término diferentes")`));
  assert(await js(`(()=>{const t=document.querySelector('[data-agenda-event="${eu}"] .ca-item-details').textContent;return t.includes('Calendario OGPP')&&t.includes('Calendario Reforma')})()`));
  await click(`[data-agenda-event="${eu}"] .ca-item-toggle`);
});
await test('Enlaces a la agenda desde módulos y reportería',async()=>{
  for(const path of ['/cronograma','/sesiones','/reuniones-cooperantes','/espacios-dialogo']){
    await go(path);
    assert(await count('a[href="/agenda"]')>0||await count('a[href^="/agenda?"]')>0,'Falta acceso agenda desde '+path);
  }
  await go('/reporteria');
  await click('[data-report-tab="cooperacion"]');await sleep(70);
  assert.equal(await count('a[href^="/agenda?"]'),1);
});
await test('Cooperantes comparte la agenda sin otras categorías',async()=>{
  await go('/reuniones-cooperantes');
  assert.equal(await count('[data-agenda-event]'),22);
  assert.equal(await count('[data-agenda-category="Cooperación"]'),22);
  assert.equal(await count('.ca-top-back'),0);
  await go('/agenda');
  assert.equal(await count('a[href="/agenda"][aria-current="page"]'),1);
});
await test('Diseño móvil sin desbordamiento en resultados históricos',async()=>{
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await go('/agenda');
  assert.equal(await count('[data-agenda-event]'),58);
  assert(await js('document.documentElement.scrollWidth - innerWidth <= 1'),'Desbordamiento horizontal');
  await click('[data-agenda-period="historicos"]');await sleep(80);
  assert.equal(await count('[data-agenda-event]'),54);
  assert(await js('document.documentElement.scrollWidth - innerWidth <= 1'));
  await call('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
});
await test('Sin excepciones JavaScript de ejecución',async()=>{
  assert.deepEqual(exceptions,[]);
});
socket.close();
console.log('RESULT',passed,'PASS',failed,'FAIL');
if(failed)process.exitCode=1;
