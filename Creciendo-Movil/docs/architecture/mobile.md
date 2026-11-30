# Arquitectura móvil de Creciendo

## Objetivo

Creciendo es un cliente móvil del backend `agent-trujillo`. Su arquitectura prioriza aislamiento por niño, accesibilidad, claridad clínica y una interfaz rápida. La aplicación presenta y captura información; el backend autoriza, valida y calcula.

## Restricciones globales

- Expo SDK 57 y React Native New Architecture.
- Consultar siempre la documentación versionada de Expo 57 antes de escribir código.
- Colombia es la configuración inicial; Estados Unidos es obligatorio desde la primera arquitectura.
- La selección de país cambia paquetes de reglas y textos aprobados, nunca mezcla PAI con ACIP.
- No hay diagnósticos, prescripciones, portal profesional ni revisión rutinaria por el Dr. Trujillo.
- Una red flag produce únicamente una recomendación de urgencias en pantalla.
- Ninguna clave privilegiada puede incluirse en una variable `EXPO_PUBLIC_*`.

## Módulos profundos

Cada módulo expone una interfaz pequeña a las pantallas y oculta transporte, cache, validación de respuestas y estados de carga.

| Módulo | Interface para las pantallas | Responsabilidad oculta |
|---|---|---|
| `session` | iniciar/cerrar sesión, obtener tutor | Supabase Auth, restauración y limpieza segura |
| `active-child` | seleccionar/consultar niño activo | obtención y renovación del contexto firmado por backend |
| `anthropometry` | listar, registrar, consultar evaluación | comandos idempotentes y adaptación de series |
| `immunization` | consultar estado y registrar dosis | reglas de presentación por país y evidencias |
| `medication` | planes, recordatorios y adherencia | permisos de notificación, zona horaria e idempotencia |
| `development` | observaciones e hitos sugeridos | separación entre observación y evaluación profesional |
| `chat` | sesiones, mensajes y envío streaming | canal móvil de Eve, NDJSON reanudable, persistencia y parts estructuradas |
| `documents` | solicitar subida/descarga | URLs firmadas, límites de tipo y tamaño |
| `entitlements` | consultar capacidades | unión Apple/Google/Stripe resuelta por backend |
| `ui` | tokens y primitives Creciendo | Tamagui, accesibilidad, temas y variantes |

Las pantallas no importan Supabase Database, Stripe, Apple StoreKit ni Google Billing directamente. Consumen estas interfaces.

## Estructura objetivo

```text
src/
├── app/                         # solo rutas Expo Router
│   ├── (auth)/
│   ├── (app)/
│   │   ├── (tabs)/
│   │   ├── children/
│   │   ├── chat/
│   │   └── settings/
│   ├── _layout.tsx
│   └── index.tsx
├── screens/                     # cuerpos de pantalla y UI privada
├── modules/                     # módulos de producto y sus interfaces
│   ├── session/
│   ├── active-child/
│   ├── anthropometry/
│   ├── immunization/
│   ├── medication/
│   ├── development/
│   ├── chat/
│   ├── documents/
│   └── entitlements/
├── ui/                          # design system propio sobre Tamagui
├── lib/                         # clientes de transporte y utilidades compartidas
├── config/                      # configuración pública validada
└── test/                        # fakes compartidos y render de integración
```

`src/app` contiene rutas delgadas. Una ruta interpreta parámetros y renderiza una pantalla. Las partes privadas de una pantalla se colocan con ella; solo la UI realmente reutilizable llega a `src/ui`.

## Navegación

1. La raíz restaura la sesión sin mostrar contenido de otro tutor.
2. El grupo `(auth)` contiene ingreso, registro, recuperación y consentimientos iniciales.
3. El grupo `(app)` exige sesión y al menos un espacio de cuidado accesible.
4. La selección de niño se mantiene en un módulo explícito y visible en todas las pantallas clínicas.
5. Cada conversación queda ligada a un solo niño. Cambiar de niño nunca reutiliza la sesión de chat actual.

Los identificadores presentes en rutas son referencias de presentación; el backend vuelve a autorizar siempre el niño solicitado.

## Sistema visual

