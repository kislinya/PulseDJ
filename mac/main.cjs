const {app, BrowserWindow, protocol, net, session, shell, systemPreferences} = require('electron');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const smoke = process.argv.includes('--smoke-test');
const origin = 'pulse://local/';
const local = url => url === 'pulse://local' || url?.startsWith(origin);
const assets = new Set(['index.html','A.wav','B.wav','style.css','parts.js','yaml.js','app.js','routing.js','controller.js','locale.js']);
protocol.registerSchemesAsPrivileged([{scheme:'pulse', privileges:{
 standard:true, secure:true, supportFetchAPI:true, corsEnabled:true, stream:true
}}]);
let win;
function launch(){
 win = new BrowserWindow({width:1440,height:920,minWidth:840,minHeight:580,
  backgroundColor:'#191a1d',show:false,webPreferences:{
   sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:false,
   autoplayPolicy:'no-user-gesture-required'
  }});
 const page = win.webContents;
 page.setWindowOpenHandler(({url})=>{
  const u=new URL(url);
  if(u.protocol==='https:' && /^(open\.spotify\.com|spotify\.link|music\.yandex\.(ru|com|kz|by|uz)|(m\.|music\.)?vk\.(com|ru)|vk\.cc)$/.test(u.host)) shell.openExternal(url);
  return {action:'deny'};
 });
 page.on('will-navigate',e=>e.preventDefault());
 const resize=()=>{const [w,h]=win.getContentSize();page.setZoomFactor(Math.min(1,w/1160,h/805))};
 win.on('resize',resize);
 win.on('closed',()=>{win=null});
 if(smoke){
  page.setAudioMuted(true);
  page.on('console-message',(_event,details)=>console.log(details.message));
  setTimeout(()=>app.exit(1),45000);
  page.once('did-finish-load',async()=>{
   try{
    await page.executeJavaScript("new Promise(resolve=>{let i=setInterval(()=>{if(decks.length===2&&decks.every(d=>d.track?.buf)){clearInterval(i);resolve(true)}},100)})");
    const ok=await page.executeJavaScript("(async()=>{await soundMenu();return !!document.querySelector('#mainOut') && !!ctx.audioWorklet})()");
    console.log('Both decks and settings loaded',ok);
    app.exit(ok?0:1);
   }catch(e){console.error(e);app.exit(1)}
  });
 }else win.once('ready-to-show',()=>{win.maximize();resize();win.show()});
 win.loadURL(origin+'index.html');
}
app.whenReady().then(()=>{
 protocol.handle('pulse',request=>{
  const name=new URL(request.url).pathname.slice(1);
  if(!local(request.url)||!assets.has(name))return new Response(null,{status:404});
  return net.fetch(pathToFileURL(path.join(__dirname,name)).href);
 });
 const allowed=['midi','speaker-selection','audioCapture'];
 session.defaultSession.setPermissionCheckHandler((wc,p,origin)=>local(origin)&&allowed.includes(p));
 session.defaultSession.setPermissionRequestHandler(async(wc,p,cb,details)=>{
  if(!local(wc?.getURL()))return cb(false);
  if(p==='media'&&details.mediaTypes?.join()==='audio')
   return cb(await systemPreferences.askForMediaAccess('microphone').catch(()=>false));
  cb(allowed.includes(p));
 });
 launch();
 app.on('activate',()=>{if(!win)launch()});
});
app.on('window-all-closed',()=>app.quit());
