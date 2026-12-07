import assert from 'node:assert/strict';
import fs from 'node:fs';

const origin=process.env.REPORT_TEST_ORIGIN??'http://127.0.0.1:3793';
const debugPort=process.env.REPORT_DEBUG_PORT??'9327';
const tab=(await(await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find(t=>t.type==='page');
assert(tab,'No hay una pestaña CDP disponible');
const ws=new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(resolve=>ws.onopen=resolve);
let seq=0,passed=0,failed=0;
const queue=new Map(),exceptions=[],httpErrors=[];
ws.onmessage=e=>{
  const msg=JSON.parse(e.data);
  if(msg.id){
    const pair=queue.get(msg.id);
    if(pair){queue.delete(msg.id);msg.error?pair[1](Error(msg.error.message)):pair[0](msg.result)}
  }else if(msg.method==='Runtime.exceptionThrown'){exceptions.push(msg.params.exceptionDetails?.text)}
  else if(msg.method==='Network.responseReceived'&&msg.params.response.status>=400){httpErrors.push([msg.params.response.status,msg.params.response.url])}
};
const call=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++seq;queue.set(id,[resolve,reject]);ws.send(JSON.stringify({id,method,params}));
});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const js=async expr=>{
  const res=await call('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(res.exceptionDetails)throw Error(res.exceptionDetails.text);
  return res.result.value;
};
const count=selector=>js('document.querySelectorAll('+JSON.stringify(selector)+').length');
const click=selector=>js('document.querySelector('+JSON.stringify(selector)+').click()');
const test=async(name,fn)=>{try{await fn();passed++;console.log('PASS',name)}catch(e){failed++;console.log('FAIL',name,e.message)}};
const goto=async(path)=>{
  await call('Page.navigate',{url:origin+path});
  for(let i=0;i<60;i++){await wait(150);if(await js('document.readyState==="complete"&&location.pathname==='+JSON.stringify(path)))break}
  if(path==='/reporteria'){
    for(let i=0;i<35;i++){if(await js('document.querySelectorAll("[data-report-page]").length===5'))break;await wait(100)}
  }
  await wait(450);
};
await call('Page.enable');await call('Runtime.enable');await call('Network.enable');
await call('Network.setCacheDisabled',{cacheDisabled:true});
await call('Emulation.setDeviceMetricsOverride',{width:1450,height:950,deviceScaleFactor:1,mobile:false});
await goto('/reporteria');
await test('Estructura: cinco láminas y controles navegables',async()=>{
  assert.equal(await count('[data-testid=executive-reporter]'),1);
  assert.equal(await count('[data-report-page]'),5);
  assert.equal(await count('[data-report-tab]'),5);
  assert.equal(await count('[data-testid=report-print]'),1);
  assert.equal(await count('section[data-report-page].is-active'),1);
  assert.equal(await js('[...document.querySelectorAll("[data-report-page]")].filter(e=>getComputedStyle(e).display!=="none").length'),1);
  assert(await js('document.querySelector("[data-report-page=panorama]").textContent.includes("17")'));
  assert(await js('document.querySelector("[data-report-page=panorama]").textContent.includes("89")'));
  assert(!await js('document.body.textContent.includes("100% de avance físico")'));
  assert(await js('document.title==="Centro de Reportes Ejecutivos | MINAM"'));
  assert(await js('document.querySelector(".minam-dashboard-shell > div > header").getBoundingClientRect().top===0'));
  assert.equal(await count('a[href="/reporteria"][aria-current="page"]'),1);
  assert.equal(await count('.er-link-back'),0);
  assert(!await js('/VISTA PREVIA DE DISEÑO|PRODUCTO EN REVISIÓN|VISTA PRELIMINAR|REVISIÓN DE DISEÑO|NO PUBLICADA EN PRODUCCIÓN|\\bNuevo\\b/i.test(document.body.innerText)'));
});
await test('Panorama: desglosar cifras, etapas, fuentes y cerrar sin navegar',async()=>{
  await click('[data-report-open-panorama]');await wait(90);
  assert.equal(await count('[data-testid=report-detail-drawer]'),1);
  assert.equal(await count('.er-dr-phase'),3);
  assert.equal(await count('.er-dr-status-grid>div'),3);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("Cronograma del proceso v3")'));
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("17")'));
  await click('.er-dr-close');await wait(70);
  assert.equal(await count('[data-testid=report-detail-drawer]'),0);
  assert.equal(await count('[data-report-page=panorama].is-active'),1);
});
await test('Navegación de cinco pantallas, adelante, atrás, límites',async()=>{
  assert(await js('document.querySelector("[data-report-prev]").disabled'));
  await click('[data-report-next]');await wait(90);
  assert.equal(await count('[data-report-page=mesas].is-active'),1);
  await click('[data-report-tab=participacion]');await wait(90);
  assert.equal(await count('[data-report-page=participacion].is-active'),1);
  await click('[data-report-tab=decisiones]');await wait(90);
  assert(await js('document.querySelector("[data-report-next]").disabled'));
  await click('[data-report-prev]');await wait(90);
  assert.equal(await count('[data-report-page=cooperacion].is-active'),1);
});
await test('Mesa: selección cambia ficha de responsable y cooperación',async()=>{
  await click('[data-report-tab=mesas]');
  assert.equal(await count('[data-report-mesa]'),11);
  await click('[data-report-mesa="2"]');await wait(60);
  assert.equal(await count('[data-report-mesa="2"][aria-pressed="true"]'),1);
  assert(await js('document.querySelector("[data-testid=mesa-report-detail]").textContent.includes("Espinoza Salvatierra")'));
  assert(await js('document.querySelector("[data-testid=mesa-report-detail]").textContent.includes("BID")'));
  assert(await js('document.querySelector("[data-testid=mesa-report-detail]").textContent.includes("ESTADO DOCUMENTAL MÁS RECIENTE")'));
  await click('[data-report-open-mesa]');await wait(90);
  assert(await js('document.querySelector(".er-dr-quote").textContent.includes("Deficiencias en la prestación")'));
  assert.equal(await count('.er-dr-source-list .er-dr-source'),3);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("ÚLTIMO ESTADO DOCUMENTAL")'));
  await click('.er-dr-close');
});
await test('Cooperación: 25 reuniones, filtro de organismo, reinicio',async()=>{
  await click('[data-report-tab=cooperacion]');
  assert.equal(await count('[data-report-coop]'),5);
  assert(await js('document.querySelector("[data-report-page=cooperacion]").textContent.includes("25")'));
  await click('[data-report-coop="BID"]');await wait(60);
  assert.equal(await count('[data-report-coop="BID"][aria-pressed="true"]'),1);
  assert(await js('document.querySelector(".er-coop-context h3").textContent==="BID"'));
  await click('.er-coop-reset');
  assert(await js('document.querySelector(".er-coop-context h3").textContent==="Todas las reuniones registradas"'));
  assert(await js('document.querySelector(".er-coop-latest").textContent.includes("REGISTRO MÁS RECIENTE")'));
  await click('[data-report-coop=BID]');await wait(60);
  await click('[data-report-open-cooperation]');await wait(90);
  assert.equal(await count('[data-testid=report-detail-drawer]'),1);
  assert(await count('[data-detail-meeting]')>0);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("BID")'));
  const meeting=await js('document.querySelector("[data-detail-meeting]").getAttribute("data-detail-meeting")');
  assert(meeting.startsWith('RC-'));
  await click('[data-detail-meeting="'+meeting+'"]');
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("Acuerdos o constancia documental")'));
  await click('.er-dr-close');
});
await test('Participación: gráficos de 7 encuentros y tres fotografías',async()=>{
  await click('[data-report-tab=participacion]');
  assert.equal(await count('.er-attendance-column'),7);
  assert.equal(await count('.er-photo img'),3);
  assert(await js('document.querySelector("[data-report-page=participacion]").textContent.includes("89")'));
  assert(await js('document.querySelector("[data-report-page=participacion]").textContent.includes("no equivale a 89 personas distintas")'));
  assert.equal(await count('[data-report-dialogue]'),7);
  await click('[data-report-dialogue="ED-02"]');await wait(90);
  assert.equal(await count('[data-testid=report-detail-drawer]'),1);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("20")'));
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("19 entradas")'));
  await click('[data-detail-dialog="ED-03"]');await wait(60);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("6 entradas")'));
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("ONG")'));
  await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await wait(90);
  assert.equal(await count('[data-testid=report-detail-drawer]'),0);
});
await test('Decisiones: hitos y fuentes con cautela documental',async()=>{
  await click('[data-report-tab=decisiones]');
  assert.equal(await count('.er-roadmap-step'),4);
  assert.equal(await count('.er-warning-list>button'),4);
  assert(await js('document.querySelector("[data-report-page=decisiones]").textContent.includes("Validación de Medidas")'));
  await click('[data-report-open-hito="20"]');await wait(90);
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("27 de noviembre")'));
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("17/12")'));
  await click('.er-dr-close');
  await click('[data-report-alert="H-11"]');
  assert(await js('document.querySelector("[data-testid=report-detail-drawer]").textContent.includes("16/10")'));
  await click('.er-dr-close');
});
await test('Modo informe: muestra las cinco láminas',async()=>{
  await click('[data-report-mode=informe]');await wait(90);
  assert.equal(await js('[...document.querySelectorAll("[data-report-page]")].filter(e=>getComputedStyle(e).display!=="none").length'),5);
  assert.equal(await count('.er-scope-note'),1);
  await click('[data-report-mode=presentacion]');await wait(90);
  assert.equal(await js('[...document.querySelectorAll("[data-report-page]")].filter(e=>getComputedStyle(e).display!=="none").length'),1);
});
await test('Fuentes y acceso desde la plataforma principal',async()=>{
  await click('.er-info-button');await wait(80);
  assert.equal(await count('.er-info-panel'),1);
  assert(await js('document.querySelector(".er-info-panel").textContent.includes("No se generan cifras nuevas")'));
  await click('.er-info-button');
  await goto('/cronograma');
  assert.equal(await count('a[href="/reporteria"]'),1);
  assert(await js(`(()=>{const nav=document.querySelector('aside');const paths=[...nav.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'));const c=paths.indexOf('/cronograma'),r=paths.indexOf('/reporteria'),a=paths.indexOf('/ayuda-memoria');return c>=0&&r>c&&a>r})()`));
  assert.equal(await count('aside a[href="/reporteria"]'),1);
  assert(!await js('document.querySelector("aside").innerText.includes("NUEVO")'));
  assert.equal(await count('a[href="/actualizar"]'),0);
  await goto('/reporteria');
});
await test('Print CSS: cinco láminas en modo impresión',async()=>{
  await call('Emulation.setEmulatedMedia',{media:'print'});await wait(90);
  assert.equal(await js('[...document.querySelectorAll("[data-report-page]")].filter(e=>getComputedStyle(e).display!=="none").length'),5);
  assert(await js('getComputedStyle(document.querySelector(".er-topbar")).display==="none"'));
  assert(await js('getComputedStyle(document.querySelector(".er-inline-explore")).display==="none"'));
  await call('Emulation.setEmulatedMedia',{media:'screen'});
});
await test('Responsive a 390px: sin desbordamiento global y controles alcanzables',async()=>{
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await call('Page.reload',{ignoreCache:true});await wait(1150);
  assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'hay overflow horizontal');
  assert.equal(await count('[data-report-tab]'),5);
  await click('[data-report-tab=mesas]');await wait(100);
  assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow en mesas');
  await click('[data-report-tab=participacion]');await wait(100);
  assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow en diálogo');
  await click('[data-report-tab=cooperacion]');await wait(100);
  assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow en cooperación');
  await click('[data-report-tab=decisiones]');await wait(100);
  assert(await js('document.documentElement.scrollWidth-innerWidth<=1'),'overflow en decisiones');
  await call('Emulation.setDeviceMetricsOverride',{width:1450,height:950,deviceScaleFactor:1,mobile:false});
});
await test('Sin errores de ejecución ni recursos HTTP fallidos',async()=>{
  assert.deepEqual(exceptions,[],'Runtime exceptions: '+JSON.stringify(exceptions));
  assert.deepEqual(httpErrors.filter(x=>!x[1].includes('favicon')),[],'HTTP errors: '+JSON.stringify(httpErrors));
});
console.log('RESULT',passed,'passed',failed,'failed');
ws.close();
if(failed)process.exitCode=1;
