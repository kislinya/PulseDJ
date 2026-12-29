using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;

partial class Player {
    public class SongRef {
        public string id, path;
        public long size, modified;
        public bool missing;
    }
    public class LibraryState {
        public List<string> roots=new List<string>();
        public List<SongRef> items=new List<SongRef>();
    }
    static readonly StringComparer Paths=StringComparer.OrdinalIgnoreCase;
    static readonly HashSet<string> Formats=new HashSet<string>(
        ".mp3 .wav .flac .ogg .m4a .opus .aac .webm .oga .mp4a".Split(' '),Paths);
    readonly SemaphoreSlim operations=new SemaphoreSlim(1,1);
    Dictionary<string,SongRef> sources=new Dictionary<string,SongRef>();
    readonly string catalogPath=Path.Combine(Launcher.home,"library.json");
    void ShareTrack(string token,string id){
        SongRef song;
        if(!sources.TryGetValue(id,out song)||!Formats.Contains(Path.GetExtension(song.path))){
            Send(new{type="catalog",token,error="missing"});return;
        }
        try{
            var web=view.CoreWebView2;
            var handle=web.Environment.CreateWebFileSystemFileHandle(song.path,CoreWebView2FileSystemHandlePermission.ReadOnly);
            web.PostWebMessageAsJson(json.Serialize(new{type="songFile",token}),new List<object>{handle});
        }catch(Exception){Send(new{type="catalog",token,error="missing"});}
    }
    static bool ChildOf(string path,string folder){
        return path.StartsWith(folder.TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase);
    }
    static bool StatSong(SongRef item){
        try{
            FileInfo f=new FileInfo(item.path);
            if(f.Exists){
                item.size=f.Length;item.modified=(f.LastWriteTimeUtc.Ticks-621355968000000000L)/10000;
                item.missing=false;return true;
            }
        }catch(IOException){}catch(UnauthorizedAccessException){}
        item.missing=true;return false;
    }
    static IEnumerable<string> WalkFolder(string root,List<string> skipped){
        var todo=new Stack<string>();todo.Push(root);
        while(todo.Count>0){
            string dir=todo.Pop();string[] files;
            try{
                files=Directory.GetFiles(dir);
                string[] dirs=Directory.GetDirectories(dir);
                Array.Sort(dirs,Paths);
                for(int i=dirs.Length-1;i>=0;i--){
                    try{
                        if((File.GetAttributes(dirs[i])&(FileAttributes.ReparsePoint|FileAttributes.System))==0)todo.Push(dirs[i]);
                    }catch(IOException){skipped.Add(dirs[i]);}catch(UnauthorizedAccessException){skipped.Add(dirs[i]);}
                }
            }catch(IOException){skipped.Add(dir);continue;}catch(UnauthorizedAccessException){skipped.Add(dir);continue;}
            Array.Sort(files,Paths);
            foreach(string path in files)if(Formats.Contains(Path.GetExtension(path)))yield return path;
        }
    }
    class Change {
        public LibraryState state;
        public List<string> selected=new List<string>();
        public List<string> skipped=new List<string>();
        public string folder="";
        public int added;
    }
    Change UpdateLibrary(string action,string key,List<string> picked){
        var serializer=new JavaScriptSerializer{MaxJsonLength=Int32.MaxValue};
        using(var mutex=new Mutex(false,Launcher.test?"Local\\PulseDJ-Catalog-Test":"Local\\PulseDJ-Catalog")){
            try{if(!mutex.WaitOne(12000))throw new IOException();}catch(AbandonedMutexException){}
            try{
                var db=File.Exists(catalogPath)?serializer.Deserialize<LibraryState>(File.ReadAllText(catalogPath)):new LibraryState();
                var result=new Change{state=db};
                if(action=="remove")db.items.RemoveAll(s=>s.id==key);
                if(action=="forget"){
                    if(!db.roots.Contains(key,Paths))throw new IOException();
                    db.items.RemoveAll(s=>ChildOf(s.path,key));
                    db.roots.RemoveAll(r=>Paths.Equals(r,key)||ChildOf(r,key));
                }
                var byPath=db.items.ToDictionary(s=>s.path,Paths);
                bool changed=false;
                if(action=="restore"||action=="refresh")foreach(var item in db.items){
                    bool missing=item.missing;long size=item.size,modified=item.modified;
                    StatSong(item);
                    if(missing!=item.missing||size!=item.size||modified!=item.modified)changed=true;
                }
                var scan=action=="refresh"?new List<string>(db.roots):new List<string>();
                foreach(string p in picked){
                    if(String.IsNullOrEmpty(p))continue;
                    string path=Path.GetFullPath(p);
                    if(Directory.Exists(path)){
                        if(!db.roots.Contains(path,Paths))db.roots.Add(path);
                        scan.Add(path);if(result.folder=="")result.folder=path;
                    }
                }
                Action<string,bool> add=(path,select)=>{
                    if(!Formats.Contains(Path.GetExtension(path)))return;
                    SongRef song;
                    if(!byPath.TryGetValue(path,out song)){
                        song=new SongRef{id=Guid.NewGuid().ToString("N"),path=path};
                        if(!StatSong(song)){result.skipped.Add(path);return;}
                        db.items.Add(song);byPath.Add(path,song);result.added++;
                    }else StatSong(song);
                    if(select)result.selected.Add(song.id);
                };
                foreach(string p in picked)if(!String.IsNullOrEmpty(p)&&Formats.Contains(Path.GetExtension(p))&&File.Exists(p))add(Path.GetFullPath(p),true);
                foreach(var dir in scan.Distinct(Paths))foreach(var path in WalkFolder(dir,result.skipped))add(path,false);
                if(action!="restore"||changed){
                    string temp=catalogPath+"."+Guid.NewGuid().ToString("N")+".tmp";
                    File.WriteAllText(temp,serializer.Serialize(db));
                    if(File.Exists(catalogPath))File.Replace(temp,catalogPath,null);else File.Move(temp,catalogPath);
                }
                return result;
            }finally{mutex.ReleaseMutex();}
        }
    }
    async void LibraryCall(string message,CoreWebView2WebMessageReceivedEventArgs args){
        var fields=message.Split(new[]{' '},4);
        if(fields.Length<3)return;
        string token=fields[1],action=fields[2],key=fields.Length==4?fields[3]:"";
        var files=new List<string>();
        try{
            if(action=="read"){ShareTrack(token,key);return;}
            if(action=="pick"){
                if(Launcher.test)return;
                // Exit the WebView callback before displaying a modal Windows dialog.
                await Task.Yield();
                using(var dialog=new FolderBrowserDialog{Description=english?"Choose a music folder. Subfolders will also be added.":"Выберите папку с музыкой. Вложенные папки тоже будут добавлены.",ShowNewFolderButton=false}){
                    if(dialog.ShowDialog(this)!=DialogResult.OK){Send(new{type="catalog",token,cancel=true});return;}
                    files.Add(dialog.SelectedPath);
                }
            }else if(action=="import"){
                foreach(var obj in args.AdditionalObjects){
                    var file=obj as CoreWebView2File;
                    if(file!=null&&!String.IsNullOrEmpty(file.Path))files.Add(file.Path);
                }
                if(files.Count==0){Send(new{type="catalog",token,fallback=true});return;}
            }else if(action=="testFolder"&&Launcher.test){
                files.Add(Path.Combine(Launcher.home,"TestMusic"));
            }else if(action!="restore"&&action!="refresh"&&action!="remove"&&action!="forget")return;
            await operations.WaitAsync();
            try{
                Change c=await Task.Run(()=>UpdateLibrary(action,key,files));
                if(IsDisposed||Disposing)return;
                sources=c.state.items.ToDictionary(item=>item.id);
                foreach(var batch in c.state.items.Select((v,i)=>new{v,i}).GroupBy(x=>x.i/500)){
                    Send(new{type="catalogBatch",token,items=batch.Select(x=>x.v).ToArray()});
                    await Task.Yield();
                }
                Send(new{type="catalog",token,roots=c.state.roots,selected=c.selected,folder=c.folder,added=c.added,skipped=c.skipped.Count});
            }finally{operations.Release();}
        }catch(Exception){
            if(!IsDisposed&&!Disposing)Send(new{type="catalog",token,error=english?"Cannot refresh the library. Check folder access and free space.":"Не удалось обновить медиатеку. Проверьте доступ к папке и свободное место."});
        }
    }
}
