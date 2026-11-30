# Programa de implementación de Creciendo

Cada fase entrega software verificable y no comienza si su dependencia clínica/backend no está disponible. Los detalles ejecutables de cada fase se escriben en un plan separado antes de tocar código.

## Fase M0 — Fundación móvil

Entregables:

- estructura `src/app`, `screens`, `modules`, `ui` y `lib`;
- Tamagui 2 validado con Expo 57 en iOS, Android y web;
- configuración pública validada y sin secretos;
- Supabase Auth, rutas protegidas y limpieza de sesión;
- cliente HTTP/NDJSON con errores tipados, reanudación y fixtures;
- testing, lint, typecheck y development builds.

Gate: login/logout probado, ningún dato persiste entre tutores y el starter compila en ambas plataformas móviles.

## Fase M1 — Espacios y niños

Entregables:

- onboarding y consentimientos;
- lista/creación de espacio de cuidado y niños;
- selector de niño siempre visible;
- contexto firmado del backend;
- dashboard inicial y cache separado.

Gate: pruebas E2E cambian repetidamente entre hermanos sin mezclar requests, cache, Realtime o pantallas.

## Fase M2 — Antropometría

Entregables:

- formulario con unidades y confirmación;
- historial y gráficos interactivos;
- edad cronológica/corregida;
- percentiles/Z-scores con versión y fuentes;
- exportación de resumen.

Dependencia: motor de crecimiento backend aprobado. Gate: fixtures OMS/CDC coinciden y accesibilidad del gráfico está validada.

## Fase M3 — Vacunación

Entregables:

- estado PAI Colombia y ACIP/CDC separado;
- registro de dosis con confirmación;
- captura privada de carnet y borrador OCR;
- semáforo accesible;
- carnet PDF no oficial.

Dependencia: paquetes vacunales aprobados. Gate: cambios de país no mezclan reglas ni borran administraciones.

## Fase M4 — Medicación y adherencia

Entregables:

- transcripción confirmada de plan existente;
- validación de dosis declarada;
- recordatorios locales discretos;
- registro de toma y sincronización idempotente;
- gestión de zona horaria y suspensión.

Dependencia: formulario farmacológico aprobado. Gate: pruebas de unidades, peso obsoleto, DST, logout y revocación eliminan recordatorios incorrectos.

## Fase M5 — Desarrollo y nutrición

Entregables:

- diario y observaciones por dominio;
- adjuntos privados;
- educación de hitos sin resultado diagnóstico;
- orientación nutricional y recetas con filtros de edad/alergias.

Gate: ningún copy presenta EAD-3 como autodiagnóstico y los escenarios fuera de alcance se abstienen.

## Fase M6 — Chat y Generative UI

Entregables:

- creación, historial, búsqueda, paginación, pin, archivo, nombre y eliminación;
- streaming reanudable y persistencia;
- adjuntos privados;
- registro de widgets y confirmaciones;
- orientación persistente y recomendación urgente sin acciones.

Dependencia: Eve, tools y evals backend. Gate: red flags no esperan al LLM, reintentos no duplican efectos y el chat nunca cruza niño.

## Fase M7 — Comercio

Entregables:

- catálogo Free/Premium;
- Apple In-App Purchase y Google Play Billing;
- acceso web Stripe reflejado por entitlements;
- restaurar compras y gestionar estados pendientes;
- enforcement visual coherente con backend.

Gate: un entitlement se reconcilia igual desde cada proveedor y alterar el cliente no desbloquea una capacidad.

## Fase M8 — Release y deprecación

Entregables:

- observabilidad sin datos clínicos;
- accesibilidad, privacidad y rendimiento final;
- EAS development/preview/production;
- política de soporte mínimo y actualización;
- cutover desde `creciendo_mobile` y archivo del legado.

Gate: suites E2E iOS/Android, checklist clínico, privacidad, store review y rollback aprobados.

## Criterio transversal

Una fase clínica no se habilita solo porque la UI esté terminada. Requiere paquete clínico activo, contrato backend estable, fixtures compartidos, pruebas negativas de aislamiento y aprobación del Dr. Trujillo.
