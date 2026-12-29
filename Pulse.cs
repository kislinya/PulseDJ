using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Drawing;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("Пульс DJ")]
[assembly: AssemblyVersion("2.7.0.0")]
class Launcher {
    internal static string home, assets;
    internal static bool test;
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [STAThread] static void Main(string[] args) {
        test=args.Length==1 && args[0]=="--self-test";
        try {
            SetProcessDPIAware();
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            home=test?Path.Combine(Environment.CurrentDirectory,"selftest"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PulseDJ");
            Assembly a=Assembly.GetExecutingAssembly();
            assets=Path.Combine(home,"assets",a.ManifestModule.ModuleVersionId.ToString("N"));
            Directory.CreateDirectory(assets);
            foreach(string name in a.GetManifestResourceNames()) {
                string dest=Path.Combine(assets,name);
                using(Stream s=a.GetManifestResourceStream(name)) {
                    if(File.Exists(dest)&&new FileInfo(dest).Length==s.Length)continue;
                    using(Stream f=File.Create(dest))s.CopyTo(f);
                }
            }
            AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{
                string name=new AssemblyName(e.Name).Name;
                if(name=="Microsoft.Web.WebView2.Core" || name=="Microsoft.Web.WebView2.WinForms" ||
                   name=="NAudio.Core" || name=="NAudio.Wasapi")
                    return Assembly.LoadFrom(Path.Combine(assets,name+".dll"));
                return null;
            };
            Start();
        } catch(Exception e) { Fail(e); }
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Start(){Application.Run(new Player());}
    internal static void Fail(Exception ex){
        if(test)File.WriteAllText("selftest.log",ex.ToString());
        else MessageBox.Show("Не удалось запустить Пульс DJ. Проверьте наличие Microsoft Edge WebView2 Runtime.\n\n"+ex.Message,"Пульс DJ");
        Environment.ExitCode=1;
    }
}
partial class Player : Form {
    const string page="https://pulse.example/index.html";
    WebView2 view;
    JavaScriptSerializer json=new JavaScriptSerializer();
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]
    struct Caps {
        public ushort mid,pid; public uint ver;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=32)] public string name;
        public uint support;
    }
    delegate void Callback(IntPtr handle,uint msg,UIntPtr instance,UIntPtr p1,UIntPtr p2);
    [DllImport("winmm.dll")] static extern uint midiInGetNumDevs();
    [DllImport("winmm.dll",CharSet=CharSet.Unicode)] static extern uint midiInGetDevCapsW(UIntPtr id,out Caps caps,uint size);
    [DllImport("winmm.dll")] static extern uint midiInOpen(out IntPtr handle,uint id,Callback cb,UIntPtr instance,uint flags);
    [DllImport("winmm.dll")] static extern uint midiInStart(IntPtr h);
    [DllImport("winmm.dll")] static extern uint midiInStop(IntPtr h);
    [DllImport("winmm.dll")] static extern uint midiInReset(IntPtr h);
    [DllImport("winmm.dll")] static extern uint midiInClose(IntPtr h);
    [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)]
    struct OutCaps {
        public ushort mid,pid; public uint ver;
        [MarshalAs(UnmanagedType.ByValTStr,SizeConst=32)] public string name;
        public ushort tech,voices,notes,channelMask;
        public uint support;
    }
    [DllImport("winmm.dll")] static extern uint midiOutGetNumDevs();
    [DllImport("winmm.dll",CharSet=CharSet.Unicode)] static extern uint midiOutGetDevCapsW(UIntPtr id,out OutCaps caps,uint size);
    [DllImport("winmm.dll")] static extern uint midiOutOpen(out IntPtr h,uint id,IntPtr callback,IntPtr instance,uint flags);
    [DllImport("winmm.dll")] static extern uint midiOutShortMsg(IntPtr h,uint word);
    [DllImport("winmm.dll")] static extern uint midiOutClose(IntPtr h);
    IntPtr lights=IntPtr.Zero;
    string connectedName="";
    void OpenLights(){
        if(!System.Text.RegularExpressions.Regex.IsMatch(connectedName,@"(?i)DDJ[\s_-]*FLX[\s_-]*2(?!\d)"))return;
        uint n=midiOutGetNumDevs(),found=n;
        for(uint i=0;i<n;i++){
            OutCaps c;
            if(midiOutGetDevCapsW((UIntPtr)i,out c,(uint)Marshal.SizeOf(typeof(OutCaps)))!=0||!String.Equals(c.name,connectedName,StringComparison.OrdinalIgnoreCase))continue;
            if(found!=n)return;
            found=i;
        }
        IntPtr h;
        if(found<n&&midiOutOpen(out h,found,IntPtr.Zero,IntPtr.Zero,0)==0)lights=h;
    }
    void Light(string message){
        string[] fields=message.Split(' ');int s,k,v;
        if(lights==IntPtr.Zero||fields.Length!=4||!int.TryParse(fields[1],out s)||!int.TryParse(fields[2],out k)||!int.TryParse(fields[3],out v))return;
        if(v!=0&&v!=127)return;
        if(((s==144||s==145)&&(k==11||k==12||k==84||k==88)) ||
           (s==150&&(k==1||k==99))||((s==151||s==153)&&k>=0&&k<8))
            midiOutShortMsg(lights,(uint)(s|(k<<8)|(v<<16)));
    }
    Callback cb;
    IntPtr active=IntPtr.Zero;
    int port=-1;
    readonly Timer midiWatch=new Timer{Interval=800};
    List<string> lastInputs=new List<string>();
    public Player(){
        Text="Пульс DJ";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        Size=new Size(1360,888);MinimumSize=new Size(840,600);
        BackColor=Color.FromArgb(19,20,24);
        if(Launcher.test){ShowInTaskbar=false;Opacity=0;}
        else WindowState=FormWindowState.Maximized;
        cb=Receive;
        Shown+=Open;
        midiWatch.Tick+=(o,e)=>ListPorts("",true);
        FormClosing+=(o,e)=>{midiWatch.Dispose();Disconnect();};
    }
    void FitWorkspace(){
        if(view.ClientSize.Width<=0||view.ClientSize.Height<=0)return;
        using(var g=view.CreateGraphics()){
            // WebView lays out the page in logical pixels, after Windows DPI scaling.
            double fit=Math.Min(view.ClientSize.Width/1120.0,view.ClientSize.Height/795.0)*96/g.DpiX;
            double zoom=Math.Max(.25,Math.Min(1,fit));
            if(Math.Abs(view.ZoomFactor-zoom)>.001)view.ZoomFactor=zoom;
        }
    }
    async void Open(object sender,EventArgs args){
        try {
            CoreWebView2Environment.SetLoaderDllFolderPath(Launcher.assets);
            var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Launcher.home,"profile"),new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required"));
            view=new WebView2 {Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
            Controls.Add(view);
            await view.EnsureCoreWebView2Async(env);
            var web=view.CoreWebView2;
            web.SetVirtualHostNameToFolderMapping("pulse.example",Launcher.assets,CoreWebView2HostResourceAccessKind.Deny);
            web.Settings.AreDefaultContextMenusEnabled=false;
            web.Settings.AreDevToolsEnabled=false;
            web.Settings.IsStatusBarEnabled=false;
            web.Settings.IsZoomControlEnabled=false;
            view.SizeChanged+=(o,e)=>FitWorkspace();
            FitWorkspace();
            web.Settings.AreBrowserAcceleratorKeysEnabled=false;
            web.NavigationStarting+=(o,e)=>{if(e.Uri!=page)e.Cancel=true;};
            web.NewWindowRequested+=(o,e)=>{
                e.Handled=true;
                Uri u;
                if(!e.IsUserInitiated||!Uri.TryCreate(e.Uri,UriKind.Absolute,out u)||u.Scheme!="https"||!u.IsDefaultPort||u.UserInfo.Length!=0)return;
                string allowed=" open.spotify.com spotify.link music.yandex.ru music.yandex.com music.yandex.kz music.yandex.by music.yandex.uz vk.com vk.ru m.vk.com m.vk.ru music.vk.com music.vk.ru vk.cc ";
                if(allowed.Contains(" "+u.Host+" "))try{Process.Start(new ProcessStartInfo(u.AbsoluteUri){UseShellExecute=true});}catch{}
            };
            web.WebMessageReceived+=(o,e)=>{
                if(e.Source!=page)return;
                string msg=e.TryGetWebMessageAsString();
                if(msg.StartsWith("pcm ")){
                    if(audio!=null&&msg.Length==5468){
                        try{audio.Write(Convert.FromBase64String(msg.Substring(4)));}catch(FormatException){}
                    }
                }
                else if(msg=="language en"||msg=="language ru"){
                    english=msg=="language en";Text=english?"Pulse DJ":"Пульс DJ";
                }
                else if(msg.StartsWith("audio "))RouteAudio(msg);
                else if(msg.StartsWith("catalog "))LibraryCall(msg,e);
                else if(msg=="watchMidi"&&!Launcher.test){ListPorts("");midiWatch.Start();}
                else if(msg=="list")ListPorts("");
                else if(msg.StartsWith("led "))Light(msg);
                else if(msg.StartsWith("port ")){
                    var fields=msg.Split(new[]{' '},3);int id;
                    if(int.TryParse(fields[1],out id))Connect(id,fields.Length==3?fields[2]:"");
                }
            };
            if(Launcher.test){
                web.IsMuted=true;
                web.NavigationCompleted+=Test;
            }
            web.NavigationCompleted+=(o,e)=>FitWorkspace();
            web.Navigate(page);
            view.Focus();
        }catch(Exception e){Launcher.Fail(e);Close();}
    }
    async void Test(object sender,CoreWebView2NavigationCompletedEventArgs args){
        try{
            var web=view.CoreWebView2;
            string state="";
            for(int i=0;i<60;i++){
                await Task.Delay(150);
                state=await web.ExecuteScriptAsync("typeof decks==='undefined'?'missing':decks.map(d=>d.bpm).join(',')");
                if(state=="\"120,125\"")break;
            }
            File.WriteAllText("selftest.log",state+"\n");
            if(Directory.Exists(Path.Combine(Launcher.home,"TestMusic"))){
                string script=@"window.check15='running';(async()=>{
                  await libraryReady;autoText=false;
                  let before=tracks.filter(t=>t.disk).length;
                  let m=folders.length?await catalog('refresh'):await catalog('testFolder');
                  selectFolder(m.folder);
                  let first=tracks.find(t=>t.disk&&!t.missing);
                  if(!first)throw Error('Missing fixture');
                  let previous=first.bpm;
                  await decode(first);
                  await put(first,decks[0]);
                  let again=await catalog('refresh');
                  const storedFile=tracks.find(t=>t.sid===first.sid);
                  const blob=await (await catalog('read',first.sid)).getFile();
                  await loadText(first,new File(['[00:00.01]Test'], 'test.lrc'),false);
                  const reloaded=await stored('meta','getAll');
                  const chosen=tracks.filter(t=>t.disk&&!t.missing).slice(0,3).reverse();
                  const saved=playlists.find(p=>p.id==='native-test');
                  const testList={id:'native-test',name:'Проверка',key:'проверка',modified:Date.now(),fadeUnit:'seconds',
                    fadeLength:3,afterQueue:false,songs:chosen.map(t=>({id:queueId(t),path:t.path,name:t.name,artist:t.sub}))};
                  if(!saved)await playlistStore('put',testList);
                  const fromDisk=(await playlistStore('getAll')).find(p=>p.id===testList.id);
                  const playlistOrder=resolvePlaylist(fromDisk).result.map(t=>t.name);
                  window.check15={playlistFromPreviousRun:!!saved,playlistOrder,fade:fromDisk.fadeLength,before,added:m.added,previous,count:tracks.length-2,repeat:again.added,
                    bytes:blob.size,bpm:storedFile.bpm,missing:tracks.filter(t=>t.missing).length,
                    loaded:decks[0].track.sid===first.sid,folders:document.querySelector('#folderSelect').options.length,
                    storedText:reloaded.some(r=>r.id===first.sid&&r.lyrics?.cues?.length)};
                })().catch(e=>window.check15=String(e)+' '+e.stack)";
                await web.ExecuteScriptAsync(script);
                for(int i=0;i<80;i++){
                    await Task.Delay(150);
                    state=await web.ExecuteScriptAsync("window.check15");
                    if(state!="\"running\"")break;
                }
                File.AppendAllText("selftest.log",state+"\n");
                await web.ExecuteScriptAsync("toggleText(false);$('#restart').click();");
            }
            await web.ExecuteScriptAsync("$('#midiBtn').click();");
            await Task.Delay(350);
            File.AppendAllText("selftest.log",await web.ExecuteScriptAsync("({ports:ports.length, status:$('#msg')?.textContent,audio:typeof ctx.setSinkId})")+"\n");
            await web.ExecuteScriptAsync("closeModal();midiName='DDJ-FLX2';midiEvent(144,11,127);midiEvent(145,88,127);midiEvent(145,11,127);midiEvent(182,31,64);midiEvent(182,63,0)");
            await Task.Delay(1250);
            File.AppendAllText("selftest.log",await web.ExecuteScriptAsync("({parts:!!decks[0].parts,analysis:tracks.map(t=>[t.bpm,keyText(t.key),t.keyVersion]),matches:document.querySelectorAll('.compatible').length,worker:!!tempoWorker,profile:profile(),cross:cross,audio:ctx.state,t:decks.map(d=>[d.at(),d.bpm,d.level]),guide:step})")+"\n");
            using(var f=File.Create("native.png"))await web.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
            if(Directory.Exists(Path.Combine(Launcher.home,"TestMusic"))){
                await web.ExecuteScriptAsync("decks[1].stop();$('#automix').click()");
                for(int i=0;i<24;i++){
                    await Task.Delay(100);
                    if(await web.ExecuteScriptAsync("!!session?.next && !$('#auto').disabled")=="true")break;
                }
                await web.ExecuteScriptAsync("if(session?.next)$('#auto').click()");
                await Task.Delay(1600);
                File.AppendAllText("selftest.log",await web.ExecuteScriptAsync("({automix:!!session?.fade,queue:session?.next?.name,cross:cross,gains:decks.map(d=>d.out.gain.value),bpms:decks.map(d=>d.bpm)})")+"\n");
            }
        }catch(Exception e){Launcher.Fail(e);}
        Close();
    }
    void Send(object message){if(!IsDisposed&&view.CoreWebView2!=null)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(message));}
    List<string> ReadInputs(){
        var ports=new List<string>();
        uint n=midiInGetNumDevs();
        for(uint i=0;i<n;i++){
            Caps c;
            ports.Add(midiInGetDevCapsW((UIntPtr)i,out c,(uint)Marshal.SizeOf(typeof(Caps)))==0?c.name:"MIDI "+i);
        }
        return ports;
    }
    void ListPorts(string error,bool changedOnly=false){
        var ports=ReadInputs();
        if(changedOnly&&ports.SequenceEqual(lastInputs))return;
        lastInputs=ports;
        if(port>=0&&(port>=ports.Count||ports[port]!=connectedName))Disconnect();
        Send(new {type="ports",ports=ports,id=port,error=error,lights=lights!=IntPtr.Zero,autoConnect=!Launcher.test});
    }
    void Connect(int i,string expected){
        if(i<0){Disconnect();ListPorts("");return;}
        // The indices used by WinMM can change when a different USB device leaves.
        var inputs=ReadInputs();
        if(i>=lastInputs.Count||i>=inputs.Count||inputs[i]!=expected||inputs[i]!=lastInputs[i]){
            ListPorts(english?"MIDI inputs changed. Check the selected controller.":"Список MIDI-входов изменился. Проверьте выбранный пульт.");return;
        }
        Disconnect();
        IntPtr h;
        if(i>=midiInGetNumDevs()||midiInOpen(out h,(uint)i,cb,UIntPtr.Zero,0x30000)!=0){
            ListPorts(english?"Cannot open MIDI input. Check if another app is using the controller.":"Не удалось открыть MIDI-вход. Проверьте, не занят ли пульт.");return;
        }
        active=h;
        if(midiInStart(h)!=0){Disconnect();ListPorts(english?"The controller is not sending MIDI.":"Пульт не передаёт MIDI.");return;}
        connectedName=inputs[i];
        port=i;OpenLights();ListPorts("");
    }
    bool english;
    ControllerAudio audio;
    void ReleaseAudio(){
        var old=audio;audio=null;
        if(old!=null)old.Dispose();
    }
    void RouteAudio(string msg){
        ReleaseAudio();
        if(msg=="audio off"||Launcher.test)return;
        int rate,id;var args=msg.Split(' ');
        if(args.Length!=3||!int.TryParse(args[1],out id)||!int.TryParse(args[2],out rate)||rate<8000||rate>192000)return;
        try{
            if(port<0||active==IntPtr.Zero)throw new InvalidOperationException();
            var output=audio=new ControllerAudio(rate);
            output.Lost=()=>{
                try{BeginInvoke((Action)(()=>{
                    if(audio!=output)return;
                    ReleaseAudio();Send(new{type="route",id,mode="lost"});
                }));}catch(InvalidOperationException){}
            };
            output.Open(connectedName);
            Send(new{type="route",id,mode=output.Mode,name=output.Name});
        }catch{
            ReleaseAudio();Send(new{type="route",id,mode="unavailable"});
        }
    }
    void Disconnect(){
        ReleaseAudio();
        if(lights!=IntPtr.Zero){midiOutClose(lights);lights=IntPtr.Zero;}
        connectedName="";
        var h=active;active=IntPtr.Zero;port=-1;
        if(h!=IntPtr.Zero){midiInStop(h);midiInReset(h);midiInClose(h);}
    }
    void Receive(IntPtr handle,uint msg,UIntPtr instance,UIntPtr data,UIntPtr timestamp){
        if(msg!=0x3c3||handle!=active)return;
        uint packed=(uint)data.ToUInt64(),kind=packed&240;
        if(kind!=144&&kind!=176)return;
        try{BeginInvoke((Action)(()=>{if(handle==active)Send(new {type="midi",s=packed&255,n=(packed>>8)&127,v=(packed>>16)&127});}));}catch(InvalidOperationException){}
    }
}
