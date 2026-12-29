// Causal stereo approximation. Each band is split by attack and stereo width.
// The three contributions always sum to the original sample, with no delay.
function registerParts(Base,sampleRate){
return class Parts extends Base{
 static get parameterDescriptors(){
  return ['voice','music','beat'].map(name=>({name,defaultValue:1,minValue:0,maxValue:2,automationRate:'k-rate'}))
 }
 constructor(){
  super();
  this.cut=[135,310,650,1350,2650,4900,7900].map(f=>1-Math.exp(-2*Math.PI*f/sampleRate));
  this.vocal=[0,.45,.82,.96,.96,.8,.42,.09];
  this.drum=[.87,.31,.05,.03,.03,.05,.12,.28];
  this.fast=1-Math.exp(-1/(.003*sampleRate));
  this.slow=1-Math.exp(-1/(.09*sampleRate));
  this.state=Array.from({length:8},()=>({l:0,r:0,mid:0,side:0,avg:0}))
 }
 process(inputs,outputs,p){
  const [l,r=l]=inputs[0], [a,b]=outputs[0];
  if(!l)return true;
  const v=p.voice[0]-1,m=p.music[0]-1,d=p.beat[0]-1;
  for(let i=0;i<l.length;i++){
   let left=l[i],right=r[i],pl=0,pr=0;
   for(let j=0;j<8;j++){
    const s=this.state[j];
    const lo=j===7?l[i]:s.l+=this.cut[j]*(l[i]-s.l);
    const ro=j===7?r[i]:s.r+=this.cut[j]*(r[i]-s.r);
    const x=lo-pl,y=ro-pr;
    pl=lo;pr=ro;
    const center=(x+y)*.5,side=(x-y)*.5;
    s.mid+=this.fast*(Math.abs(center)-s.mid);
    s.side+=this.fast*(Math.abs(side)-s.side);
    const amp=s.mid+s.side;
    s.avg+=this.slow*(amp-s.avg);
    const onset=Math.min(1,Math.max(0,(amp-1.22*s.avg)/(1.65*s.avg+.0002)));
    const drum=this.drum[j]+(1-this.drum[j])*onset;
    const voice=this.vocal[j]*(1-drum)*s.mid/(s.mid+1.6*s.side+.00001);
    const gain=m+(d-m)*drum,focus=(v-m)*voice*center;
    left+=gain*x+focus;right+=gain*y+focus
   }
   a[i]=left;b[i]=right
  }
  return true
 }
}
}
if(typeof registerProcessor==='function')registerProcessor('pulse-parts',registerParts(AudioWorkletProcessor,sampleRate));
