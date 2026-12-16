import assert from 'node:assert/strict';
const base=process.env.PRODUCT_TEST_ORIGIN||'http://127.0.0.1:3793';
const tab=(await(await fetch('http://127.0.0.1:9317/json')).json()).find(t=>t.type==='page');
const ws=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r=>ws.onopen=r);
let id=0,passed=0,failed=0;
const pending=new Map(),exceptions=[],httpErrors=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id)}
else if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text);
else if(m.method==='Network.responseReceived'&&m.params.response.status>=400&&m.params.response.url.startsWith(base))httpErrors.push(m.params.response.url)};
const call=(method,params={})=>new Promise((res,rej)=>{pending.set(++id,m=>m.error?rej(Error(m.error.message)):res(m.result));ws.send(JSON.stringify({id,method,params}))});
const js=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
const sleep=n=>new Promise(r=>setTimeout(r,n));
const go=async p=>{await call('Page.navigate',{url:base+p});for(let i=0;i<50;i++){await sleep(100);if(await js('document.readyState==="complete" && location.pathname==='+JSON.stringify(p)+' && !!document.querySelector("main")'))break}await sleep(300)};
const click=async s=>{await js('document.querySelector('+JSON.stringify(s)+').click()');await sleep(120)};
const count=s=>js('document.querySelectorAll('+JSON.stringify(s)+').length');
const test=async(name,f)=>{try{await f();passed++;console.log('PASS',name)}catch(e){failed++;console.log('FAIL',name,e.message)}};
const routes=['/','/cronograma','/ayuda-memoria','/mesas','/sesiones','/arboles-problemas','/diagnosticos','/cuadro-correspondencia','/cooperantes','/reuniones-cooperantes','/espacios-dialogo','/gobernanza','/resumen','/acuerdos','/propuestas','/agenda','/reporteria'];
const viewport=(width,height,mobile)=>call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
await viewport(1440,900,false);
const agenda=await(await fetch(base+'/api/agenda')).json();
await test('Agenda: identificadores únicos y dos sesiones técnicas realizadas',async()=>{
 assert.equal(new Set(agenda.events.map(e=>e.key)).size,agenda.events.length);
 assert.equal(agenda.events.filter(e=>e.documented&&e.category==='Mesas técnicas').length,2);
});
for(const p of routes)await test('Escritorio '+p,async()=>{
 assert.equal((await fetch(base+p)).status,200);await go(p);
 assert(await js('document.querySelector("main").innerText.trim().length>30'));
 assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow');
 assert.equal(await count('.ca-alert,.er-scope-note,[data-testid=auditoria-hitos],.er-warning-list'),0);
});
await test('Cronograma: cifra consolidada e imágenes cargadas',async()=>{
 await go('/cronograma');
 assert(await js('document.querySelector("main").innerText.includes("59")'));
 assert.equal(await count('[data-testid=modernizacion-fotografias] img'),3);
 assert(await js('[...document.querySelectorAll("[data-testid=modernizacion-fotografias] img")].every(i=>i.complete&&i.naturalWidth>0)'));
});
await test('Sesiones: 59 totales, 48 técnicas, dos registros y filtro transversal',async()=>{
 await go('/sesiones');
 assert(await js('document.querySelector("main").innerText.includes("59")&&document.querySelector("main").innerText.includes("48")'));
 assert.equal(await js('[...document.querySelectorAll("tr")].filter(r=>/convergencia de medidas/i.test(r.innerText)).length'),2);
 await js('(()=>{const s=[...document.querySelectorAll("select")].find(s=>[...s.options].some(o=>o.text.includes("transversales")));s.value="0";s.dispatchEvent(new Event("change",{bubbles:true}))})()');await sleep(150);
 assert.equal(await js('[...document.querySelectorAll("tr")].filter(r=>/convergencia de medidas/i.test(r.innerText)).length'),2);
});
await test('Agenda: cantidad API/UI, búsqueda y detalle de las dos sesiones',async()=>{
 await go('/agenda');assert.equal(await count('[data-agenda-event]'),agenda.events.length);
 await js('(()=>{const x=document.querySelector("[data-agenda-query]");Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(x,"convergencia");x.dispatchEvent(new Event("input",{bubbles:true}))})()');await sleep(150);
 assert.equal(await count('[data-agenda-event^=documented-convergencia]'),2);
 await click('[data-agenda-event^=documented-convergencia] .ca-item-toggle');assert.equal(await count('.ca-item-details'),1);
});
await test('Cooperación: filtro exclusivo y mismo conjunto de agenda',async()=>{
 await go('/reuniones-cooperantes');assert.equal(await count('[data-agenda-event]'),agenda.events.filter(e=>e.category==='Cooperación').length);
 assert.equal(await count('[data-agenda-event^=documented-convergencia]'),0);
});
await test('Iquitos: cuatro espacios en agenda y fichas, sin galería ni asistencia ficticia',async()=>{
 await go('/agenda');
 assert.equal(await count('[data-agenda-event^=dialogo-iquitos]'),4);
 await go('/espacios-dialogo');
 const n=await js('[...document.querySelectorAll(".dialogue-entry")].filter(e=>e.innerText.includes("Iquitos")).length');
 assert.equal(n,4);
 assert.equal(await count('[data-dialogue-gallery="ED-14"],[data-dialogue-gallery="ED-15"]'),0);
 await js('[...document.querySelectorAll(".dialogue-entry")].filter(e=>e.innerText.includes("Iquitos")).forEach(e=>e.querySelector("details").open=true)');
 assert(await js('document.querySelector("main").innerText.includes("Sede IIAP, Iquitos")'));
 assert(await js('["08:30–09:30","10:00–12:00","15:00–16:00","16:30–17:30"].every(h=>document.querySelector("main").innerText.includes(h))'));
});
await test('Reportería: cinco láminas, detalles y modo impresión',async()=>{
 await go('/reporteria');assert(await js('document.querySelector("[data-testid=executive-overview]").innerText.includes("59")'));await click('[data-report-mode=presentacion]');
 for(const tab of ['mesas','participacion','cooperacion','decisiones']){await click('[data-report-tab='+tab+']');assert(await js('getComputedStyle(document.querySelector("[data-report-page='+tab+']")).display!=="none"'))}
 await click('[data-report-tab=participacion]');assert.equal(await count('[data-testid=citizen-summary]'),1);assert.equal(await count('[data-citizen-axis]'),5);assert.equal(await count('[data-testid=aportes-en-participacion]'),0);await click('[data-report-tab=decisiones]');
 await click('[data-report-open-hito="20"]');assert.equal(await count('[data-testid=report-detail-drawer]'),1);await click('.er-dr-close');
 await click('[data-report-mode=informe]');await click('[data-report-tab=panorama]');assert.equal(await count('[data-testid=executive-overview]'),1);
 await call('Emulation.setEmulatedMedia',{media:'print'});assert.equal(await js('[...document.querySelectorAll("[data-report-page]")].filter(e=>getComputedStyle(e).display!=="none").length'),5);
 await call('Emulation.setEmulatedMedia',{media:'screen'});
});
await viewport(390,844,true);
for(const p of routes)await test('Móvil '+p,async()=>{await go(p);assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow');});
await test('Sin errores JavaScript ni HTTP locales',async()=>{assert.deepEqual(exceptions,[]);assert.deepEqual(httpErrors.filter(u=>!u.endsWith('favicon.ico')),[])});
ws.close();console.log('RESULT',passed,'PASS',failed,'FAIL');if(failed)process.exitCode=1;
