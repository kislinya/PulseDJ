using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using NAudio.CoreAudioApi;
using NAudio.Wave;

// Four independent interleaved lanes arrive from the Web Audio render thread.
// Each endpoint reads only its own channels, including on stereo-only devices.
sealed class DeckStream : IWaveProvider {
    public WaveFormat WaveFormat { get; private set; }
    readonly int channels,first,width,sourceRate,target;
    readonly bool floats;
    readonly short[] ring;
    int start,available;
    double fraction;
    bool primed;
    public DeckStream(WaveFormat format,int rate,int firstChannel){
        WaveFormat=format;channels=format.Channels;first=firstChannel;width=format.BitsPerSample/8;
        var ext=format as WaveFormatExtensible;
        floats=format.Encoding==WaveFormatEncoding.IeeeFloat||
            (ext!=null&&ext.SubFormat==new Guid("00000003-0000-0010-8000-00aa00389b71"));
        if((channels!=2&&channels!=4)||first+channels>4||width<2||width>4||format.BlockAlign!=width*channels)
            throw new NotSupportedException();
        sourceRate=rate;target=rate/35;
        ring=new short[16384*channels];
    }
    public void Add(byte[] data){
        lock(ring){
            for(int i=0;i+7<data.Length;i+=8){
                int pos=((start+available)&16383)*channels;
                Buffer.BlockCopy(data,i+first*2,ring,pos*2,channels*2);
                if(available==16384)start=(start+1)&16383;else available++;
            }
            // Drop old packets after a UI stall instead of accumulating latency.
            if(available>target*4){start=(start+available-target*2)&16383;available=target*2;}
        }
    }
    public int Read(byte[] data,int offset,int count){
        int end=offset+count;
        lock(ring){
            if(!primed&&available>=Math.Max(target,count/WaveFormat.BlockAlign*sourceRate/WaveFormat.SampleRate+2))primed=true;
            // The browser and the USB interface can have different clocks.
            double step=(double)sourceRate/WaveFormat.SampleRate*
                (1+Math.Max(-.001,Math.Min(.001,(available-target)*.0000005)));
            while(primed&&offset+WaveFormat.BlockAlign<=end){
                int skip=(int)(fraction+step);
                if(available<Math.Max(2,skip+1)){primed=false;fraction=0;break;}
                int left=start*channels,right=((start+1)&16383)*channels;
                for(int c=0;c<channels;c++){
                    double y=ring[left+c]+fraction*(ring[right+c]-ring[left+c]);
                    if(floats){
                        FloatBytes f=new FloatBytes{value=(float)(y/32768.0)};
                        data[offset++]=f.a;data[offset++]=f.b;data[offset++]=f.c;data[offset++]=f.d;
                    }else{
                        int sample=(int)(y*(1<<(8*(width-2))));
                        for(int j=0;j<width;j++)data[offset++]=(byte)(sample>>(8*j));
                    }
                }
                start=(start+skip)&16383;available-=skip;fraction+=step-skip;
            }
        }
        if(offset<end)Array.Clear(data,offset,end-offset);
        return count;
    }
    [System.Runtime.InteropServices.StructLayout(System.Runtime.InteropServices.LayoutKind.Explicit)]
    struct FloatBytes {
        [System.Runtime.InteropServices.FieldOffset(0)]public float value;
        [System.Runtime.InteropServices.FieldOffset(0)]public byte a;
        [System.Runtime.InteropServices.FieldOffset(1)]public byte b;
        [System.Runtime.InteropServices.FieldOffset(2)]public byte c;
        [System.Runtime.InteropServices.FieldOffset(3)]public byte d;
    }
}

sealed class ControllerAudio : IDisposable {
    readonly List<WasapiOut> sinks=new List<WasapiOut>();
    readonly List<DeckStream> feeds=new List<DeckStream>();
    readonly int rate;
    volatile bool closing;
    public Action Lost;
    public string Mode="stereo",Name;
    public ControllerAudio(int inputRate){rate=inputRate;}
    static readonly Regex flx=new Regex(@"DDJ[\s_-]*FLX[\s_-]*2(?!\d)",RegexOptions.IgnoreCase);
    static bool Matches(string midi,string device){
        if(flx.IsMatch(midi))return flx.IsMatch(device);
        string model=Regex.Replace(midi,@"^\d+[- ]+|\s+MIDI( IN)?$","",RegexOptions.IgnoreCase).Trim();
        return model.Length>=4&&(device.Equals(model,StringComparison.OrdinalIgnoreCase)||
            device.EndsWith("("+model+")",StringComparison.OrdinalIgnoreCase));
    }
    public void Open(string midi){
        using(var enumerator=new MMDeviceEnumerator()){
            var outputs=enumerator.EnumerateAudioEndPoints(DataFlow.Render,DeviceState.Active)
                .Where(d=>Matches(midi,d.FriendlyName)).ToList();
            var phones=outputs.Where(d=>Regex.IsMatch(d.FriendlyName,@"headphones?|phones|наушник|3[ /–-]+4",RegexOptions.IgnoreCase)).ToList();
            var speakers=outputs.Except(phones).ToList();
            if(speakers.Count!=1)throw new InvalidOperationException("ambiguous");
            MMDevice main=speakers[0];Name=main.FriendlyName;
            WaveFormat mix;
            using(var client=main.AudioClient)mix=client.MixFormat;
            if(mix.Channels==4){
                Add(main,mix,0,false);Mode="quad";
            }else if(mix.Channels==2){
                // Some Windows drivers present a stereo shared mixer even though
                // the physical device supports an exclusive four-channel stream.
                if(phones.Count==0&&flx.IsMatch(midi)&&TryFour(main,mix.SampleRate)){Mode="quad";return;}
                Add(main,mix,0,false);
                if(phones.Count==1){
                    try{
                        WaveFormat hp;
                        using(var client=phones[0].AudioClient)hp=client.MixFormat;
                        if(hp.Channels==2){Add(phones[0],hp,2,false);Mode="split";}
                    }catch{ /* Keep the main stereo output, without CUE. */ }
                }
            }else throw new NotSupportedException();
        }
    }
    bool TryFour(MMDevice device,int baseRate){
        foreach(int hz in new[]{baseRate,44100,48000}.Distinct()){
            foreach(int bits in new[]{16,24,32}){
                foreach(WaveFormat format in new WaveFormat[]{new WaveFormatExtensible(hz,bits,4),new WaveFormat(hz,bits,4)}){
                    try{
                        using(var client=device.AudioClient)
                            if(!client.IsFormatSupported(AudioClientShareMode.Exclusive,format))continue;
                        Add(device,format,0,true);return true;
                    }catch{ /* Try the next explicitly supported physical format. */ }
                }
            }
        }
        return false;
    }
    void Add(MMDevice device,WaveFormat fmt,int first,bool exclusive){
        var feed=new DeckStream(fmt,rate,first);
        var sink=new WasapiOut(device,exclusive?AudioClientShareMode.Exclusive:AudioClientShareMode.Shared,true,24);
        try{
            sink.Init(feed);
            if(sink.OutputWaveFormat.Channels!=fmt.Channels)throw new NotSupportedException();
            sink.PlaybackStopped+=(o,e)=>{if(!closing&&Lost!=null)Lost();};
            sink.Play();
            feeds.Add(feed);sinks.Add(sink);
        }catch{sink.Dispose();throw;}
    }
    public void Write(byte[] pcm){foreach(var feed in feeds)feed.Add(pcm);}
    public void Dispose(){
        closing=true;
        foreach(var sink in sinks)try{sink.Dispose();}catch{}
        sinks.Clear();feeds.Clear();
    }
}
