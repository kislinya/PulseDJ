// The two inputs are never summed. The local output is silent, including on
// disconnect. Only the selected Windows endpoint receives the interleaved PCM.
class ControllerBus extends AudioWorkletProcessor {
 constructor(){super();this.packet=new Int16Array(2048);this.cursor=0;this.port.onmessage=()=>this.done=true}
 process(inputs,outputs){
  if(this.done)return false;
  const [mix,cue]=inputs;
  for(let i=0;i<outputs[0][0].length;i++){
   for(let j=0;j<4;j++){
    const side=j<2?mix:cue,channel=side[j%2]||side[0];
    this.packet[this.cursor++]=channel?Math.round(Math.max(-1,Math.min(1,channel[i]))*32767):0
   }
   if(this.cursor===2048){
    this.port.postMessage(this.packet.buffer,[this.packet.buffer]);
    this.packet=new Int16Array(2048);this.cursor=0
   }
  }
  return true
 }
}
registerProcessor('controller-bus',ControllerBus);
