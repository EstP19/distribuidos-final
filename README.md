# Creciendo

Demo de una aplicación para que las familias consulten crecimiento, vacunas, hitos y documentos desde un navegador. Expo sirve la interfaz web. AgentTrujillo incluye la API y el agente en contenedores separados. Supabase local proporciona Postgres, autenticación y almacenamiento. El procedimiento de esta entrega ejecuta los servicios en el equipo y permite abrir la demo en un teléfono mediante USB o un túnel HTTPS temporal.

## Contenido del repositorio

| Carpeta | Contenido |
| --- | --- |
| `AgentTrujillo/` | API, agente, Docker Compose, migraciones y datos de prueba |
| `Creciendo-Movil/` | Aplicación Expo y scripts de compilación y servicio web |
| `README.md` | Arranque, verificación, contingencias y cierre |

## Requisitos

- Windows con PowerShell 7, Node.js 24 y Docker Desktop en modo de contenedores Linux.
- Git y conexión para instalar dependencias y descargar imágenes.
- Puertos locales libres para Supabase, la API `3000/3001`, el proxy `8081` y la web `18082/18083`. Para HTTPS se usan además `18086/18087/18089`.
- Android SDK Platform-Tools si se utiliza USB. Para HTTPS, ngrok instalado y configurado con un dominio asignado.

## 1 Clonar y verificar

~~~powershell
git clone https://github.com/EstP19/distribuidos-final.git
Set-Location distribuidos-final
git status --short -b
git log -1 --oneline
node --version
docker info --format '{{.OSType}}'
~~~

Ejecuten desde la rama de la entrega. Si están ensayando desde los dos repositorios de trabajo originales, usen `temporal/tarea-trabajo` en ambos. `docker info` debe indicar `linux`.

## 2 Arrancar Supabase y Docker Compose

En la **terminal A**, desde la raíz de la entrega:

~~~powershell
Set-Location AgentTrujillo
npm ci
npx supabase start -x imgproxy,studio,edge-runtime,postgres-meta,logflare,vector,supavisor
npx supabase migration up --local
docker build -t creciendo-demo-local:runtime .
./scripts/local-web-compose.ps1 up -d --no-build --wait
./scripts/local-web-compose.ps1 ps
node scripts/local-web-demo-seed.mjs
~~~

Si el arranque de Supabase agota el tiempo de espera de Storage, repitan el comando `npx supabase start` con las mismas exclusiones y añadan `--ignore-health-check`. Esperen el estado `healthy` antes de levantar Compose.

~~~powershell
docker inspect --format '{{.State.Health.Status}}' supabase_storage_agent-trujillo
~~~

El script de carga imprime las credenciales del perfil sintético. También comprueba las evaluaciones de crecimiento, la proyección y la descarga del PNG. Compose debe listar cuatro contenedores sanos, con réplicas de la API y del agente.

## 3 Compilar y servir Expo web

En la **terminal A**, todavía en `AgentTrujillo`, carguen la clave publicable de Supabase. Cambien a la carpeta de Móvil en la misma terminal y compilen.

~~~powershell
$local = npx supabase status -o json | ConvertFrom-Json
$env:EXPO_PUBLIC_SUPABASE_ANON_KEY = $local.PUBLISHABLE_KEY ?? $local.ANON_KEY
$env:EXPO_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:54321'
Set-Location ../Creciendo-Movil
npm ci
npm run web:build
npm run web:serve -- 18082
~~~

En la **terminal B**, desde `Creciendo-Movil`:

~~~powershell
npm run web:serve -- 18083
~~~

En la **terminal C**, desde `AgentTrujillo`:

~~~powershell
node scripts/local-web-failover.mjs
~~~

Dejen activas las tres terminales. Desde otra terminal comprueben que la web devuelve `200`.

