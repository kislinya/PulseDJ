'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
lyrics:'M4 5h16M4 10h11M4 15h16M4 20h8',
learn:'M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5M22 9v7',
midi:'M4 5h16q2 0 2 2v12H2V7q0-2 2-2M7 12v7m5-7v7m5-7v7M6 9h2m4 0h1m4 0h1',
settings:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 4v4M10 10v4m4 2v4',
speaker:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17v.2',
reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',x:'M6 6l12 12M18 6L6 18',
mix:'M5 3v9m0 4v5M3 12h4M12 3v4m0 4v10M10 7h4M19 3v11m0 4v3M17 14h4',
auto:'M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3q2 0 4-3M14 9q2-3 4-3h3m-4-4 4 4-4 4',
library:'M4 4v16M9 4v16M14 5l5 14',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
plus:'M12 4v16M4 12h16',link:'M9 14l6-6M13 5l1-1a4.5 4.5 0 0 1 6 6l-4 4q-2 2-4 1M11 19l-1 1a4.5 4.5 0 0 1-6-6l4-4q2-2 4-1',
folder:'M2 7V5h7l3 3h10v11H2zM2 11h20',pencil:'M4 16L16 4l4 4L8 20H4zM14 6l4 4',
play:'M6 4l13 8-13 8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
repeat:'M3 11V9q0-3 3-3h14m-3-3 3 3-3 3M21 13v2q0 3-3 3H4m3 3-3-3 3-3',
phones:'M3 16v-4a9 9 0 0 1 18 0v4M3 13h4v7H5q-2 0-2-2zM21 13h-4v7h2q2 0 2-2z',
external:'M13 5h6v6m0-6L9 15M9 5H5v14h14v-4',save:'M4 12l5 5L20 6'
};
const ico=k=>'<i data-i="'+k+'"></i>';
function paint(){for(const i of $$('i[data-i]:empty')){let k=i.dataset.i;i.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'}}
const esc=t=>String(t).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';'), clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), mod=(x,l)=>((x%l)+l)%l;
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const storage=(k,f)=>{try{return JSON.parse(localStorage.getItem('pulse.'+k))??f}catch{return f}};
function save(k,v){try{localStorage.setItem('pulse.'+k,JSON.stringify(v))}catch{say(ui('Не удалось сохранить настройки на этом компьютере'))}}
let timer;
function say(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,4100)}
function modal(title,html){$('#modalTitle').textContent=title;$('#content').innerHTML=html;paint();if(!$('#dialog').open)$('#dialog').showModal()}
function closeModal(){$('#dialog').close()}
$('#close').onclick=closeModal;
function range(el,v){if(v!=null)el.value=v;el.style.setProperty('--pos',(el.value-el.min)*100/(el.max-el.min)+'%');return +el.value}
function control(el,f){el.oninput=()=>f(range(el));el.oninput()}
function set(el,v){el.value=v;el.oninput()}
function art(canvas,k){
 const c=canvas.getContext('2d'),n=192;canvas.width=canvas.height=n;
 let g=c.createLinearGradient(0,0,n,n),a=k%2===0;
 g.addColorStop(0,a?'#73ffe9':'#ffce87');g.addColorStop(.55,a?'#066b7b':'#fc674c');g.addColorStop(1,a?'#121437':'#522455');c.fillStyle=g;c.fillRect(0,0,n,n);
 c.fillStyle=a?'#c2ffdd':'#fff4ba';c.beginPath();c.arc(a?132:94,a?60:82,a?23:49,0,Math.PI*2);c.fill();
 for(let j=0;j<20;j++){c.beginPath();for(let x=0;x<=n;x++){let y=87+j*6+Math.sin(x*.021+j*.22+k)*24+Math.cos(x*.033+j*.26+k*2)*15;c.lineTo(x,y)}
 c.lineTo(n,n);c.lineTo(0,n);c.fillStyle=a?'#072d42':'#441735';c.fill();c.strokeStyle=a?'#60f5dc':'#ff925f';c.lineWidth=1.6;c.stroke()}
}
const ctx=new AudioContext({latencyHint:'interactive'}),master=ctx.createGain(),lim=ctx.createDynamicsCompressor();
lim.threshold.value=-5;lim.ratio.value=8;lim.attack.value=.003;lim.release.value=.15;lim.knee.value=5;
master.connect(lim).connect(ctx.destination);
const monitor=ctx.createMediaStreamDestination(),preview=new Audio();preview.srcObject=monitor.stream;preview.volume=.5;
let phonesId='',mainId='',cross=0,auto=null,guide=true,step=-1;
const ramp=(node,v)=>node.setTargetAtTime(v,ctx.currentTime,.009);
const decks=[],tracks=[],assignments={};
function wake(){if(ctx.state!=='running')ctx.resume().catch(()=>say(ui('Проверьте устройство вывода звука')))}
function analyze(buf){
 const x=buf.getChannelData(0),sr=buf.sampleRate,block=Math.round(sr/200),count=Math.min(24000,Math.floor(x.length/block));
 let e=new Float32Array(count),lo=0,prev=0;
 for(let j=0;j<count;j++){let v=0;for(let i=j*block;i<(j+1)*block;i+=3){lo+=.065*(x[i]-lo);v+=lo*lo}v=Math.sqrt(v);e[j]=Math.max(0,v-prev);prev=v*.75+prev*.25}
 let best=0,lag=0;
 for(let l=67;l<=150;l++){let score=0;for(let j=l;j<count;j++)score+=e[j]*(e[j-l]+.55*(e[j-2*l]||0)+.3*(e[j-4*l]||0));score*=1-.09*Math.abs(l-98)/50;if(score>best){best=score;lag=l}}
 let bpm=0,offset=0;
 if(lag&&count>700){
 let high=0;
 for(let m=-12;m<=12;m++){let l=lag+m*.1,val=0;for(let j=0;j<count;j++){let w=0;for(let s of [4,8,16,32])w+=e[j+Math.round(l*s)]||0;val+=e[j]*w}if(val>high){high=val;bpm=Math.round(60*sr/block/l*10)/10}}
 if(!bpm)return {bpm:0,offset:0};
 if(Math.abs(bpm-Math.round(bpm))<.17)bpm=Math.round(bpm);
 let l=60*sr/block/bpm,sum=-1;
 for(let p=0;p<l;p++){let v=0;for(let j=p;j<count;j+=l)v+=e[Math.floor(j)];if(v>sum){sum=v;offset=mod((p-2)*block/sr,60/bpm)}}
 if(offset>60/bpm-.035)offset=0;
 }
 return {bpm,offset}
}
// Make a compact, evenly spaced set of analysis windows, independent of track length.
function keyWindows(buf){
 const rate=buf.sampleRate,skip=Math.max(1,Math.round(rate/6000)),n=4096,span=n*skip;
 const a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a;
 const frames=Math.min(108,Math.floor(a.length/span));
 const samples=new Float32Array(frames*n);
 for(let f=0;f<frames;f++){
  let start=Math.floor((a.length-span)*(f+.5)/frames);
  for(let i=0;i<n;i++){
   let x=0,y=0;
   for(let j=0;j<skip;j++,start++){x+=a[start];y+=b[start]}
   samples[f*n+i]=(x+y)/(2*skip)
  }
 }
 return {samples,sr:rate/skip}
}
// Index 0..11 is the major tonic, 12..23 the minor tonic, starting at C.
function estimateKey({samples,sr}){
 const n=4096,frames=samples.length/n;
 if(frames<3)return null;
 const re=new Float64Array(n),im=new Float64Array(n),power=new Float64Array(n/2);
 const reverse=new Uint16Array(n),cos=new Float64Array(n),sin=new Float64Array(n);
 const histogram=new Float64Array(12),chroma=new Float64Array(12);
 for(let i=0;i<n;i++){
  reverse[i]=(reverse[i>>1]>>1)|((i&1)<<11);
  cos[i]=Math.cos(2*Math.PI*i/n);sin[i]=Math.sin(2*Math.PI*i/n)
 }
 let used=0;
 for(let f=0;f<frames;f++){
  for(let i=0;i<n;i++)re[reverse[i]]=samples[f*n+i]*(.5-.5*cos[i]);
  im.fill(0);
  for(let m=1;m<n;m*=2){
   const stride=n/(2*m);
   for(let i=0;i<n;i+=m*2)for(let k=0;k<m;k++){
    const j=i+k,h=j+m,c=cos[k*stride],s=sin[k*stride];
    const x=re[h]*c+im[h]*s,y=im[h]*c-re[h]*s;
    re[h]=re[j]-x;im[h]=im[j]-y;re[j]+=x;im[j]+=y
   }
  }
  let peak=0;
  const start=Math.ceil(47*n/sr),end=Math.floor(1850*n/sr);
  for(let i=start-1;i<=end+1;i++){
   power[i]=re[i]*re[i]+im[i]*im[i];
   if(i>=start&&i<=end)peak=Math.max(peak,power[i])
  }
  if(peak<.01)continue;
  chroma.fill(0);
  for(let k=start;k<=end;k++){
   const p=power[k];
   if(p<peak*.0007||p<=power[k-1]||p<power[k+1])continue;
   const lo=Math.log(power[k-1]+1e-14),hi=Math.log(power[k+1]+1e-14);
   const shift=.5*(lo-hi)/(lo+hi-2*Math.log(p));
   const hz=(k+shift)*sr/n,note=69+12*Math.log2(hz/440),pitch=Math.round(note);
   const w=Math.pow(p/peak,.37)*Math.exp(-6*(note-pitch)**2)*(hz<75?.52:hz>1050?.7:1);
   chroma[pitch%12]+=w
  }
  let total=0;for(let v of chroma)total+=v;
  if(total<.15)continue;
  used++;
  for(let i=0;i<12;i++)histogram[i]+=chroma[i]/total
 }
 if(used<Math.max(3,frames*.1))return null;
 const h=Array.from(histogram,v=>v/used);
 if(Math.max(...h)<.105||Math.max(...h)>.88)return null;
 const templates=[[1,-.48,.21,-.37,.64,.27,-.43,.68,-.44,.22,-.31,.16],
                  [1,-.44,.18,.64,-.39,.27,-.43,.66,.23,-.33,.23,-.13]];
 let best=-Infinity,runner=-Infinity,chosen=null;
 const normH=Math.sqrt(h.reduce((sum,v)=>sum+(v-1/12)**2,0));
 for(let k=0;k<24;k++){
  const pattern=templates[k<12?0:1],mean=pattern.reduce((a,b)=>a+b)/12;
  let dot=0,norm=0;
  for(let i=0;i<12;i++){
   const v=pattern[i]-mean;
   dot+=(h[(k+i)%12]-1/12)*v;norm+=v*v
  }
  const score=dot/(Math.sqrt(norm)*normH);
  if(score>best){runner=best;best=score;chosen=k}else runner=Math.max(runner,score)
 }
 return best>(Math.max(...h)<.12?.6:.42)&&best-runner>.012?chosen:null
}


const pitchNames=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const keyName=k=>k==null?'—':pitchNames[k%12]+(k>=12?'m':'');
const wheel=k=>k==null?null:1+(k*7+(k>=12?4:7))%12;
const codeKey=k=>k==null?'':wheel(k)+(k>=12?'A':'B');
const keyText=k=>k==null?'—':keyName(k)+' · '+codeKey(k);
function parseKey(s){
 const v=String(s||'').trim().replace('♯','#').replace('♭','b');
 for(let k=0;k<24;k++)if(codeKey(k)===v.toUpperCase())return k;
 const m=v.match(/^([a-gA-G])([b#]?)\s*(m|M|maj|min|major|minor)?$/);
 if(!m)return null;
 return mod(pitchNames.indexOf(m[1].toUpperCase())+(m[2]==='#'?1:m[2]==='b'?-1:0),12)+(['m','min','minor'].includes(m[3])?12:0)
}
function harmonic(a,b){
 if(a==null||b==null)return false;
 const d=Math.abs(wheel(a)-wheel(b));
 return d===0||((a<12)===(b<12)&&(d===1||d===11))
}
function editKey(t){
 if(!t)return;
 const opts=Array.from({length:24},(_,i)=>'<option value="'+i+'">'+keyText(i)+'</option>').join('');
 modal(ui('Тональность трека'),'<p>'+esc(t.name)+ui('</p><label>Исходная тональность<select id="chooseKey"><option value="">Автоматически · ')+keyText(t.detectedKey)+'</option>'+opts+'</select></label>'+
 ui('<p>Буква m означает минор. В обозначениях Camelot для сведения подходят одинаковые коды, соседние номера с той же буквой и тот же номер с другой буквой.</p><button class="bright" id="saveKey">Применить</button>'));
 $('#chooseKey').value=t.manualKey?String(t.key):'';
 $('#saveKey').onclick=()=>{
  const v=$('#chooseKey').value;
  t.manualKey=v!=='';t.key=t.manualKey?Number(v):t.detectedKey;
  rememberTrack(t);closeModal();render();if(upcoming.includes(t))renderQueue()
 }
}
function acceptKey(t,key){
 t.detectedKey=key;t.keyVersion=1;
 if(!t.manualKey)t.key=key
}
function remixOf(t){
 return t.remix||t.name.match(/[\[(]([^\])]*(?:mix|edit|version|bootleg|ремикс|микс)[^\])]*)[\])]/i)?.[1]||''
}
function libraryTitle(t){
 const r=remixOf(t);
 return r?t.name.replace('('+r+')','').replace('['+r+']','').trim()||t.name:t.name
}
async function inspectTags(t,raw,lyrics=false){
 const tags={};
 try{
  const text=readTags(new Uint8Array(raw),tags);
  if(lyrics&&!t.lyrics)t.lyrics=text;
  if(tags.title)t.name=tags.title;
  if(tags.artist)t.sub=tags.artist;
  if(tags.remix)t.remix=tags.remix;
  const pic=tags.picture;delete tags.picture;t.tags=tags;
  if(pic&&!t.thumb){
   const image=await createImageBitmap(new Blob([pic]),{resizeWidth:100,resizeHeight:100,resizeQuality:'medium'});
   const canvas=document.createElement('canvas');canvas.width=canvas.height=100;
   canvas.getContext('2d').drawImage(image,0,0);image.close();
   t.thumb=canvas.toDataURL('image/jpeg',.78)
  }
 }catch{}
 return parseKey(tags.key)
}
function paintCover(canvas,t){
 delete canvas.dataset.source;art(canvas,t.k);
 if(!t.thumb)return;
 const img=new Image(),src=t.thumb;canvas.dataset.source=src;
 img.onload=()=>{if(canvas.dataset.source===src)canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)};
 img.src=src
}
function pictureData(frame){
 if(frame.length>8000000)return;
 let i=1;
 while(i<frame.length&&frame[i])i++;
 i+=2;
 const step=frame[0]===1||frame[0]===2?2:1;
 while(i+step<=frame.length&&(frame[i]||(step===2&&frame[i+1])))i+=step;
 i+=step;
 if((frame[i]===255&&frame[i+1]===216)||(frame[i]===137&&frame[i+1]===80))return frame.subarray(i)
}


