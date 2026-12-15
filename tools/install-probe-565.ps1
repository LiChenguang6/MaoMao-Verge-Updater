param([string]$InstallDir='')
$ErrorActionPreference='Stop'
$Original='d84e860447b80eecb7f712b5c961c67c37185a105584f4d7ad563f8ca0e6e9e7'
$Patched='376b3138f0ec2badfafa84830a1af42540bfbccf1eb217ec3077fb4a7d5c008b'
function Hash($p) {(Get-FileHash -LiteralPath $p -Algorithm SHA256).Hash.ToLowerInvariant()}
try {
 $patch=Join-Path $PSScriptRoot 'app.asar'
 if(!(Test-Path -LiteralPath $patch) -or (Hash $patch) -ne $Patched){throw '补丁哈希校验失败'}
 if(!$InstallDir){
  $found=@()
  foreach($root in @($env:LOCALAPPDATA,$env:ProgramFiles,${env:ProgramFiles(x86)})){
   if(!$root){continue}
   foreach($name in @('MAOMAOYUNAPP','maomaoyun','猫猫云')){
    foreach($d in @((Join-Path $root $name),(Join-Path (Join-Path $root 'Programs') $name))){
     if(Test-Path -LiteralPath (Join-Path $d 'resources\app.asar')){$found+=$d}
    }
   }
  }
  $found=@($found|Select-Object -Unique)
  if($found.Count -eq 1){$InstallDir=$found[0]}
  else {
   $InstallDir=Read-Host '粘贴安装目录或安装后的 EXE 路径；按回车弹窗'
   if(!$InstallDir){
    Add-Type -AssemblyName System.Windows.Forms
    $dlg=New-Object System.Windows.Forms.OpenFileDialog
    $dlg.Filter='EXE 或 app.asar (*.exe;*.asar)|*.exe;*.asar'
    if($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK){$InstallDir=$dlg.FileName}
   }
  }
 }
 if(!$InstallDir){throw '未选择安装目录'}
 $InstallDir=$InstallDir.Trim().Trim('"')
 if(Test-Path -LiteralPath $InstallDir -PathType Leaf){
  $f=Get-Item -LiteralPath $InstallDir
  if($f.Name -ieq 'app.asar'){$InstallDir=Split-Path -Parent (Split-Path -Parent $f.FullName)}
  elseif($f.Extension -ieq '.exe'){$InstallDir=$f.DirectoryName}
  else {throw '不支持的文件格式'}
 }
 if((Split-Path -Leaf $InstallDir) -ieq 'resources'){$InstallDir=Split-Path -Parent $InstallDir}
 $target=Join-Path $InstallDir 'resources\app.asar'
 if(!(Test-Path -LiteralPath $target)){throw '找不到 resources\app.asar'}
 $current=Hash $target
 if($current -eq $Patched){Write-Host '已安装';exit 0}
 if($current -ne $Original){throw '版本指纹不匹配，拒绝跨版本覆盖'}
 $backup="$target.before-probe565.bak"
 if(Test-Path -LiteralPath $backup){throw '已有备份，停止以防覆盖'}
 if((Read-Host '请完全退出猫猫云，输入 YES 确认') -cne 'YES'){throw '已取消'}
 Copy-Item -LiteralPath $target -Destination $backup
 try {
  Copy-Item -LiteralPath $patch -Destination $target -Force
  if((Hash $target) -ne $Patched){throw '写入后哈希错误'}
 }catch {
  Copy-Item -LiteralPath $backup -Destination $target -Force
  throw
 }
 Write-Host '检测补丁已安装'
}catch {Write-Host $_.Exception.Message -ForegroundColor Red;exit 1}
