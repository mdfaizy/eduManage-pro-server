$ErrorActionPreference = 'Stop'
$path = Join-Path $env:LOCALAPPDATA 'SchoolERP-v2-bootstrap.dpapi'
if (!(Test-Path -LiteralPath $path)) {
  $bytes = New-Object byte[] 32
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  $secure = ConvertTo-SecureString -String ([Convert]::ToBase64String($bytes) + 'a9') -AsPlainText -Force
  $secure | ConvertFrom-SecureString | Out-File -FilePath $path -NoClobber -Encoding ascii
}
$secure = Get-Content -LiteralPath $path | ConvertTo-SecureString
try {
  $env:LOCAL_BOOTSTRAP_PASSWORD = [Net.NetworkCredential]::new('', $secure).Password
  node scripts/bootstrap-local.mjs
  if ($LASTEXITCODE) { throw 'Bootstrap stopped. Password preserved, no reset attempted.' }
} finally { Remove-Item Env:LOCAL_BOOTSTRAP_PASSWORD -ErrorAction SilentlyContinue; $secure.Dispose() }
