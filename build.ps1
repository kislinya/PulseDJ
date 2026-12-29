$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$wv='wv\lib\net462'
$csc="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$core="$wv\Microsoft.Web.WebView2.Core.dll"
$form="$wv\Microsoft.Web.WebView2.WinForms.dll"
$files=@('A.wav','B.wav','style.css','app.js','parts.js','yaml.js','yaml-LICENSE.txt','index.html','wv\LICENSE.txt','wv\NOTICE.txt',$core,$form,'wv\runtimes\win-x64\native\WebView2Loader.dll')
$files+=@('audio27/NAudio.Core.dll','audio27/NAudio.Wasapi.dll','audio27/NAudio-LICENSE.txt','controller.js','locale.js','routing.js')
$res=foreach($p in $files){"/resource:$p,$([IO.Path]::GetFileName($p))"}
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /win32icon:pulse.ico /out:PulseDJ.exe /reference:System.Web.Extensions.dll "/reference:$core" "/reference:$form" /reference:netstandard.dll /reference:audio27/NAudio.Core.dll /reference:audio27/NAudio.Wasapi.dll $res Pulse.cs Library.cs ControllerAudio.cs
if($LASTEXITCODE -ne 0){throw 'Compilation failed'}