function waveform(buf){
 const x=buf.getChannelData(0),n=3200,v=new Float32Array(n),h=new Float32Array(n);let max=.001;
 for(let j=0;j<n;j++){let from=Math.floor(x.length*j/n),to=Math.floor(x.length*(j+1)/n),p=0,sum=0;
 for(let k=from;k<to;k++){p=Math.max(p,Math.abs(x[k]));sum+=x[k]*x[k]}
 v[j]=p;h[j]=Math.sqrt(sum/Math.max(1,to-from));max=Math.max(p,max)}
 for(let i=0;i<n;i++){v[i]/=max;h[i]/=max}return {v,h}
}
function mixerMode(eq){
 $('.mixer').classList.toggle('equalizing',eq);
 $('#audioMode').setAttribute('aria-pressed',String(!eq));
 $('#eqMode').setAttribute('aria-pressed',String(eq))
}
$('#audioMode').onclick=()=>mixerMode(false);
$('#eqMode').onclick=()=>mixerMode(true);
async function initParts(){
 let processors;
 try{
  await Promise.race([ctx.audioWorklet.addModule('parts.js'),new Promise((_,reject)=>setTimeout(reject,1800))]);
  processors=decks.map(()=>new AudioWorkletNode(ctx,'pulse-parts',{channelCount:2,channelCountMode:'explicit',outputChannelCount:[2]}))
 }catch(e){
  // Use the same filter bank on older engines without a working audio worklet.
  const Processor=registerParts(class {},ctx.sampleRate);
  processors=decks.map(()=>{
   const node=ctx.createScriptProcessor(1024,2,2),processor=new Processor();
   const params={voice:[1],music:[1],beat:[1]};
   node.values={voice:1,music:1,beat:1};
   const stereo=buffer=>[buffer.getChannelData(0),buffer.getChannelData(1)];
   node.onaudioprocess=e=>{
    for(const key in params)params[key][0]=node.values[key];
    processor.process([stereo(e.inputBuffer)],[stereo(e.outputBuffer)],params)
   };
   return node
  })
 }
 decks.forEach((d,i)=>{
  d.parts=processors[i];d.parts.connect(d.eq);
  d.input.disconnect(d.eq);d.input.connect(d.parts);
  for(const el of $$('#strip'+d.id+' .partsPot input'))el.oninput()
 });
 $('#audioMode').disabled=false
}
function mixerStrip(d,strip){
 d.extraControls={};
 const controls=[['voice',ui('Вокал')],['music',ui('Инструменты')],['beat',ui('Бит')],['high',ui('Высокие')],['mid',ui('Средние')],['bass',ui('Бас')]];
 const pots=controls.map(([key,name],i)=>
  '<label class="pot '+(i<3?'partsPot':'eqPot')+'"><span class="dial"><input class="'+key+'" aria-label="'+name+' '+d.id+'" type="range" '+
  (i<3?'min="0" max="200" value="100"':'min="-24" max="6" step=".5" value="0"')+'></span><span class="legend">'+name+'</span><output></output></label>').join('');
 strip.innerHTML=ui('<div class="channel"><label class="rail"><input class="volume" aria-label="Громкость ')+d.id+'" type="range" min="0" max="100" value="85"><output></output></label>'+
  ui('<button class="phones" title="Послушать деку ')+d.id+ui(' в наушниках">')+ico('phones')+'</button></div><div class="pots">'+pots+'</div>';
 for(const [key,name] of controls){
  const el=strip.querySelector('.'+key),dial=el.parentNode,pot=dial.parentNode;
  const eq=+el.min<0,initial=+el.value;
  el.title=name+' · '+d.id+ui('. Тяните вверх или вниз. Двойной щелчок — сброс');
  const position=v=>eq?v/(v>0?6:24):(v-100)/100;
  const from=x=>eq?x*(x>0?6:24):100+x*100;
  control(el,v=>{
   const angle=position(v)*143;
   dial.style.setProperty('--angle',angle+'deg');
   dial.style.setProperty('--sweep',Math.abs(angle)+'deg');
   dial.style.setProperty('--start',Math.min(angle,0)+'deg');
   const value=eq?(v>0?'+':'')+v+ui(' дБ'):v+'%';
   el.setAttribute('aria-valuetext',value);pot.querySelector('output').textContent=value;
   pot.classList.toggle('adjusted',v!==initial);
   if(eq)ramp((key==='bass'?d.eq:d[key]).gain,v);
   else if(d.parts?.values)d.parts.values[key]=v/100;
   else if(d.parts)ramp(d.parts.parameters.get(key),v/100);
   const other=eq?'#eqMode':'#audioMode';
   $(other).classList.toggle('modified',!!$(eq?'.eqPot.adjusted':'.partsPot.adjusted'))
  });
  let origin;
  el.onpointerdown=e=>{
   if(e.button)return;
   e.preventDefault();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
   origin={y:e.clientY,x:position(+el.value)};pot.classList.add('turning')
  };
  el.onpointermove=e=>{if(origin)set(el,from(clamp(origin.x+(origin.y-e.clientY)/90,-1,1)))};
  el.onlostpointercapture=()=>{origin=null;pot.classList.remove('turning')};
  el.onwheel=e=>{e.preventDefault();set(el,+el.value-Math.sign(e.deltaY)*(eq?.5:2))};
  el.ondblclick=()=>set(el,initial);
  if(key!=='bass')d.extraControls[d.id+key]={name:d.id+' · '+name,el,slider:true}
 }
}
function levelLights(){
 const canvas=$('#levels'),c=canvas.getContext('2d'),scale=devicePixelRatio;
 const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
 if(!w||!h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 c.clearRect(0,0,w,h);
 const n=Math.max(9,Math.floor(h/(13*scale))),dy=h/n,r=Math.min(dy*.39,w*.185);
 decks.forEach((d,i)=>{
  draw(d);d.meter.getFloatTimeDomainData(d.samples);let peak=0;
  for(let s of d.samples)peak=Math.max(peak,Math.abs(s));
  d.level=Math.max((d.level||0)*.95,1+20*Math.log10(peak)/44);
  for(let j=0;j<n;j++){
   const lit=j<d.level*n;
   const color=j>=n-2?'#ff6464':j>=n-4?'#ffd36e':i?'#ff777a':'#48cfff';
   c.beginPath();c.arc(w*(i?.75:.25),h-(j+.5)*dy,r,0,Math.PI*2);
   c.fillStyle=lit?color:'#202126';c.strokeStyle=lit?color:'#15161a';
   c.shadowColor=lit?color:'transparent';c.shadowBlur=lit?4*scale:0;c.fill();c.stroke()
  }
 });c.shadowBlur=0
}

class Deck{
 constructor(id){
 this.id=id;this.el=$('#'+id);this.s=s=>this.el.querySelector('.'+s);this.color=getComputedStyle(this.el).getPropertyValue('--c').trim();this.pos=0;this.speed=1;this.loop=false;this.cue=0;this.source=null;this.version=0;this.sync=false;
 this.el.innerHTML=`${ui("\n <div class=\"track\"><canvas class=\"cover\"></canvas><div class=\"grow\"><div class=\"badge\">Дека ")}${id}${ui("</div><div class=\"name\">Загрузка…</div><div class=\"sub\"></div></div><button class=\"folder square\" title=\"Открыть файл на деке ")}${id}">${ico('folder')}${ui("</button></div>\n <div class=\"details\"><button class=\"bpmBtn\" title=\"Изменить BPM и точку первого удара\"><span class=\"bpm\"></span>")}${ico('pencil')}${ui("</button><button class=\"deckKey\" title=\"Тональность\">—</button><div class=\"beats\"><span></span><span></span><span></span><span></span></div></div>\n <div><canvas class=\"wave\" title=\"Нажмите или потяните для перемотки\"></canvas><div class=\"time\"><strong>0:00.0</strong><span>0:00</span></div></div>\n <div><div class=\"between speed\">Темп<button class=\"normal flat\" title=\"Вернуть исходный темп\">0%</button></div><div class=\"range\"><button class=\"minus\" title=\"Медленнее\">−</button><input class=\"pitch\" aria-label=\"Темп ")}${id}${ui("\" type=\"range\" min=\"-25\" max=\"25\" step=\".01\" value=\"0\"><button class=\"plus\" title=\"Быстрее\">+</button></div></div>\n <div class=\"transport\"><button class=\"play\" title=\"Пуск или пауза (")}${id==='A'?'Q':'P'}${ui(")\"></button><button class=\"cue\" title=\"На паузе — запомнить точку. При воспроизведении — вернуться\">CUE</button><button class=\"sync\" title=\"Подстроить темп и удары под другую деку\">SYNC</button><button class=\"repeat\" title=\"Повторять весь трек\">")}${ico('repeat')}</button></div>`;
 const strip=$('#strip'+id);
 this.eq=ctx.createBiquadFilter();this.eq.type='lowshelf';this.eq.frequency.value=180;
 this.gain=ctx.createGain();this.meter=ctx.createAnalyser();this.meter.fftSize=1024;this.samples=new Float32Array(1024);
 this.out=ctx.createGain();this.listen=ctx.createGain();this.listen.gain.value=0;
 eqInit(this);this.input=ctx.createGain();this.input.connect(this.eq);this.gain.connect(this.meter).connect(this.out).connect(master);
 mixerStrip(this,strip);
 this.phone=strip.querySelector('.phones');this.phone.onclick=()=>this.monitor();
 this.volume=strip.querySelector('.volume');this.bass=strip.querySelector('.bass');
 control(this.volume,v=>{this.volume.nextElementSibling.textContent=v+'%';ramp(this.gain.gain,v/100)});
 this.s('folder').onclick=()=>pick(this);this.s('play').onclick=()=>this.toggle();this.s('cue').onclick=()=>this.mark();
 this.s('sync').onclick=()=>this.match();this.s('repeat').onclick=()=>{manualControl();this.repeat(!this.loop)};
 this.s('deckKey').onclick=()=>editKey(this.track);this.s('bpmBtn').onclick=()=>this.edit();this.s('normal').onclick=()=>set(this.s('pitch'),0);
 for(let k of [-1,1])this.s(k<0?'minus':'plus').onclick=()=>set(this.s('pitch'),+this.s('pitch').value+k*.1);
 control(this.s('pitch'),v=>{manualControl();this.sync=false;this.rate(1+v/100)});
 const wave=this.s('wave');let moving=false,resume=false;
 const seek=e=>{let b=wave.getBoundingClientRect();this.pos=clamp((e.clientX-b.x)/b.width,0,.999999)*this.track.buf.duration;this.sync=false;this.status()};
 wave.onpointerdown=e=>{if(!this.track||e.button!==0)return;manualControl();moving=true;resume=!!this.source;this.stop();wave.setPointerCapture(e.pointerId);seek(e)};
 wave.onpointermove=e=>{if(moving)seek(e)};wave.onlostpointercapture=()=>{if(moving&&resume)this.start();moving=false};
 drop(this.el,this);
 for(const [k,name,el,slider] of [['play',ui('Пуск / пауза')],['cue',ui('Точка CUE')],['sync',ui('Синхронизация')],['repeat',ui('Повтор')],['phones',ui('Наушники'),this.phone],['pitch',ui('Темп'),null,true],['volume',ui('Громкость'),this.volume,true],['bass',ui('Бас'),this.bass,true]])assignments[id+k]={name:id+' · '+name,el:el||this.s(k),slider}
 }
 get other(){return decks[this.id==='A'?1:0]}
 get bpm(){return this.track?.bpm*this.speed||0}
 at(t=ctx.currentTime){if(!this.source)return this.pos;const p=this.pos+Math.max(0,t-this.when)*this.speed;return this.loop?mod(p,this.track.buf.duration):Math.min(p,this.track.buf.duration)}
 load(track){
 if(!track.buf)return;
 stopAudition(this);this.version++;this.stop();this.audible=0;this.ignoreUntilStop=false;this.previousCheck=ctx.currentTime;this.previewShift=0;this.hot=[];this.track=track;this.pos=this.cue=0;this.beatShift=0;this.sync=false;this.rate(1);
 this.repeat(!!track.demo);this.s('name').textContent=this.s('name').title=track.name;this.s('sub').textContent=track.sub;
 this.s('time span').textContent=time(track.buf.duration);paintCover(this.s('cover'),track);
 this.status();this.dirty=true;lesson();refreshHistory()
 }
 status(){
 this.s('play').setAttribute('aria-pressed',String(!!this.source));this.s('play').innerHTML=this.source?ico('pause')+ui('Пауза'):ico('play')+ui('Пуск');
 this.s('bpm').innerHTML=(this.bpm?(this.track.estimated?'≈ ':'')+this.bpm.toFixed(1):'—')+' <small>BPM</small>';
 this.s('normal').textContent=(this.speed>1?'+':'')+((this.speed-1)*100).toFixed(2)+' %';
 this.s('sync').classList.toggle('on',this.sync);this.s('repeat').classList.toggle('on',this.loop);paint()
 }
 repeat(b){const point=this.source?this.at():this.pos;this.loop=b;if(this.source){this.pos=point;this.when=Math.max(this.when,ctx.currentTime);this.source.loop=b}this.status()}
 rate(speed){
 if(this.source){this.pos=this.at();this.when=Math.max(this.when,ctx.currentTime);this.source.playbackRate.value=speed}
 this.speed=speed;range(this.s('pitch'),(speed-1)*100);this.status()
 }
 stop(){
 if(!this.source)return;
 countPlay(this,ctx.currentTime);this.pos=this.at();let old=this.source;this.source=null;old.onended=null;
 this.env.gain.cancelScheduledValues(ctx.currentTime);this.env.gain.setTargetAtTime(0,ctx.currentTime,.003);old.stop(ctx.currentTime+.02);this.status()
 }
 start(scheduled){
 if(!this.track)return;wake();if(this.source)this.stop();
 let t=scheduled??(ctx.currentTime+.012);
 if(this.pos>=this.track.buf.duration-.001)this.pos=this.cue;
 if(this.sync&&this.other?.source&&this.other.bpm&&this.bpm&&Math.abs(this.other.bpm-this.bpm)<.08){
 const o=this.other,period=60/o.bpm;
 const phase=mod((o.at(t)-o.track.offset)*o.track.bpm/60,1);
 const self=mod((this.pos-this.track.offset)*this.track.bpm/60,1);
 if(scheduled==null)t+=mod(self-phase,1)*period;
 this.beatShift=mod(Math.round((o.at(t)-o.track.offset)*o.track.bpm/60-(this.pos-this.track.offset)*this.track.bpm/60)+(o.beatShift||0),4);
 }
 const src=this.source=ctx.createBufferSource(),env=this.env=ctx.createGain();
 src.buffer=this.track.buf;src.playbackRate.value=this.speed;src.loop=this.loop;
 src.connect(env).connect(this.input);env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(1,t+.004);
 this.previousCheck=t;this.ignoreUntilStop=false;this.when=t;src.onended=()=>{if(this.source===src){countPlay(this,ctx.currentTime);this.source=null;this.pos=this.cue;this.status()}};
 if(this.audition)this.audition.stop(t);src.start(t,this.pos);this.status()
 }
 toggle(){const playing=!!this.source;manualControl();if(playing)this.stop();else this.start()}
 mark(){manualControl();if(!this.track)return;if(this.source||Math.abs(this.pos-this.cue)<.001){this.stop();this.pos=this.cue}else{this.cue=this.pos;say(ui('Точка CUE установлена на ')+time(this.pos))}}
 match(){
 manualControl();const o=this.other;if(!o.bpm||!this.bpm){say(ui('Укажите BPM обеих дек, нажав на число темпа'));return}
 let rate=o.bpm/this.track.bpm;if(rate<.75||rate>1.25){say(ui('Разница темпа выходит за пределы ±25%. Проверьте BPM.'));return}
 this.sync=true;this.rate(rate);
 if(o.source&&this.source){
 let t=ctx.currentTime+.012,beat=60/this.track.bpm;
 let diff=(o.at(t)-o.track.offset)*o.track.bpm/60-(this.at(t)-this.track.offset)/beat;
 this.stop();this.pos=clamp(this.pos+.012*rate+(diff-Math.round(diff))*beat,0,this.track.buf.duration-.001);
 this.beatShift=mod(Math.round((o.at(t)-o.track.offset)*o.track.bpm/60-(this.pos-this.track.offset)/beat)+(o.beatShift||0),4);
 this.sync=false;this.start();this.sync=true;this.status()
 }
 say(ui('Дека ')+this.id+ui(' подстроена под ')+o.bpm.toFixed(1)+' BPM')
 }
 edit(){
 if(!this.track)return;let t=this.track,point=this.at();
 modal(ui('Сетка ударов · ')+this.id,`${ui("<p>Введите исходный темп трека. Можно нажимать «В такт» на каждый удар бочки при исходной скорости.</p><div class=\"form\"><input id=\"tempo\" type=\"number\" min=\"30\" max=\"300\" step=\".1\" value=\"")}${t.bpm||''}${ui("\"><button id=\"tap\">В такт</button></div><label>Первый удар, секунд<input type=\"number\" id=\"offset\" min=\"0\" step=\".001\" value=\"")}${t.offset.toFixed(3)}${ui("\"></label><button id=\"here\">Считать текущую позицию первым ударом</button><button id=\"accept\" class=\"bright\">Применить</button><p id=\"msg\"></p>")}`);
 let times=[];$('#tap').onclick=()=>{let now=performance.now();if(now-times.at(-1)>2000)times=[];times.push(now);if(times.length>10)times.shift();if(times.length>1)$('#tempo').value=(60000*(times.length-1)/(now-times[0])).toFixed(1)};
 $('#here').onclick=()=>$('#offset').value=point.toFixed(3);
 $('#accept').onclick=()=>{let b=+$('#tempo').value,s=+$('#offset').value;if(b<30||b>300||s<0||s>=t.buf.duration){$('#msg').textContent=ui('Проверьте BPM (30–300) и позицию внутри трека');return}
 manualControl();t.bpm=b;t.offset=s;t.estimated=false;rememberTrack(t);for(let d of decks)if(d.track===t){d.sync=false;d.status();d.dirty=true}render();if(upcoming.includes(t))renderQueue();closeModal()}
 }
 monitor(){return listenDeck(this)}
}

function draw(d){
 if(!d.track)return;
 const t=d.track,canvas=d.s('wave'),w=Math.round(canvas.clientWidth*devicePixelRatio),h=Math.round(canvas.clientHeight*devicePixelRatio),p=d.at(),ratio=p/t.buf.duration;
 if(!w||!h||(!d.dirty&&w===canvas.width&&h===canvas.height&&p===d.last&&d.cue===d.lastCue))return;
 d.dirty=false;d.last=p;d.lastCue=d.cue;
 const c=canvas.getContext('2d');
 if(!d.bg||d.bg.width!==w||d.bg.height!==h||d.prevTrack!==t||d.prevBpm!==t.bpm||d.prevOffset!==t.offset){
 canvas.width=w;canvas.height=h;d.prevTrack=t;d.prevBpm=t.bpm;d.prevOffset=t.offset;
 const bg=d.bg=document.createElement('canvas');bg.width=w;bg.height=h;let g=bg.getContext('2d');
 let beatW=w*60/(t.bpm*t.buf.duration);
 if(t.bpm&&beatW>=2)for(let i=-Math.floor(t.offset*t.bpm/60);i*beatW<w;i++){let x=i*beatW+t.offset*w/t.buf.duration;g.fillStyle=i%4?'#ffffff0d':'#ffffff26';g.fillRect(x,0,devicePixelRatio,h)}
 let step=Math.max(2,Math.round(devicePixelRatio*2.7));
 for(let x=0;x<w;x+=step){let v=0,m=0;for(let i=Math.floor(x*3200/w);i<Math.min(3200,(x+step)*3200/w);i++){v=Math.max(v,t.v[i]);m=Math.max(m,t.h[i])}
 let y=Math.max(1,Math.pow(v,.74)*h*.46);g.fillStyle=d.color;g.fillRect(x,h/2-y,step-1,2*y);
 y=Math.min(y,Math.pow(m,.79)*h*.5);g.fillStyle='#ffffff66';g.fillRect(x,h/2-y,step-1,2*y)}
 }
 c.clearRect(0,0,w,h);c.drawImage(d.bg,0,0);c.fillStyle='#0f111995';c.fillRect(0,0,w*ratio,h);
 if(d.cue){c.fillStyle='#fff88b';c.fillRect(w*d.cue/t.buf.duration,0,2,h)}
 let x=Math.max(1,ratio*w);c.fillStyle='#fff';c.fillRect(x,0,2*devicePixelRatio,h);c.beginPath();c.moveTo(x-6,0);c.lineTo(x+7,0);c.lineTo(x,8);c.fill();
 d.s('time strong').textContent=time(p)+'.'+Math.floor(p*10%10);
 const beat=t.bpm?mod(Math.floor((p-t.offset)*t.bpm/60)+(d.beatShift||0),4):-1;
 [...d.s('beats').children].forEach((el,j)=>el.classList.toggle('lit',beat===j))
}
// Continuous automix. UI timers display progress; the audio clock drives both gains.
let session=null;
// Manual play order is independent of the current folder, filters and page.
let upcoming=[],queueReady=false,queueOpen=storage('queueOpen',true);
let afterQueue=storage('afterQueue',false);
let fadeUnit=storage('fadeUnit','beats')==='seconds'?'seconds':'beats';
let fadeLength=clamp(Math.round(Number(storage('fadeLength',16)))||16,1,fadeUnit==='seconds'?60:64);
// Saved playlists are independent snapshots. Never write them from the playback loop.
let playlistDB,playlists=[],listSource=storage('listSource',''),listProblem=false;
const listKey=name=>name.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ru');
const sourceList=()=>playlists.find(p=>p.id===listSource);
function setListSource(id){
 listSource=id;save('listSource',id)
}
function playlistStore(action,value){
 return new Promise((resolve,reject)=>{
  const tx=playlistDB.transaction('sets',action==='getAll'?'readonly':'readwrite');
  const db=tx.objectStore('sets');
  const req=action==='getAll'?db.getAll():db[action](value);
  tx.oncomplete=()=>resolve(req.result);
  tx.onabort=()=>reject(tx.error)
 })
}
async function loadPlaylists(){
 try{
  playlistDB=await new Promise((resolve,reject)=>{
   const open=indexedDB.open('PulseMixPlaylists',1);
   open.onupgradeneeded=()=>{
    const store=open.result.createObjectStore('sets',{keyPath:'id'});
    store.createIndex('byName','key',{unique:true})
   };
   open.onsuccess=()=>resolve(open.result);
   open.onerror=()=>reject(open.error)
  });
  playlists=await playlistStore('getAll');playlists.sort((a,b)=>b.modified-a.modified)
 }catch{listProblem=true}
 updateListButtons()
}
function captureQueue(){
 return {songs:upcoming.map(t=>({id:queueId(t),path:t.path||'',name:t.name,artist:t.sub||''})),fadeLength,fadeUnit,afterQueue}
}
function sameQueue(p){
 return p&&p.fadeLength===fadeLength&&p.fadeUnit===fadeUnit&&p.afterQueue===afterQueue&&p.songs.length===upcoming.length&&
  upcoming.every((t,i)=>queueId(t)===p.songs[i].id)
}
function updateListButtons(){
 const source=sourceList(),changed=source&&!sameQueue(source);
 const label=$('#qLabel');
 label.textContent=source?source.name+(changed?' *':''):ui('Очередь');
 label.title=source?source.name+(changed?ui(' · Очередь отличается от сохранённой копии'):''):ui('Очередь автомикса');
 $('#plCount').textContent=String(playlists.length);
 $('#plSave').disabled=!queueReady||!upcoming.length;
 $('#plBrowse').disabled=!queueReady
}
function playlistSettings(p){
 return p.songs.length+ui(' тр. · ')+p.fadeLength+(p.fadeUnit==='seconds'?ui(' с'):ui(' уд.'))+(p.afterQueue?ui(' · автоподбор'):'')
}
function playlistIndex(){
 const byId=new Map(),byPath=new Map();
 for(const t of tracks.concat(links.map(l=>l.track).filter(Boolean))){
  byId.set(queueId(t),t);if(t.path)byPath.set(pathKey(t.path),t)
 }
 return entry=>byId.get(entry.id)||(entry.path?byPath.get(pathKey(entry.path)):null)
}
function resolvePlaylist(p,lookup=playlistIndex()){
 const result=[],missing=[],skipped=[],added=new Set();
 for(const ref of p.songs){
  const t=lookup(ref);
  if(!t||t.forgotten||t.missing){missing.push(ref.name);continue}
  if(added.has(t)||(session&&decks.some(d=>d.track===t&&d.source&&d.when<=ctx.currentTime))){
   skipped.push(ref.name);continue
  }
  added.add(t);result.push(t)
 }
 return {result,missing,skipped}
}
function plError(message){
 const box=$('#plError');if(box)box.textContent=message;else say(message)
}
async function writePlaylist(record,remove=false){
 const panel=$('#plAction');
 if(!panel||panel.dataset.busy)return false;
 panel.dataset.busy='1';panel.disabled=true;
 try{
  await playlistStore(remove?'delete':'put',remove?record.id:record);
  playlists=playlists.filter(x=>x.id!==record.id);
  if(!remove)playlists.unshift(record);
  else if(record.id===listSource)setListSource('');
  updateListButtons();return true
 }catch(err){
  plError(err?.name==='ConstraintError'?ui('Плейлист с таким именем уже есть. Укажите другое имя.'):ui('Не удалось записать плейлист. Проверьте доступ к хранилищу и свободное место.'));
  return false
 }finally{panel.disabled=false;delete panel.dataset.busy}
}
function playlistNameDialog(rename=null,snapshot=null,prefill=null){
 const current=sourceList();
 const draft=snapshot||(!rename&&captureQueue());
 if(!rename&&!draft.songs.length){say(ui('Сначала добавьте треки в очередь'));return}
 const name=prefill??(rename||current)?.name??'';
 modal(rename?ui('Переименовать плейлист'):ui('Сохранить плейлист'),
  ui('<form id="plForm"><label>Название<input id="plName" required maxlength="100" placeholder="Например, Танцпол" autocomplete="off"></label>')+
  (rename?'':'<p>'+playlistSettings(draft)+ui('. Сохранится очередь на момент нажатия кнопки. Для отдельной копии укажите новое имя.</p>'))+
  ui('<p id="plError" role="alert"></p><div class="plActions"><button type="button" id="plBack">Отмена</button><button class="bright" id="plAction" type="submit">')+(rename?ui('Переименовать'):ui('Сохранить'))+'</button></div></form>');
 const input=$('#plName');input.value=name;input.focus();input.select();
 $('#plBack').onclick=()=>rename?browsePlaylists(rename.id):closeModal();
 $('#plForm').onsubmit=async e=>{
  e.preventDefault();
  const title=input.value.trim(),key=listKey(title);
  if(!key){plError(ui('Введите название плейлиста'));return}
  const existing=playlists.find(p=>p.key===key);
  if(rename&&existing&&existing.id!==rename.id){plError(ui('Это название занято. Укажите другое.'));return}
  const item={...(rename||draft),id:rename?.id||existing?.id||crypto.randomUUID(),name:title,key,modified:Date.now()};
  const commit=async()=>{
   if(!await writePlaylist(item))return;
   if(rename){if($('#dialog').open)browsePlaylists(item.id);return}
   setListSource(item.id);updateListButtons();closeModal();say(ui('Плейлист «')+title+ui('» сохранён'))
  };
  if(existing&&!rename){
   modal(ui('Обновить плейлист?'), '<p>«'+esc(existing.name)+ui('» уже существует. Сохранённая версия будет заменена.</p>')+
    ui('<div class="plCompare"><span>Было</span><strong>')+playlistSettings(existing)+ui('</strong><span>Станет</span><strong>')+playlistSettings(item)+'</strong></div>'+
    ui('<p id="plError" role="alert"></p><div class="plActions"><button id="plBack">Другое имя</button><button class="bright" id="plAction">Заменить</button></div>'));
   $('#plBack').onclick=()=>playlistNameDialog(null,draft,title);$('#plAction').onclick=commit
  }else await commit()
 }
}
function deletePlaylist(p){
 modal(ui('Удалить плейлист?'), ui('<p>Исчезнет только сохранённый список «')+esc(p.name)+ui('». Музыка, текущая очередь и другие плейлисты останутся.</p>')+
  ui('<p id="plError" role="alert"></p><div class="plActions"><button id="plBack">Отмена</button><button id="plAction" class="danger">Удалить</button></div>'));
 $('#plBack').onclick=()=>browsePlaylists(p.id);
 $('#plAction').onclick=async()=>{if(await writePlaylist(p,true)&&$('#dialog').open)browsePlaylists()}
}
function usePlaylist(p,append=false,confirmed=false){
 const {result,missing,skipped}=resolvePlaylist(p);
 const ready=append?result.filter(t=>!upcoming.includes(t)):result;
 if(!ready.length){plError(append?ui('Нет новых доступных треков для добавления.'):ui('Нет доступных треков. Текущая очередь сохранена.'));return}
 if(!append&&!confirmed&&upcoming.length&&!sameQueue(sourceList())&&!sameQueue(p)){
  modal(ui('Заменить текущую очередь?'), ui('<p>В очереди есть несохранённые изменения. Открыть вместо неё «')+esc(p.name)+ui('»? Сохранённые плейлисты останутся без изменений.</p>')+
   ui('<div class="plActions"><button id="plBack">Назад</button><button class="bright" id="plOpen">Заменить очередь</button></div>'));
  $('#plBack').onclick=()=>browsePlaylists(p.id);$('#plOpen').onclick=()=>usePlaylist(p,false,true);return
 }
 if(append){
  upcoming.push(...ready)
 }else{
  upcoming=ready;setListSource(p.id);
  afterQueue=p.afterQueue;$('#continueMix').checked=afterQueue;save('afterQueue',afterQueue);
  $('#fadeLength').value=p.fadeLength;$('#fadeUnit').value=p.fadeUnit;
  // Do not change a running transition. Cancel only a scheduled, not yet audible, source.
  if(session?.next&&(!session.fade||ctx.currentTime<session.fade.start))invalidateNext(session);
  editDuration()
 }
 saveQueue();showQueue(true);closeModal();
 $('#queueItems').scrollTop=0;
 if(append)revealQueueItem(ready[0]);
 const note=missing.length?ui(' · Недоступно — ')+missing.length:'';
 say((append?ui('Добавлено треков — ')+ready.length:ui('Открыт плейлист «')+p.name+'»')+note+(skipped.length?ui(' · Пропущено — ')+skipped.length:''))
}
function browsePlaylists(id){
 if(listProblem){say(ui('Не удалось открыть хранилище плейлистов. Перезапустите программу.'));return}
 if(!playlists.length){
  modal(ui('Плейлисты автомикса'),ui('<p>Пока нет сохранённых плейлистов. Соберите очередь в медиатеке и нажмите «Сохранить».</p>')+
   (upcoming.length?ui('<button class="bright" id="plStart">Сохранить текущую очередь</button>'):ui('<button id="plStart">К очереди</button>')));
  $('#plStart').onclick=()=>upcoming.length?playlistNameDialog():closeModal();return
 }
 const lookup=playlistIndex();
 modal(ui('Плейлисты автомикса'),
  ui('<div id="plManager"><div class="plLeft"><input id="plSearch" type="search" placeholder="Плейлист или трек" aria-label="Поиск по плейлистам"><div id="plChoices"></div></div>')+
  '<div id="plPreview"></div></div><p id="plError" role="alert"></p>');
 const box=$('#plChoices'),preview=$('#plPreview');
 function choose(p){
  id=p?.id;
  for(const btn of box.children)btn.setAttribute('aria-pressed',String(btn.dataset.id===id));
  if(!p){preview.innerHTML=ui('<p>Ничего не найдено</p>');return}
  const {result,missing}=resolvePlaylist(p,lookup);
  preview.innerHTML='<div class="plHeader"><strong class="cut" title="'+esc(p.name)+'">'+esc(p.name)+'</strong>'+
   ui('<button class="square flat" id="plRename" aria-label="Переименовать" title="Переименовать">')+ico('pencil')+'</button>'+
   ui('<button class="square flat" id="plDelete" aria-label="Удалить плейлист" title="Удалить плейлист">')+ico('trash')+'</button></div>'+
   '<div class="plInfo">'+playlistSettings(p)+'</div><div class="plTracks"></div>'+
   (missing.length?ui('<p class="plWarning">Недоступно — ')+missing.length+ui('. Верните файлы в медиатеку и откройте список снова.</p>'):'')+
   ui('<div class="plActions"><button id="plAppend" title="Добавить в конец очереди без повторов, сохранив текущие настройки">В конец</button>')+
   ui('<button id="plOpen" class="bright" title="Заменить очередь и восстановить настройки плейлиста">Открыть</button></div>');
  const list=preview.querySelector('.plTracks'),frag=document.createDocumentFragment();
  for(const [i,entry] of p.songs.entries()){
   const t=lookup(entry),absent=!t||t.missing||t.forgotten;
   const line=document.createElement('div');line.className='plSong'+(absent?' plAbsent':'');
   line.innerHTML='<span>'+(i+1)+'</span><div class="grow"><div class="cut">'+esc(t?.name||entry.name)+'</div><small class="cut">'+esc(absent?ui('Нет доступа'):t.sub||entry.artist)+'</small></div><small class="plStats"></small><b class="mixGrade"></b>';
   line.song=t;line.description=line.title=entry.path||entry.name;frag.append(line)
  }
  list.append(frag);paintTransitions(list,true);paint();plError('');
  $('#plOpen').disabled=$('#plAppend').disabled=!result.length;
  $('#plOpen').onclick=()=>usePlaylist(p);
  $('#plAppend').onclick=()=>usePlaylist(p,true);
  $('#plRename').onclick=()=>playlistNameDialog(p);
  $('#plDelete').onclick=()=>deletePlaylist(p)
 }
 function show(){
  const q=listKey($('#plSearch').value);
  const items=playlists.filter(p=>!q||p.key.includes(q)||p.songs.some(row=>listKey(row.name+' '+row.artist).includes(q)));
  box.replaceChildren();
  for(const p of items){
   const b=document.createElement('button');b.dataset.id=p.id;
   b.innerHTML='<span class="cut">'+esc(p.name)+'</span><small>'+playlistSettings(p)+'</small>';
   b.onclick=()=>choose(p);b.ondblclick=()=>usePlaylist(p);box.append(b)
  }
  choose(items.find(p=>p.id===(id||listSource))||items[0]);
  const active=box.querySelector('[aria-pressed="true"]');
  if(active)active.scrollIntoView({block:'nearest'})
 }
 $('#plSearch').oninput=show;show()
}


function requestedFade(bpm){
 return fadeUnit==='seconds'?fadeLength:fadeLength*60/(bpm||120)
}
function updateFadeHint(){
 const unit=$('#fadeUnit');
 const form=fadeLength%100>=11&&fadeLength%100<=14?2:fadeLength%10===1?0:[2,3,4].includes(fadeLength%10)?1:2;
 const labels=[[ui('удар'),ui('удара'),ui('ударов')][form],[ui('секунда'),ui('секунды'),ui('секунд')][form]];
 for(let i=0;i<2;i++)if(unit.options[i].textContent!==labels[i])unit.options[i].textContent=labels[i];
 const bpm=(session?.live||referenceDeck())?.bpm||120;
 const label=fadeUnit==='seconds'?'≈ '+Math.round(fadeLength*bpm/60)+ui(' уд.'):'≈ '+Number(requestedFade(bpm).toFixed(1))+ui(' с');
 if($('#fadeHint').textContent!==label)$('#fadeHint').textContent=label
}
function editDuration(){
 fadeUnit=$('#fadeUnit').value;
 const box=$('#fadeLength');box.max=fadeUnit==='seconds'?60:64;
 fadeLength=clamp(Math.round(Number(box.value))||fadeLength,1,+box.max);
 box.value=fadeLength;save('fadeUnit',fadeUnit);save('fadeLength',fadeLength);updateFadeHint();
 const s=session;
 if(!s?.next)return;
 if(s.fade&&ctx.currentTime>=s.fade.start){say(ui('Новая длительность будет действовать со следующего перехода'));return}
 if(s.fade)releaseAutoFade(s);
 s.plan=planMix(s);pumpMix()
}
function queueId(t){
 if(t.demo)return 'demo:'+t.demo;
 if(t.sid)return 'local:'+t.sid;
 const link=links.find(l=>l.track===t);
 return link?'link:'+link.uid:'file:'+trackKey(t)
}
function restoreQueue(){
 const index=new Map(tracks.concat(links.map(l=>l.track).filter(Boolean)).map(t=>[queueId(t),t]));
 const order=queueReady?upcoming.map(queueId):storage('playQueue',[]);
 upcoming=[...new Set(order.map(id=>index.get(id)).filter(Boolean))];
 queueReady=true;
 saveQueue()
}
function saveQueue(){
 if(!upcoming.length&&queueReady&&listSource)setListSource('');
 if(queueReady)save('playQueue',upcoming.map(queueId));
 if(session){
  session.retry=0;
  if(upcoming.length)session.custom=true
 }
 renderQueue()
}
function showQueue(open){
 queueOpen=open;save('queueOpen',open);
 $('#playlist').hidden=!open;
 $('.library').classList.toggle('hasQueue',open);
 $('#queueToggle').setAttribute('aria-expanded',String(open));
 $('#queueToggle').classList.toggle('on',open)
}
function queueInsert(items,index=upcoming.length){
 if(!queueReady){say(ui('Дождитесь загрузки медиатеки'));return}
 const fresh=[...new Set(items)].filter(t=>t&&!upcoming.includes(t)&&!(session&&decks.some(d=>d.source&&d.track===t)));
 showQueue(true);
 if(!fresh.length){say(ui('Этот трек уже в очереди или играет в автомиксе'));return}
 upcoming.splice(index,0,...fresh);saveQueue();
 revealQueueItem(fresh[0])
}
function revealQueueItem(t){
 const list=$('#queueItems'),row=list.children[upcoming.indexOf(t)];
 if(!row)return;
 if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;
 else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight
}
function moveQueued(t,destination){
 const i=upcoming.indexOf(t);
 if(i<0||destination===i)return;
 upcoming.splice(i,1);upcoming.splice(clamp(destination,0,upcoming.length),0,t);
 saveQueue();revealQueueItem(t)
}
function removeQueued(t){
 const i=upcoming.indexOf(t);
 if(i>=0){upcoming.splice(i,1);saveQueue()}
}
function nextQueued(s){
 return upcoming.find(t=>!t.missing&&!t.forgotten&&!s.bad.has(t)&&(!s.started||t!==s.live.track))
}
function firstChoice(s){
 return nextQueued(s)||((!s.custom||afterQueue)&&tracks.find(t=>belongsToMix(t)&&!s.bad.has(t)))
}
function stillNext(s,t){
 const head=nextQueued(s);
 return head?head===t:(!s.custom||afterQueue)&&tracks.includes(t)&&eligible(s,t)
}
// Use the same directional tempo tolerance as the library filter.
function tempoFits(from,to){
 return from>0&&to>0&&Math.abs(to-from)<=from*matchLimit/100+1e-6
}
function goodTransition(a,b){
 return tempoFits(a.bpm,b.bpm)&&harmonic(a.key,b.key)
}
// A row describes the transition INTO that track. A missing file is skipped,
// while a playable track of unknown key/tempo breaks the chain of known pairs.
function paintTransitions(list,preview=false,headOnly=false){
 const playing=decks.filter(d=>d.source);
 const live=session?.fade?.committed?session.free:session?.started?session.live:
  playing.length===1?playing[0]:null;
 let previous=!preview&&live?.source?{track:live.track,name:ui('Дека ')+live.id+' · '+live.track.name,bpm:live.bpm,key:live.track.key}:null;
 const known=t=>t&&t.bpm>0&&t.key!=null&&!t.scanError;
 let updated=0;
 for(const row of list.children){
  const t=row.song;
  const absent=!t||t.missing||t.forgotten||(!preview&&session?.bad.has(t));
  if(preview){
   row.querySelector('.plStats').textContent=absent?'':(t.bpm?t.bpm+' BPM':'—')+' · '+(codeKey(t.key)||'—');
   if(absent){
    row.classList.add('plAbsent');row.querySelector('.grow small').textContent=ui('Нет доступа');
    row.title=row.description;delete row.dataset.transition;
    const mark=row.querySelector('.mixGrade');mark.textContent='';mark.removeAttribute('aria-label');mark.removeAttribute('role')
   }
  }
  if(absent)continue;
  const same=previous?.track===t;
  let state='',message='';
  if(!same&&previous){
   if(known(previous)&&known(t)){
    const tempo=tempoFits(previous.bpm,t.bpm),tone=harmonic(previous.key,t.key);
    state=tempo&&tone?'good':'poor';
    const reason=tempo&&tone?ui('Подходят темп и тональность'):
     !tempo&&!tone?ui('Не подходят темп и тональность'):!tempo?ui('Темп за пределами допуска'):ui('Не подходят тональности');
    message=reason+ui(' · допуск ±')+matchLimit+'%\n'+previous.name+' → '+t.name+'\n'+
     Number(previous.bpm.toFixed(1))+' → '+t.bpm+' BPM · '+codeKey(previous.key)+' → '+codeKey(t.key)
   }else message=ui('Для сравнения нужны BPM и тональность обоих треков')
  }else message=same?ui('Сейчас играет'):ui('Начало списка');
  const badge=row.querySelector('.mixGrade');
  row.dataset.transition=state;
  badge.textContent=state==='good'?'✓':state==='poor'?'!':'';
  badge.setAttribute('role','img');badge.setAttribute('aria-label',message);
  row.title=message+'\n'+row.description;
  if(!same)previous=t;
  if(headOnly&&++updated===2)break
 }
}
function transitionCost(a,b){
 if(!a)return 0;
 // Symmetric tempo distance avoids a preference for speeding up or slowing down.
 const gap=a.bpm>0?200*Math.abs(a.bpm-b.bpm)/(a.bpm+b.bpm):0;
 const tempo=gap+.04*gap*gap;
 if(a.key==null)return tempo;
 const steps=Math.abs(wheel(a.key)-wheel(b.key));
 const tone=a.key===b.key?0:harmonic(a.key,b.key)?1:6+Math.min(steps,12-steps);
 return tempo+tone+(goodTransition(a,b)?0:16)
}
function orderCost(items,anchor){
 let sum=0;
 for(const t of items){sum+=transitionCost(anchor,t);anchor=t}
 return sum
}
// Minimum-cost open path over all subsets, with an optional fixed predecessor.
function exactOrder(items,anchor){
 const n=items.length,size=1<<n;
 const cost=new Float64Array(size*n).fill(Infinity),prev=new Int8Array(size*n);
 const edges=items.map(a=>items.map(b=>transitionCost(a,b)));
 for(let i=0;i<n;i++)cost[(1<<i)*n+i]=transitionCost(anchor,items[i]);
 for(let mask=1;mask<size;mask++){
  for(let i=0;i<n;i++)if(mask&(1<<i)){
   const base=cost[mask*n+i];
   for(let j=0;j<n;j++)if(!(mask&(1<<j))){
    const dst=(mask|1<<j)*n+j,value=base+edges[i][j];
    if(value<cost[dst]){cost[dst]=value;prev[dst]=i}
   }
  }
 }
 let mask=size-1,last=n-1;
 for(let i=n-2;i>=0;i--)if(cost[mask*n+i]<cost[mask*n+last])last=i;
 const result=[];
 while(mask){
  result.push(items[last]);
  const before=prev[mask*n+last];mask^=1<<last;last=before
 }
 return result.reverse()
}
// For long sets try multiple starting tracks and both directions. Bound the
// distance matrix and number of starting points even for whole music folders.
function orderBlock(items,anchor){
 if(items.length<2)return items;
 let best=items,score=orderCost(items,anchor);
 function consider(path){
  const total=orderCost(path,anchor);
  if(total<score-1e-7){best=path;score=total}
 }
 if(items.length<=13){consider(exactOrder(items,anchor));return best}
 const sorted=items.slice().sort((a,b)=>a.bpm-b.bpm);
 consider(sorted);consider(sorted.slice().reverse());
 const n=sorted.length,edges=sorted.map(a=>sorted.map(b=>transitionCost(a,b)));
 const starts=new Set([items[0],...sorted.filter((_,i)=>i%Math.ceil(n/48)===0),sorted[n-1]]);
 if(anchor)starts.add(sorted.reduce((a,b)=>transitionCost(anchor,a)<=transitionCost(anchor,b)?a:b));
 for(const first of starts){
  const used=new Uint8Array(n),path=[first];
  let at=sorted.indexOf(first);used[at]=1;
  while(path.length<n){
   const row=edges[at];let next=-1;
   for(let i=0;i<n;i++)if(!used[i]&&(next<0||row[i]<row[next]))next=i;
   path.push(sorted[next]);used[next]=1;at=next
  }
  consider(path);consider(path.slice().reverse())
 }
 return best
}
function smoothOrder(items,anchor){
 if(items.length<=160)return orderBlock(items,anchor);
 const sorted=items.slice().sort((a,b)=>a.bpm-b.bpm);
 let best=items;
 for(const sequence of [sorted,sorted.slice().reverse()]){
  const path=[];
  for(let i=0;i<sequence.length;i+=96){
   path.push(...orderBlock(sequence.slice(i,i+96),path.at(-1)||anchor))
  }
  for(const candidate of [sequence,path]){
   if(orderCost(candidate,anchor)<orderCost(best,anchor)-1e-7)best=candidate
  }
 }
 return best
}
let arrangementUndo=null;
function orderAnchor(){
 // Once a transition is scheduled, the incoming deck is the predecessor.
 const d=session?.fade?session.free:session?.started?session.live:
  decks.filter(x=>x.source).length===1?decks.find(x=>x.source):null;
 if(d?.track)return {track:d.track,bpm:d.bpm,key:d.track.key};
 const first=session?.loading;
 return first?{track:first,bpm:first.bpm,key:first.key}:null
}
function arrangeQueue(){
 const anchor=orderAnchor(),fixed=[],ready=[],unknown=[];
 for(const t of upcoming){
  if(t===anchor?.track)fixed.push(t);
  else if(t.bpm>0&&Number.isFinite(t.bpm)&&t.key!=null&&!t.missing&&!t.forgotten&&!t.scanError&&!session?.bad.has(t))ready.push(t);
  else unknown.push(t)
 }
 if(!ready.length||ready.length+unknown.length<2){say(ui('Для расстановки нужны следующие треки с известным BPM и тональностью'));return}
 const ordered=smoothOrder(ready,anchor);
 const result=[...fixed,...ordered,...unknown];
 const changed=result.some((t,i)=>upcoming[i]!==t);
 if(changed){
  arrangementUndo={before:upcoming.slice(),after:result.slice()};
  upcoming=result;saveQueue();$('#queueItems').scrollTop=0
 }
 const path=anchor?.bpm>0&&anchor.key!=null?[anchor,...ordered]:ordered;
 const count=path.filter((t,i)=>i>0&&goodTransition(path[i-1],t)).length;
 say((changed?ui('Порядок обновлён'):ui('Порядок без изменений'))+(path.length>1?ui(' · Совместимых переходов — ')+count+ui(' из ')+(path.length-1):'')+
  (unknown.length?ui(' · В конце без подбора — ')+unknown.length:''))
}
function undoArrangement(){
 if(!arrangementUndo)return;
 upcoming=arrangementUndo.before;arrangementUndo=null;saveQueue();$('#queueItems').scrollTop=0;
 say(ui('Прежний порядок восстановлен'))
}
function updateQueueStatus(){
 if(arrangementUndo&&(arrangementUndo.after.length!==upcoming.length||upcoming.some((t,i)=>arrangementUndo.after[i]!==t)))arrangementUndo=null;
 $('#qUndo').disabled=!arrangementUndo;
 $('#qArrange').disabled=!queueReady||upcoming.length<2;
 updateListButtons();
 if(!session)$('#automix').title=upcoming.length?ui('Воспроизвести очередь по порядку'):ui('Подбирать непроигранные треки по BPM и тональности');
 $('#qRun').disabled=!!session?.finishing;
 $('#qRun').textContent=session?ui('Выключить'):ui('Пуск');
 $('#qRun').title=session?ui('Отключить автомикс'):ui('Запустить автомикс');
 $('#qRun').classList.toggle('on',!!session);
 $('#qClear').disabled=!upcoming.length;
 $('#qCount').textContent=upcoming.length;
 $('#queueToggle span').textContent=ui('Очередь')+(upcoming.length?' · '+upcoming.length:'');
 updateFadeHint()
}
function renderQueue(){
 updateQueueStatus();
 const list=$('#queueItems'),top=list.scrollTop,frag=document.createDocumentFragment();
 for(const [index,t] of upcoming.entries()){
  const row=document.createElement('div');
  row.className='qRow';row.song=t;
  const bad=t.missing||t.forgotten||session?.bad.has(t);
  const loaded=session?.next===t||session?.loading===t;
  row.classList.toggle('qNext',!!loaded);
  row.classList.toggle('qBad',!!bad);
  const detail=bad?ui('Недоступен · пропуск'):(loaded?ui('Далее · '):'')+(t.bpm?t.bpm+' BPM':'—')+' · '+keyText(t.key)+(seen(t)?ui(' · Играл'):'');
  row.description=row.title=t.name+' · '+t.sub;
  row.innerHTML='<span class="grip"></span><span class="qNumber">'+(index+1)+'</span><div class="grow"><div class="qLine"><div class="qTitle cut">'+esc(t.name)+'</div><b class="mixGrade"></b></div><div class="qMeta cut">'+esc(detail)+'</div></div>'+
   ui('<button class="qUp" title="Выше" aria-label="Выше" ')+(!index?'disabled':'')+ui('>↑</button><button class="qDown" title="Ниже" aria-label="Ниже" ')+(index===upcoming.length-1?'disabled':'')+ui('>↓</button><button class="qRemove" title="Убрать из очереди" aria-label="Убрать из очереди">×</button>');
  row.querySelector('.qUp').onclick=()=>moveQueued(t,upcoming.indexOf(t)-1);
  row.querySelector('.qDown').onclick=()=>moveQueued(t,upcoming.indexOf(t)+1);
  row.querySelector('.qRemove').onclick=()=>removeQueued(t);
  row.onpointerdown=e=>{
   if(drag||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
   e.preventDefault();document.body.setPointerCapture(e.pointerId);
   drag={track:t,row,id:e.pointerId,x:e.clientX,y:e.clientY,queued:true}
  };
  frag.append(row)
 }
 paintTransitions(frag);
 list.replaceChildren(frag);
 if(!upcoming.length)list.innerHTML=ui('<div class="qEmpty">Перетащите треки сюда<br><small>Или выберите «В очередь автомикса»<br>правой кнопкой мыши</small></div>');
 list.scrollTop=top
}
function queuePos(e){
 const el=document.elementFromPoint(e.clientX,e.clientY);
 if(el?.closest('#queueToggle'))return upcoming.length;
 if(!el?.closest('#playlist'))return -1;
 const list=$('#queueItems'),rect=list.getBoundingClientRect();
 const y=e.clientY-rect.top+list.scrollTop;
 if(!list.firstElementChild||!upcoming.length)return 0;
 const exact=y/list.firstElementChild.offsetHeight;
 const index=Math.floor(exact);
 if(drag?.queued&&Math.abs(exact-index-.5)<.2)return index+Number(upcoming.indexOf(drag.track)<index);
 return clamp(Math.floor(exact+.5),0,upcoming.length)
}
function clearQueueDrag(){
 $('#playlist').classList.remove('qOver');$('#queueToggle').classList.remove('qOver');
 $$('.qBefore,.qAfter').forEach(el=>el.classList.remove('qBefore','qAfter'))
}
function hoverQueue(e){
 clearQueueDrag();
 const i=queuePos(e);
 if(i<0)return;
 const list=$('#queueItems');
 $('#playlist').classList.add('qOver');$('#queueToggle').classList.add('qOver');
 if(list.children[i])list.children[i].classList.add('qBefore');
 else list.lastElementChild?.classList.add('qAfter')
}
function queueAutoScroll(){
 if(!drag?.card||!drag.pointer)return;
 const list=$('#queueItems'),box=list.getBoundingClientRect(),{clientX:x,clientY:y}=drag.pointer;
 if(x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom){
  const step=y-box.top<20?-7:box.bottom-y<20?7:0;
  if(step){list.scrollTop+=step;hoverQueue(drag.pointer)}
 }
 requestAnimationFrame(queueAutoScroll)
}
function setupQueue(){
 $('#qArrange').onclick=arrangeQueue;
 $('#qUndo').onclick=undoArrangement;
 $('#plSave').onclick=()=>listProblem?say(ui('Хранилище плейлистов недоступно')):playlistNameDialog();
 $('#plBrowse').onclick=()=>browsePlaylists();
 $('#queueToggle').onclick=()=>showQueue(!queueOpen);
 $('#qClose').onclick=()=>showQueue(false);
 $('#qRun').onclick=toggleAutomix;
 $('#continueMix').checked=afterQueue;
 $('#continueMix').onchange=e=>{afterQueue=e.target.checked;save('afterQueue',afterQueue);if(session)session.retry=0;updateListButtons()};
 $('#fadeUnit').value=fadeUnit;$('#fadeLength').value=fadeLength;
 $('#fadeLength').max=fadeUnit==='seconds'?60:64;
 $('#fadeLength').onchange=$('#fadeUnit').onchange=()=>{editDuration();updateListButtons()};
 $('#fadeLength').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
 $('#qClear').onclick=()=>{
  modal(ui('Очистить очередь?'),ui('<p>Треки останутся в медиатеке. Уже начатый переход завершится.</p><div class="form"><button id="qCancel">Отмена</button><button id="qConfirm" class="bright">Очистить</button></div>'));
  $('#qCancel').onclick=closeModal;$('#qConfirm').onclick=()=>{upcoming=[];setListSource('');saveQueue();closeModal()}
 };
 const pane=$('#playlist');
 pane.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();e.stopPropagation();pane.classList.add('qOver')}};
 pane.ondragleave=e=>{if(!pane.contains(e.relatedTarget))clearQueueDrag()};
 pane.ondrop=e=>{
  e.preventDefault();e.stopPropagation();clearQueueDrag();
  if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files],null,null,false,true)
 };
 showQueue(queueOpen);renderQueue()
}