~~~powershell
(Invoke-WebRequest http://127.0.0.1:8081/).StatusCode
~~~

Abran [Creciendo local](http://127.0.0.1:8081/) e inicien sesión con la cuenta sintética.

## 4 Abrir en el celular

### Android por USB

Habiliten Depuración USB, conecten el teléfono y autoricen el computador en la pantalla del teléfono.

~~~powershell
adb devices
adb reverse tcp:8081 tcp:8081
adb reverse tcp:54321 tcp:54321
~~~

Con varios dispositivos, añadan `-s NUMERO_DE_SERIE` después de `adb` en los comandos `reverse`. Si el estado es `unauthorized`, desbloqueen el teléfono y acepten la autorización. Abran `http://127.0.0.1:8081/` desde Chrome en el teléfono. El puerto 8081 sirve web y API. El 54321 permite iniciar sesión y descargar archivos.

### Android o iPhone por HTTPS

El proxy local del puerto 8081 debe seguir activo. Sustituyan `https://SU-DOMINIO-NGROK` por el origen HTTPS exacto de su cuenta, sin ruta. Usen el mismo origen en cada terminal.

1. En `Creciendo-Movil`, con la clave publicable y la URL local del paso 3, exporten la web para HTTPS.

   ~~~powershell
   $env:CRECIENDO_TUNNEL_ORIGIN = 'https://SU-DOMINIO-NGROK'
   node scripts/web-local.mjs tunnel
   ~~~

2. En dos terminales diferentes, desde `Creciendo-Movil`, inicien las réplicas del sitio HTTPS.

   ~~~powershell
   # Terminal HTTPS primaria
   npm run web:serve -- 18086
   ~~~
   ~~~powershell
   # Terminal HTTPS de respaldo
   npm run web:serve -- 18087
   ~~~

3. En otra terminal de `AgentTrujillo`, definan el origen y generen un código para esta sesión. Compartan el código por un canal privado.

   ~~~powershell
   $env:CRECIENDO_TUNNEL_ORIGIN = 'https://SU-DOMINIO-NGROK'
   $code = node -e "console.log(require('node:crypto').randomBytes(24).toString('base64url'))"
   $env:CRECIENDO_TUNNEL_CODE = $code
   Write-Host $code
   node scripts/local-demo-tunnel.mjs
   ~~~

4. En otra terminal inicien ngrok. Si el dominio ya apunta a otro servicio, coordinen la pausa con su responsable y anoten el destino para restaurarlo.

   ~~~powershell
   $env:CRECIENDO_TUNNEL_ORIGIN = 'https://SU-DOMINIO-NGROK'
   ngrok config check
   ngrok http http://127.0.0.1:18089 --url=$env:CRECIENDO_TUNNEL_ORIGIN --inspect=false
   ~~~

5. En el teléfono abran el enlace HTTPS, pulsen **Visit Site** si aparece el aviso e ingresen el código de la entrada y la cuenta de prueba. La entrada protegida vence a las dos horas. Cierren el túnel al terminar.

Para verificar la barrera de entrada, usen esta consulta en la terminal donde definieron el origen. Debe devolver `401` sin el código de acceso.

~~~powershell
$ruta = $env:CRECIENDO_TUNNEL_ORIGIN + '/creciendo/v1/children'
curl.exe -sS -o NUL -w '%{http_code}' -H 'ngrok-skip-browser-warning: 1' $ruta
~~~

## 5 Comprobar el recorrido

| Pantalla | Acción y resultado esperado |
| --- | --- |
| Inicio y Crecer | Inicio muestra peso, talla y perímetro cefálico. En Crecer se ven las curvas y el acceso a la tabla. |
| Vacunas | La proyección PAI del perfil sintético muestra las fechas próximas. El carné conserva las declaraciones pendientes después de recargar. El porcentaje cuenta dosis distintas registradas. |
| Su desarrollo | Guarden un hito personalizado de prueba, recarguen, comprueben que sigue visible y retírenlo. |
| Documentos | Abran `demo-local-validado.png`, pulsen **Descargar** y comprueben el archivo del navegador. |

Para comprobar el adjunto, pueden revisar el tamaño y calcular el hash del archivo descargado.

~~~powershell
$archivo = Join-Path $env:USERPROFILE 'Downloads/demo-local-validado.png'
Get-Item -LiteralPath $archivo | Select-Object Name,Length
Get-FileHash -LiteralPath $archivo -Algorithm SHA256
~~~

El PNG de prueba tiene 68 bytes. Su SHA-256 es `5e3d382db4dd83d59aa5742793ad6b7903409e865c83bcbc54835049f043bc15`.

## 6 Ejecutar pruebas y demostrar el respaldo

Corran los comandos en la raíz del repositorio o subproyecto indicado.

~~~powershell
# En AgentTrujillo
npm run typecheck
npm run test:immunization
# En Creciendo-Movil
npm run typecheck
npm test -- --runInBand tests/navigation/vaccines-saving.test.tsx
npm test -- --runInBand src/screens/immunization/ExactVaccinesScreen.test.tsx
~~~

Con una sesión ya abierta, desde `AgentTrujillo`:

~~~powershell
./scripts/local-web-compose.ps1 ps
(Invoke-WebRequest http://127.0.0.1:3000/eve/v1/health).StatusCode
(Invoke-WebRequest http://127.0.0.1:3001/eve/v1/health).StatusCode
./scripts/local-web-compose.ps1 stop api-primary agent-primary
./scripts/local-web-compose.ps1 ps
~~~

Recarguen Crecer, Vacunas o Documentos en la misma URL. La API de respaldo debe atender las nuevas solicitudes. En un ensayo aparte pueden detener la terminal de la web primaria, 18082 para PC o USB o 18086 para HTTPS, y recargar para comprobar su respaldo. Para restaurar, vuelvan a abrir esa web y ejecuten en `AgentTrujillo`:

~~~powershell
./scripts/local-web-compose.ps1 up -d --no-build --wait
./scripts/local-web-compose.ps1 ps
~~~

Supabase local, el proxy y el túnel son puntos compartidos. Los dos agentes mantienen estados de Eve separados. Un turno activo puede interrumpirse si cae su réplica. El recorrido público de la demo excluye chat y generación con terceros.

## 7 Resolver fallos

| Síntoma | Acción |
| --- | --- |
| Storage nunca pasa a `healthy` | Revisen Docker Desktop y el estado con `docker inspect`. Continúen cuando Supabase esté sano. |
| 8081 no responde | Verifiquen el proceso del proxy y que haya una réplica web activa. Miren también los estados de Compose. |
| HTTPS dejó de responder | Revisen `http://127.0.0.1:4040` y que el destino sea `127.0.0.1:18089`. En caso de conflicto de dominio, pasen a USB o al navegador del PC. |
| La API devuelve 401 | Recarguen la entrada protegida, introdúzcanle el código si se solicita y renueven la sesión de prueba. |
| Vacunas no carga historial o proyección | Comprueben si Crecer responde. Pulsen **Reintentar** o **Reintentar proyección**. Si cayó la API primaria, revisen el respaldo. |
| Un hito o una vacuna muestra error al guardar | Confirmen cuenta, perfil y conexión. Revisen si ya aparece en el historial. Reintenten con los mismos datos si sigue pendiente el guardado. |
| Falla la descarga | Vuelvan al expediente y soliciten de nuevo la descarga. En USB, comprueben el reenvío del puerto 54321. |
| Perfil, Controles u otro flujo devuelve 400 o 404 | Identifiquen qué solicitud falla. Una consulta de consentimientos usa columnas ausentes. El túnel limita edición de perfil, avatar, medidas nuevas, guardado de controles, carga de adjuntos, chat, registro y recuperación de cuentas. |

Desde `AgentTrujillo`, revisen los contenedores y el log de la API sin adjuntar credenciales ni datos personales.

~~~powershell
./scripts/local-web-compose.ps1 ps
./scripts/local-web-compose.ps1 logs --tail 60 api-primary api-backup
~~~

## 8 Cerrar la demo

Cierren ngrok y la entrada protegida. Si pausaron un túnel anterior, restáurenlo. Cierren las terminales web y la del proxy. En `AgentTrujillo`:

~~~powershell
./scripts/local-web-compose.ps1 down
npx supabase stop
~~~

Con Android conectado, retiren los reenvíos.

~~~powershell
adb reverse --remove tcp:8081
adb reverse --remove tcp:54321
~~~

## Arquitectura y fuentes del proyecto

~~~mermaid
flowchart LR
  PC["PC o Android por USB"] --> Proxy["Proxy local 8081"]
  Phone["Android o iPhone por HTTPS"] --> Gate["ngrok → entrada 18089"]
  Proxy --> Web["Web local 18082 y 18083"]
  Gate --> WebTLS["Web HTTPS 18086 y 18087"]
  Gate --> Proxy
  Proxy --> API["API primaria y respaldo"]
  API --> Agent["Agente primario y respaldo"]
  API --> DB["Supabase local"]
  Agent --> DB
  PC --> DB
  Gate --> DB
~~~

| Servicio | Puerto o acceso | Responsabilidad |
| --- | --- | --- |
| Proxy web local | `127.0.0.1:8081` | Envía nuevas solicitudes a una réplica web o de API disponible |
| Web Expo | `18082/18083` o `18086/18087` con túnel | Sirve el sitio compilado y las rutas del navegador |
| API en Compose | `3000/3001` | Autoriza y sirve los recorridos de la aplicación |
| Agente en Compose | Red privada de Docker | Ejecuta el agente con su propio estado |
| Supabase local | `127.0.0.1:54321` | Postgres, Auth y Storage |
| Entrada HTTPS | `127.0.0.1:18089` detrás de ngrok | Protege el acceso temporal del teléfono |

La guía técnica original está en `AgentTrujillo/docs/operations/demo-local.md`. Para explicar la arquitectura, consulten `AgentTrujillo/compose.local.yml`, `AgentTrujillo/scripts/local-web-failover.mjs` y `Creciendo-Movil/scripts/web-local.mjs`. Mantengan el historial de cambios de la entrega enfocado. Antes de compartir el repositorio público, revisen que el contenido esté autorizado y que se excluyan `.env`, tokens, volúmenes, dependencias instaladas y datos personales.

## Versiones incluidas en la entrega

- AgentTrujillo se preparó desde la rama temporal, revisión `d580aae`.
- Creciendo-Movil se preparó desde la rama temporal, revisión `3b39bb8`.
- La copia de entrega usa configuración local y conserva las pruebas, migraciones y scripts del recorrido de la demo.
