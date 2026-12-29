// Run from the repository with Playwright and its Chromium browser installed.
// Optional CHROMIUM_PATH selects a system Chromium or Edge executable.
// The mock WebView2 bridge captures interleaved audio without using speakers.
const http=require('http'),fs=require('fs'),{chromium}=require('playwright'),assert=require('node:assert/strict');
process.chdir(require('node:path').resolve(__dirname, '..'));
let server=http.createServer((req,res)=>{let f=req.url.slice(1)||'index.html';if(!['A.wav','B.wav','index.html','locale.js','routing.js','controller.js','app.js','parts.js','yaml.js','style.css'].includes(f)){res.writeHead(404);res.end();return}
res.setHeader('content-type',({'html':'text/html','js':'text/javascript','css':'text/css','wav':'audio/wav'})[f.split('.')[1]]);res.end(fs.readFileSync(f))});
(async()=>{
server.listen(0,'127.0.0.1');const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const p=await b.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(12000);
let errors=[];p.on('pageerror',e=>{errors.push(e);console.error(e)});
await p.addInitScript(()=>{
 window.peaks=[0,0,0,0];window.sent=[];window.report=m=>window.chrome.webview.dispatchEvent(new MessageEvent('message',{data:m}));
 const bridge=new EventTarget();
 bridge.postMessage=msg=>{
  if(msg.startsWith('pcm ')){
   const a=new Int16Array(Uint8Array.from(atob(msg.slice(4)),x=>x.charCodeAt(0)).buffer);
   if(a.length!==2048)throw Error('wrong PCM packet length');
   for(let i=0;i<a.length;i++)peaks[i%4]=Math.max(peaks[i%4],Math.abs(a[i]));
   return
  }
  if(msg.startsWith('audio ')&&msg!=='audio off')setTimeout(()=>report({type:'route',mode:'quad',id:+msg.split(' ')[1],name:'DDJ-FLX2'}),10);
  sent.push(msg);
  if(msg.startsWith('catalog '))setTimeout(()=>report({type:'catalog',token:msg.split(' ')[1],roots:[],selected:[]}),0);
 };
 window.chrome.webview=bridge;
});
await p.goto('http://127.0.0.1:'+server.address().port);
await p.waitForFunction(()=>decks[1]?.track&&decks[0]?.track&&queueReady);
const send=async (ports,id=-1,error='',lights=false)=>p.evaluate(m=>report(m),{type:'ports',ports,id,error,lights});

await send(['DDJ-FLX2'],0);
await p.waitForFunction(()=>!!usbRoute);
await p.evaluate(()=>decks[1].monitor());
await p.waitForFunction(()=>peaks[2]>500&&peaks[3]>500);
let a=await p.evaluate(()=>[peaks,decks[1].at(),!!decks[1].source,!!decks[1].audition,decks[1].audible]);
console.log('cue isolation',a);assert.deepEqual(a[0].slice(0,2),[0,0]);assert.deepEqual(a.slice(1),[0,false,true,0]);
await p.evaluate(()=>{decks[1].monitor();mix(0);decks[0].start()});
await p.waitForFunction(()=>peaks[0]>500&&peaks[1]>500);
await p.evaluate(()=>peaks.fill(0));await p.waitForTimeout(300);
a=await p.evaluate(()=>peaks);console.log('master isolation',a);assert.deepEqual(a.slice(2),[0,0]);
await p.evaluate(()=>{queueInsert([tracks[1]]);toggleAutomix()});
await p.waitForFunction(()=>session?.next&&!document.querySelector('#cueNext').disabled);
const at=await p.evaluate(()=>session.free.at());
await p.click('#cueNext');
await p.waitForFunction(()=>!!session.free.audition&&peaks[2]>500);
assert.equal(at,await p.evaluate(()=>session.free.at()));assert.equal(await p.evaluate(()=>session.free.audible),0);
await p.click('#cueNext');
await p.waitForFunction(()=>!session.free.audition);
console.log('Queue preview OK');
await p.evaluate(()=>endSession());await send([]);await p.waitForFunction(()=>!usbRoute&&!phonesId);
await p.evaluate(()=>decks[0].stop());
await p.click('#soundBtn');
p.on('dialog',dialog=>dialog.accept());
await p.selectOption('#language','en');
await p.waitForFunction(()=>document.documentElement.lang==='en'&&decks[1]?.track);
assert.doesNotMatch(await p.innerText('body'), /[а-яА-ЯёЁ]/);
assert.equal(await p.title(),'Pulse DJ');
await p.click('#soundBtn');
await p.waitForSelector('#language');

assert.equal(await p.textContent('#modalTitle'),'Settings');
await p.selectOption('#language','ru');
await p.waitForFunction(()=>document.documentElement.lang==='ru'&&decks[1]?.track);
assert.equal(await p.title(),'Пульс DJ');assert.deepEqual(errors,[]);
}finally{await b.close();server.close()}
})()
