'use strict';
// A separate source lets a DJ cue a paused deck without changing play history,
// the beat grid, the automix timeline, or the main mix.
function stopAudition(d){
 const src=d.audition;
 if(!src)return;
 d.audition=null;src.onended=null;src.stop();src.disconnect();
 d.phone.classList.remove('on')
}
async function listenDeck(d){
 if(!phonesId)return soundMenu();
 if(d.phone.classList.contains('on')){
  stopAudition(d);d.phone.classList.remove('on');ramp(d.listen.gain,0);return
 }
 const id=routeId,track=d.track;
 if(!track)return;
 try{wake();if(!quad&&!usbRoute)await preview.play()}catch{return say(ui('Проверьте выход наушников'))}
 if(id!==routeId||!phonesId||d.track!==track||d.phone.classList.contains('on'))return;
 d.phone.classList.add('on');
 if(d.source&&d.when<=ctx.currentTime+.03){ramp(d.listen.gain,1);return}
 const src=d.audition=ctx.createBufferSource();
 src.buffer=track.buf;src.playbackRate.value=d.speed;src.connect(cueBus);
 src.onended=()=>{if(d.audition===src)stopAudition(d)};
 src.start(0,d.pos>=track.buf.duration?d.cue:d.pos);
 if(d.source)src.stop(d.when)
}
let usbRoute=null,routeId=0,routeTimer,workletReady,routeStatus='',webOutput=false;
function statusAudio(message,active=false){
 routeStatus=message;
 $('#soundBtn').classList.toggle('on',active);
 $('#soundBtn').title=message||ui('Настройки звука и языка');
 if($('#routeStatus'))$('#routeStatus').textContent=message;
 if(message)say(message)
}
function releaseRoute(){
 ++routeId;clearTimeout(routeTimer);
 stopMonitoring();setQuad(false);
 if(usbRoute){
  usbRoute.close();usbRoute=null;lim.connect(ctx.destination)
 }
 if(native)native.postMessage('audio off');
 webOutput=false;phonesId='';statusAudio('')
}
function autoAudio(){return storage('autoAudio',true)}
function controllerChanged(){
 if(!autoAudio())return;
 releaseRoute();
 if(midiName)openController(routeId,0);
 else if(mainId&&ctx.setSinkId)ctx.setSinkId('').then(()=>mainId='').catch(()=>{})
}
function retryAudio(id,attempt){
 if(id!==routeId)return;
 if(attempt<4)routeTimer=setTimeout(()=>openController(id,attempt+1),[450,1000,2000,3500][attempt]);
 else statusAudio(ui('Аудиовыход пульта не найден. Проверьте USB и настройки звука.'))
}
let attemptNumber=0;
async function openController(id,attempt){
 if(id!==routeId||!midiName)return;
 attemptNumber=attempt;
 if(native){native.postMessage('audio '+id+' '+ctx.sampleRate);return}
 try{
  const outputs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput'&&d.deviceId&&!['default','communications'].includes(d.deviceId)
   &&(isFLX(midiName)?isFLX(d.label):d.label.toLowerCase()===midiName.toLowerCase()));
  const phones=outputs.filter(d=>/headphones?|phones|наушник|3[ /–-]+4/i.test(d.label));
  const mains=outputs.filter(d=>!phones.includes(d));
  if(mains.length!==1)throw Error('output');
  if(id!==routeId)return;
  const main=mains[0];
  await ctx.setSinkId(main.deviceId);
  if(id!==routeId)return;
  mainId=main.deviceId;webOutput=true;
  if(ctx.destination.maxChannelCount>=4){setQuad(true);phonesId='quad'}
  else if(phones.length===1){
   await preview.setSinkId(phones[0].deviceId);
   if(id!==routeId)return;
   phonesId=phones[0].deviceId
  }
  showOutput(main.label)
 }catch{retryAudio(id,attempt)}
}
function showOutput(name){
 statusAudio(name+(phonesId?' · MASTER + CUE':ui(' · Только стерео. Выберите отдельный выход для наушников.')),true)
}
async function nativeRoute({id,mode,name}){
 if(id!==routeId||!midiName)return;
 if(mode==='unavailable')return retryAudio(id,attemptNumber);
 if(mode==='lost'){
  releaseRoute();statusAudio(ui('Выход пульта отключён'));retryAudio(routeId,0);return
 }
 try{
  let worklet=false;
  try{
   await Promise.race([workletReady??=ctx.audioWorklet.addModule('controller.js'),
    new Promise((_,reject)=>setTimeout(reject,1300))]);
   worklet=true
  }catch{ /* Some embedded browsers cannot load worklet modules. */ }
  if(id!==routeId)return;
  const hp=ctx.createGain();hp.gain.value=preview.volume;
  const send=bytes=>{if(id===routeId)native.postMessage('pcm '+btoa(String.fromCharCode(...bytes)))};
  let node,main,cleanup;
  if(worklet){
   node=main=new AudioWorkletNode(ctx,'controller-bus',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[1],channelCount:2,channelCountMode:'explicit'});
   node.port.onmessage=e=>send(new Uint8Array(e.data));
   node.onprocessorerror=()=>{if(id===routeId){releaseRoute();statusAudio(ui('Ошибка вывода звука'))}};
   hp.connect(node,0,1);
   cleanup=()=>{node.port.postMessage('close');node.port.close()}
  }else{
   const bus=ctx.createChannelMerger(4),cue=ctx.createChannelSplitter(2);
   main=ctx.createChannelSplitter(2);hp.connect(cue);
   for(let c=0;c<2;c++){main.connect(bus,c,c);cue.connect(bus,c,c+2)}
   node=ctx.createScriptProcessor(512,4,1);bus.connect(node);
   const pcm=new Int16Array(2048),bytes=new Uint8Array(pcm.buffer);
   node.onaudioprocess=({inputBuffer})=>{
    for(let c=0;c<4;c++){
     const x=inputBuffer.getChannelData(c);
     for(let i=0;i<512;i++)pcm[i*4+c]=Math.round(32767*Math.max(-1,Math.min(1,x[i])))
    }
    send(bytes)
   };
   cleanup=()=>{node.onaudioprocess=null;bus.disconnect();main.disconnect();cue.disconnect()}
  }
  lim.connect(main);cueBus.connect(hp);node.connect(ctx.destination);
  lim.disconnect(ctx.destination);usbRoute={hp,close(){
   cleanup();node.disconnect();lim.disconnect(main);cueBus.disconnect(hp);hp.disconnect()
  }};
  phonesId=mode==='quad'||mode==='split'?'controller':'';
  showOutput(name)
 }catch(e){
  console.error(e);if(id===routeId){workletReady=null;releaseRoute();statusAudio(ui('Ошибка вывода звука'))}
 }
}

// Some USB devices expose their audio interface after their MIDI port.
navigator.mediaDevices?.addEventListener('devicechange',async()=>{
 if(native||!autoAudio()||!midiName)return;
 const id=routeId;
 try{
  const outputs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput');
  if(id===routeId&&(!webOutput||!outputs.some(d=>d.deviceId===mainId)||
    (phonesId&&phonesId!=='quad'&&!outputs.some(d=>d.deviceId===phonesId))))controllerChanged()
 }catch{}
});
