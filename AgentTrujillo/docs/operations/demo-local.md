# Demo local de Creciendo

La demo usa la rama `temporal/tarea-trabajo` de AgentTrujillo y Creciendo-Movil. Utiliza Node.js 24, PowerShell 7 y Docker Desktop con contenedores Linux. La cuenta y los registros de la demostración son sintéticos.

## Arquitectura

```mermaid
flowchart LR
  B["Navegador en PC o Android por USB"]
  subgraph HOST["Equipo local"]
    P["Proxy · 127.0.0.1:8081"]
    W1["Web primaria · 18082"]
    W2["Web de respaldo · 18083"]
    subgraph C["Docker Compose"]
      API1["api-primary · 3000"]
      API2["api-backup · 3001"]
      A1["agent-primary"]
      A2["agent-backup"]
      V1[("Volumen Eve primario")]
      V2[("Volumen Eve de respaldo")]
    end
    S["Supabase local · 54321<br/>Postgres, Auth y Storage"]
  end
  B --> P
  B -->|"Sesión y descarga firmada"| S
  P --> W1
  P -. respaldo .-> W2
  P --> API1
  P -. respaldo .-> API2
  API1 -->|"Chat · red privada"| A1
  API1 -. chat .-> A2
  API2 -->|"Chat · red privada"| A1
  API2 -. chat .-> A2
  API1 --> S
  API2 --> S
  A1 --> S
  A2 --> S
  A1 --> V1
  A2 --> V2
```

El proxy cambia de réplica para las nuevas solicitudes. La API sigue sirviendo el expediente, crecimiento y vacunas cuando el chat pierde ambos agentes. El proxy y Supabase son instancias compartidas. Cada agente conserva su propio estado de Eve, por lo que un turno abierto se interrumpe si cae su réplica. La generación con Gemini queda fuera de esta demo.

## Arrancar desde cero

Desde AgentTrujillo, comprueba la rama y que Docker Desktop está activo. Mantén libres los puertos locales 3000, 3001, 8081, 18082, 18083 y los puertos de Supabase. Si ya hay una instancia de la demo, detenla de forma ordenada antes de iniciar otra con los mismos puertos.

```powershell
git branch --show-current
npm ci
npx supabase start -x imgproxy,studio,edge-runtime,postgres-meta,logflare,vector,supavisor
docker build -t creciendo-demo-local:runtime .
./scripts/local-web-compose.ps1 up -d --no-build --wait
node scripts/local-web-demo-seed.mjs
```

Si el primer arranque se detiene por el tiempo de espera de Storage, repite el comando de Supabase con `--ignore-health-check` y espera a que el contenedor responda `healthy` antes de continuar. En el proyecto predeterminado compruébalo con `docker inspect --format '{{.State.Health.Status}}' supabase_storage_agent-trujillo`.

Espera que Compose marque sanos los cuatro contenedores. El script de datos prepara el perfil, registra las mediciones, valida el adjunto de prueba y comprueba los tres flujos mediante la API. También imprime las credenciales sintéticas. Antes de cambiar a Creciendo-Movil, carga la clave pública en la misma terminal.

```powershell
$local = npx supabase status -o json | ConvertFrom-Json
$env:EXPO_PUBLIC_SUPABASE_ANON_KEY = $local.PUBLISHABLE_KEY ?? $local.ANON_KEY
```

Desde Creciendo-Movil ejecuta:

```powershell
git branch --show-current
npm ci
npm run web:build
```

Inicia estos tres procesos en terminales separadas. Los dos primeros se ejecutan en Creciendo-Movil y el tercero en AgentTrujillo.

```powershell
npm run web:serve -- 18082
npm run web:serve -- 18083
node scripts/local-web-failover.mjs
```

