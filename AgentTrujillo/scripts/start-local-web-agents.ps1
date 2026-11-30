param(
  [ValidateSet(3000,3001)]
  [int[]]$Port = @(3000,3001),
  [switch]$Build,
  [switch]$Configure
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$runtimeDirectory = Join-Path $repo '.eve'
[void][IO.Directory]::CreateDirectory($runtimeDirectory)
$env:SUPABASE_TELEMETRY_DISABLED = '1'
$entry = Join-Path $repo '.output/server/index.mjs'
$cli = Join-Path $repo 'node_modules/supabase/dist/supabase.js'
$node = (Get-Command node.exe).Source
if (!$Build -and !$Configure -and !(Test-Path -LiteralPath $entry -PathType Leaf)) {
  throw 'Ejecuta npm run build antes de iniciar Agent.'
}

$supabaseWorkdir = $env:CRECIENDO_LOCAL_SUPABASE_WORKDIR ?? $repo
$configText = Get-Content -LiteralPath (Join-Path $supabaseWorkdir 'supabase/config.toml') -Raw
if ($configText -notmatch '(?m)^project_id\s*=\s*"([a-z0-9-]+)"\s*$') { throw 'Proyecto Supabase local inválido.' }
$env:CRECIENDO_SUPABASE_PROJECT = $Matches[1]
$supabase = & $node $cli status --workdir $supabaseWorkdir -o json 2>$null | Out-String | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $supabase.API_URL -ne 'http://127.0.0.1:54321' -or !($supabase.PUBLISHABLE_KEY ?? $supabase.ANON_KEY) -or !$supabase.SERVICE_ROLE_KEY) {
  throw 'Supabase local no responde en http://127.0.0.1:54321.'
}

$keyFile = Join-Path $runtimeDirectory 'temporal-local-context-key'
if (!(Test-Path -LiteralPath $keyFile -PathType Leaf)) {
  $keyBytes = [byte[]]::new(32)
  $random = [Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $random.GetBytes($keyBytes)
  } finally {
    $random.Dispose()
  }
  $key = [Convert]::ToBase64String($keyBytes).TrimEnd('=').Replace('+','-').Replace('/','_')
  Set-Content -LiteralPath $keyFile -Value $key -NoNewline
}

$env:APP_ENV = 'development'
$env:CRECIENDO_LOCAL_DEMO = '1'
$env:GOOGLE_GENERATIVE_AI_API_KEY = 'local-test-placeholder-google-key'
$env:SUPABASE_URL = $supabase.API_URL
$env:SUPABASE_PUBLISHABLE_KEY = $supabase.PUBLISHABLE_KEY ?? $supabase.ANON_KEY
$env:SUPABASE_SERVICE_ROLE_KEY = $supabase.SERVICE_ROLE_KEY
$env:CHILD_CONTEXT_SIGNING_KEY = (Get-Content -LiteralPath $keyFile -Raw).Trim()
$env:CHILD_CONTEXT_SIGNING_KID = 'temporal-local'
$env:EVE_INTERNAL_CHANNEL_MODE = 'disabled'
$env:TEST = '1'
$env:HOST = '127.0.0.1'
$env:NITRO_HOST = '127.0.0.1'

if ($Configure) { return }

if ($Build) {
  npm --prefix $repo run build
  if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación local de Agent.' }
  return
}

foreach ($agentPort in $Port) {
  if (Get-NetTCPConnection -State Listen -LocalPort $agentPort -ErrorAction SilentlyContinue) {
    throw "El puerto $agentPort ya está en uso."
  }
}

foreach ($agentPort in $Port) {
  $runtimeRoot = $repo
  if ($agentPort -eq 3001) {
    $runtimeRoot = Join-Path $runtimeDirectory 'temporal-agent-backup'
    if (!(Test-Path -LiteralPath $runtimeRoot -PathType Container)) {
      New-Item -ItemType Directory -Path $runtimeRoot | Out-Null
    }
    $sourceLink = Join-Path $runtimeRoot 'src'
    if (!(Test-Path -LiteralPath $sourceLink -PathType Container)) {
      New-Item -ItemType Junction -Path $sourceLink -Target (Join-Path $repo 'src') | Out-Null
    }
  }
  $env:PORT = "$agentPort"
  $env:NITRO_PORT = "$agentPort"
  $env:WORKFLOW_LOCAL_BASE_URL = "http://127.0.0.1:$agentPort"
  $start = @{
    FilePath = $node
    ArgumentList = '"' + $entry + '"'
    WorkingDirectory = $runtimeRoot
    WindowStyle = 'Hidden'
    RedirectStandardOutput = Join-Path $runtimeDirectory "local-runtime-$agentPort.stdout.log"
    RedirectStandardError = Join-Path $runtimeDirectory "local-runtime-$agentPort.stderr.log"
  }
  $runtime = Start-Process @start -PassThru
  "Agent port=$agentPort pid=$($runtime.Id)"
}