const sideOf=d=>d===decks[0]?0:1;
function queueMessage(title,line){
 const head=$('#queueName'),body=$('#queueInfo');
 if(head.textContent!==title){head.textContent=title;head.title=title}
 if(body.textContent!==line)body.textContent=line
}
function sessionUI(){
 renderQueue();
 const active=!!session,btn=$('#automix');
 document.body.classList.toggle('automixing',active);
 $('#mixQueue').hidden=!active;
 btn.setAttribute('aria-pressed',String(active));btn.classList.toggle('on',active);
 btn.disabled=false;$('#leaveMix').disabled=false;
 $('#matchBase').disabled=active;
 $('#matchBase').value=active?session.live.id:matchBase;
 if(active)btn.title=ui('Отключить автомикс, оставив музыку играть');
 $('#auto').disabled=active;
 $('#auto span').textContent=active?ui('Подбор…'):ui('Автопереход к ')+(cross<.5?'B':'A');
 if(active)$$('.focus').forEach(el=>el.classList.remove('focus'));
 else{step=-1;lesson()}
}
function mixPosition(f,now){
 return f.from+(f.to-f.from)*clamp((now-f.start)/(f.end-f.start),0,1)
}
function releaseAutoFade(s){
 const f=s.fade;if(!f)return;
 const now=ctx.currentTime;
 for(const d of decks)d.out.gain.cancelScheduledValues(now);
 if(now<f.start&&s.free.source===f.source)s.free.stop();
 s.fade=null;mix(mixPosition(f,now))
}
function endSession(message=''){
 const s=session;if(!s)return;
 stopAudition(s.free);session=null;
 releaseAutoFade(s);
 sessionUI();
 refreshMatches();
 if(message)say(message)
}
function manualControl(){
 if(session)endSession(ui('Автомикс выключен · ручное управление'))
}
function belongsToMix(t){
 return t&&!t.demo&&!t.missing&&!t.scanError&&!t.forgotten&&t.bpm>0&&t.key!=null
  &&!seen(t)&&(!folderChoice||(t.folder&&under(t.folder,folderChoice)))
}
function eligible(s,t,check=matcher(s.live)){
 return belongsToMix(t)&&!s.used.has(trackKey(t))&&!s.bad.has(t)&&check(t).fit
   &&(t.duration-(t.offset||0))*t.bpm/60>=4
}
function pickNext(s){
 const check=matcher(s.live);
 let best=null,score=Infinity;
 for(const t of tracks){
  if(!eligible(s,t,check))continue;
  const delta=Math.abs(s.live.bpm-t.bpm)+(s.live.track.key===t.key?0:.001);
  if(delta<score){score=delta;best=t}
 }
 return best
}
function releaseSong(t){
 if(t&&!t.demo&&!decks.some(d=>d.track===t)){delete t.buf;delete t.detail}
}
async function loadForMix(s,t,d,first){
 s.loading=t;renderQueue();
 queueMessage(ui('Загружаю на ')+d.id+' · '+t.name,ui('Анализ и подготовка трека'));
 const version=++d.version;
 try{
  await decode(t);
  if(session!==s||version!==d.version||d.source)return;
  if(!(first?firstChoice(s)===t:stillNext(s,t)))return;
  const previous=d.track;
  d.load(t);d.repeat(false);releaseSong(previous);
  t.openOnResult=false;
  if(!$('#lyrics').hidden)autoSearch(t);
  if(first)startLive(s);
  else{
   s.next=t;
   const rate=s.live.bpm/t.bpm;
   d.sync=!!s.live.bpm&&!!t.bpm&&rate>=.75&&rate<=1.25;
   d.rate(d.sync?rate:1);d.pos=d.sync?t.offset||0:0;
   s.plan=planMix(s);s.targetBpm=s.live.bpm
  }
 }catch(err){
  if(session!==s)return;
  s.bad.add(t);
  if(t.disk&&err.message==='missing')t.missing=true;
  else t.scanError=true;
  if(!drag)render();
  say(ui('Автомикс пропустил файл · ')+t.name)
 }finally{
  s.loading=null;
  if(d.version===version&&d.track!==t)releaseSong(t);
  renderQueue()
 }
}
function startLive(s){
 const d=s.live;
 if(!d.track||(!s.custom&&(!d.bpm||d.track.key==null))){endSession(ui('Укажите BPM и тональность на деке ')+d.id);return}
 if(+d.volume.value===0){endSession(ui('Поднимите громкость деки ')+d.id);return}
 if(d.loop)d.repeat(false);
 mix(sideOf(d));
 if(!d.source){
  if(d.at()>=d.track.duration-.1)d.pos=0;
  d.start()
 }
 s.started=true;s.used.add(trackKey(d.track));s.retry=0;removeQueued(d.track)
}
function toggleAutomix(){
 if(session){
  if(session.fade&&ctx.currentTime>=session.fade.start){
   session.finishing=true;updateQueueStatus();
   $('#automix').disabled=true;$('#leaveMix').disabled=true;
   queueMessage(ui('Завершаю переход'),ui('Следующий трек продолжит играть без автомикса'));
   return
  }
  endSession(ui('Автомикс выключен'));return
 }
 if(!queueReady){say(ui("Дождитесь загрузки медиатеки"));return}
 const running=decks.filter(d=>d.source);
 if(!upcoming.length&&!decks.every(d=>d.track)&&!tracks.some(belongsToMix)){say(ui('Выберите папку с музыкой и дождитесь анализа треков'));return}
 if(running.length>1||auto){say(ui('Оставьте одну играющую деку перед запуском автомикса'));return}
 wake();
 const preferred=referenceDeck();
 const live=running[0]||(!upcoming.length&&[preferred,preferred.other].find(d=>belongsToMix(d.track)))||preferred;
 if(!upcoming.length&&running.length&&(!live.bpm||live.track.key==null)){say(ui('Укажите BPM и тональность играющего трека'));return}
 const s=session={live,custom:upcoming.length>0,free:live.other,started:false,used:new Set(),bad:new Set(),retry:0,loading:null,next:null,fade:null};
 for(const d of decks)if(d.track)d.version++;
 sessionUI();
 if(running.length||(!s.custom&&belongsToMix(live.track)))startLive(s);
 pumpMix()
}
function planMix(s,immediate=false){
 const a=s.live,b=s.free,beat=60/(a.bpm||120),now=ctx.currentTime;
 const end=a.when+(a.track.duration-a.pos)/a.speed;
 const zero=a.when+((a.track.offset||0)-a.pos)/a.speed;
 const earliest=Math.max(now+.065,a.when);
 const limit=.4*Math.min(a.track.duration/a.speed,(b.track.duration-b.pos)/b.speed);
 let length=Math.min(requestedFade(a.bpm),limit);
 if(fadeUnit==='beats'&&length>=beat)length=Math.floor(length/beat+1e-6)*beat;
 let start=immediate?earliest:Math.max(earliest,end-length-.04);
 if(a.bpm){
  const first=Math.ceil((earliest-zero)/beat);
  let index=immediate?first:Math.max(first,Math.floor((start-zero)/beat));
  if(!immediate&&length>=4*beat&&index>=first+3)index-=mod(index,4);
  start=zero+index*beat
 }
 if(start>end-.25)start=earliest;
 const finish=Math.min(start+length,end-.02);
 return {start,end:finish,beats:Math.max(1,Math.round((finish-start)/beat))}
}
function scheduleMix(s){
 const a=s.live,b=s.free,p=s.plan,now=ctx.currentTime;
 if(p.start<now+.025){s.plan=planMix(s,true);return}
 if(p.end-p.start<.09){endSession(ui('Недостаточно времени для плавного перехода'));return}
 b.start(p.start);
 const f=s.fade={...p,from:sideOf(a),to:sideOf(b),source:b.source};
 const g=a.out.gain,h=b.out.gain;
 // Equal-power sine and cosine envelopes, independent of animation frame rate.
 g.setValueAtTime(1,f.start);h.setValueAtTime(0,f.start);
 for(let i=1;i<=80;i++){
  const phase=i/80,at=f.start+phase*(f.end-f.start);
  g.linearRampToValueAtTime(i===80?0:Math.cos(phase*Math.PI/2),at);
  h.linearRampToValueAtTime(Math.sin(phase*Math.PI/2),at)
 }
 $('#auto').disabled=true;$('#auto span').textContent=ui('Переход ')+a.id+' → '+b.id
}
function advanceMix(s){
 const a=s.live,b=s.free;
 s.fade=null;mix(sideOf(b));a.stop();a.pos=a.cue;a.sync=false;a.rate(1);
 s.live=b;s.free=a;s.used.add(trackKey(b.track));s.next=null;s.plan=null;s.retry=0;
 $('#matchBase').value=b.id;
 $('#auto span').textContent=ui('Подбор…');$('#auto').disabled=true;
 renderQueue();
 if(s.finishing)endSession(ui('Автомикс выключен · играет дека ')+b.id)
}
function invalidateNext(s){
 stopAudition(s.free);
 if(s.fade)releaseAutoFade(s);
 s.next=null;s.plan=null;s.retry=0;renderQueue();
 $('#auto').disabled=true;$('#auto span').textContent=ui('Подбор…')
}
function mixNow(){
 const s=session;
 if(!s?.next||s.fade||+s.free.volume.value===0)return;
 s.plan=planMix(s,true);pumpMix()
}
function pumpMix(){
 const s=session;if(!s)return;
 const now=ctx.currentTime,a=s.live,b=s.free;
 if(s.fade){
  const f=s.fade;
  if(now>=f.start&&!f.committed){f.committed=true;removeQueued(s.next)}
  if(b.source!==f.source){endSession(ui('Автомикс остановлен · проверьте вторую деку'));return}
  if(now<f.start&&(!stillNext(s,s.next)||+b.volume.value===0)){
   invalidateNext(s);return
  }
  cross=mixPosition(f,now);range($('#cross'),cross*1000);
  if(now>=f.end){advanceMix(s);return}
  if(!s.finishing)queueMessage(a.id+' → '+b.id+' · '+b.track.name,
   now<f.start?ui('Старт через ')+Math.ceil(f.start-now)+ui(' с'):ui('Плавный переход · осталось ')+Math.ceil(f.end-now)+ui(' с'));
  return
 }
 if(s.started&&!a.source){
  if(s.custom&&nextQueued(s)){s.started=false;s.next=null;s.plan=null;s.retry=0}
  else {endSession(ui('Автомикс завершён · трек доиграл до конца'));return}
 }
 if(s.loading)return;
 if(!s.started){
  const first=firstChoice(s);
  if(first){loadForMix(s,first,a,true);return}
  if(scanRunning||scanRequested||jobCount){queueMessage(ui('Жду анализа треков'),ui('Ищу первый трек с BPM и тональностью'));return}
  endSession(s.custom?ui('В очереди нет доступных файлов'):ui('Добавьте музыку или выберите папку с непроигранными треками'));return
 }
 if(s.next&&(!stillNext(s,s.next)||s.targetBpm!==a.bpm))invalidateNext(s);
 if(!s.next){
  if(now<s.retry)return;
  const next=nextQueued(s)||((!s.custom||afterQueue)&&pickNext(s));
  if(next){loadForMix(s,next,b,false);return}
  s.retry=now+1;
  if(s.custom&&!afterQueue){
   queueMessage(upcoming.length?ui('Нет доступных файлов в очереди'):ui('Последний трек очереди · ')+a.track.name,ui('Добавьте треки или включите «Дальше автоподбор»'));return
  }
  queueMessage(scanRunning||jobCount?ui('Жду анализа треков'):ui('Нет подходящих треков · текущий доиграет до конца'),
   ui('Выберите другую папку или увеличьте допуск BPM'));
  return
 }
 if(+b.volume.value===0){
  queueMessage(ui('Поднимите громкость деки ')+b.id,ui('Ожидает · ')+s.next.name);
  $('#auto').disabled=true;return
 }
 const left=s.plan.start-now;
 $('#auto').disabled=false;$('#auto span').textContent=ui('Свести сейчас');
 queueMessage(ui('Далее на ')+b.id+' · '+s.next.name,
  (b.sync?s.next.bpm.toFixed(1)+' BPM · '+keyText(s.next.key):ui('Без SYNC'))+ui('   /   Переход через ')+time(Math.max(0,Math.ceil(left)))+' · '+Number((s.plan.end-s.plan.start).toFixed(1))+ui(' с'));
 if(left<=1.6)scheduleMix(s)
}
$('#automix').onclick=toggleAutomix;
setInterval(pumpMix,80);

