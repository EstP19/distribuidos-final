# Diseño de reconciliación del contrato móvil y validación segura de módulos

## Decisión

El contrato vigente de `AgentTrujillo` es la autoridad para la integración móvil. La referencia normativa es `C:/Users/ACER/Documents/OIDUTS-88/projects/AgentTrujillo/docs/integration/mobile-contract.md`, junto con `Creciendo-Movil/docs/architecture/mobile.md` y el contrato atómico de cada hoja del roadmap.

La aplicación móvil consumirá exclusivamente el transporte público versionado `/creciendo/v1` definido por `AgentTrujillo`. Ese transporte actualmente expone:

- creación de contexto de niño activo;
- creación de sesiones de orientación;
- envío de mensajes;
- streaming de respuestas;
- cancelación de sesiones.

No se considerarán válidas las rutas `/api/v1`, los clientes genéricos de Supabase Database ni las implementaciones que fabriquen respuestas, identificadores, URLs firmadas, evaluaciones clínicas o confirmaciones de escritura. El documento de contexto adjunto es material de referencia y queda subordinado al contrato actual cuando propone CRUD directo desde el móvil o limita `AgentTrujillo` a chat.

## Problema que se corrige

El repositorio contiene pantallas y adaptadores con apariencia funcional, pero varias operaciones de creación, actualización, eliminación y lectura todavía son simulaciones. Algunas devuelven éxito sin una autoridad remota, otras hacen escrituras directas fuera del contrato aprobado y otras aplican un cambio local aunque la sincronización falle.

Esto puede producir cuatro clases de inconsistencia:

1. La interfaz muestra una entidad que nunca fue persistida.
2. Un reintento crea duplicados porque la operación no conserva una clave de idempotencia estable.
3. Una respuesta de otro niño, espacio de cuidado o conversación se muestra después de cambiar el contexto activo.
4. Un dato clínico calculado o inventado en el móvil se presenta como resultado autorizado.

La corrección no consiste en hacer que los mocks parezcan más reales. Consiste en impedir que una operación llegue a estado confirmado si el contrato no la puede autorizar y persistir.

## Alcance

Este diseño gobierna la reconciliación previa a la implementación de funcionalidades de los módulos 04 a 14:

- alinear los límites de transporte, sesión, espacio de cuidado, niño activo y módulos de dominio;
- sustituir éxitos simulados por resultados confirmados o errores seguros;
- validar JSON versionado en los límites de entrada y salida;
- exigir alcance explícito por tutor, espacio de cuidado, niño y versión de contrato;
- exigir idempotencia en comandos mutantes;
- cancelar y descartar trabajo obsoleto al cerrar sesión, revocar acceso o cambiar de niño;
- registrar en el roadmap qué módulos tienen contrato remoto suficiente y cuáles están bloqueados;
- validar cada módulo con la misma matriz de seguridad, consistencia y evidencia.

## Fuera de alcance

No se hará ninguna de estas acciones como parte de la reconciliación móvil:

- crear migraciones, tablas, políticas RLS o endpoints nuevos en `AgentTrujillo`;
- inventar rutas clínicas que no existan en el contrato vigente;
- trasladar cálculos de edad corregida, crecimiento, percentiles, vacunas o dosis al cliente;
- habilitar escrituras clínicas offline sin una hoja atómica aprobada para ello;
- activar paywalls, compras, publicación en tiendas o cambios de infraestructura remota;
- eliminar cambios de usuario existentes en `.env`, `env` u otros archivos fuera del alcance declarado.

## Arquitectura objetivo

Las rutas de Expo Router permanecerán delgadas. Cada dominio tendrá un módulo profundo que exponga una interfaz tipada y oculte transporte, validación, caché, cancelación y manejo de errores.

```text
Pantalla / ruta
    -> interfaz del módulo de dominio
        -> cliente de transporte autorizado
            -> contrato versionado de AgentTrujillo
```

Las pantallas no importarán clientes crudos de Supabase, no construirán URLs de API, no decidirán autorización y no convertirán una respuesta local en confirmación clínica.

El cliente de plataforma será responsable de:

- restaurar y limpiar la sesión autenticada;
- solicitar, validar, renovar y descartar el contexto opaco del niño activo;
- adjuntar alcance y versión de contrato a las claves de caché;
- cancelar solicitudes, streams, confirmaciones, formularios y suscripciones obsoletas;
- aplicar esquemas de respuesta y errores versionados;
- mantener claves de idempotencia estables mientras una operación pueda reintentarse;
- impedir que datos clínicos, nombres, identificadores o documentos aparezcan en logs, breadcrumbs, analítica o nombres de archivo.

La caché será únicamente una representación temporal de lecturas confirmadas. No será la fuente clínica de verdad ni autorizará una mutación. Realtime, cuando esté aprobado por el contrato de un módulo, solo invalidará o actualizará representaciones autorizadas.

## Regla de confirmación de datos

Toda operación seguirá esta secuencia:

1. La pantalla recopila una intención y ejecuta solo validaciones de formato y experiencia de usuario.
2. El módulo construye una solicitud versionada, con alcance de niño activo y clave de idempotencia si es mutante.
3. El transporte valida la respuesta no confiable contra el contrato.
4. El backend autoriza, valida reglas, calcula resultados clínicos y persiste.
5. El módulo actualiza la interfaz solo después de una confirmación válida.

Si falla antes de la confirmación, no se mostrará éxito. Si el resultado de una mutación queda incierto después de enviarse, el módulo conservará la misma clave de idempotencia y presentará estado pendiente o recuperación segura según el contrato; nunca creará una segunda operación silenciosa.

Si el contrato remoto de un módulo no existe o no cubre una operación, el módulo devolverá un estado explícito de capacidad no disponible o contrato ausente. La pantalla mostrará una salida segura y accionable, sin datos de ejemplo, valores predeterminados clínicos ni mensajes que aparenten persistencia.

## Matriz de autoridad por módulo

| Módulo | Estado contractual actual | Regla de implementación |
|---|---|---|
| 01 Runtime | Base del proyecto | Solo infraestructura y verificadores; no inventar estado de producto. |
| 02 Diseño y navegación | Base de presentación | Las rutas representan flujos reales y no esconden operaciones simuladas. |
| 03 Plataforma | Auth, Storage y Realtime aprobados por sus contratos | Sin acceso genérico a tablas clínicas desde pantallas o módulos de dominio. |
| 04 Auth y sesión | Requiere demostrar restauración, revocación y limpieza | Una sesión en memoria no cuenta como ciclo de vida completo. |
| 05 Onboarding y niños | El contrato público actual no expone creación/edición de espacio y niño | No confirmar onboarding ni crear IDs locales como éxito; requiere contrato aprobado antes de habilitar persistencia. |
| 06 Niño activo y dashboard | El contexto existe; la proyección dashboard no está definida en las cinco rutas públicas | El contexto opaco sí puede implementarse; dashboard clínico queda no disponible hasta contar con proyección autorizada. |
| 07 Documentos | No existe en el contrato público actual un flujo de ticket firmado | No fabricar URLs, progreso confirmado ni visor de documentos persistidos. |
| 08 Crecimiento | No existe CRUD público actual para mediciones | No usar cálculos mock, Supabase directo ni sincronización en segundo plano que oculte fallos. |
| 09 Inmunización | No existe CRUD público actual para dosis/evidencia | No confirmar administración ni URLs de evidencia fuera de un contrato explícito. |
| 10 Medicación | No existe CRUD público actual para planes o tomas | No confirmar planes, tomas o recordatorios como persistidos sin autoridad remota. |
| 11 Desarrollo | No existe CRUD público actual para observaciones | Las observaciones permanecen no disponibles hasta definir contrato y validación segura. |
| 12 Nutrición | Requiere fuente autorizada de orientación | No hardcodear edad, país, alergias ni contexto clínico del niño activo. |
| 13 Chat | Cubierto por `/creciendo/v1` | Usar contexto y tokens de continuación rotatorios; sin fallback médico inventado ni rutas `/api/v1`. |
| 14 Seguridad y calidad | Debe verificar los invariantes anteriores | Las pruebas sintéticas que siempre devuelven éxito no son evidencia. |
| 15 Commerce | Fuera de activación actual | No introducir enforcement de pago hasta activar deliberadamente el módulo. |

