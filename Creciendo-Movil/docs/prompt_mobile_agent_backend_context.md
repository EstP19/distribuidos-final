# Contexto de Backend para el Agente de Creciendo Movil

## Regla fundamental

**Agent Trujillo NO es un backend REST genérico.** Es un agente conversacional (chat) construido sobre Eve. No expone endpoints CRUD para que la app móvil lea o escriba datos arbitrariamente. La app Creciendo Movil necesita su propio acceso directo a Supabase para todas las operaciones de datos que ocurran fuera del chat.

---

## Arquitectura de la relación App ↔ Backend

```
┌─────────────────────────────────────────────────────────┐
│                    CRECIENDO MOVIL                       │
│                                                         │
│  ┌──────────────────┐    ┌────────────────────────────┐ │
│  │  Módulos UI/CRUD │    │  Chat con Agent Trujillo   │ │
│  │  (formularios,   │    │  (pantalla de conversación) │ │
│  │   listados, etc) │    │                            │ │
│  └────────┬─────────┘    └────────────┬───────────────┘ │
│           │                           │                 │
└───────────┼───────────────────────────┼─────────────────┘
            │                           │
            ▼                           ▼
   ┌────────────────┐        ┌─────────────────────┐
   │   SUPABASE     │        │   AGENT TRUJILLO    │
   │   (directo)    │        │   (Eve + Gemini)    │
   │                │        │                     │
   │ • Auth         │        │ 5 endpoints de chat:│
   │ • Tablas + RLS │        │ • child-context     │
   │ • Storage      │        │ • session-create    │
   │ • Realtime     │        │ • session-message   │
   │                │        │ • session-stream    │
   │                │        │ • session-cancel    │
   │                │        │                     │
   │                │        │ Tools del agente    │
   │                │        │ (escriben a Supa-   │
   │                │        │  base internamente) │
   └────────────────┘        └─────────────────────┘
```

---

## Los 5 endpoints que Agent Trujillo expone

Estos son los ÚNICOS endpoints HTTP del backend. Todos son para el protocolo conversacional, no para CRUD:

| Endpoint | Propósito |
|---|---|
| `POST /child-context` | Obtener un token de contexto firmado para un niño específico (requiere JWT del tutor) |
| `POST /session-create` | Crear una nueva sesión de chat con el agente para un niño |
| `POST /sessions/:id/message` | Enviar un mensaje de texto al agente dentro de una sesión |
| `GET /sessions/:id/stream` | Recibir la respuesta del agente como stream NDJSON |
| `POST /sessions/:id/cancel` | Cancelar una sesión activa |

> [!IMPORTANT]
> No existen endpoints tipo `GET /children`, `POST /measurements`, `PUT /medication-plans`, etc. Esos datos se leen y escriben directamente contra Supabase desde la app.

---

## Qué datos crea el agente a través de sus tools (durante el chat)

Cuando el usuario conversa con el agente, este puede **invocar tools** que escriben datos clínicos a Supabase. Estas son las tools con capacidad de escritura:

| Tool | Qué crea en Supabase |
|---|---|
| `register_anthropometry` | Mediciones (peso, talla, longitud, perímetro cefálico) |
| `record_vaccine_administration` | Registros de vacunas administradas |
| `record_medication_intake` | Tomas de medicamento (tomada, omitida, desconocida) |
| `create_medication_plan` | Planes de medicación completos con horarios |
| `record_development_observation` | Observaciones de hitos del desarrollo |
| `capture_clinical_memory_candidate` | Candidatos a memoria clínica (hechos relevantes para futuras consultas) |
| `prepare_private_document_upload` | URLs firmadas para subir documentos al bucket privado |

Y estas tools solo **leen** datos (nunca escriben):

| Tool | Qué consulta |
|---|---|
| `get_growth_summary` | Resumen de crecimiento con Z-scores e indicadores WHO |
| `evaluate_vaccination_schedule` | Estado del esquema de vacunación (PAI Colombia / ACIP USA) |
| `search_child_clinical_memory` | Búsqueda semántica en la memoria clínica confirmada |
| `suggest_pediatric_nutrition` | Guía nutricional basada en edad, restricciones y perfil |
| `validate_declared_pediatric_dose` | Validación de dosis pediátrica contra límites farmacológicos |
| `generate_vaccination_card` | Genera el carné de vacunación visual |

---

## Datos que DEBEN existir ANTES de que el agente pueda funcionar

> [!CAUTION]
> El agente NO crea estos datos fundacionales. Si no existen, el agente no puede iniciar una sesión ni dar respuestas útiles. **La app móvil es responsable de crearlos directamente en Supabase.**

### Datos fundacionales (la app DEBE crear via Supabase directo):

1. **Usuario autenticado** — Supabase Auth (registro, login). El JWT es la identidad.
2. **Care Space (espacio de cuidado)** — Un espacio que agrupa a los tutores y niños de una familia. Tabla `care_spaces`.
3. **Membresía del tutor** — El usuario debe ser miembro del care space con permisos. Tabla `care_space_members`.
4. **Niño registrado** — El niño debe existir con sus datos básicos. Tabla `children`:
   - `date_of_birth` (fecha de nacimiento) — **crítico** para cálculos de edad, crecimiento, vacunación y nutrición
   - `country_of_care` (`"CO"` o `"US"`) — determina qué esquema de vacunación y qué paquetes clínicos aplican
   - `time_zone` — necesario para cálculos temporales
   - `status` = `"active"`