$("#leaveMix").onclick=toggleAutomix;

function frame(){
 if(auto&&!decks[auto.to].source){auto=null;mix(cross)}
 if(auto){let f=clamp((ctx.currentTime-auto.t)/auto.duration,0,1);mix(auto.from+(auto.to-auto.from)*f);if(f>=1){auto=null;mix(cross)}}
 levelLights();refreshMatches();
 updateLanes();lesson();requestAnimationFrame(frame)
}
function mix(x){
 cross=x;range($('#cross'),x*1000);
 decks.forEach((d,i)=>ramp(d.out.gain,i?Math.sin(x*Math.PI/2):Math.cos(x*Math.PI/2)));
 if(session)return;
 const txt=auto?ui('Остановить переход'):ui('Автопереход к ')+(x<.5?'B':'A');if($('#auto span').textContent!==txt)$('#auto span').textContent=txt
}
function transition(){
 if(session){mixNow();return}
 if(auto){auto=null;mix(cross);return}
 let to=cross<.5?1:0,d=decks[to];if(!d.track)return;
 if(d.bpm&&d.other.bpm&&Math.abs(d.bpm-d.other.bpm)>.05)d.match();
 if(!d.source){if(!d.sync&&d.bpm&&d.other.bpm&&Math.abs(d.bpm-d.other.bpm)<.05)d.match();d.start()}
 auto={from:cross,to,t:Math.max(ctx.currentTime,d.when),duration:requestedFade(d.bpm)}
}
function lesson(){
 if(session||!guide||!decks[1]?.track||!decks[0]?.track)return;
 let [a,b]=decks,ok=a.bpm&&b.bpm&&Math.abs(a.bpm-b.bpm)<.08;
 const i=cross>.98&&b.source?(a.source?5:6):cross>.03&&!a.source?0:!a.source?1:!ok?2:!b.source?3:4;
 if(step===i)return;step=i;
 const hints=[
 [ui('Подготовьте микшер'),ui('Передвиньте кроссфейдер влево, к A. Так сначала будет слышна только первая дека.'),'#cross'],
 [ui('Запустите первую деку'),ui('Нажмите «Пуск» на деке A. Слушайте ритм и считайте удары до четырёх.'),'#A .play'],
 [ui('Сравняйте темп'),a.bpm&&b.bpm?ui('Нажмите SYNC на деке B. Её темп подстроится под A. BPM — число ударов в минуту.'):ui('Нажмите на BPM и введите темп вручную. Затем нажмите SYNC на B.'),'#B .sync'],
 [ui('Запустите вторую деку'),ui('Нажмите «Пуск» на B. После SYNC трек вступит в такт. Пока фейдер слева, B не слышно.'),'#B .play'],
 [ui('Плавно перейдите к B'),ui('Ведите кроссфейдер вправо за 16 ударов. В середине убавьте «Бит» на A или бас во вкладке «Эквалайзер».'),'#cross'],
 [ui('Переход завершён'),ui('Теперь слышна только B. Поставьте A на паузу и загрузите следующий трек.'),null],
 [ui('Переход завершён'),ui('Подберите следующий трек для A или нажмите «Сначала», чтобы повторить урок.'),null]];
 let [head,tip,sel]=hints[i];$('#topic').textContent=head;$('#tip').textContent=tip;
 $('#steps').innerHTML=(i>=5?ui('Готово'):ui('Шаг ')+Math.max(1,i)+ui(' из 4'))+'<div>'+[1,2,3,4].map(k=>'<span class="'+(i>=k?'done':'')+'"></span>').join('')+'</div>';
 $$('.focus').forEach(e=>e.classList.remove('focus'));if(sel)$(sel).classList.add('focus')
}
function training(on){guide=on;$('#coach').hidden=!on;$('#guideBtn').classList.toggle('active',on);$$('.focus').forEach(e=>e.classList.remove('focus'));step=-1;lesson()}
$('#guideBtn').onclick=()=>{if(session){manualControl();training(true)}else training(!guide)};$('#hide').onclick=()=>training(false);
$('#restart').onclick=()=>{manualControl();clearEQ();for(const el of $$('.partsPot input'))set(el,100);stopMonitoring();auto=null;mix(0);decks.forEach((d,i)=>{if(tracks[i]?.demo){const t=tracks[i];t.bpm=i?125:120;t.offset=0;d.load(t);set(d.volume,85);set(d.bass,0);if(d.phone.classList.contains('on'))d.monitor()}});training(true);render()};
let pickerTarget=null,linkTarget=null,tab='local',counter=0;
const links=storage('links',[]);
const services=[['Spotify','https://open.spotify.com/','open.spotify.com','spotify.link'],[ui('Яндекс Музыка'),'https://music.yandex.ru/','music.yandex.ru','music.yandex.com','music.yandex.kz','music.yandex.by','music.yandex.uz'],[ui('VK Музыка'),'https://vk.com/music','vk.com','vk.ru','m.vk.com','m.vk.ru','music.vk.com','music.vk.ru','vk.cc']];
// Store a local copy exclusively for files explicitly attached to a saved link.
let dbReady;
function audioStore(key,op,file){
 if(!dbReady)dbReady=new Promise((resolve,reject)=>{
  const req=indexedDB.open('PulseLinkedAudio',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('audio');
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 });
 return dbReady.then(db=>new Promise((resolve,reject)=>{
  const tx=db.transaction('audio',op==='get'?'readonly':'readwrite'),store=tx.objectStore('audio');
  const req=op==='put'?store.put(file,key):store[op](key);
  tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 }))
}
async function restore(){
 for(const l of links.slice())if(l.uid&&l.file)try{
  const file=await audioStore(l.uid,'get');
  if(file&&!l.track&&links.includes(l))l.track={file,name:l.name,sub:service(l.url)?.[0]||ui('Локальный файл'),k:counter++}
 }catch{say(ui('Не удалось открыть сохранённые аудиофайлы'))}
 if(tab==='online')render()
}
function service(value){try{let u=new URL(value);if(!u.username&&!u.password&&u.protocol==='https:'&&!u.port)return services.find(s=>s.slice(2).includes(u.hostname))}catch{}}
function linkMenu(){
 modal(ui('Ссылка на трек или плейлист'),`${ui("<p>Откройте сервис, скопируйте ссылку через «Поделиться» и вставьте её сюда. Сохраняются только название и ссылка. Вход в аккаунт и потоковое сведение недоступны.</p><div class=\"form\">")}${services.map(s=>'<a class="external" target="_blank" rel="noopener" href="'+s[1]+'">'+s[0]+'</a>').join('')}${ui("</div>\n <label>Ссылка<input type=\"url\" id=\"url\" placeholder=\"https://…\" maxlength=\"1600\"></label><label>Название<input id=\"label\" placeholder=\"Исполнитель — Трек\" maxlength=\"160\"></label>\n <p class=\"small\">Можно связать запись с аудиофайлом на компьютере. Прикреплённая копия останется в программе до удаления закладки.</p><button class=\"bright\" id=\"save\">Сохранить ссылку</button><p id=\"msg\"></p>")}`);
 $('#save').onclick=()=>{let url=$('#url').value.trim(),s=service(url);if(!s){$('#msg').textContent=ui('Нужна HTTPS-ссылка Spotify, Яндекс Музыки или VK.');return}
 let item={uid:crypto.randomUUID(),name:$('#label').value.trim()||s[0]+' '+(links.length+1),url};
 links.unshift(item);persist();closeModal();switchTo('online')}
}
function persist(){save('links',links.map(({url,name,file,uid})=>({url,name,file,uid})))}
function switchTo(t){tab=t;pageNumber=0;$('#query').value='';render()}
function render(){
 let online=tab==='online';$('#local').classList.toggle('active',!online);$('#online').classList.toggle('active',online);
 $('#services').hidden=!online;
 $('#matchTools').hidden=$('#trackHead').hidden=online;
 if(online&&$('.library').classList.contains('expanded'))expandList(false);
 $('.library').classList.toggle('tableView',!online);
 $('#services').innerHTML=services.map(s=>'<a href="'+s[1]+'" rel="noopener" target="_blank">'+s[0]+' ↗</a>').join('')+ui('<p>Закладки открываются в браузере. Для сведения прикрепите свой аудиофайл. Копия сохранится на этом компьютере до удаления закладки.</p>');
 let rows=$('#list');rows.replaceChildren();
 let q=$('#query').value.trim().toLowerCase();
 for(let t of songsToShow(online,q)){
 let s=online?service(t.url):null;if(online&&!s)continue;
 let sub=online?s[0]+(t.file?' · '+t.file:''):t.sub+(t.folder?' · '+leaf(t.folder):'');
 let row=document.createElement('div');row.className=online?'row':'row songRow';let track=online?t.track:t;
 row.innerHTML=`${online?'<canvas class="cover"></canvas><div class="grow"><div class="title cut">'+esc(t.name)+'</div><div class="sub">'+esc(sub)+'</div></div><a target="_blank" class="external" rel="noopener" href="'+esc(t.url)+ui('">Открыть ')+ico('external')+'</a><button class="attach">'+(track?ui('Заменить'):ui('Прикрепить файл'))+'</button>':
 '<canvas class="cover"></canvas><div class="grow"><span class="title cut"></span></div><div class="artistCell cut"></div><div class="remixCell cut"></div><div class="durationCell meta"></div><div class="tempoCell meta"></div><div class="keyCell"></div><span class="fit"></span>'}
 <div class="actions">${track?['A','B'].map(id=>'<button class="load '+id+ui('">На ')+id+'</button>').join(''):''}${ui("\n <button title=\"Убрать из списка\" class=\"flat square remove\" ")}${t.demo?'style="visibility:hidden"':''}>${ico('x')}</button></div>`;
 art(row.querySelector('canvas'),track?.k??services.indexOf(s)+2);
 if(!online)populateRow(row,t);
 if(track){
  if(online&&track.missing){
   row.classList.add('offline');const flag=document.createElement('span');flag.className='unavailable';flag.textContent=ui('Нет доступа');row.querySelector('.grow').after(flag)
  }
  row.song=track;
  const badge=document.createElement('span');badge.className='playedBadge';badge.textContent=ui('✓ Проигран');
  if(online)row.querySelector('.grow').after(badge);else row.querySelector('.grow').append(badge);makeDraggable(row,track)
 }
 if(online)row.querySelector('.attach').onclick=()=>pick(null,t);
 row.querySelectorAll('.load').forEach((el,i)=>el.onclick=async()=>{el.disabled=true;await put(track,decks[i]);el.disabled=false});
 row.querySelector('.remove').onclick=()=>{if(online){
  const remove=async()=>{if(t.uid&&t.file)try{await audioStore(t.uid,'delete')}catch{say(ui('Не удалось удалить локальную копию'));return}
   removeQueued(t.track);links.splice(links.indexOf(t),1);persist();closeModal();render()};
  modal(ui('Удалить закладку?'), '<p>«'+esc(t.name)+ui('» и прикреплённая копия будут удалены из закладок. Исходный файл на диске сохранится.</p><button id="removeLink">Удалить закладку</button>'));
  $('#removeLink').onclick=remove;return
 }else{forgetTrack(t);return}render()};
 rows.append(row)}
 if(!rows.children.length)rows.innerHTML='<div class="empty">'+(!online&&onlyMatches?emptyMatches():hidePlayed?ui('Нет подходящих треков. Проверьте фильтр в разделе «Сет».'):q?ui('Ничего не найдено'):online?ui('Нажмите «Сервисы», чтобы сохранить первую ссылку.'):ui('Добавьте файлы или перетащите их сюда'))+'</div>';
 if(!online)coverShelf();else $('#covers').replaceChildren();refreshHistory();paint();refreshMatches(true)
}
function pick(d,l=null){pickerTarget=d;linkTarget=l;$('#picker').multiple=!l;$('#picker').click()}
// Use pointer capture for library tracks so the drag stays inside the WebView.
let drag=null;
function highlightDeck(d){
 for(const deck of decks){
  deck.el.classList.toggle('hover',deck===d);
  if(deck===d)deck.el.dataset.drop=(deck.source?ui('Заменить играющий трек на '):ui('Загрузить на деку '))+deck.id
 }
}
function targetDeck(e){
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 const expanded=hit?.closest('[data-deck]');
 if(expanded)return decks.find(d=>d.id===expanded.dataset.deck);
 const zone=hit?.closest('.deck');
 return decks.find(d=>d.el===zone)
}
function makeDraggable(row,track){
 row.classList.add('draggable');
 row.title=(track.path?track.path+'\n':'')+ui('Потяните любой кнопкой мыши или нажмите правую кнопку для выбора деки');
 row.oncontextmenu=e=>e.preventDefault();
 const grip=document.createElement('span');grip.className='grip';grip.setAttribute('aria-hidden','true');row.prepend(grip);
 row.onpointerdown=e=>{
  if(drag||!e.isPrimary||![0,2].includes(e.button)||e.target.closest('button,a,input,.actions'))return;
  if(e.pointerType==='touch'&&!e.target.closest('.grip,.cover'))return;
  e.preventDefault();
  document.body.setPointerCapture(e.pointerId);
  drag={track,row,id:e.pointerId,x:e.clientX,y:e.clientY,right:e.button===2}
 }
}
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.card){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
  const card=drag.card=document.createElement('div');
  card.id='dragCard';card.innerHTML='<canvas class="cover"></canvas><strong class="cut"></strong>';
  card.lastElementChild.textContent=drag.track.name;paintCover(card.firstElementChild,drag.track);
  document.body.append(card);drag.row.classList.add('moving');document.body.classList.add('dragging');
  requestAnimationFrame(queueAutoScroll)
 }
 drag.pointer=e;hoverQueue(e);
 const d=targetDeck(e);
 highlightDeck(d);
 drag.card.className=d?.id||'';
 drag.card.style.left=clamp(e.clientX+16,4,innerWidth-drag.card.offsetWidth-18)+'px';
 const height=drag.card.offsetHeight;
 let top=clamp(e.clientY+16,4,innerHeight-height-8);
 if(d){
  const box=d.el.getBoundingClientRect(),center=box.top+box.height/2;
  if(top<center+38&&top+height>center-38){
   top=center+38+height<innerHeight-8?center+38:center-38-height
  }
 }
 drag.card.style.top=Math.max(4,top)+'px'
});
function finishDrag(e,release=false){
 if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
 const {card,row,track,id,right,shelf,queued}=drag;
 const slot=card&&release?queuePos(e):-1;drag=null;clearQueueDrag();
 const d=card&&release?targetDeck(e):null;
 card?.remove();row.classList.remove('moving');document.body.classList.remove('dragging');
 highlightDeck(null);
 if(document.body.hasPointerCapture(id))document.body.releasePointerCapture(id);
 if(!card&&release&&!right&&(shelf||row.classList.contains('songRow')))selectSong(track,shelf);
 if(slot>=0){
  if(queued){
   const old=upcoming.indexOf(track);moveQueued(track,slot-(old<slot?1:0))
  }else queueInsert([track],slot)
 }
 else if(d)put(track,d);
 else if(right&&release&&!card)openTrackMenu(track,e.clientX,e.clientY)
}
window.addEventListener('pointerup',e=>finishDrag(e,true));
window.addEventListener('pointercancel',e=>finishDrag(e));
document.body.addEventListener('lostpointercapture',e=>{if(e.target===document.body)finishDrag(e)});
window.addEventListener('blur',()=>finishDrag());
window.addEventListener('keydown',e=>{if(e.key==='Escape')finishDrag()});
function drop(el,d){
 el.ondragover=e=>{
  e.preventDefault();e.stopPropagation();
  if(!e.dataTransfer.types.includes('Files')){e.dataTransfer.dropEffect='none';return}
  e.dataTransfer.dropEffect='copy';
  if(d)highlightDeck(d);else el.classList.add('hover')
 };
 el.ondragleave=e=>{if(!el.contains(e.relatedTarget))el.classList.remove('hover')};
 el.ondrop=e=>{
  e.preventDefault();e.stopPropagation();el.classList.remove('hover');
  if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files],d)
 }
}
// Native imports retain paths. File-only browser inputs can also be saved as blobs.
const native=window.chrome?.webview;
const catalogRequests=new Map(),catalogMeta=new Map();
let folders=[],folderChoice=storage('libraryFolder',''),pageNumber=0,dbPromise,libraryReady,jobCount=0;
const pageSize=80;
function libraryDB(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open('PulseCollection',1);
  req.onupgradeneeded=()=>{for(const name of ['tracks','meta'])req.result.createObjectStore(name,{keyPath:'id'})};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 });
 return dbPromise
}
async function stored(store,action,value){
 const db=await libraryDB();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(store,action==='getAll'?'readonly':'readwrite'),os=tx.objectStore(store);
  const req=action==='getAll'?os.getAll():os[action](value);
  tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
}
// Separate the short analysis buffer from decoded tracks held by the decks.
let bpmOrder=storage('bpmOrder',0),tempoWorker,tempoDecoder,scanRunning=false,scanRequested=false;
let sortTimer=0,lastSort=0;
function bpmLabel(t){
 if(t.bpm)return (t.estimated?'≈ ':'')+t.bpm+' BPM';
 if(t.missing)return '—';
 if(t.scanError)return ui('Ошибка');
 return t.bpm===0?ui('Неясно'):'…'
}
let selectedSong=null,matchSnapshot=[],matchBase=storage('matchBase','auto'),matchLimit=storage('matchLimit',5);
const sortNames={name:ui('Название'),artist:ui('Исполнитель'),remix:ui('Ремикс'),duration:ui('Длительность'),bpm:ui('Темп'),key:ui('Тональность')};
let sortField=storage('sortField','bpm');
if(!Object.hasOwn(sortNames,sortField))sortField='bpm';
const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'});
function expandList(on){
 $('.library').classList.toggle('expanded',on);
 const btn=$('#enlarge');
 btn.title=on?ui('Свернуть медиатеку (Esc)'):ui('Развернуть медиатеку');
 btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-expanded',String(on));
 btn.textContent=on?'×':'⛶'
}
$('#enlarge').onclick=()=>expandList(!$('.library').classList.contains('expanded'));
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#dialog').open&&$('#trackMenu').hidden&&$('.library').classList.contains('expanded'))expandList(false)
});
const artistOf=t=>t.sub===ui('Локальный файл')?'':t.sub;
function fieldValue(t){
 switch(sortField){
  case 'key':return t.key==null?null:wheel(t.key)*2+Number(t.key<12);
  case 'name':return libraryTitle(t);
  case 'artist':return artistOf(t);
  case 'remix':return remixOf(t);
  default:return t[sortField]
 }
}
function compareTracks(a,b){
 const x=fieldValue(a),y=fieldValue(b);
 if(!x||!y)return Number(!!y)-Number(!!x);
 return (typeof x==='number'?x-y:collator.compare(x,y))*bpmOrder
}
function showOrder(){
 for(const el of $$('#trackHead button')){
  const field=el.dataset.sort,order=field===sortField?bpmOrder:0;
  el.textContent=sortNames[field]+(order===1?' ↑':order===-1?' ↓':field==='bpm'?' ↕':'');
  el.classList.toggle('on',!!order);
  el.title=(field==='bpm'?ui('Темп в BPM. '):'')+(order===1?ui('Сортировать по убыванию'):order===-1?ui('Вернуть исходный порядок'):ui('Сортировать по возрастанию'))
 }
}
for(const el of $$('#trackHead button'))el.onclick=()=>{
 bpmOrder=sortField!==el.dataset.sort||!bpmOrder?1:bpmOrder===1?-1:0;
 sortField=el.dataset.sort;save('bpmOrder',bpmOrder);save('sortField',sortField);
 showOrder();pageSelect(0)
};
showOrder();
$('#matchBase').value=matchBase;$('#rangeLimit').value=matchLimit;
let onlyMatches=false;
$('#onlyMatches').onclick=()=>{
 onlyMatches=!onlyMatches;
 $('#onlyMatches').setAttribute('aria-pressed',String(onlyMatches));
 pageSelect(0)
};
function updateMatchSettings(){
 if(onlyMatches)pageSelect(0);else refreshMatches(true)
}
$('#matchBase').onchange=e=>{matchBase=e.target.value;save('matchBase',matchBase);updateMatchSettings()};
$('#rangeLimit').onchange=e=>{matchLimit=+e.target.value;save('matchLimit',matchLimit);paintTransitions($('#queueItems'));updateMatchSettings()};
function referenceDeck(){
 if(session)return session.live;
 if(matchBase!=='auto')return decks[matchBase==='A'?0:1];
 const [a,b]=decks;
 if(!!a.source!==!!b.source)return a.source?a:b;
 return cross<=.5?a:b
}
function emptyMatches(){
 const d=referenceDeck();
 if(!d.bpm||d.track?.key==null)return ui('Для подбора нужны BPM и тональность на деке ')+d.id+ui('. Выберите другую деку или отключите «Только подходящие».');
 if(scanRunning)return ui('Идёт анализ. Подходящие треки появятся здесь автоматически.');
 return ui('В этом списке не осталось подходящих непроигранных треков. Увеличьте допуск BPM или отключите «Только подходящие».')
}
// One compatibility rule for the highlighted cells and the full-library filter.
function matcher(d){
 const t=d.track,refId=t&&trackKey(t),bpm=d.bpm;
 return item=>{
  const self=!!t&&(item===t||trackKey(item)===refId);
  const ok=!self&&!item.missing&&!item.scanError;
  const tempo=ok&&tempoFits(bpm,item.bpm);
  const tone=!!(ok&&harmonic(t?.key,item.key));
  return {self,tempo,tone,fit:tempo&&tone}
 }
}
function refreshMatches(force=false){
 const d=referenceDeck(),t=d.track;
 const next=[d,t,d.bpm,t?.key,...decks.flatMap(z=>[z.track,z.track?.key,z.bpm,!!z.source]),!!session?.fade?.committed];
 if(!force&&next.every((v,i)=>matchSnapshot[i]===v))return;
 matchSnapshot=next;
 if(upcoming.length)paintTransitions($('#queueItems'),false,true);
 for(const z of decks){
  const btn=z.s('deckKey');
  btn.textContent=keyText(z.track?.key);
  btn.title=ui('Исходная тональность · ')+(z.track?.manualKey?ui('вручную'):ui('авто'))+ui('. Нажмите для изменения')
 }
 updateFadeHint();
 const ref=$('#reference');
 ref.textContent=d.id+'  ·  '+(d.bpm?d.bpm.toFixed(1):'—')+' BPM  ·  '+keyText(t?.key);
 ref.className=d.id;
 if(tab==='online')return;
 if(onlyMatches&&!force){
  clearTimeout(sortTimer);
  sortTimer=setTimeout(refreshSorted,Math.max(0,120-(performance.now()-lastSort)))
 }
 const valid=!!d.bpm&&t?.key!=null,check=matcher(d);
 let count=0;
 for(const row of $$('#list .songRow')){
  const item=row.song;
  const {self,tempo,tone,fit}=check(item);
  if(fit)count++;
  row.classList.toggle('compatible',fit);
  row.classList.toggle('referenceRow',!!self);
  const tag=row.querySelector('.fit');
  tag.textContent=item.missing?ui('Нет доступа'):self?ui('Дека ')+d.id:fit?ui('✓ Подходит'):'';
  tag.title=self?ui('Трек для сравнения'):fit?ui('Совместимая тональность и близкий темп'):item.missing?ui('Подключите диск и обновите папку'):'';
  const bpm=row.querySelector('.tempoCell'),key=row.querySelector('.keyCell');
  bpm.classList.toggle('partial',tempo&&!tone);
  key.classList.toggle('partial',tone&&!tempo);
  bpm.title=(!item.bpm?ui('Темп не определён'):(item.estimated?ui('Оценка · '):'')+item.bpm+' BPM')+
    (d.bpm&&item.bpm?ui(' · разница ')+((item.bpm/d.bpm-1)*100).toFixed(1)+'%':'');
  key.title=item.key==null?ui('Тональность не определена'):keyText(item.key)+(item.manualKey?ui(' · вручную'):ui(' · авто'))+(tone?ui(' · совместима'):'')
 }
 $('#matchSummary').textContent=valid?(onlyMatches?ui('Ещё не играли · '):ui('Подходят · '))+count:!d.bpm?ui('Задайте BPM'):ui('Задайте тональность');
 $('#matchSummary').title=ui('На текущей странице. Сравнение по исходным тональностям и текущему BPM деки. Изменение скорости сдвигает высоту звука.');
}
function selectSong(t,fromCover=false){
 selectedSong=t;
 for(const row of $$('#list .songRow')){
  row.classList.toggle('chosen',row.song===t);
  if(fromCover&&row.song===t)$('#list').scrollTop=row.offsetTop
 }
 for(const tile of $$('#covers button')){
  tile.classList.toggle('chosen',tile.song===t);
  if(!fromCover&&tile.song===t)$('#covers').scrollLeft=tile.offsetLeft-$('#covers').clientWidth/2+tile.offsetWidth/2
 }
}
function coverShelf(){
 const shelf=$('#covers'),items=$$('#list .songRow');
 const old=shelf.scrollLeft;
 shelf.replaceChildren();
 for(const row of items){
  const t=row.song,tile=document.createElement('button');tile.song=t;
  tile.title=t.name+' · '+t.sub;tile.setAttribute('aria-label',tile.title);
  tile.classList.toggle('chosen',selectedSong===t);
  const img=document.createElement('canvas');tile.append(img);
  img.width=img.height=80;img.getContext('2d').drawImage(row.querySelector('canvas'),0,0,80,80);
  if(t.thumb)tile.style.backgroundImage='url("'+t.thumb+'")';
  tile.classList.toggle('hasArt',!!t.thumb);
  if(!t.thumb){
   tile.style.setProperty('--shift',((t.k*53)%340)+'deg');
   const name=document.createElement('span');name.textContent=t.name;tile.append(name)
  }
  tile.onpointerdown=e=>{
   if(drag||!e.isPrimary||![0,2].includes(e.button)||e.pointerType==='touch')return;
   e.preventDefault();document.body.setPointerCapture(e.pointerId);
   drag={track:t,row:tile,id:e.pointerId,x:e.clientX,y:e.clientY,right:e.button===2,shelf:true}
  };
  tile.onclick=()=>selectSong(t,true);
  tile.oncontextmenu=e=>{e.preventDefault();if(!drag&&$('#trackMenu').hidden)openTrackMenu(t,e.clientX,e.clientY)};
  shelf.append(tile)
 }
 shelf.scrollLeft=old
}
$('#covers').addEventListener('wheel',e=>{
 const shelf=e.currentTarget;
 if(shelf.scrollWidth>shelf.clientWidth){shelf.scrollLeft+=e.deltaY;e.preventDefault()}
},{passive:false});
function populateRow(row,t){
 const title=row.querySelector('.title');
 title.textContent=libraryTitle(t);
 row.querySelector('.artistCell').textContent=artistOf(t)||'—';
 row.querySelector('.remixCell').textContent=remixOf(t)||'—';
 row.querySelector('.durationCell').textContent=t.duration?time(t.duration).padStart(5,'0'):'—';
 row.querySelector('.tempoCell').textContent=t.bpm?t.bpm.toFixed(1):bpmLabel(t);
 row.querySelector('.keyCell').textContent=t.key==null?(t.keyVersion||t.missing||t.scanError?'—':'…'):keyText(t.key);
 row.classList.toggle('chosen',t===selectedSong);
 if(t.thumb&&row.querySelector('canvas').dataset.source!==t.thumb)paintCover(row.querySelector('canvas'),t)
}
function tempoRow(t){
 if(upcoming.includes(t))renderQueue();
 const preview=$('#dialog[open] .plTracks');
 if(preview)paintTransitions(preview,true);
 for(const row of $$('#list .songRow'))if(row.song===t){
  populateRow(row,t);
  const tile=$$('#covers button').find(el=>el.song===t);
  if(tile){
   if(t.thumb){tile.style.backgroundImage='url("'+t.thumb+'")';tile.classList.add('hasArt')}
   else if(tile.querySelector('span'))tile.querySelector('span').textContent=t.name;
   tile.title=t.name+' · '+t.sub
  }
 }
 refreshMatches(true);
 if((bpmOrder||onlyMatches)&&performance.now()-lastSort>(onlyMatches?400:1500))refreshSorted()
}


