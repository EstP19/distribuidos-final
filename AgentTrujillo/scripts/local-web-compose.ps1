$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
if ($env:DOCKER_HOST -or $env:DOCKER_CONTEXT) { throw 'Usa el contexto Docker local de la demo.' }
$engine = docker context inspect --format '{{.Endpoints.docker.Host}}'
if ($LASTEXITCODE -ne 0 -or $engine -notmatch '^(npipe|unix):') { throw 'Docker debe usar un socket local.' }

& (Join-Path $PSScriptRoot 'start-local-web-agents.ps1') -Configure
$networks = docker inspect --format '{{json .NetworkSettings.Networks}}' "supabase_kong_$env:CRECIENDO_SUPABASE_PROJECT" | ConvertFrom-Json -AsHashtable
if ($LASTEXITCODE -ne 0 -or $networks.Count -ne 1) { throw 'No se pudo identificar la red de Supabase local.' }
$env:CRECIENDO_SUPABASE_NETWORK = @($networks.Keys)[0]

$keyFile = Join-Path $repo '.eve/compose-agent-key'
if (!(Test-Path -LiteralPath $keyFile -PathType Leaf)) {
  $key = node -p "require('node:crypto').randomBytes(32).toString('base64url')"
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo preparar la autenticación interna.' }
  Set-Content -LiteralPath $keyFile -Value $key -NoNewline
}
$env:CRECIENDO_COMPOSE_KEY = (Get-Content -LiteralPath $keyFile -Raw).Trim()
if ($args.Count -eq 0) { throw 'Indica un comando de Compose, por ejemplo up -d --wait.' }

docker compose --project-directory $repo -f (Join-Path $repo 'compose.local.yml') @args
exit $LASTEXITCODE
