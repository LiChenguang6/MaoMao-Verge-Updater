# Read-only. Does not inspect account, config.dat or credentials.
$paths = @(
  "$env:LOCALAPPDATA\Programs\猫猫云\resources\app.asar",
  "$env:LOCALAPPDATA\Programs\maomaoyun\resources\app.asar",
  "$env:ProgramFiles\猫猫云\resources\app.asar",
  "${env:ProgramFiles(x86)}\猫猫云\resources\app.asar"
)
Write-Host "MaoMao installation fingerprint (read only)"
$found = $false
foreach ($p in $paths | Select-Object -Unique) {
  if ([string]::IsNullOrWhiteSpace($p)) { continue }
  if (Test-Path -LiteralPath $p -PathType Leaf) {
    $f = Get-Item -LiteralPath $p
    $h = Get-FileHash -LiteralPath $p -Algorithm SHA256
    Write-Host ("Location: " + $f.DirectoryName)
    Write-Host ("app.asar bytes: " + $f.Length)
    Write-Host ("SHA256: " + $h.Hash)
    $found = $true
  }
}
if (-not $found) {
  Write-Host "No default location found. Select app.asar manually."
  Add-Type -AssemblyName System.Windows.Forms
  $dlg = New-Object System.Windows.Forms.OpenFileDialog
  $dlg.Filter = "Electron ASAR (app.asar)|app.asar"
  if ($dlg.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    $h = Get-FileHash -LiteralPath $dlg.FileName -Algorithm SHA256
    Write-Host ("app.asar bytes: " + (Get-Item -LiteralPath $dlg.FileName).Length)
    Write-Host ("SHA256: " + $h.Hash)
  }
}
Write-Host "Only send version / size / SHA256, never account data."