function refreshSorted(){
 clearTimeout(sortTimer);
 if(tab==='online'||(!onlyMatches&&!bpmOrder&&!$('#query').value.trim()))return;
 if(drag||!$('#trackMenu').hidden||$('#list :active')){
  sortTimer=setTimeout(refreshSorted,350);return
 }
 lastSort=performance.now();
 const query=$('#query').value.trim().toLowerCase(),items=songsToShow(false,query);
 const rows=$$('#list .row');
 if(rows.length===items.length&&rows.every((row,i)=>row.song===items[i])){
  if(onlyMatches&&!items.length&&$('#list .empty'))$('#list .empty').textContent=emptyMatches();
  return
 }
 const existing=new Map(rows.map(row=>[row.song,row]));
 if(items.length===rows.length&&items.every(t=>existing.has(t))){
  const active=$('#list :focus-visible');
  for(const t of items)$('#list').append(existing.get(t));
  coverShelf();active?.focus({preventScroll:true})
 }else render()
}
function inspectAudio({x,sr,win,tag}){
 const result=x?analyze({sampleRate:sr,getChannelData:()=>x}):{};
 result.key=tag??estimateKey(win);
 return result
}
async function measureTempo(buffer,t,tag){
 const sr=buffer.sampleRate,x=t.bpm==null?buffer.getChannelData(0).slice(0,sr*120):null;
 const win=tag==null?keyWindows(buffer):null;
 try{
  if(!tempoWorker){
   const code='const mod='+mod.toString()+';\n'+[analyze,estimateKey,inspectAudio].join('\n')+
    '\nonmessage=e=>postMessage(inspectAudio(e.data));';
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
   try{tempoWorker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  }
  return await new Promise((resolve,reject)=>{
   const timeout=setTimeout(reject,20000);
   tempoWorker.onmessage=e=>{clearTimeout(timeout);resolve(e.data)};
   tempoWorker.onerror=e=>{e.preventDefault();clearTimeout(timeout);reject()};
   tempoWorker.postMessage({x,sr,win,tag},[x?.buffer,win?.samples.buffer].filter(Boolean))
  })
 }catch{
  tempoWorker?.terminate();tempoWorker=null;
  return {...(t.bpm==null?analyze(buffer):{}),key:tag??estimateKey(keyWindows(buffer))}
 }
}
const needsScan=t=>t.bpm==null||!t.keyVersion;
async function scanTrack(t){
 if(t.pending)await t.pending;
 if(!needsScan(t)||t.forgotten||t.missing)return;
 tempoDecoder??=new OfflineAudioContext(1,1,24000);
 const raw=await t.file.arrayBuffer(),tag=await inspectTags(t,raw);
 const buf=await tempoDecoder.decodeAudioData(raw);
 const result=await measureTempo(buf,t,tag);
 if(t.forgotten||t.missing)return;
 if(t.bpm==null)Object.assign(t,{bpm:result.bpm,offset:result.offset,estimated:true});
 if(!t.keyVersion)acceptKey(t,result.key);
 t.duration=buf.duration;rememberTrack(t)
}


function requestScan(){
 scanRequested=true;
 if(!scanRunning&&!jobCount)setTimeout(runScan,0)
}
async function runScan(){
 if(scanRunning||!scanRequested||jobCount)return;
 scanRunning=true;scanRequested=false;
 const list=tracks.filter(t=>t.file&&!t.demo&&!t.missing&&needsScan(t)&&!t.scanError);
 const status=$('#libraryState');
 try{
  for(const [i,t] of list.entries()){
   if(jobCount||scanRequested){scanRequested=true;break}
   status.textContent=ui('BPM и тональность · ')+(i+1)+' / '+list.length;
   try{await scanTrack(t)}catch(e){
    if(!t.forgotten&&needsScan(t)){
     if(e?.message==='missing')t.missing=true;else t.scanError=true
    }
   }
   tempoRow(t);
   await new Promise(resolve=>setTimeout(resolve,16))
  }
 }finally{
  scanRunning=false;
  if(!jobCount)status.textContent='';
  if(list.length)refreshSorted();
  if(scanRequested)requestScan()
 }
}


function rememberTrack(t){
 if(!t?.sid||t.forgotten)return;
 const m={id:t.sid,size:t.file.size,modified:t.file.lastModified,name:t.name,sub:t.sub,offset:t.offset,bpm:t.bpm,duration:t.duration,estimated:t.estimated,
   key:t.key,keyVersion:t.keyVersion,detectedKey:t.detectedKey,manualKey:t.manualKey,thumb:t.thumb,remix:t.remix,
   manualText:t.manualText,lyrics:t.manualText?t.lyrics:undefined,textOffset:t.textOffset||0};
 catalogMeta.set(t.sid,m);stored('meta','put',m).catch(()=>say(ui('Не удалось сохранить параметры трека')))
}
function newSong(file,sid,folder){
 const parts=file.name.replace(/\.[^.]+$/,'').split(' - '),sub=parts.length>1?parts.shift():ui('Локальный файл');
 const t={sid,file,folder,name:parts.join(' - '),sub,k:counter++},m=catalogMeta.get(sid);
 if(m&&m.size===file.size&&m.modified===file.lastModified)Object.assign(t,m);
 return t
}
const slash=s=>s.replaceAll('\\','/').replace(/\/$/,'');
const pathKey=s=>slash(s).toLowerCase();
const under=(dir,root)=>pathKey(dir)===pathKey(root)||pathKey(dir).startsWith(pathKey(root)+'/');
const leaf=path=>slash(path).split('/').pop()||path;
const musicFile=f=>!isText(f)&&(f.type?.startsWith('audio/')||/\.(mp3|wav|flac|ogg|m4a|opus|aac|webm|oga)$/i.test(f.name));
function diskFile(item){
 return {name:leaf(item.path),size:item.size,lastModified:item.modified,async arrayBuffer(){
  try{
   const handle=await catalog('read',item.id);
   const file=await handle.getFile();return await file.arrayBuffer()
  }catch{throw Error('missing')}
 }}
}
function updateLibrary(m){
 const old=new Map(tracks.filter(t=>t.disk).map(t=>[t.sid,t]));
 const next=[],index=new Map();
 for(const item of m.items){
  let t=old.get(item.id);
  if(!t||t.file.size!==item.size||t.file.lastModified!==item.modified){
   if(t)t.forgotten=true;
   const dir=item.path.slice(0,item.path.length-leaf(item.path).length-1);
   t=newSong(diskFile(item),item.id,dir);t.disk=true;t.path=item.path
  }
  t.missing=item.missing;next.push(t);index.set(t.sid,t);old.delete(item.id)
 }
 for(const t of old.values()){t.forgotten=true;catalogMeta.delete(t.sid);stored('meta','delete',t.sid).catch(()=>{})}
 const local=tracks.filter(t=>!t.disk);
 tracks.length=0;for(const t of local)tracks.push(t);for(const t of next)tracks.push(t);
 folders=m.roots;
 m.songs=m.selected.map(id=>index.get(id)).filter(Boolean);
 rebuildFolders()
}
function job(delta){
 jobCount+=delta;if(!jobCount)requestScan();
 $('#libraryState').textContent=jobCount?ui('Обновляю…'):'';
 for(const id of ['#folderAdd','#rescan','#forgetFolder'])$(id).disabled=jobCount>0
}
function catalog(action,key='',files=[]){
 return new Promise((resolve,reject)=>{
  const token=crypto.randomUUID(),msg='catalog '+token+' '+action+' '+key;
  catalogRequests.set(token,{resolve,reject,items:[]});
  try{
   if(files.length)native.postMessageWithAdditionalObjects(msg,files);else native.postMessage(msg)
  }catch(err){catalogRequests.delete(token);if(files.length)resolve({fallback:true});else reject(err)}
 })
}
if(native)native.addEventListener('message',e=>{
 const m=e.data;
 if(m.type==='songFile'){
  const req=catalogRequests.get(m.token);
  if(req){catalogRequests.delete(m.token);req.resolve(e.additionalObjects[0])}
  return
 }
 if(m.type!=='catalog'&&m.type!=='catalogBatch')return;
 const req=catalogRequests.get(m.token);if(!req)return;
 if(m.type==='catalogBatch'){req.items.push(...m.items);return}
 catalogRequests.delete(m.token);
 try{
  if(m.error)throw Error(m.error);
  if(!m.cancel&&!m.fallback){m.items=req.items;updateLibrary(m)}
  req.resolve(m)
 }catch(err){req.reject(err)}
});
async function openLibrary(){
 job(1);
 try{
  try{
   const [meta,files]=await Promise.all([stored('meta','getAll'),stored('tracks','getAll')]);
   for(const m of meta)catalogMeta.set(m.id,m);
   for(const record of files)tracks.push(newSong(record.file,record.id,record.folder))
  }catch{say(ui('Не удалось прочитать локальный кэш'))}
  if(native)await catalog('restore');
  rebuildFolders();render()
 }catch(err){say(err.message)}finally{job(-1);updateFolderTools()}
}
function rebuildFolders(){
 if(queueReady)restoreQueue();
 requestScan();
 const sel=$('#folderSelect'),dirs=new Set(folders),counts=new Map(),rootKeys=new Set(folders.map(pathKey));
 for(const t of tracks)if(t.folder){
  dirs.add(t.folder);
  let p=t.folder,parents=[];
  while(p){
   counts.set(pathKey(p),(counts.get(pathKey(p))||0)+1);
   if(rootKeys.has(pathKey(p)))for(const dir of parents)dirs.add(dir);
   parents.push(p);
   const cut=Math.max(p.lastIndexOf('/'),p.lastIndexOf('\\'));if(cut<0)break;
   p=p.slice(0,cut);
  }
 }
 const list=[...dirs].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}));
 const labelCounts=new Map();for(const f of list)labelCounts.set(leaf(f),(labelCounts.get(leaf(f))||0)+1);
 sel.replaceChildren(new Option(ui('Все треки · ')+tracks.length,''));
 for(const path of list){
  const count=counts.get(pathKey(path))||0;
  let label=leaf(path);
  if(labelCounts.get(label)>1)label=leaf(path)+' — '+path;
  const root=rootKeys.has(pathKey(path))?path:folders.find(f=>under(path,f));
  if(root&&pathKey(path)!==pathKey(root))label='↳ '+leaf(root)+' / '+slash(path).slice(slash(root).length+1);
  const opt=new Option(label+' · '+count,path);opt.title=path;sel.add(opt)
 }
 if(!dirs.has(folderChoice)){folderChoice='';save('libraryFolder','')}
 sel.value=folderChoice;updateFolderTools()
}
function updateFolderTools(){
 $('#forgetFolder').hidden=!folders.includes(folderChoice);
 $('#rescan').hidden=!native||(!folders.length&&!tracks.some(t=>t.disk));
 $('#folderSelect').title=folderChoice||ui('Все треки');
 $('#folderTools').hidden=tab==='online'
}
function selectFolder(path=''){
 folderChoice=path;save('libraryFolder',path);$('#folderSelect').value=path;pageNumber=0;$('#list').scrollTop=0;switchTo('local')
}
function scanSummary(m){
 const unavailable=tracks.filter(t=>t.missing).length;
 return ui('Добавлено треков — ')+m.added+(unavailable?ui('. Недоступно — ')+unavailable:'')+(m.skipped?ui('. Пропущено — ')+m.skipped:'')
}
async function folderAction(action,key=''){
 await libraryReady;
 job(1);
 try{
  if(action==='refresh')for(const t of tracks)delete t.scanError;
  const result=await catalog(action,key);
  if(result.cancel)return;
  if(result.folder)selectFolder(result.folder);else render();
  say(scanSummary(result))
 }catch(err){say(err.message)}finally{job(-1);updateFolderTools()}
}
$('#folderSelect').onchange=e=>selectFolder(e.target.value);
$('#rescan').onclick=()=>folderAction('refresh');
$('#folderAdd').onclick=()=>native?folderAction('pick'):$('#folderPicker').click();
$('#folderPicker').onchange=e=>{const files=Array.from(e.target.files);e.target.value='';importFiles(files,null,null,true)};
$('#forgetFolder').onclick=()=>{
 const path=folderChoice;
 modal(ui('Убрать папку из медиатеки?'), '<p>'+esc(path)+ui('</p><p>Записи этой папки и её подпапок исчезнут из списка. Оригиналы на диске и закладки останутся.</p><div class="form"><button id="cancelForget">Отмена</button><button class="bright" id="doForget">Убрать папку</button></div>'));
 $('#cancelForget').onclick=closeModal;$('#doForget').onclick=()=>{closeModal();folderAction('forget',path)}
};
async function forgetTrack(t){
 try{
  if(t.disk)await catalog('remove',t.sid);
  else{
   if(t.sid){await stored('tracks','delete',t.sid);await stored('meta','delete',t.sid);catalogMeta.delete(t.sid)}
   t.forgotten=true;const i=tracks.indexOf(t);if(i>=0)tracks.splice(i,1)
  }
  rebuildFolders();render()
 }catch{say(ui('Не удалось убрать трек из медиатеки'))}
}
async function saveBrowserFiles(files){
 const added=[],existing=new Map(tracks.map(t=>[t.sid,t]));
 let count=0,failed=0;
 for(const f of files.filter(musicFile)){
  const rel=f.webkitRelativePath||f.name,folder=rel.includes('/')?rel.slice(0,rel.lastIndexOf('/')):'';
  const id='input:'+rel.toLowerCase()+'|'+f.size;
  let t=existing.get(id);
  if(!t){
   t=newSong(f,id,folder);tracks.push(t);existing.set(id,t);count++;
   try{
    const file=new File([await f.arrayBuffer()],f.name,{type:f.type,lastModified:f.lastModified});
    await stored('tracks','put',{id,file,folder})
   }catch{failed++;t.sid=null}
  }
  added.push(t)
 }
 rebuildFolders();return {songs:added,added:count,failed}
}
async function importFiles(files,d,l,folder=false,enqueue=false){
 if(!files.length)return;
 await libraryReady;
 const texts=files.filter(isText);
 const audio=files.filter(musicFile);
 if(!audio.length&&!folder&&texts.length===files.length){
  if(l){say(ui('Прикрепите к закладке аудиофайл'));return}
  for(const file of texts){
   const track=d?.track||tracks.find(t=>t.file&&sameStem(t.file,file));
   if(track)await loadText(track,file);else say(ui('Перетащите текст на деку с нужным треком'))
  }
  return
 }
 job(1);
 try{
  let result;
  if(native)result=await catalog('import','',files.filter(f=>!isText(f)));
  if(!native||result.fallback)result=await saveBrowserFiles(audio);
  const added=result.songs;
  if(!added.length&&!result.folder){say(ui('В выбранных файлах нет поддерживаемой музыки'));return}
  if(texts.length&&!folder)for(const track of added){
   const file=texts.find(f=>sameStem(track.file,f))||(added.length===1&&texts.length===1?texts[0]:null);
   if(file)await loadText(track,file,false)
  }
  if(enqueue){queueInsert(added);render();return}
  if(l&&added[0]){
   const song=added[0];l.uid??=crypto.randomUUID();
   try{
    const copy=new File([await song.file.arrayBuffer()],song.file.name,{lastModified:song.file.lastModified});
    await audioStore(l.uid,'put',copy);removeQueued(l.track);l.track={name:l.name,file:copy,sub:service(l.url)?.[0]||ui('Локальный файл'),k:counter++};l.file=song.file.name;persist();render();say(ui('Файл прикреплён. Копия сохранена на компьютере.'))
   }catch{say(ui('Не удалось сохранить копию. Проверьте свободное место.'))}
   return
  }
  const root=folder?added[0]?.file.webkitRelativePath?.split('/')[0]:'';
  selectFolder(result.folder||(root&&added.every(t=>under(t.folder,root))?root:''));
  if(d&&added[0])put(added[0],d);
  else say(result.failed?ui('Не сохранилось файлов — ')+result.failed:scanSummary(result))
 }catch(err){say(err.message)}finally{job(-1);updateFolderTools()}
}
function pageSelect(n){
 pageNumber=Math.max(0,n);$('#list').scrollTop=0;render()
}
$('#prevPage').onclick=()=>pageSelect(pageNumber-1);
$('#nextPage').onclick=()=>pageSelect(pageNumber+1);
function songsToShow(online,query){
 const all=online?links:tracks,filtered=[];
 const check=!online&&onlyMatches?matcher(referenceDeck()):null;
 for(const item of all){
  if(!online&&folderChoice&&(!item.folder||!under(item.folder,folderChoice)))continue;
  if((hidePlayed||check)&&seen(online?item.track:item))continue;
  if(check&&!check(item).fit)continue;
  if(query&&!(item.name+' '+item.sub+' '+(item.remix||'')+' '+(item.key!=null?keyText(item.key):'')+' '+(item.file?.name||item.file||'')+' '+(item.folder||'')).toLowerCase().includes(query))continue;
  filtered.push(item)
 }
 if(!online&&bpmOrder)filtered.sort(compareTracks);
 const pages=Math.max(1,Math.ceil(filtered.length/pageSize));pageNumber=Math.min(pageNumber,pages-1);
 $('#pages').hidden=pages===1;$('#pageInfo').textContent=(pageNumber+1)+' / '+pages;
 $('#prevPage').disabled=pageNumber===0;$('#nextPage').disabled=pageNumber===pages-1;
 $('#found').textContent=ui('В списке · ')+filtered.length;updateFolderTools();
 return filtered.slice(pageNumber*pageSize,(pageNumber+1)*pageSize)
}

