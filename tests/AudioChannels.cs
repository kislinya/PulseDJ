using NAudio.Wave;
using System;
using System.Linq;
class AudioChannels {
 static void Main(){
  var data=new byte[4096];
  for(int i=0;i<512;i++){data[i*8+5]=32;data[i*8+7]=16;}
  foreach(int c in new[]{2,4})foreach(int offset in c==4?new[]{0}:new[]{0,2}){
   var f=new DeckStream(WaveFormat.CreateIeeeFloatWaveFormat(44100,c),48000,offset);
   for(int j=0;j<4;j++)f.Add(data);
   byte[] output=new byte[512*c*4];
   f.Read(output,0,output.Length);
   for(int j=0;j<512*c;j++){
    var expected=new[]{0f,0f,.25f,.125f}[j%c+offset];
    if(Math.Abs(BitConverter.ToSingle(output,j*4)-expected)>.0001)throw new Exception("Invalid channel");
   }
   Console.WriteLine("OK channels "+c+", offset "+offset);
  }
 }
}
