# Contrato entre Creciendo y Agent Trujillo

## Principio

`agent-trujillo` es la autoridad de comandos, reglas y persistencia clínica. Creciendo es un cliente no confiable: incluso una aplicación legítima puede estar desactualizada, modificada o ejecutarse en un dispositivo comprometido.

## Transporte

- HTTPS para consultas y comandos.
- Stream NDJSON reanudable para mensajes del chat y parts de tools, usando sesiones durables de Eve detrás del canal móvil autenticado.
- JSON con contratos versionados bajo `/v1`.
- Tiempos y fechas en ISO 8601; instantes en UTC y zona IANA conservada por separado.
- Cantidades clínicas como valor decimal y unidad UCUM permitida; nunca números sin unidad.
- Cada respuesta incluye `requestId` opaco para soporte y auditoría.

Vercel Chat SDK no es una dependencia del cliente móvil: ese SDK está destinado a bots en plataformas como WhatsApp, Teams o Slack. Si se habilitan esos canales en el futuro, se implementan exclusivamente en `agent-trujillo` y consumen el mismo dominio; Creciendo continúa usando el canal móvil de Eve.

## Autenticación y niño activo

1. Supabase Auth entrega el JWT del tutor.
2. Creciendo solicita `POST /creciendo/v1/child-context` con el niño elegido.
3. El backend verifica membresía y permisos y devuelve un contexto opaco, firmado y de corta duración.
4. El móvil envía ese contexto en `X-Child-Context`.
5. El backend vuelve a comprobar permisos en cada comando y liga la sesión de Eve al mismo niño.

El contexto firmado reduce errores de integración, pero no reemplaza RLS ni las verificaciones del repositorio. Un `childId` incluido en una URL o payload nunca concede autoridad.

## Envelope de comandos

```ts
type CommandEnvelope<T> = {
  idempotencyKey: string;
  clientOccurredAt: string;
  payload: T;
};

type CommandResult<T> = {
  requestId: string;
  resourceVersion: number;
  data: T;
};
```

El servidor conserva la relación entre `idempotencyKey`, tutor, niño, tipo de comando y resultado. Reutilizar una clave con un payload distinto produce conflicto.

## Errores

```ts
type ApiError = {
  requestId: string;
  code:
    | "UNAUTHENTICATED"
    | "CHILD_CONTEXT_REQUIRED"
    | "CHILD_CONTEXT_FORBIDDEN"
    | "VALIDATION_FAILED"
    | "CONFIRMATION_REQUIRED"
    | "ENTITLEMENT_REQUIRED"
    | "CONFLICT"
    | "RATE_LIMITED"
    | "CLINICAL_RULE_UNAVAILABLE"
    | "PROVIDER_UNAVAILABLE";
  message: string;
  fieldErrors?: Array<{ field: string; code: string }>;
  retryAfterSeconds?: number;
};
```

Los mensajes son seguros para el tutor y no exponen SQL, prompts, proveedores, políticas o identificadores internos. `CLINICAL_RULE_UNAVAILABLE` y `PROVIDER_UNAVAILABLE` provocan abstención, no una respuesta inventada.

## Recursos iniciales

| Método y ruta | Uso |
|---|---|
| `GET /creciendo/v1/children` | listar únicamente niños autorizados del tutor |
| `POST /creciendo/v1/child-context` | autorizar y fijar el niño activo |
| `GET /creciendo/v1/dashboard` | devolver el resumen autorizado del niño activo |
| `GET /v1/dashboard` | obtener la proyección inicial del niño |
| `GET/POST /v1/anthropometry` | listar o registrar mediciones |
| `GET /v1/anthropometry/growth` | obtener series y evaluaciones versionadas |
| `GET /v1/immunization/status` | evaluar PAI o ACIP aplicable |
| `POST /v1/immunization/administrations` | registrar una dosis declarada |
| `GET/POST /v1/medication-plans` | consultar o confirmar un plan transcrito |
| `POST /v1/medication-intakes` | registrar una toma idempotente |
| `GET/POST /v1/development-observations` | consultar o registrar observaciones |
| `POST /v1/chat/sessions` | crear una conversación ligada al niño |
| `POST /v1/chat/sessions/{id}/messages` | iniciar streaming de un mensaje |
| `POST /v1/documents/upload-ticket` | obtener permiso efímero para bucket privado |
| `GET /v1/entitlements` | consultar capacidades Free/Premium |

La lista define recursos del producto, no obliga a implementar todos en una sola fase.

## Chat streaming

Cada evento NDJSON contiene una parte ordenada y reanudable:

```ts
type ChatStreamEvent =
  | { sequence: number; type: "text-delta"; delta: string }
  | { sequence: number; type: "tool-state"; toolCallId: string; state: string }
  | { sequence: number; type: "ui-part"; part: GenerativePart }
  | { sequence: number; type: "message-complete"; messageId: string }
  | { sequence: number; type: "stream-error"; error: ApiError };
```

Las parts generativas forman una unión discriminada por `kind` y `version`. `emergency_recommendation` no contiene acciones, URLs ni botones; solo copy aprobado y fuentes del paquete clínico.

La reconexión envía el último `sequence` recibido. El backend no duplica mensajes ni tool calls y conserva un único resultado por idempotency key.

## Realtime

Realtime se limita a canales privados autorizados para:

- invalidar la proyección del dashboard;
- reflejar cambios de adherencia entre dispositivos del mismo tutor;
- anunciar que un mensaje persistido ya está disponible;
- actualizar entitlements después de un webhook.

Los eventos contienen IDs opacos y versiones, no el cuerpo clínico completo. La app vuelve a consultar el recurso autorizado.

## Compatibilidad

- Los campos nuevos son opcionales durante una versión mayor.
- Quitar o cambiar el significado de un campo exige `/v2`.
- Cada build móvil declara las versiones de contrato y widgets que soporta.
- El backend puede desactivar una tool para builds incompatibles mediante autorización y entitlements; Vercel Flags no es la única barrera.