async function decode(t){
 if(t.buf)return;
 if(!t.pending)t.pending=(async()=>{
 const raw=t.demo?await (await fetch(t.demo+'.wav')).arrayBuffer():await t.file.arrayBuffer();
 const tag=t.demo?null:await inspectTags(t,raw,true);
 const buf=await ctx.decodeAudioData(raw);
 if(!t.demo&&t.bpm==null)Object.assign(t,analyze(buf),{estimated:true});
 if(!t.keyVersion)acceptKey(t,tag??estimateKey(keyWindows(buf)));
 delete t.scanError;
 Object.assign(t,waveform(buf),{buf,duration:buf.duration,detail:detailWave(buf)});t.missing=false;rememberTrack(t);
 })().finally(()=>delete t.pending);
 await t.pending
}
async function put(t,d){
 manualControl();
 const v=++d.version;
 try{
 if(!t.buf)say(ui('Дека ')+d.id+ui(' · Анализирую «')+t.name+'»…');
 await decode(t);if(v!==d.version)return;
 d.load(t);t.openOnResult=true;
 if($('.library').classList.contains('expanded')){expandList(false);$('.console').scrollIntoView({block:'nearest'})}
 if(t.lyrics||(!t.demo&&autoText))toggleText(true);
 autoSearch(t);
 for(let f of tracks.concat(links.map(l=>l.track).filter(Boolean)))if(!f.demo&&!decks.some(d=>d.track===f)){delete f.buf;delete f.detail}
 say((seen(t)?ui('Уже звучал в этом сете · '):ui('Дека ')+d.id+' · ')+t.name);render()
 }catch(err){
  if(v!==d.version)return;
  if(t.disk&&err.message==='missing'){t.missing=true;render();say(ui('Нет доступа к файлу. Подключите диск и нажмите «Обновить».'))}
  else say(ui('Не удалось прочитать файл. Попробуйте WAV или MP3.'))
 }
}
$('#picker').onchange=e=>{importFiles([...e.target.files],pickerTarget,linkTarget);e.target.value=''};
$('#add').onclick=()=>pick(null);$('#addLink').onclick=linkMenu;$('#local').onclick=()=>switchTo('local');$('#online').onclick=()=>switchTo('online');$('#query').oninput=()=>pageSelect(0);drop($('.library'),null);
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>{e.preventDefault();importFiles([...e.dataTransfer.files],null)});


async function soundMenu(){
 let devices=[];
 try{devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput'&&d.deviceId&&!['default','communications'].includes(d.deviceId))}catch{}
 const opts=devices.map((d,i)=>'<option value="'+esc(d.deviceId)+'">'+esc(d.label||ui('Выход ')+(i+1))+'</option>').join('');
 modal(ui('Настройки'),`${ui("<label>Язык / Language<select id=\"language\"><option value=\"ru\">Русский</option><option value=\"en\">English</option></select></label>\n <label class=\"autoRoute\"><input type=\"checkbox\" id=\"autoRoute\">Переключать звук на пульт при подключении</label>\n <small id=\"routeStatus\"></small><label>Колонки · общий микс<select id=\"mainOut\"><option value=\"\">Системный выход</option>")}${opts}${ui("</select></label>\n <label>Наушники · предпрослушивание<select id=\"cueOut\"><option value=\"\">Выключено</option><option value=\"quad\">Тот же выход · каналы 3–4</option>")}${opts}${ui("</select></label>\n <p class=\"small\">Для DDJ-FLX2 выберите пульт вверху и каналы 3–4 для наушников. Если доступны только два канала, выберите два разных устройства по имени.</p>\n <label>Громкость наушников<input type=\"range\" min=\"0\" max=\"100\" value=\"")}${preview.volume*100}${ui("\" id=\"hp\"></label>\n <button id=\"discover\">Показать все выходы</button><p class=\"small\">Если список неполный, система может запросить доступ к микрофону для получения имён устройств. Запись не ведётся, поток сразу закрывается.</p>\n <button id=\"applyAudio\" class=\"bright\">Применить</button><p id=\"msg\"></p>")}`);
 $('#language').value=language;
 $('#language').onchange=()=>{
  const next=$('#language').value;
  if(next===language)return;
  if(confirm(next==='en'?'Switch to English? Pulse DJ will reload and playback will stop.':'Переключить язык на русский? Программа перезапустится и остановит музыку.')){
   save('language',next);location.reload()
  }else $('#language').value=language
 };
 $('#routeStatus').textContent=routeStatus;
 $('#autoRoute').checked=autoAudio();
 $('#autoRoute').onchange=()=>{
  const enabled=$('#autoRoute').checked;
  save('autoAudio',enabled);
  if(enabled&&midiName)controllerChanged();
  if(!enabled)releaseRoute()
 };
 $('#mainOut').onchange=$('#cueOut').onchange=()=>$('#autoRoute').checked=false;
 $('#mainOut').value=mainId;$('#cueOut').value=usbRoute?'':phonesId;control($('#hp'),v=>headLevel(v/100));
 $('#discover').onclick=async()=>{try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});stream.getTracks().forEach(t=>t.stop());if(autoAudio()&&midiName&&!usbRoute&&!webOutput)controllerChanged();soundMenu()}catch{$('#msg').textContent=ui('Нет доступа к списку. Проверьте разрешения системы.')}};
 $('#applyAudio').onclick=async()=>{
 if($('#autoRoute').checked&&midiName){if(!usbRoute&&!webOutput)controllerChanged();closeModal();return}
 let main=$('#mainOut').value,hp=$('#cueOut').value;
 if(hp&&hp!=='quad'&&(!main||main===hp)){$('#msg').textContent=ui('Выберите два разных выхода по имени.');return}
 try{
 const wasAuto=autoAudio();
 if(wasAuto&&!$('#autoRoute').checked){save('autoAudio',false);releaseRoute()}
 else{stopMonitoring();setQuad(false)}
 if(main!==mainId)await ctx.setSinkId(main);
 if(hp==='quad')setQuad(true);
 else if(hp&&hp!==preview.sinkId)await preview.setSinkId(hp);
 mainId=main;phonesId=hp;
 closeModal();say(ui('Настройки звука применены'))
 }catch(error){
  try{if(ctx.setSinkId)await ctx.setSinkId(mainId);if(phonesId==='quad')setQuad(true)}catch{phonesId='';mainId=ctx.sinkId||''}
  if($('#msg'))$('#msg').textContent=error.message==='stereo'?ui('Программа видит только стереовыход. Выберите отдельное устройство для наушников.'):ui('Не удалось переключить выход. Проверьте подключение.')
 }
 }
}
$('#soundBtn').onclick=soundMenu;
$('#helpBtn').onclick=()=>modal(ui('Как сводить'),`${ui("<h3>1. Подберите треки</h3><p>Добавьте два файла с близким темпом. Нажмите «На A» и «На B». Загружая новый трек, вы заменяете текущий на этой деке. Файлы остаются на вашем компьютере, медиатека сохраняется. Кнопка «Добавить папку» включает вложенные папки. Нажмите «Обновить», чтобы найти новые файлы.</p>\n<h3>2. Сравняйте удары</h3><p>Запустите A. Нажмите SYNC на B и запустите её. SYNC один раз выравнивает темп, при старте подводит удар к другой деке. После изменения скорости повторите SYNC. Темп меняется вместе с высотой звука.</p>\n<p>Знак ≈ означает оценку BPM. Нажмите на число для исправления. График трека позволяет перематывать. На паузе CUE запоминает позицию, во время игры возвращает на неё и ставит на паузу. Круговые стрелки повторяют весь трек.</p>\n<h3>3. Сделайте переход</h3><p>Слева звучит A, справа B. В середине слышны обе. Двигайте фейдер плавно или выберите автопереход на 16 ударов. После перехода старая дека продолжит играть без звука. Поставьте её на паузу.</p>\n<h3>Клавиши и пульт</h3><p>Q / P — старт и пауза. W / O — CUE. E / I — SYNC. Стрелки влево и вправо — фейдер. Пробел — пауза обеих дек. Подключите DDJ-FLX2 по USB и дождитесь зелёного индикатора вверху окна. Нажмите на него для настройки MIDI. Аудиовыходы настраиваются в разделе «Настройки».</p>")}`);

let ports=[],midiName='',midiId=-1,learn='',maps=storage('midi',{}),access=null;
// AlphaTheta DDJ-FLX2 List of MIDI Messages E1, decimal data bytes.
const isFLX=name=>/ddj[\s_-]*flx[\s_-]*2(?!\d)/i.test(name);
let preset=storage('profiles',{}),hasLights=false,lastLight='',pairs=new Map();
const profile=()=>midiName&&(preset[midiName]|| (isFLX(midiName)?'flx':'learn'));
const flx=()=>profile()==='flx';
function resetPairs(){for(let entry of pairs.values())clearTimeout(entry.wait);pairs.clear();lastLight=''}
$('#cueNext').onclick=()=>{if(session?.next)session.free.phone.click()};
function lightUpdate(){
 const cue=$('#cueNext');
 cue.disabled=!session?.next||!!session.fade&&ctx.currentTime>=session.fade.start;
 cue.classList.toggle('on',!!session?.free?.audition);
 if(!hasLights||!flx()||!native)return;
 const state=[];
 for(let d of decks){
  const n=d.id==='A'?0:1;
  for(let [key,on] of [[11,d.source],[12,d.track&&!d.source&&Math.abs(d.at()-d.cue)<.01],[88,d.sync],[84,d.phone.classList.contains('on')]])
    state.push([144+n,key,on?127:0]);
  for(let i=0;i<8;i++)state.push([151+n*2,i,d.hot?.[i]!=null?127:0])
 }
 state.push([150,99,masterCue?127:0],[150,1,auto?127:0]);
 const next=JSON.stringify(state);
 if(lastLight===next)return;
 const old=lastLight?JSON.parse(lastLight):[];
 state.forEach(([s,n,v],i)=>{if(old[i]?.[2]!==v)native.postMessage('led '+s+' '+n+' '+v)});
 lastLight=next
}
setInterval(lightUpdate,80);
function info(t){let node=$('#signal');if(node)node.textContent=t}
function hotCue(d,key,remove){
 if(!d.track)return;
 const text=d.id+' · HOT CUE '+(key+1);
 if(remove){delete d.hot[key];say(text+ui(' удалена'))}
 else if(d.hot[key]==null){d.hot[key]=d.at();say(text+' · '+time(d.hot[key]))}
 else{manualControl();d.stop();d.pos=d.hot[key];d.sync=false;d.start()}
 info(text)
}
function jog(d,delta,fast){
 if(!delta||!d.track)return;manualControl();
 const running=!!d.source,p=d.at()+delta*(fast?.09:running?.003:.009);
 if(running)d.stop();
 d.sync=false;d.pos=clamp(p,0,d.track.buf.duration-.002);
 if(running)d.start();else d.status();
 info(d.id+' · JOG '+time(d.pos))
}
function eqInit(d){
 d.mid=ctx.createBiquadFilter();d.mid.type='peaking';d.mid.frequency.value=1050;d.mid.Q.value=.75;
 d.high=ctx.createBiquadFilter();d.high.type='highshelf';d.high.frequency.value=5400;
 d.lowpass=ctx.createBiquadFilter();d.lowpass.type='lowpass';d.lowpass.frequency.value=ctx.sampleRate/2;d.lowpass.Q.value=-3;
 d.highpass=ctx.createBiquadFilter();d.highpass.type='highpass';d.highpass.frequency.value=0;d.highpass.Q.value=-3;
 d.eq.connect(d.mid).connect(d.high).connect(d.lowpass).connect(d.highpass).connect(d.gain);
 d.highpass.connect(d.listen).connect(cueBus);
 d.hot=[]
}
function clearEQ(){
 for(let d of decks){set($('#strip'+d.id+' .high'),0);set($('#strip'+d.id+' .mid'),0);ramp(d.lowpass.frequency,ctx.sampleRate/2);ramp(d.highpass.frequency,0)}
}
function applyFLX(ch,key,raw){
 let x=raw/16383;if(x<.002)x=0;else if(x>.998)x=1;else if(Math.abs(x-.5)<.004)x=.5;
 const d=decks[ch],db=x<=.5?(x-.5)*48:(x-.5)*12;
 let name='',val=Math.round(x*100)+'%';
 if(ch===6){
  if(key===31){name=ui('Кроссфейдер');set($('#cross'),x*1000)}
  if(key===8){name='MASTER';set($('#master'),x*100)}
  if(key===13){name=ui('Наушники');headLevel(x);if($('#hp'))range($('#hp'),x*100)}
  if(key===23||key===24){
   const deck=decks[key-23];name=deck.id+' · CFX';
   ramp(deck.lowpass.frequency,x>=.5?ctx.sampleRate/2:90*Math.pow(220,2*x));
   ramp(deck.highpass.frequency,x<=.5?0:30*Math.pow(200,2*x-1))
  }
 }else if(d){
  name=d.id+' · ';
  if(key===0){name+='TEMPO';set(d.s('pitch'),(x-.5)*50);val=d.s('normal').textContent}
  if(key===19){name+=ui('Громкость');set(d.volume,x*100)}
  if(key===15){name+='LOW';set(d.bass,db);val=d.bass.value+ui(' дБ')}
  if(key===7||key===11){name+=key===7?'HI':'MID';set($('#strip'+d.id+(key===7?' .high':' .mid')),db);val=db.toFixed(1)+ui(' дБ')}
 }
 if(name)info(name+' · '+val)
}
function flxEvent(status,key,val){
 const ch=status&15,d=decks[ch];
 if((status&240)===144){
  if(ch>=7&&ch<=10&&key<8){hotCue(decks[ch<9?0:1],key,ch===8||ch===10);return}
  if(d){
   const action={11:'play',12:'cue',88:'sync',84:'phones'}[key];
   if(action){info(assignments[d.id+action].name);assignments[d.id+action].el.click()}
  }
  if(ch===6&&key===1){info(ui('SMART FADER · Автопереход'));transition()}
  if(ch===6&&key===99){info('MASTER CUE');toggleMasterCue()}
  return
 }
 if(d&&[33,34,35,41].includes(key)){jog(d,val-64,key===41);return}
 const base=key%32;
 if(key>63||!(ch===6?[8,13,23,24,31]:d?[0,7,11,15,19]:[]).includes(base))return;
 const id=ch*32+base;
 let e=pairs.get(id);
 if(!e){e={hi:null,lo:0};pairs.set(id,e)}
 clearTimeout(e.wait);
 if(key<32)e.hi=val;else e.lo=val;
 if(e.hi==null)return;
 const commit=()=>applyFLX(ch,base,e.hi*128+e.lo);
 if(key>=32)commit();else e.wait=setTimeout(commit,9)
}
function displayProfile(){
 const el=$('#profile');if(!el)return;
 const name=midiName||ports[+$('#ports').value]||'';
 el.value=preset[name]||(!name||isFLX(name)?'flx':'learn');
 el.disabled=!name;
 const on=el.value==='flx';
 $('#flxHelp').hidden=!on;$('#learnPanel').hidden=on;
 $('#signal').textContent=midiName?ui('Подвигайте фейдер для проверки связи.'):ui('Ожидание подключения');
 $('#connect').disabled=!name||!!midiPending;
 $('#ledState').textContent=!midiName?'':hasLights?ui('Подсветка подключена.'):ui('Подсветка недоступна.')
}
function selectProfile(){
 const name=midiName||ports[+$('#ports').value];if(!name)return;
 learn='';resetPairs();clearEQ();
 preset[name]=$('#profile').value;save('profiles',preset);displayProfile()
}
const cueBus=ctx.createGain(),mixListen=ctx.createGain();
mixListen.gain.value=0;lim.connect(mixListen).connect(cueBus);cueBus.connect(monitor);
let masterCue=false,quad=null;
function headLevel(v){preview.volume=v;if(quad)ramp(quad.hp.gain,v);if(usbRoute)ramp(usbRoute.hp.gain,v)}
async function toggleMasterCue(){
 if(!phonesId)return soundMenu();
 if(!masterCue){wake();if(!quad&&!usbRoute)try{await preview.play()}catch{return say(ui('Проверьте выход наушников'))}}
 masterCue=!masterCue;ramp(mixListen.gain,masterCue?1:0);
 if($('#masterCue'))$('#masterCue').classList.toggle('on',masterCue)
}
function stopMonitoring(){
 masterCue=false;mixListen.gain.cancelScheduledValues(ctx.currentTime);mixListen.gain.value=0;preview.pause();
 for(let d of decks){stopAudition(d);d.phone.classList.remove('on');d.listen.gain.cancelScheduledValues(ctx.currentTime);d.listen.gain.value=0}
}
function setQuad(enabled){
 if(!enabled){
  if(!quad)return;
  lim.disconnect(quad.main);cueBus.disconnect(quad.hp);quad.out.disconnect();
  ctx.destination.channelCount=2;lim.connect(ctx.destination);quad=null;return
 }
 if(quad)return;
 if(ctx.destination.maxChannelCount<4)throw Error('stereo');
 const q={main:ctx.createChannelSplitter(2),hp:ctx.createGain(),cue:ctx.createChannelSplitter(2),out:ctx.createChannelMerger(4)};
 q.hp.gain.value=preview.volume;
 ctx.destination.channelCount=4;
 lim.disconnect(ctx.destination);lim.connect(q.main);cueBus.connect(q.hp).connect(q.cue);
 for(let i=0;i<2;i++){q.main.connect(q.out,i,i);q.cue.connect(q.out,i,i+2)}
 q.out.connect(ctx.destination);quad=q
}

