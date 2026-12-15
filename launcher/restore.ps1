param([string]$InstallDir='')
$ErrorActionPreference='Stop'
try {
  if(!$InstallDir) {$InstallDir=Read-Host '请输入安装目录（包含 resources 文件夹）'}
  $InstallDir=$InstallDir.Trim('"')
  if(Test-Path $InstallDir -PathType Leaf) {$InstallDir=Split-Path -Parent $InstallDir}
  if((Split-Path -Leaf $InstallDir) -ieq 'resources'){$InstallDir=Split-Path -Parent $InstallDir}
  $target=Join-Path $InstallDir 'resources\app.asar'
  $backup="$target.before-probe565.bak"
  if(!(Test-Path -LiteralPath $backup)){throw '找不到原版备份'}
  $expected='d84e860447b80eecb7f712b5c961c67c37185a105584f4d7ad563f8ca0e6e9e7'
  if((Get-FileHash -LiteralPath $backup -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expected){throw '备份哈希错误'}
  Write-Host '请先完全退出猫猫云，再输入 YES 恢复。'
  if((Read-Host '确认') -cne 'YES'){throw '已取消'}
  Copy-Item -LiteralPath $backup -Destination $target -Force
  Write-Host '原版恢复成功。' -ForegroundColor Green
} catch {Write-Host "恢复失败：$($_.Exception.Message)" -ForegroundColor Red; exit 1}