Abre [Creciendo local](http://127.0.0.1:8081) e inicia sesión con la cuenta de prueba. En **Crecer** revisa la serie de mediciones. En **Vacunas** localiza el panel «Proyección de vacunas · Demo». En **Documentos** abre `demo-local-validado.png` y selecciona **Descargar**.

## Demostrar el respaldo

En AgentTrujillo, apaga los dos primarios y conserva la URL y sesión que ya tienes abiertas.

```powershell
./scripts/local-web-compose.ps1 stop api-primary agent-primary
./scripts/local-web-compose.ps1 ps
```

Recarga Crecer, Vacunas o Documentos. Las consultas deben seguir respondiendo desde la API de respaldo. El canal de chat se sigue enrutando al agente de respaldo. Para probar la caída de la web primaria, detén solo la terminal de `18082` y vuelve a recargar. Al terminar, restaura los servicios que detuviste.

```powershell
./scripts/local-web-compose.ps1 up -d --no-build --wait
```

Si detuviste la web primaria, vuelve a ejecutar `npm run web:serve -- 18082` en Creciendo-Movil.

Para apagar la demo, cierra las terminales del proxy y del frontend. Desde AgentTrujillo, `./scripts/local-web-compose.ps1 down` conserva los volúmenes de Eve y `npx supabase stop` conserva la base y los archivos locales.

## Abrir la demo en un celular

Para Android, instala Android SDK Platform-Tools, habilita Depuración USB y conecta el equipo con un cable de datos. Acepta la autorización de depuración en el teléfono. Si hay más de un dispositivo, añade `-s NUMERO_DE_SERIE` después de `adb` en los comandos.

```powershell
adb devices
adb reverse tcp:8081 tcp:8081
adb reverse tcp:54321 tcp:54321
```

Con el cable conectado y la demo activa en el computador, abre `http://127.0.0.1:8081` en Chrome **en el teléfono**. El puerto 8081 lleva la web y la API. El 54321 permite iniciar sesión y descargar archivos desde Supabase. El mismo método sirve para un emulador Android. [Guía oficial de puertos inversos con ADB](https://developer.android.com/develop/ui/views/layout/webapps/access-local-server?hl=es-419)

Este recorrido prueba la web en el navegador del teléfono. El iPhone necesita un acceso distinto al equipo, por ejemplo un perfil de red local con HTTPS y el origen del navegador configurado en la app. Para probar las aplicaciones nativas se necesitan sus builds de desarrollo y acceso al backend local.

Para quitar los reenvíos de la demo en Android:

```powershell
adb reverse --remove tcp:8081
adb reverse --remove tcp:54321
```

### Abrir la web por HTTPS con ngrok

Este recorrido usa el navegador de Android o iPhone y la cuenta sintética de la demo. Docker Compose y Supabase siguen ejecutándose en el computador. El túnel publica una entrada con código temporal para consultar los datos de la demo, descargar su adjunto, guardar hitos y declarar vacunas de la cuenta sintética.

1. En Creciendo-Movil, conserva las variables del Supabase local configuradas durante el arranque. Define `CRECIENDO_TUNNEL_ORIGIN` con el dominio HTTPS asignado por ngrok y ejecuta `node scripts/web-local.mjs tunnel`. En dos terminales, ejecuta `npm run web:serve -- 18086` y `npm run web:serve -- 18087`.
2. En AgentTrujillo, con el proxy local del puerto 8081 activo, define el mismo `CRECIENDO_TUNNEL_ORIGIN` y asigna un código aleatorio con `$env:CRECIENDO_TUNNEL_CODE = node -e "process.stdout.write(require('node:crypto').randomBytes(24).toString('base64url'))"`. Ejecuta `node scripts/local-demo-tunnel.mjs`. Comparte el código fuera del repositorio.
3. En otra terminal, ejecuta `ngrok http http://127.0.0.1:18089 --url=$env:CRECIENDO_TUNNEL_ORIGIN --inspect=false`. Si la cuenta ya usa ese dominio para otro servicio, reserva una ventana para la demo y coordina la pausa y restauración de ese túnel.
4. Abre el enlace HTTPS desde el celular. Si aparece el aviso de ngrok, pulsa **Visit Site**. Introduce el código en **Demo de Creciendo** e inicia sesión con la cuenta sintética. Abre **Crecimiento**, **Vacunas** y **Documentos**. En **Su desarrollo**, agrega un hito personalizado, recarga para comprobar que se guardó y retira el hito de prueba.

Cierra el túnel y restaura el anterior al terminar. La entrada protegida vence a las dos horas. El flujo por ADB de esta guía permite continuar desde un Android conectado si ngrok deja de estar disponible.

## Resultado del ensayo

El 30 de noviembre de 2026 se arrancó un proyecto de Supabase separado con cero cuentas de demo, 70 migraciones y volúmenes nuevos para las réplicas de Compose. El primer arranque agotó la espera de Storage. En el segundo se esperó a que Storage estuviera sano antes de iniciar Compose.

La carga comprobó nueve evaluaciones de crecimiento, 18 fechas próximas de vacunación y la coincidencia exacta del archivo descargado. En Chrome a 390 px se verificaron la curva, la proyección y la descarga, incluso con la API y el agente primarios detenidos. La prueba en un Android físico queda pendiente.

Por HTTPS, Chrome a 390 px también mostró la curva y la proyección PAI y descargó el PNG con los mismos bytes del archivo de prueba. Las consultas a la API y al usuario de Supabase devolvieron 401 sin el código de entrada.

En el mismo enlace se comprobó que Inicio muestra las últimas mediciones y que la barra inferior cabe en ventanas de 390 × 680 y 390 × 844. Un hito personalizado se guardó, siguió visible al recargar y se retiró desde la app.

### Revisión de solicitudes por el túnel

El 30 de noviembre se compararon los endpoints usados por Expo y las rutas del proxy. Se probaron solicitudes HTTPS con la cuenta sintética y los recorridos principales en Chrome a 390 px.

| Flujo | Resultado |
| --- | --- |
| Identidad y sesión | Inicio de sesión, renovación de token y consulta del usuario respondieron correctamente. Registro, recuperación y otros correos de autenticación quedan fuera del acceso por túnel. |
| Inicio, Crecimiento, Hitos y descarga | Funcionan mediante el contexto de menor, las consultas a Agent y la URL firmada de Storage. El guardado de hitos exige el formato de observación de la cuenta sintética. |
| Vacunas | El historial y la proyección respondieron por HTTPS. La declaración guarda una fila pendiente de verificación y aparece en el carné. Una prueba transaccional confirmó que repetir la misma solicitud devuelve el mismo registro, que la confirmación es obligatoria y que se deniega un menor ajeno. |
| Controles y medidas nuevas | Se bloquean la lectura directa de mediciones que todavía usa Controles, la escritura de controles por RPC y el alta de medidas mediante la API. Las rutas `checkups` y `checkup_records` previstas por el proxy tampoco existen como tablas en esta base local. |
| Perfil, consentimientos y avatar | La lectura básica del perfil funciona. Una consulta de consentimiento pide las columnas `terms_accepted` y `privacy_accepted`, ausentes en el esquema local, y devuelve 400. Actualizar un perfil, resolver el acceso al avatar y listar o subir archivos del avatar requieren rutas adicionales. |
| Documentos, chat y altas | La descarga firmada está habilitada. Cargar adjuntos, las sesiones de chat y el alta por onboarding requieren ampliar el alcance del túnel. |

Las pruebas de rutas fuera del recorrido confirmado usaron lecturas vacías, solicitudes sin cambios persistentes e inspección del código. La prueba de Vacunas guardó una declaración sintética de hepatitis B en el carné de la demo.