function midiEvent(status,key,val){
 const kind=status&240;if((kind!==144&&kind!==176)||kind===144&&!val||!midiName)return;
 if(flx())return flxEvent(status,key,val);
 info(ui('Канал ')+((status&15)+1)+' · '+(kind===144?'Note ':'CC ')+key+' · '+val);
 const code=status+'-'+key;
 if(learn){
 let action=assignments[learn];
 if(action.slider&&kind!==176){$('#msg').textContent=ui('Для регулятора нужен MIDI CC. Поверните ручку или сдвиньте фейдер.');return}
 if(!Object.hasOwn(maps,midiName))Object.defineProperty(maps,midiName,{value:{},enumerable:true});let bank=maps[midiName];
 for(let k in bank)if(bank[k]===learn)delete bank[k];
 bank[code]=learn;save('midi',maps);learn='';mappingList();$('#msg').textContent=ui('Готово. Проверьте назначение или выберите другое действие.');return
 }
 let a=assignments[maps[midiName]?.[code]];
 if(!a)return;
 if(a.slider)set(a.el,+a.el.min+(a.el.max-a.el.min)*val/127);else if(kind===144||val>0&&!a.pressed)a.el.click();
 a.pressed=val>0
}
function mappingList(){
 if(!$('#bindings'))return;
 const bank=maps[midiName]||{},list=$('#bindings');list.replaceChildren();
 for(let [k,v] of Object.entries(bank)){
 if(!assignments[v])continue;
 let [s,n]=k.split('-').map(Number),row=document.createElement('div');row.className='mapping';row.innerHTML='<span>'+esc(assignments[v].name)+' · '+((s&240)===176?'CC ':'Note ')+n+ui(' · канал ')+((s&15)+1)+ui('</span><button class="flat square" title="Удалить назначение">')+ico('x')+'</button>';
 row.querySelector('button').onclick=()=>{delete bank[k];save('midi',maps);mappingList()};list.append(row)}
 paint()
}
let preferredMidi=storage('preferredMidi',''),midiPending='',midiError='',midiBlocked='',midiNoticeTimer;
let midiOffline=false,midiDevice=null;
function midiLabel(name){
 return isFLX(name)?'DDJ-FLX2':name.length>19?name.slice(0,18)+'…':name
}
function midiNotice(state,text,action='',callback=null){
 const box=$('#midiNotice'),quick=$('#midiQuick');
 clearTimeout(midiNoticeTimer);
 box.dataset.state=state;box.querySelector('span').textContent=text;
 quick.hidden=!action;quick.textContent=action;quick.onclick=callback;
 box.hidden=false;
 midiNoticeTimer=setTimeout(()=>{box.hidden=true;quick.onclick=null},action?9000:4500)
}
function showPorts(){
 const button=$('#midiBtn');
 const available=ports.length&&!midiBlocked;
 const state=midiName?'connected':midiPending?'opening':midiError?'error':available?'found':midiOffline?'offline':'idle';
 const title={connected:midiLabel(midiName)+ui(' · Подключён'),opening:ui('Подключение…'),error:ui('Пульт не подключён'),
  found:ports.length===1?ui('Найден · ')+midiLabel(ports[0]):ui('Найдено MIDI-входов · ')+ports.length,offline:ui('Пульт отключён'),idle:ui('MIDI-пульт')};
 button.dataset.state=state;button.classList.toggle('on',!!midiName);$('#midiState').textContent=title[state];
 button.title=(midiName||midiError||title[state])+ui(' · Настройки MIDI-пульта');
 if(!$('#ports'))return;
 const selected=$('#ports').selectedOptions[0]?.textContent;
 $('#ports').innerHTML=ui('<option value="-1">Не подключён</option>')+ports.map((p,i)=>'<option value="'+i+'">'+esc(p)+'</option>').join('');
 const suggested=[midiName,midiPending,selected,preferredMidi,ports.find(isFLX),ports[0]].find(name=>name&&ports.includes(name));
 $('#ports').value=midiId>=0?midiId:ports.indexOf(suggested);
 $('#ports').disabled=!!midiName;displayProfile();$('#learn').disabled=!midiName;$('#connect').textContent=midiName?ui('Отключить'):ui('Подключить');
 $('#msg').textContent=midiName?ui('Подключён ')+midiName:midiError||(midiPending?ui('Подключение…'):ports.length?ui('Выберите MIDI-вход и подключитесь.'):ui('Ожидание MIDI-пульта. Проверьте USB и драйвер.'));
 mappingList()
}
function offerMidi(name,error=''){
 const index=ports.indexOf(name);
 const single=index>=0&&ports.lastIndexOf(name)===index;
 midiNotice(error?'error':'found',error||(ui('Обнаружен MIDI-вход · ')+name),
  single?(error?ui('Повторить'):ui('Подключить')):ui('Выбрать вход'),()=>{
   if(midiName||midiPending)return;
   if(single&&ports[index]===name)connectMidi(index);else midiMenu()
  })
}
// Only report a connection once the platform has opened the input.
function acceptPorts({ports:inputs,id=-1,error='',lights=false,autoConnect=true}){
 const old=midiName,oldPorts=ports,requested=midiPending;
 const changed=oldPorts.length!==inputs.length||oldPorts.some((p,i)=>p!==inputs[i]);
 // A quick action belongs to the exact list of ports that produced it.
 if(changed&&$('#midiQuick').onclick){
  clearTimeout(midiNoticeTimer);$('#midiNotice').hidden=true;$('#midiQuick').onclick=null
 }
 ports=inputs;midiId=id;
 const next=ports[id]||'';
 if(old!==next||hasLights!==lights){
  if(old!==next&&flx())clearEQ();
  resetPairs();learn='';
  for(const control of Object.values(assignments))control.pressed=false
 }
 midiName=next;hasLights=lights;
 if(old!==next)controllerChanged();
 if(next||error||!ports.includes(requested))midiPending='';
 if(midiBlocked&&!ports.includes(midiBlocked))midiBlocked='';
 if(next){
  midiError='';midiOffline=false;midiBlocked='';midiPending='';
  if(next!==old){
   preferredMidi=next;save('preferredMidi',next);
   midiNotice('connected',ui('Пульт подключён · ')+next)
  }
 }else{
  if(old){midiOffline=true;midiNotice('offline',ui('Пульт отключён · ')+old)}
  if(changed){
   if(midiError&&!ports.length)midiNotice('offline',ui('MIDI-вход отключён'));
   midiError=''
  }
  if(error){
   midiError=error;offerMidi(requested||preferredMidi,error)
  }else if(autoConnect&&!midiBlocked&&!midiPending&&!midiError&&(changed||old)){
   const known=ports.filter(isFLX);
   const pick=ports.includes(preferredMidi)?preferredMidi:known.length===1?known[0]:'';
   if(pick&&ports.indexOf(pick)===ports.lastIndexOf(pick)){
    connectMidi(ports.indexOf(pick));return
   }
   if(ports.length&&!old){
    if(ports.length===1)offerMidi(ports[0]);
    else midiNotice('found',ui('Найдено MIDI-входов · ')+ports.length,ui('Выбрать вход'),midiMenu)
   }
  }
 }
 showPorts()
}
const webInputs=()=>[...access.inputs.values()].filter(p=>p.state!=='disconnected');
function refreshWebMidi(error=''){
 const list=webInputs(),id=list.indexOf(midiDevice);
 if(id<0&&midiDevice){midiDevice.onmidimessage=null;midiDevice=null}
 acceptPorts({ports:list.map(p=>p.name||'MIDI'),id,error})
}
async function connectMidi(index){
 if(midiPending)return;
 const name=ports[index]||'';
 if(index>=0&&!name)return;
 learn='';midiBlocked=index<0?midiName:'';midiError='';midiPending=name;
 $('#midiNotice').hidden=true;showPorts();
 if(native){native.postMessage('port '+index+' '+name);return}
 if(!access)return;
 if(midiDevice){
  const prior=midiDevice;midiDevice=null;prior.onmidimessage=null;
  try{await prior.close?.()}catch{}
 }
 if(index<0){refreshWebMidi();return}
 const input=webInputs()[index];
 try{
  if(!input)throw Error();
  await input.open?.();
  if(midiPending!==name||!webInputs().includes(input))return;
  midiDevice=input;input.onmidimessage=e=>midiEvent(...e.data);refreshWebMidi()
 }catch{refreshWebMidi(ui('Не удалось открыть MIDI-вход · ')+name)}
}
if(native)native.addEventListener('message',e=>{
 let m=e.data;if(m.type==='midi')midiEvent(m.s,m.n,m.v);
 if(m.type==='route')nativeRoute(m);
 if(m.type==='ports')acceptPorts(m)
});
async function scan(){
 if(native){native.postMessage('list');return}
 try{
  access??=await navigator.requestMIDIAccess();
  access.onstatechange=e=>{if(e.port?.type!=='output')refreshWebMidi()};
  refreshWebMidi()
 }catch{if($('#ports'))$('#msg').textContent=ui('MIDI недоступен. Проверьте разрешение на доступ к пульту.')}
}
function midiMenu(){
 modal(ui('Подключение MIDI-пульта'),`${ui("<p>DDJ-FLX2 и последний выбранный пульт подключаются автоматически. Если вход занят, закройте другую DJ-программу и нажмите «Подключить».</p>\n <div class=\"form\"><select id=\"ports\" aria-label=\"MIDI-вход\"></select><button id=\"refresh\" title=\"Обновить список\">")}${ico('reset')}${ui("</button></div>\n <label>Профиль<select id=\"profile\"><option value=\"flx\">AlphaTheta DDJ-FLX2</option><option value=\"learn\">Ручные назначения</option></select></label>\n <button id=\"connect\" class=\"bright\" disabled>Подключить</button>\n <p id=\"msg\"></p><div id=\"signal\"></div>\n <section id=\"flxHelp\" hidden><h3>DDJ-FLX2 · готовый профиль</h3>\n <p>Пуск, CUE, BEAT SYNC, темп, фейдеры, HI / MID / LOW и фильтры CFX. Джог сдвигает позицию, SHIFT ускоряет поиск.</p>\n <p>В режиме 1 пэды ставят и вызывают точки Hot Cue. SHIFT с пэдом удаляет точку. SMART FADER запускает автопереход на 16 ударов.</p>\n <p id=\"ledState\"></p><button id=\"resetEQ\">Сбросить HI, MID и CFX</button></section>\n <div id=\"learnPanel\"><h3>Ручные назначения</h3><p>Выберите действие, нажмите «Назначить» и двигайте регулятор или нажмите кнопку на пульте.</p>\n <div class=\"form\"><select id=\"action\" aria-label=\"Действие\">")}${Object.entries(assignments).map(([v,a])=>'<option value="'+v+'">'+a.name+'</option>').join('')}${ui("</select><button id=\"learn\" class=\"bright\" disabled>Назначить</button></div><div id=\"bindings\"></div></div>")}`);
 $('#profile').onchange=selectProfile;$('#ports').onchange=displayProfile;$('#resetEQ').onclick=()=>{clearEQ();info(ui('HI, MID и CFX сброшены'))};
 $('#refresh').onclick=scan;$('#connect').onclick=()=>connectMidi(midiName?-1:+$('#ports').value);
 $('#learn').onclick=()=>{learn=$('#action').value;$('#msg').textContent=ui('Жду сигнал для «')+assignments[learn].name+'»…'};
 $('#action').onchange=()=>{learn='';showPorts()};showPorts();scan()
}
$('#midiBtn').onclick=midiMenu;$('#dialog').onclose=()=>{learn='';$('#content').replaceChildren()};
window.addEventListener('keydown',e=>{
 if($('#dialog').open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input:not([type=range]),select'))return;
 let keys={KeyQ:'Aplay',KeyW:'Acue',KeyE:'Async',KeyP:'Bplay',KeyO:'Bcue',KeyI:'Bsync'};
 if(e.code==='Space'){e.preventDefault();manualControl();auto=null;mix(cross);decks.forEach(d=>d.stop())}
 else if(keys[e.code]&&!e.repeat)assignments[keys[e.code]].el.click();
 else if(['ArrowLeft','ArrowRight'].includes(e.code)&&!e.target.matches('input:not(#cross)')){e.preventDefault();set($('#cross'),cross*1000+(e.code==='ArrowRight'?25:-25))}
});
const trackMenu=$('#trackMenu');
function closeTrackMenu(){trackMenu.hidden=true}
function openTrackMenu(t,x,y){
 trackMenu.hidden=false;trackMenu.querySelector('strong').textContent=t.name;
 $('#addQueue').textContent=upcoming.includes(t)?ui('Убрать из очереди'):ui('В очередь автомикса');
 $('#addQueue').onclick=()=>{closeTrackMenu();if(upcoming.includes(t))removeQueued(t);else queueInsert([t])};
 $('#editKey').onclick=()=>{closeTrackMenu();editKey(t)};
 const mark=$('#markTrack');mark.textContent=seen(t)?ui('Снять отметку'):ui('Отметить как проигранный');
 mark.onclick=()=>{recordPlay(t,!seen(t));closeTrackMenu()};
 trackMenu.querySelectorAll('.A,.B').forEach((el,i)=>{
  const d=decks[i];el.textContent=(d.source?ui('Заменить играющий трек на '):ui('Загрузить на деку '))+d.id;
  el.onclick=()=>{closeTrackMenu();put(t,d)}
 });
 trackMenu.style.left=clamp(x,6,innerWidth-trackMenu.offsetWidth-18)+'px';
 trackMenu.style.top=clamp(y,6,innerHeight-trackMenu.offsetHeight-8)+'px'
}
window.addEventListener('contextmenu',e=>{if(drag||!trackMenu.hidden||e.target.closest('.deck,.draggable'))e.preventDefault()});
window.addEventListener('pointerdown',e=>{if(!trackMenu.contains(e.target))closeTrackMenu()},true);
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeTrackMenu()});
window.addEventListener('blur',closeTrackMenu);
window.addEventListener('resize',closeTrackMenu);
window.addEventListener('scroll',closeTrackMenu,true);

// Fine waveform data for the time-aligned views, separate from the full-track overview.
function detailWave(buf){
 const x=buf.getChannelData(0),y=buf.numberOfChannels>1?buf.getChannelData(1):x;
 const block=Math.max(1,Math.round(buf.sampleRate/600)),n=Math.ceil(x.length/block);
 const peak=new Float32Array(n),body=new Float32Array(n);
 let max=.001;
 for(let j=0;j<n;j++){
  const end=Math.min((j+1)*block,x.length);
  let p=0,m=0;
  for(let i=j*block;i<end;i+=2){
   const z=Math.max(Math.abs(x[i]),Math.abs(y[i]));p=Math.max(p,z);m+=z*z
  }
  peak[j]=p;max=Math.max(max,p);body[j]=Math.sqrt(m*2/block)
 }
 for(let j=0;j<n;j++){
  peak[j]=Math.pow(peak[j]/max,.75);body[j]=Math.pow(body[j]/max,.8)
 }
 return {peak,body,hz:buf.sampleRate/block}
}
const spans=[1.25,2.5,5,10,20];
let zoomIndex=2;
function zoomTo(i){
 zoomIndex=clamp(i,0,spans.length-1);
 $('#spanTime').textContent=String(spans[zoomIndex]).replace('.',',')+ui(' с');
 $('#near').disabled=!zoomIndex;$('#far').disabled=zoomIndex===spans.length-1
}
$('#near').onclick=()=>zoomTo(zoomIndex-1);$('#far').onclick=()=>zoomTo(zoomIndex+1);zoomTo(2);
function setupLane(d){
 const canvas=d.lane=$('#lane'+d.id);d.pen=canvas.getContext('2d',{alpha:false});
 let hold=null;
 canvas.onpointerdown=e=>{
  if(e.button!==0||!d.track||hold)return;
  hold={x:e.clientX,version:d.version,source:d.source,step:spans[zoomIndex]*d.speed/canvas.clientWidth,delta:0};
  canvas.setPointerCapture(e.pointerId)
 };
 canvas.onpointermove=e=>{
  if(!hold||hold.version!==d.version||hold.source!==d.source)return;
  hold.delta=(hold.x-e.clientX)*hold.step;
  d.previewShift=hold.delta
 };
 canvas.onpointercancel=()=>{hold=null;d.previewShift=0};
 canvas.onlostpointercapture=()=>{
  const saved=hold;hold=null;d.previewShift=0;
  if(!saved?.delta||saved.version!==d.version||saved.source!==d.source)return;
  manualControl();const next=d.at(ctx.currentTime+(d.source ? .012 : 0))+saved.delta;
  if(d.source)d.stop();
  d.pos=d.loop?mod(next,d.track.duration):clamp(next,0,d.track.duration-.001);
  d.sync=false;
  if(saved.source)d.start();else d.status()
 };
 canvas.onwheel=e=>{if(!e.deltaY||hold)return;e.preventDefault();zoomTo(zoomIndex+Math.sign(e.deltaY))};
}
function lanePos(d,now){
 const point=d.source&&now<d.when?d.pos+(now-d.when)*d.speed:d.at(now);
 return point+(d.previewShift||0)
}
function paintLane(d,p){
 const el=d.lane,t=d.track,scale=devicePixelRatio,span=spans[zoomIndex];
 const w=Math.round(el.clientWidth*scale),h=Math.round(el.clientHeight*scale);
 if(!t?.detail||!w||!h)return;
 const key=[w,h,span,p,d.version,d.speed,d.loop,t.offset,t.bpm,d.beatShift].join(',');
 if(d.laneKey===key)return;d.laneKey=key;
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 const g=d.pen,px=w/(span*d.speed),mid=w/2,dur=t.duration;
 const start=p-mid/px,end=p+mid/px;
 const a=d.id==='A',strip=10*scale,cy=(h+(a?-strip:strip))/2,amp=(h-strip)*.49;
 g.fillStyle='#121317';g.fillRect(0,0,w,h);
 g.fillStyle=d.color+'0a';g.fillRect(0,0,w,h);
 g.fillStyle=d.color+'36';g.fillRect(0,cy,w,1);
 const {peak,body,hz}=t.detail,step=Math.max(1,Math.round(1.55*scale));
 const n=peak.length;
 for(let x=0;x<w;x+=step){
  let s=start+x/px;
  if(d.loop)s=mod(s,dur);else if(s<0||s>=dur)continue;
  const begin=Math.floor(s*hz),stop=Math.min(n,Math.max(begin+1,Math.ceil((s+step/px)*hz)));
  let v=0,r=0;
  for(let i=begin;i<stop;i++){if(peak[i]>v)v=peak[i];if(body[i]>r)r=body[i]}
  v*=amp;r*=amp;
  g.fillStyle=d.color;g.fillRect(x,cy-v,step,2*v);
  g.fillStyle=a?'#afe8ff':'#ffc0bf';g.fillRect(x,cy-r,step,2*r)
 }
 g.fillStyle='#060b1559';g.fillRect(0,0,mid,h);
 g.fillStyle='#111216';g.fillRect(0,a?h-strip:0,w,strip);
 if(!t.bpm)return;
 const period=60/t.bpm;
 let first=d.loop?Math.floor(start/dur):0,last=d.loop?Math.floor(end/dur):0;
 if(last-first>500)return;
 for(let cycle=first;cycle<=last;cycle++){
  const base=cycle*dur;
  const k0=Math.ceil((Math.max(0,start-base)-t.offset)/period-1e-7);
  const k1=Math.floor((Math.min(dur-1e-6,end-base)-t.offset)/period);
  for(let k=k0;k<=k1;k++){
   const x=Math.round((base+t.offset+k*period-start)*px),major=mod(k+(d.beatShift||0),4)===0;
   const width=(major?12:5)*scale,mark=(major?7:4)*scale;
   g.fillStyle=major?'#ffffff90':'#ffffff45';g.fillRect(x,a?0:strip,Math.max(1,scale),h-strip);
   g.fillStyle=d.color;g.fillRect(x-width/2,a?h-mark-scale:scale,width,mark)
  }
 }
}
function phaseAt(now){
 const [a,b]=decks;
 if(!a.bpm||!b.bpm)return [ui('Укажите BPM для сетки ударов'),''];
 const gap=Math.abs(a.bpm-b.bpm);
 if(!a.source||!b.source){
  return [gap<.05?ui('Темп совпадает · Запустите обе деки'):ui('Разница темпа · ')+gap.toFixed(1)+' BPM','']
 }
 if(now<a.when||now<b.when)return [ui('Ожидание удара…'),''];
 const rel=d=>{
  const pos=lanePos(d,now),t=d.track;
  return ((d.loop?mod(pos,t.duration):clamp(pos,0,t.duration))-t.offset)*t.bpm/60
 };
 const fa=rel(a),fb=rel(b);
 const aBeat=(Math.round(fa)-fa)*60/a.bpm;
 const atB=fb+aBeat*b.bpm/60;
 const ms=Math.round((Math.round(atB)-atB)*60000/b.bpm);
 const match=Math.abs(ms)<=22,stable=gap<.05;
 const label=match&&stable?ui('Биты совпадают'):ms===0?ui('Биты рядом'):ms>0?ui('B позже'):ui('B раньше');
 const suffix=stable?'':'  ·  Δ '+gap.toFixed(1)+' BPM';
 return [label+' · '+Math.abs(ms)+ui(' мс')+suffix,match&&stable?'matched':'drifting']
}
function updateLanes(){
 const now=ctx.currentTime;
 for(const d of decks)if(d.track){paintLane(d,lanePos(d,now));showText(d,d.at(now))}
 const [msg,cls]=phaseAt(now),node=$('#phase');
 if(node.textContent!==msg){node.textContent=msg;node.className=cls}
}