Esta matriz no sustituye los contratos atómicos. Sirve para impedir que una hoja del roadmap se marque como lista cuando su autoridad remota, alcance o comportamiento de error todavía no puede demostrarse.

## Orden de trabajo

El orden seguro será:

1. Reconciliar el ledger del roadmap con la realidad del código y separar hojas realmente verificadas de hojas históricas o simuladas.
2. Corregir la base de sesión, contexto de niño y cancelación, porque todos los módulos dependen de aislamiento y autoridad.
3. Formalizar el contrato remoto faltante para onboarding, niños, dashboard, documentos y dominios clínicos antes de implementar sus comandos.
4. Implementar un solo módulo vertical cuando su contrato exista, incluyendo lectura, creación, edición, eliminación o suspensión que corresponda, errores, reintentos e aislamiento.
5. Repetir el patrón por módulo, sin copiar adaptadores simulados ni abrir acceso directo a Supabase.
6. Eliminar rutas conceptualmente incorrectas o sin destino y mantener un inventario de rutas validado.
7. Ejecutar las pruebas de aislamiento, accesibilidad, red, reintento, stale response y seguridad antes de afirmar que un módulo está completo.
8. Dejar Commerce para el final y mantenerlo inactivo mientras los módulos anteriores no tengan evidencia completa.

El primer trabajo de código no será un CRUD clínico ficticio. Será la base de transporte/contexto y la reconciliación de contratos que permita saber, de forma observable, si cada módulo está confirmado, pendiente, no disponible o bloqueado.

## Criterios de validación por módulo

Un módulo podrá avanzar solamente cuando su hoja atómica y su implementación respondan inequívocamente:

- ¿Cuál es la autoridad de lectura y escritura?
- ¿Cómo se identifica y valida la versión de la respuesta?
- ¿Cómo se ata la operación al tutor, espacio de cuidado y niño activo?
- ¿Qué clave de idempotencia se conserva durante un reintento?
- ¿Qué ocurre si no hay red, autorización, datos, proveedor o contrato?
- ¿Cómo se cancela y descarta una respuesta obsoleta?
- ¿Qué queda en caché y cómo se limpia al cambiar de niño o cerrar sesión?
- ¿Qué invariantes clínicos son exclusivamente del backend?
- ¿Qué pruebas demuestran ausencia de fuga entre niños, espacios, tutores y conversaciones?
- ¿Qué evidencia existe en iOS y Android development builds, además de typecheck, lint y pruebas enfocadas?

La salida de una operación se clasificará como una de estas cuatro categorías: `confirmed`, `pending`, `unavailable` o `blocked`. `success` no será una categoría suficiente si no significa confirmación contractual.

## Criterios de aceptación de esta decisión

La reconciliación se considera lista para pasar a plan cuando:

- el contrato móvil vigente está citado como autoridad en los puntos de integración;
- no hay ninguna ruta propuesta que contradiga `/creciendo/v1`;
- los módulos sin contrato CRUD están explícitamente bloqueados o no disponibles;
- la estrategia prohíbe falsos éxitos, cálculos clínicos móviles y fallback médico inventado;
- la matriz de validación permite auditar creación y actualización de cada módulo con los mismos criterios;
- el roadmap no presenta hojas simuladas como evidencia de producto terminado;
- las verificaciones pendientes por falta de dependencias o dispositivos están nombradas y no se confunden con éxito.

## Riesgos y decisiones pendientes

El riesgo principal es intentar completar la interfaz móvil antes de que exista una autoridad contractual para persistir sus datos. Bajo este diseño, esa situación detiene la hoja afectada y exige una ampliación explícita del contrato de `AgentTrujillo` o un contrato aprobado distinto, documentado por el repositorio. No se resolverá mediante endpoints inventados, consultas directas ni mocks.

El segundo riesgo es el ledger inconsistente: `ROADMAP.md` declara módulos y hojas completadas mientras las hojas atómicas y el código contienen estados pendientes o simulados. Antes de despachar implementaciones, el root agent debe reconciliar estados y conservar evidencia fresca; una línea histórica del roadmap no basta como prueba.
