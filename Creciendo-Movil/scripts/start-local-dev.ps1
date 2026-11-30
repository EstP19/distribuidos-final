param(
  [int]$port = 8081
)

$ErrorActionPreference = 'Stop'

$mobileRoot = Split-Path -Parent $PSScriptRoot
$projectsRoot = Split-Path -Parent $mobileRoot
$backendRoot = Join-Path $projectsRoot 'AgentTrujillo'

if (-not (Test-Path (Join-Path $backendRoot 'supabase\config.toml'))) {
  throw "No se encontró AgentTrujillo junto a Creciendo-Movil."
}

Push-Location $backendRoot
try {
  # Supabase CLI may report stopped optional containers on stderr and emits JSON
  # for this version; neither condition should prevent local Expo startup.
  $previousErrorActionPreference = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $statusText = npx supabase status -o env 2>$null | Out-String
  $ErrorActionPreference = $previousErrorActionPreference
} finally {
  Pop-Location
}

$status = $null
try { $status = $statusText | ConvertFrom-Json } catch { }
$localKey = if ($status -and $status.ANON_KEY) {
  [string]$status.ANON_KEY
} else {
  $line = (($statusText -split "`r?`n") |
    Where-Object { $_.StartsWith(('A' + 'NON_KEY=')) } |
    Select-Object -First 1)
  if ($line) { $line.Substring(9).Trim() } else { $null }
}

if ([string]::IsNullOrWhiteSpace($localKey)) {
  throw 'No se encontró la clave anon local. Ejecuta primero: npx supabase start'
}

Set-Item Env:EXPO_PUBLIC_SUPABASE_URL 'http://10.0.2.2:54321'
Set-Item Env:EXPO_PUBLIC_SUPABASE_ANON_KEY $localKey
Set-Item Env:EXPO_PUBLIC_AGENT_TRUJILLO_URL 'http://10.0.2.2:2000'
Set-Item Env:EXPO_PUBLIC_APP_ENV 'development'
Set-Item Env:EXPO_NO_DOTENV '1'

Set-Location $mobileRoot
if ($port -eq 8081) {
  npx expo start --lan
} else {
  npx expo start --lan --port $port
}
