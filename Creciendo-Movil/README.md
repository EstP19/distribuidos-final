# Creciendo

Creciendo es la aplicación móvil pediátrica para tutores. Acompaña el crecimiento, la vacunación, la adherencia farmacológica, el desarrollo y la crianza desde el nacimiento hasta la adolescencia. Consume Agent Trujillo como backend desacoplado: la aplicación no diagnostica, no prescribe y no contiene lógica clínica autoritativa.

## Estado

Este repositorio es el reemplazo limpio de `creciendo_mobile`. Usa Expo SDK 58 con React Native New Architecture. El proyecto legado se usa únicamente como fuente de auditoría para rescatar casos de uso; no se migrará su arquitectura monolítica.

No se debe escribir código de Expo sin consultar primero la documentación exacta de [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), tal como exige `AGENTS.md`. La actualización está registrada en [el baseline SDK 58](./docs/architecture/expo-58-baseline.md).

## Responsabilidades

- Presentar información y formularios adaptados a tutores.
- Autenticar con Supabase Auth y mantener un niño activo explícito.
- Consumir los contratos HTTP y de streaming de `agent-trujillo`.
- Renderizar únicamente widgets generativos incluidos en un registro local permitido.
- Programar recordatorios farmacológicos locales previamente validados por el backend.
- Mostrar una recomendación persistente de consulta pediátrica.
- Ante una red flag confirmada por el backend, mostrar solo la recomendación directa de acudir a urgencias.

No son responsabilidades de este repositorio:

- Calcular percentiles, Z-scores, calendarios vacunales o límites farmacológicos.
- Seleccionar reglas clínicas o países sin autorización del backend.
- Guardar claves de modelos, Stripe o roles privilegiados de Supabase.
- Diagnosticar, prescribir, crear casos para el doctor o contactar automáticamente a un profesional.

## Documentación

- [Lenguaje del producto](./CONTEXT.md)
- [Arquitectura móvil](./docs/architecture/mobile.md)
- [Contrato de integración](./docs/architecture/integration.md)
- [Módulos funcionales](./docs/product/modules.md)
- [Experiencia y seguridad clínica](./docs/clinical/safety-ux.md)
- [Programa de implementación](./docs/roadmap.md)
- [Investigación clínica y técnica](./docs/research/2026-08-14-discovery-clinical-technical.md)
- [Plan de la fundación móvil](./docs/superpowers/plans/2026-08-14-mobile-foundation.md)
- [Verificación documental y baseline](./docs/verification/2026-08-14-documentation.md)
- [Decisiones arquitectónicas](./docs/adr/)

## Arquitectura resumida

```mermaid
flowchart LR
    M["Creciendo · Expo 58"] -->|"JWT, comandos y chat streaming"| A["Agent Trujillo · Eve"]
    M -->|"Auth, Realtime acotado y archivos firmados"| S["Supabase"]
    A --> D["Dominio pediátrico determinista"]
    D --> S
```

Supabase es la fuente de verdad, pero toda mutación clínica pasa por el backend. El acceso directo desde el móvil queda limitado a autenticación, suscripciones Realtime expresamente autorizadas y transferencias privadas mediante permisos efímeros.

## Desarrollo

Los comandos actuales del starter son:

```bash
npm install
npx expo start
npm run lint
```

Para abrir el proyecto con Expo Go compatible con SDK 58, detén el servidor anterior y ejecuta `npm run start:go -- --clear`. Los clientes de desarrollo compilados con SDK 57 requieren una nueva compilación.

La estructura y las dependencias definitivas se incorporarán mediante el [plan de fundación móvil](./docs/superpowers/plans/2026-08-14-mobile-foundation.md), con pruebas antes de cada implementación.

## Web y conmutación en local

Esta rama temporal ejecuta las mismas rutas Expo en iOS, Android y navegador. Metro genera una aplicación de página única. Las adaptaciones del navegador viven en módulos `.web` o en ramas de plataforma cuando comparten el resto del flujo. Usa un usuario y datos sintéticos en la instancia local de Supabase indicados en el README de AgentTrujillo.

Desde AgentTrujillo, con Supabase local iniciado, carga la clave pública antes de cambiar a Creciendo-Movil. El comando asigna la clave a la terminal sin mostrarla.

```powershell
$localSupabase = npx supabase status -o json | ConvertFrom-Json
$env:EXPO_PUBLIC_SUPABASE_ANON_KEY = $localSupabase.PUBLISHABLE_KEY ?? $localSupabase.ANON_KEY
```

En Creciendo-Movil ejecuta `npm ci`. Para trabajar con recarga, inicia `npm run web` y abre [Creciendo en el navegador](http://127.0.0.1:8081). Este modo espera una instancia de Agent en `127.0.0.1:3000`.

Para demostrar el respaldo usa las réplicas de API y agente de Docker Compose, los dos servidores del frontend y el proxy local. Los pasos completos y el acceso desde Android por USB están en la guía de demo bajo `docs/operations/demo-local.md` de AgentTrujillo. Cierra primero el servidor de desarrollo web si lo tienes abierto. Genera una vez el mismo frontend para ambas instancias.

```powershell
npm run web:build
```

En terminales separadas ejecuta `npm run web:serve -- 18082` y `npm run web:serve -- 18083`. Con el proxy de Agent en el puerto 8081, vuelve a abrir el enlace anterior y entra con la cuenta local. Comprueba que puedes recargar una ruta y consultar el perfil, crecimiento o vacunas. Detén la instancia web del puerto 18082, recarga, y verifica que sigue visible la misma ruta. Detén después el contenedor `api-primary` y vuelve a consultar desde la misma sesión. El respaldo usa las mismas credenciales y base local.

Para comprobar iOS y Android, usa los comandos Expo existentes. Los recordatorios locales del dispositivo requieren la aplicación nativa. Google, Apple, Gemini y Supabase son dependencias externas a la conmutación.

Con la cuenta sintética puedes abrir Crecer para ver las series de peso, talla y perímetro cefálico. En Vacunas aparece la proyección básica del PAI colombiano generada por Agent. En Documentos abre `demo-local-validado.png` y elige Descargar. El script de Agent prepara y verifica los datos y el archivo de la demo.