La base propuesta es Tamagui 2 por sus tokens tipados, variantes, compatibilidad con React 19/New Architecture y rendimiento móvil. La primera tarea ejecuta un spike en iOS, Android y web con Expo 57. La decisión se confirma solo si compila sin parches, mantiene accesibilidad y soporta streaming; un cambio a Gluestack v5 requiere registrar la nueva decisión.

`@expo/ui` se usa únicamente cuando un control nativo de SwiftUI o Jetpack Compose aporte una ventaja concreta. Todas las pantallas importan primitives de `src/ui`, no dependencias visuales externas.

Tokens mínimos:

- colores semánticos para información, éxito, atención y urgencias;
- escalas de tipografía compatibles con Dynamic Type;
- espaciado y radios consistentes;
- tamaño táctil mínimo de 44 × 44 puntos;
- temas claro, oscuro y alto contraste;
- movimiento reducido cuando el sistema lo solicite.

El color nunca será la única señal de estado. Los semáforos de vacunación combinan texto, icono y color.

## Datos y cache

- TanStack Query administra estado remoto; React mantiene estado efímero de interfaz.
- Las claves de cache incluyen tutor, espacio de cuidado, niño y versión del contrato.
- Cerrar sesión elimina tokens, cache clínica, archivos temporales y contexto activo.
- Cambiar de niño cancela solicitudes y streams anteriores antes de mostrar datos nuevos.
- Supabase Realtime transporta invalidaciones o eventos explícitamente publicados; no sustituye la autorización del backend.
- La verdad clínica permanece en Supabase. El cache móvil nunca se usa para cálculos médicos.

La primera versión no permite chat ni evaluaciones clínicas sin conexión. Solo podrán ponerse en una cola local operaciones simples e idempotentes aprobadas, como una toma de medicamento, y siempre separadas por niño y usuario. Los borradores no confirmados se muestran como tales.

## Recordatorios locales

Los recordatorios farmacológicos son distintos de las recomendaciones de urgencias.

- El backend valida y guarda el plan de medicación.
- El móvil programa notificaciones locales con identificadores de plan y toma.
- El texto de la notificación es discreto por defecto y no revela diagnóstico ni medicamento en pantalla bloqueada.
- Cambios de zona horaria, suspensión del plan, cierre de sesión o revocación de acceso recalculan o eliminan recordatorios locales.
- No se programan notificaciones para red flags.

## Generative UI

El servidor envía parts JSON versionadas. El móvil valida cada part con un esquema local y la asigna a un widget permitido. Nunca evalúa JSX, HTML o JavaScript remoto.

El spike de fundación también valida streaming de `fetch` en React Native. La app no llama las rutas operativas `/eve/v1/*`: usa el canal móvil de Agent Trujillo, que conserva las sesiones durables de Eve y añade autorización de propiedad por conversación y niño.

Registro inicial:

- `growth_summary`
- `vaccination_status`
- `medication_schedule_preview`
- `development_observation_prompt`
- `nutrition_guidance`
- `guardian_confirmation`
- `professional_recommendation`
- `emergency_recommendation`
- `source_list`

Una versión desconocida se reemplaza por texto seguro y telemetría sin datos clínicos.

## Seguridad del dispositivo

- Los tokens se guardan mediante el mecanismo seguro recomendado por Supabase y Expo 57.
- Los datos clínicos no se incluyen en logs, crash reports, nombres de archivos o analytics.
- Capturas y vistas recientes del sistema se protegen en pantallas sensibles cuando la plataforma lo permita.
- Fotos de carnets y PDFs se suben mediante permisos efímeros a buckets privados.
- Los enlaces universales nunca contienen tokens clínicos ni identificadores reutilizables.

## Observabilidad

La telemetría registra versión de app, ruta, duración, resultado técnico y código de error. Identificadores clínicos y texto de conversaciones quedan fuera de analytics. Los eventos de seguridad usan correlaciones opacas generadas por el backend.

## Gates de calidad

- TypeScript sin errores y lint limpio.
- Pruebas de interfaces de módulo y flujos críticos.
- Pruebas de aislamiento al cambiar entre hermanos.
- Pruebas de accesibilidad, Dynamic Type, lector de pantalla y contraste.
- Pruebas E2E de autenticación, selección de niño, chat streaming y cierre de sesión.
- Verificación en iOS y Android mediante development builds; Expo Go no es el entorno de aceptación.
- Ninguna pantalla clínica se publica sin copies aprobados por el Dr. Trujillo.