5. **Permisos del tutor sobre el niño** — El tutor necesita permisos `read` y `record` sobre el niño. Se resuelven via el RPC `resolve_authorized_child_scope`.

### Flujo de autorización que usa el agente:

```
App envía JWT → Agent Trujillo verifica identidad
                    → llama RPC resolve_authorized_child_scope(child_id, ["read", "record"])
                    → Supabase devuelve: care_space_id, permissions, country_of_care, timezone
                    → Si falla → ACCESS_DENIED (no hay sesión de chat posible)
```

### Lo que pasa si faltan datos:

| Dato faltante | Consecuencia en el agente |
|---|---|
| No hay usuario | No puede autenticarse. Sin JWT no hay acceso. |
| No hay care space | `resolve_authorized_child_scope` falla → ACCESS_DENIED |
| No hay niño | No se puede seleccionar contexto → ACCESS_DENIED |
| Niño sin `date_of_birth` | Crecimiento, vacunación y nutrición no pueden calcularse. El agente abstiene o da respuestas limitadas. |
| Niño sin `country_of_care` | No se puede determinar esquema de vacunación ni paquetes clínicos. |
| Sin permisos `read`/`record` | ACCESS_DENIED en child-context y session-create |

---

## Datos que pueden crearse por AMBAS vías (app Y agente)

Estos datos pueden ser creados tanto desde formularios de la app (Supabase directo) como por el agente durante el chat. **Ambas vías escriben a las mismas tablas.** Lo importante es que los datos sean consistentes.

| Dominio | Tablas principales | Notas |
|---|---|---|
| Mediciones antropométricas | `anthropometric_measurements` | La app puede tener un formulario para registrar peso/talla. El agente también puede registrarlos si el tutor los dicta en el chat. |
| Vacunas administradas | `vaccine_administrations` | La app puede mostrar un carné editable. El agente registra si el tutor describe una vacuna aplicada. |
| Planes de medicación | `medication_plans`, `medication_schedules` | La app puede crear planes desde un formulario. El agente los crea si el tutor dicta una prescripción. |
| Tomas de medicamento | `medication_intakes` | La app puede tener un tracker de adherencia. El agente registra si el tutor confirma/omite una toma. |
| Observaciones de desarrollo | `development_observations` | Hitos del desarrollo motor, social, lenguaje, etc. |
| Memoria clínica | `memory_candidates`, `confirmed_memories` | El agente captura hechos relevantes de la conversación. La app normalmente no escribe aquí directamente. |

> [!TIP]
> **Recomendación de consistencia**: Si la app crea datos directamente, usa los mismos campos y validaciones que los repositorios del backend. Revisa los tipos en `src/persistence/supabase/database.types.ts` para ver la estructura exacta de cada tabla.

---

## Resumen de responsabilidades por capa

| Responsabilidad | ¿Quién la maneja? |
|---|---|
| Auth (registro, login, JWT) | Supabase Auth ← App directa |
| CRUD de care spaces, niños, tutores | App directa → Supabase |
| Permisos y membresías | App directa → Supabase (RLS enforced) |
| Leer datos para mostrar en la UI | App directa → Supabase |
| Registrar datos desde formularios | App directa → Supabase |
| Chat conversacional | App → Agent Trujillo (5 endpoints) |
| Escritura clínica desde el chat | Agent Trujillo (tools) → Supabase |
| Evaluación de red flags (urgencias) | Agent Trujillo (pre-LLM, determinista) |
| Cálculos clínicos (Z-scores, vacunación, dosis) | Agent Trujillo (motores deterministas) |
| Validaciones clínicas complejas | Agent Trujillo (tools) |
| Storage de documentos privados | Ambos (buckets privados Supabase, URLs firmadas) |

---

## Notas importantes para la implementación de la app

1. **Supabase client en la app**: Usa `@supabase/supabase-js` con la publishable key y el JWT del usuario autenticado. Las RLS policies controlan el acceso a nivel de base de datos.

2. **No dupliques validación clínica**: Si la app tiene formularios para registrar mediciones o vacunas, las validaciones básicas (formatos, rangos) las haces en la app. Las validaciones clínicas complejas (Z-scores, eligibilidad de dosis) solo las hace Agent Trujillo.

3. **Idempotency**: Tanto el backend como la app deben usar idempotency keys para operaciones de escritura. El agente ya lo hace internamente en todas sus tools.

4. **No inventes datos clínicos**: Si la app necesita mostrar Z-scores, evaluaciones de vacunación, o validaciones de dosis, esos datos deben venir de las tools del agente (a través del chat) o de datos previamente calculados y almacenados. La app no debe calcular estos valores por su cuenta.

5. **Realtime**: Supabase Realtime puede usarse para invalidación y actualización de la UI cuando el agente escribe datos durante una conversación. Realtime envía notificaciones, no datos clínicos crudos.