// Local lyrics: a sidecar .lrc/.txt or the lyrics frame in an MP3.
const isText=f=>/\.(lrc|txt)$/i.test(f.name);
const sameStem=(a,b)=>a.name.replace(/\.[^.]+$/,'').toLowerCase()===b.name.replace(/\.[^.]+$/,'').toLowerCase();
function parseLyrics(raw){
 if(!raw?.trim())return null;
 const lines=raw.replace(/\0/g,'').replace(/^\uFEFF/,'').split(/\r\n?|\n/);
 const offset=Number(raw.match(/\[offset:\s*([+-]?\d+)\]/i)?.[1]||0)/1000;
 const cues=[],plain=[];
 for(const line of lines){
  const tags=[...line.matchAll(/\[(\d{1,4}):([0-5]?\d)(?:[.:,](\d{1,3}))?\]/g)];
  if(!tags.length){if(!/^\s*\[(ar|ti|al|au|by|re|ve|length|offset):/i.test(line))plain.push(line);continue}
  const text=line.slice(tags.at(-1).index+tags.at(-1)[0].length).replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim();
  for(const [,m,s,f] of tags)cues.push({at:Number(m)*60+Number(s)+Number('0.'+(f||'0'))-offset,text})
 }
 if(!cues.length)return plain.join('\n').trim()?{plain:plain.join('\n').trim()}:null;
 cues.sort((a,b)=>a.at-b.at);
 const sorted=[];
 for(let cue of cues){
  if(sorted.length&&cue.at===sorted.at(-1).at)sorted.at(-1).text+='  '+cue.text;
  else sorted.push(cue)
 }
 return {cues:sorted}
}
function decodeText(data,enc){
 if(enc===undefined){
  if(data[0]===255&&data[1]===254)enc=1;
  else if(data[0]===254&&data[1]===255)enc=2;
  else try{return new TextDecoder('utf-8',{fatal:true}).decode(data)}catch{return new TextDecoder('windows-1251').decode(data)}
 }
 const type=['windows-1252',data[0]===254&&data[1]===255?'utf-16be':'utf-16le','utf-16be','utf-8'][enc];
 return new TextDecoder(type||'utf-8').decode(data).replace(/\0+$/,'')
}
function readTags(b,meta={}){
 if(b[0]!==73||b[1]!==68||b[2]!==51||![3,4].includes(b[3]))return;
 const ver=b[3],number=(i,safe)=>{const r=safe?128:256;return ((b[i]*r+b[i+1])*r+b[i+2])*r+b[i+3]};
 const end=Math.min(b.length,number(6,true)+10,32*1024*1024);
 let i=10,plain,timed;
 if(b[5]&64)i+=number(i,ver===4)+(ver===3?4:0);
 while(i+10<=end&&b[i]){
  const type=String.fromCharCode(...b.subarray(i,i+4)),len=number(i+4,ver===4),flags=b[i+9];
  i+=10;if(len<=0||i+len>end)break;
  const data=b.subarray(i,i+len);i+=len;
  if(type==='APIC'&&!flags&&!meta.picture){meta.picture=pictureData(data);continue}
  if(['TIT2','TPE1','TPE4','TKEY'].includes(type)&&len<8192&&!flags&&data[0]<4){
   meta[({TIT2:'title',TPE1:'artist',TPE4:'remix',TKEY:'key'})[type]]=decodeText(data.subarray(1),data[0]).split('\0')[0].trim();
   continue
  }
  if(!['USLT','SYLT'].includes(type)||len>1024*1024||flags||data[0]>3)continue;
  const enc=data[0],step=enc===1||enc===2?2:1;
  let j=type==='USLT'?4:6;
  function field(){
   let s=j;
   while(j<data.length&&(data[j]!==0||(step===2&&data[j+1]!==0)))j+=step;
   const value=decodeText(data.subarray(s,j),enc);j+=step;return value
  }
  field();
  if(type==='USLT'){
   const parsed=parseLyrics(decodeText(data.subarray(j),enc));
   if(parsed?.cues)timed=parsed;
   if(parsed)plain=parsed
  }else if(data[4]===2){
   const cues=[];
   while(j<data.length&&cues.length<10000){
    const text=field().trim();if(j+4>data.length)break;
    const at=new DataView(data.buffer,data.byteOffset+j,4).getUint32(0)/1000;j+=4;
    if(text)cues.push({text,at})
   }
   if(cues.length)timed={cues:cues.sort((a,b)=>a.at-b.at)}
  }
 }
 return timed||plain
}
let textTarget;
function toggleText(on){
 $('#lyrics').hidden=!on;$('#lyricsButton').classList.toggle('on',on);$('#lyricsButton').setAttribute('aria-expanded',String(on));
 if(on)for(const d of decks)d.lastText=null
}
$('#lyricsButton').onclick=()=>{
 const on=$('#lyrics').hidden;toggleText(on);
 for(const d of decks)if(d.track)d.track.openOnResult=on
};
async function loadText(t,file,reveal=true){
 if(!t||!file)return;
 try{
  if(!isText(file)||file.size>1024*1024)throw Error();
  const lyrics=parseLyrics(decodeText(new Uint8Array(await file.arrayBuffer())));
  if(!lyrics)throw Error();
  t.lookup=(t.lookup||0)+1;t.looking=false;t.manualText=true;t.searchStatus="";t.matchName="";t.onlineText=false;t.textOffset=0;t.lyrics=lyrics;rememberTrack(t);
  if(reveal&&decks.some(d=>d.track===t))toggleText(true);
  if(reveal)say(ui('Текст добавлен · ')+t.name)
 }catch{say(ui('Не удалось прочитать текст. Выберите LRC или TXT до 1 МБ.'))}
}
$('#lyricFile').onchange=e=>{loadText(textTarget,e.target.files[0]);e.target.value=''};
// A set survives an application restart. The key is shared by the library and linked copies.
let played=new Map(storage('playedSet',[])),hidePlayed=false;
function trackKey(t){
 if(t.demo)return 'demo:'+t.demo;
 return t.file.name.normalize().toLowerCase()+'|'+t.file.size
}
function seen(t){return !!t&&played.has(trackKey(t))}
function paintPlayed(row,t){
 const marked=seen(t),badge=row.querySelector('.playedBadge');
 if(badge){
  badge.hidden=!marked;
  badge.title=marked?ui('Проигран · ')+new Date(played.get(trackKey(t)).when).toLocaleString('ru-RU'):''
 }
 row.classList.toggle('played',marked);
 row.hidden=hidePlayed&&marked
}
function refreshHistory(){
 $('#history').textContent=(hidePlayed?ui('Сет · фильтр · '):ui('Сет · '))+played.size;
 $('#history').classList.toggle('on',hidePlayed||played.size>0);
 const rows=$$('#list .row');
 for(const row of rows)paintPlayed(row,row.song);
 $('#hiddenAll')?.remove();
 if(rows.length&&rows.every(r=>r.hidden)){
  const el=document.createElement('div');el.className='empty';el.id='hiddenAll';
  el.textContent=ui('Все найденные треки уже звучали. Откройте «Сет», чтобы показать их.');$('#list').append(el)
 }
 for(const d of decks){
  const badge=d.s('badge');if(!badge)continue;
  badge.textContent=ui('Дека ')+d.id+(seen(d.track)?ui('  ·  ✓ Проигран'):'')
 }
}
function recordPlay(t,mark=true){
 const key=trackKey(t);
 if(mark)played.set(key,{name:t.name,sub:t.sub,when:Date.now()});else played.delete(key);
 for(const d of decks)if(d.track&&trackKey(d.track)===key){d.audible=0;d.ignoreUntilStop=!mark&&!!d.source}
 save('playedSet',[...played]);
 if(onlyMatches&&tab==='local'){refreshHistory();refreshSorted()}
 else if(hidePlayed)render();else refreshHistory()
}
function countPlay(d,now){
 const prev=d.previousCheck;d.previousCheck=now;
 if(!d.source||!d.track||d.ignoreUntilStop||prev==null||now<d.when||seen(d.track))return;
 const fade=d.id==='A'?Math.cos(cross*Math.PI/2):Math.sin(cross*Math.PI/2);
 if(fade*(+d.volume.value/100)*(+$('#master').value/100)<.005)return;
 d.audible=(d.audible||0)+Math.max(0,now-Math.max(prev,d.when));
 if(d.audible>=Math.min(10,d.track.duration/2))recordPlay(d.track)
}
setInterval(()=>{const now=ctx.currentTime;for(const d of decks)countPlay(d,now)},200);
function historyMenu(){
 modal(ui('История сета · ')+played.size,`${ui("<p>Отметка появится после 10 секунд в общем миксе. Для трека короче 20 секунд достаточно половины его длительности. Предпрослушивание только в наушниках не учитывается.</p>\n <button id=\"filterSet\">")}${hidePlayed?ui('Показывать все треки'):ui('Скрыть проигранные в медиатеке')}</button>
 <div id="past"></div><button id="clearSet" ${played.size?'':'disabled'}${ui(">Начать новый сет</button>")}`);
 const box=$('#past');
 for(const [key,item] of [...played].reverse()){
  const r=document.createElement('div');r.className='pastSong';
  r.innerHTML='<div class="grow"><div class="cut">'+esc(item.name)+'</div><div class="sub">'+esc(item.sub)+' · '+new Date(item.when).toLocaleString('ru-RU')+ui('</div></div><button title="Снять отметку" class="flat square">')+ico('x')+'</button>';
  r.querySelector('button').onclick=()=>{
   played.delete(key);save('playedSet',[...played]);
   for(const d of decks)if(d.track&&trackKey(d.track)===key){d.audible=0;d.ignoreUntilStop=!!d.source}
   render();historyMenu()
  };
  box.append(r)
 }
 if(!played.size)box.textContent=ui('Здесь появятся треки, которые уже звучали.');
 paint();
 $('#filterSet').onclick=()=>{hidePlayed=!hidePlayed;pageSelect(0);closeModal()};
 $('#clearSet').onclick=()=>{
  modal(ui('Начать новый сет?'),ui('<p>Будут сняты все отметки. Файлы останутся в медиатеке, воспроизведение продолжится.</p><div class="form"><button id="backSet">Отмена</button><button class="bright" id="confirmSet">Снять отметки</button></div>'));
  $('#backSet').onclick=historyMenu;
  $('#confirmSet').onclick=()=>{
   played.clear();hidePlayed=false;save('playedSet',[]);
   for(const d of decks){d.audible=0;d.ignoreUntilStop=!!d.source}
   render();closeModal()
  }
 }
}
$('#history').onclick=historyMenu;


// Online lyrics only for a track on a deck. Never send audio or a directory path.
let autoText=storage('autoText',true),searchQueue=Promise.resolve(),earliest=0;
const textCache=new Map();
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function searchNames(t){
 const base=(t.file?.name||t.name).replace(/\.[^.]+$/,'').replace(/_/g,' ').replace(/^\s*\d{1,3}[.) -]+\s*(?=\D)/,'').replace(/\s*\[(official|lyrics|audio|video)[^\]]*\]/ig,'').trim();
 const parts=base.split(/\s+[-–—]\s+/),artist=parts.length>1?parts.shift():'';
 return {title:(t.tags?.title||parts.join(' - ')||t.name).trim().slice(0,180),artist:(t.tags?.artist||artist).trim().slice(0,160)}
}
function getMatches(title,artist,automatic=false){
 const params=new URLSearchParams({track_name:title});
 if(artist)params.set('artist_name',artist);
 const key=params.toString();
 if(textCache.has(key))return textCache.get(key);
 const promise=searchQueue.then(async()=>{
  const wait=earliest-Date.now();
  if(wait>2500)throw Error('limit');
  if(wait>0)await new Promise(r=>setTimeout(r,wait));
  if(automatic&&!autoText)throw Error('disabled');
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
  try{
   const res=await fetch('https://lrclib.net/api/search?'+key,{headers:{'Lrclib-Client':'PulseDJ/2.7 (desktop)'},credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal,redirect:'error'});
   if([429,503].includes(res.status)){
    earliest=Date.now()+1000*(Number(res.headers.get('Retry-After'))||60)+250;throw Error('limit')
   }
   if(!res.ok||!res.headers.get('content-type')?.includes('json'))throw Error('offline');
   const data=await res.json();if(!Array.isArray(data))throw Error('offline');
   return data.filter(r=>r&&typeof r.trackName==='string'&&(r.plainLyrics||r.syncedLyrics||r.hasWordSync)).slice(0,25)
  }finally{clearTimeout(timeout);earliest=Math.max(earliest,Date.now()+400)}
 });
 searchQueue=promise.catch(()=>textCache.delete(key));
 textCache.set(key,promise);if(textCache.size>16)textCache.delete(textCache.keys().next().value);
 return promise
}
function timedWords(record){
 if(!record.hasWordSync||typeof record.lyricsfile!=='string'||record.lyricsfile.length>1000000||!window.jsyaml)return;
 const data=jsyaml.load(record.lyricsfile,{schema:jsyaml.JSON_SCHEMA,maxAliases:0,maxDepth:12});
 if(!Array.isArray(data?.lines)||data.lines.length>5000)return;
 const cues=[];
 for(const line of data.lines){
  if(!Number.isFinite(line?.start_ms)||typeof line.text!=='string')continue;
  const cue={at:line.start_ms/1000,text:line.text};
  if(Number.isFinite(line.end_ms))cue.end=line.end_ms/1000;
  if(Array.isArray(line.words)&&line.words.length&&line.words.every(w=>typeof w?.text==='string'&&Number.isFinite(w.start_ms))){
   cue.words=line.words.map(w=>({text:w.text,at:w.start_ms/1000}));
   const joined=cue.words.map(w=>w.text).join('');
   if(joined.trim()!==line.text.trim()&&cue.words.map(w=>w.text).join(' ').trim()===line.text.trim())
    cue.words.slice(0,-1).forEach(w=>w.text+=' ')
  }
  cues.push(cue)
 }
 return cues.some(c=>c.words)?{cues:cues.sort((a,b)=>a.at-b.at),wordSync:true}:null
}
function scoreRecord(r,t,q){
 const title=normalize(r.trackName),artist=normalize(r.artistName),name=normalize(q.title),who=normalize(q.artist);
 const diff=Math.abs(Number(r.duration)-t.duration);
 const sameTitle=title===name;
 const sameArtist=!!who&&!!artist&&(artist===who||artist.startsWith(who+' ')||who.startsWith(artist+' '));
 const close=Number.isFinite(diff)&&diff<=4;
 const safe=sameTitle&&close&&(sameArtist||(!who&&diff<=2));
 const score=(safe?200:0)+(sameTitle?60:0)+(sameArtist?45:0)+(r.hasWordSync?16:r.syncedLyrics?12:0)-Math.min(50,diff||0);
 return {r,score,safe}
}
function selectRecord(t,r){
 let lyrics;
 try{lyrics=timedWords(r)}catch{}
 if(!lyrics)lyrics=parseLyrics(r.syncedLyrics||r.plainLyrics);
 if(!lyrics)throw Error('empty');
 t.lyrics=lyrics;t.onlineText=true;t.textOffset=0;t.searchStatus='LRCLIB · '+(lyrics.wordSync?ui('по словам'):lyrics.cues?ui('по строкам'):ui('без тайминга'));
 t.matchName=[r.artistName,r.trackName].filter(Boolean).join(' — ')
}
function stillLoaded(t){return decks.some(d=>d.track===t)}
function searchError(e){return e.message==='limit'?ui('LRCLIB занят. Повторите поиск позже.'):ui('Нет ответа LRCLIB. Проверьте интернет или загрузите LRC.')}
async function autoSearch(t){
 if(t.demo||!autoText||t.lyrics?.cues||t.manualText||t.onlineText||t.looking)return;
 const q=searchNames(t);if(!q.title||normalize(q.title).length<2)return;
 const token=t.lookup=(t.lookup||0)+1;t.looking=true;t.searchStatus=ui('Поиск в LRCLIB…');
 try{
  const list=await getMatches(q.title,q.artist,true);
  if(token!==t.lookup||!autoText||!stillLoaded(t))return;
  const matches=list.map(r=>scoreRecord(r,t,q)).sort((a,b)=>b.score-a.score);
  const choice=matches[0];
  const ambiguous=!q.artist&&new Set(matches.filter(m=>m.safe).map(m=>normalize(m.r.artistName))).size>1;
  if(choice?.safe&&!ambiguous&&(!t.lyrics||choice.r.hasWordSync||choice.r.syncedLyrics)){
   selectRecord(t,choice.r);
   if(t.openOnResult!==false)toggleText(true)
  }else t.searchStatus=matches.length?ui('Уточните версию в поиске'):ui('Текст не найден · Уточните поиск')
 }catch(e){if(token===t.lookup)t.searchStatus=searchError(e)}
 finally{if(token===t.lookup)t.looking=false}
}
function searchDialog(t){
 if(!t)return;
 const q=t.searchQuery||searchNames(t);
 modal(ui('Поиск текста'),`${ui("<p>В LRCLIB отправляются название и исполнитель. Файл остаётся на компьютере. Выберите запись с близкой длительностью · ")}${time(t.duration)}${ui(".</p>\n <label>Исполнитель<input maxlength=\"160\" id=\"performer\" value=\"")}${esc(q.artist)}${ui("\"></label>\n <label>Трек<input maxlength=\"180\" id=\"songTitle\" value=\"")}${esc(q.title)}${ui("\"></label>\n <button id=\"doSearch\" class=\"bright\">Найти в LRCLIB</button>\n <div id=\"results\"></div>")}`);
 const btn=$('#doSearch'),results=$('#results');
 btn.onclick=async()=>{
  const title=$('#songTitle').value.trim(),artist=$('#performer').value.trim();
  if(!title){results.textContent=ui('Укажите название');return}
  btn.disabled=true;results.textContent=ui('Ищу текст…');t.searchQuery={title,artist};
  try{
   const list=await getMatches(title,artist);
   if(!results.isConnected)return;
   results.replaceChildren();
   if(!list.length)results.textContent=ui('Не найдено. Попробуйте убрать пометку о ремиксе или оставить только название.');
   for(const {r} of list.map(r=>scoreRecord(r,t,{title,artist})).sort((a,b)=>b.score-a.score)){
    const item=document.createElement('button');item.className='searchHit';
    const title=document.createElement('strong'),meta=document.createElement('span');
    title.textContent=[r.artistName,r.trackName].filter(Boolean).join(' — ');
    meta.textContent=(r.duration?time(r.duration)+' · ':'')+(r.hasWordSync?ui('По словам'):r.syncedLyrics?ui('По строкам'):ui('Обычный текст'))+(r.albumName?' · '+r.albumName:'');
    item.append(title,meta);results.append(item);
    item.onclick=()=>{
     if(!stillLoaded(t)){closeModal();return}
     t.lookup=(t.lookup||0)+1;t.looking=false;
     try{selectRecord(t,r);toggleText(true);closeModal()}catch{results.textContent=ui('Нет читаемого текста. Выберите другую версию.')}
    }
   }
  }catch(e){results.textContent=searchError(e)}finally{btn.disabled=false}
 };
 $('#songTitle').onkeydown=$('#performer').onkeydown=e=>{if(e.key==='Enter')btn.click()};
 if(!t.demo&&q.title&&autoText)btn.click()
}
function updateAuto(){
 $('#autoText').classList.toggle('on',autoText);$('#autoText').textContent=autoText?ui('Автопоиск включён'):ui('Автопоиск выключен');
 $('#autoText').setAttribute('aria-pressed',String(autoText))
}
$('#autoText').onclick=()=>{
 autoText=!autoText;save('autoText',autoText);updateAuto();
 for(const t of new Set(decks.map(d=>d.track).filter(Boolean))){
  if(autoText){t.openOnResult=true;autoSearch(t)}
  else{t.lookup=(t.lookup||0)+1;t.looking=false;if(!t.onlineText)t.searchStatus=''}
 }
};
updateAuto();


function buildText(d){
 const panel=document.createElement('div');panel.className='words '+d.id;panel.id='words'+d.id;
 panel.innerHTML='<div class="wordHead"><b>'+d.id+'</b><strong class="cut grow"></strong><button class="look">'+ico('search')+ui('Поиск</button><button class="attachText">+ LRC / TXT</button></div><div class="lines" tabindex="0"></div><div class="timing"><span class="sourceLabel cut grow"></span><div class="shift"><button title="Показать текст раньше на 0,2 с">−</button><button title="Сбросить поправку">0,0 с</button><button title="Показать текст позже на 0,2 с">+</button></div></div>');
 $('#lyrics').append(panel);d.textBox=panel.querySelector('.lines');d.textName=panel.querySelector('strong');
 d.label=panel.querySelector('.sourceLabel');d.shift=panel.querySelector('.shift');
 panel.querySelector('.attachText').onclick=()=>{textTarget=d.track;$('#lyricFile').click()};
 panel.querySelector('.look').onclick=()=>searchDialog(d.track);
 d.shift.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  const t=d.track;if(!t)return;
  t.textOffset=i===1?0:clamp(Math.round(((t.textOffset||0)+(i-1)*.2)*10)/10,-120,120);rememberTrack(t)
 });
 panel.ondragover=e=>{e.preventDefault();e.stopPropagation()};
 panel.ondrop=e=>{e.preventDefault();e.stopPropagation();loadText(d.track,e.dataTransfer.files[0])}
}
function showText(d,p){
 if($('#lyrics').hidden)return;
 const t=d.track,lyrics=t.lyrics,box=d.textBox;
 const message=t.searchStatus||(t.demo&&!lyrics?ui('Учебный трек'):lyrics?(lyrics.cues?ui('Локальный текст · по строкам'):ui('Локальный текст · без тайминга')):autoText?'LRCLIB':ui('Автопоиск выключен'));
 if(d.label.textContent!==message){d.label.textContent=message;d.label.title=t.matchName||message}
 const offset=t.textOffset||0;
 if(d.offsetLabel!==offset){
  d.offsetLabel=offset;d.shift.children[1].textContent=(offset>0?'+':'')+offset.toFixed(1).replace('.',',')+ui(' с')
 }
 p-=offset;
 if(d.lastText!==t||d.lastData!==lyrics){
  d.lastText=t;d.lastData=lyrics;d.lineIndex=-2;
  d.textName.textContent=t.name;box.replaceChildren();box.scrollTop=0;
  box.classList.toggle('timed',!!lyrics?.cues);d.shift.hidden=!lyrics?.cues;
  if(!lyrics){box.textContent=t.demo?ui('Учебный трек без слов. Можно добавить LRC или TXT.'):ui('Нажмите «Поиск», чтобы уточнить название или выбрать другую запись.');return}
  if(!lyrics.cues){box.textContent=lyrics.plain;return}
  const part=document.createDocumentFragment();
  for(const cue of lyrics.cues){
   const line=document.createElement('div');
   if(cue.words){
    line.className='byWord';
    for(const w of cue.words){const span=document.createElement('span');span.textContent=w.text;line.append(span)}
   }else line.textContent=cue.text||'♪';
   part.append(line)
  }
  box.append(part)
 }
 if(!lyrics?.cues)return;
 const list=lyrics.cues;
 let low=0,high=list.length;
 while(low<high){let j=(low+high)>>1;if(list[j].at<=p)low=j+1;else high=j}
 const i=low-1,el=box.children[i],cue=list[i];
 if(i!==d.lineIndex){
  box.children[d.lineIndex]?.classList.remove('current');d.lineIndex=i;
  if(!el){box.scrollTop=0;return}
  el.classList.add('current');box.scrollTop=el.offsetTop-(box.clientHeight-el.offsetHeight)/2
 }
 if(!el)return;
 const active=cue.end==null||p<cue.end;
 el.classList.toggle('current',active);
 if(cue.words){
  for(let k=0;k<cue.words.length;k++){
   const w=cue.words[k],next=cue.words[k+1];
   el.children[k].classList.toggle('sung',p>=w.at);
   el.children[k].classList.toggle('now',p>=w.at&&(!next||p<next.at))
  }
 }
}

async function init(){
 decks.push(new Deck('A'),new Deck('B'));
 const ready=()=>{if(ctx.state==='running'){ctx.removeEventListener('statechange',ready);initParts()}};
 ctx.addEventListener('statechange',ready);ready();
 control($('#master'),v=>{ramp(master.gain,v/100);$('#vol').textContent=v+'%'});
 control($('#cross'),v=>{manualControl();auto=null;mix(v/1000)});$('#auto').onclick=transition;
 assignments.cross={name:ui('Кроссфейдер'),slider:true,el:$('#cross')};assignments.master={name:ui('Общая громкость'),slider:true,el:$('#master')};assignments.auto={name:ui('Автопереход'),el:$('#auto')};assignments.automix={name:ui('Автомикс'),el:$('#automix')};
 tracks.push({name:ui('Бирюзовая волна'),sub:ui('Deep House · Учебный луп'),demo:'A',k:counter++,bpm:120,offset:0},{name:ui('Тёплый закат'),sub:ui('Funky House · Учебный луп'),demo:'B',k:counter++,bpm:125,offset:0});
 for(const d of decks)Object.assign(assignments,d.extraControls);
 for(const d of decks){setupLane(d);buildText(d)}
 if(native){native.postMessage('language '+language);native.postMessage('watchMidi')}
 else if(navigator.userAgent.includes('Electron'))scan();
 else if(navigator.requestMIDIAccess&&navigator.permissions)navigator.permissions.query({name:'midi'}).then(p=>{if(p.state==='granted')scan()}).catch(()=>{});
 setupQueue();render();frame();libraryReady=Promise.all([restore(),openLibrary(),loadPlaylists()]).then(restoreQueue);
 try{await Promise.all(tracks.slice(0,2).map(async(t,i)=>{await decode(t);if(!decks[i].version)decks[i].load(t)}));render()}catch{say(ui('Не удалось загрузить учебные лупы. Добавьте свои файлы.'))}
}
init();


