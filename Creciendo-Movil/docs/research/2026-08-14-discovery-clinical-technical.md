# Descubrimiento clínico y técnico del ecosistema Creciendo

**Fecha:** 2026-08-14

**Estado:** investigación preliminar para diseño; no autoriza implementación clínica ni despliegue
**Repositorios auditados:** `creciendo`, `agent-trujillo`, `doc-trujillo`, `creciendo_mobile`

## Propósito

Este documento fija hechos verificables antes de diseñar o implementar la nueva plataforma. Separa el estado real del legado, las restricciones del stack y las obligaciones clínicas que no deben delegarse a un modelo generativo.

No se inspeccionaron nombres, historias, mensajes ni otros datos de pacientes. La auditoría de la instancia remota de Supabase no pudo completarse porque el host configurado en `doc-trujillo/.env` no resuelve por DNS. Los secretos no se copiaron ni se imprimieron.

## Estado de los repositorios

### `creciendo`

- Es un starter limpio de Expo SDK 57 (`expo ~57.0.8`, React Native `0.86.0`, React `19.2.3`) con Expo Router y `@expo/ui`.
- Expo SDK 57 usa React Native 0.86 y Node 22.13 o superior. Desde SDK 55 la New Architecture es obligatoria; no existe un modo legado que debamos configurar. Fuentes: [referencia de Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/) y [New Architecture de Expo](https://docs.expo.dev/guides/new-architecture/).
- Todavía no contiene dominio pediátrico, autenticación, persistencia, pagos ni pruebas.

### `agent-trujillo`

- Es un starter mínimo de Eve `0.27.1` con AI SDK 7 y Node 24.
- El agente solo declara `anthropic/claude-sonnet-5`; no implementa el routing Gemini/OpenRouter solicitado, instrucciones clínicas, tools, evals ni persistencia.
- El canal mantiene `placeholderAuth()`. Eve indica que este placeholder falla cerrado en producción, pero debe reemplazarse por autenticación real y la identidad/tenant debe derivarse del token verificado, nunca de argumentos del modelo o del cuerpo. Fuente local versionada: `node_modules/eve/docs/concepts/security-model.md` y `node_modules/eve/docs/patterns/multi-tenant-auth.md`.
- Las 16 migraciones copiadas a este repositorio son byte por byte las que están en `HEAD` de `doc-trujillo`.

### `doc-trujillo`

- Conserva lógica útil para perfiles, pacientes, historias SOAP/tradicionales, signos vitales, documentos RAG, embeddings, chat, auditoría, suscripciones manuales y Storage.
- Las 16 migraciones aparecen eliminadas en el working tree del usuario. No se restauraron; se auditaron desde Git y desde la copia idéntica en `agent-trujillo`.
- El pipeline RAG se ejecuta como promesa desprendida de una Server Action. No es durable: una terminación o redeploy puede dejar historias sin vectorizar o documentos atascados.
- El enlace público de historia clínica guarda un token sin expiración dentro de `clinical_records.extra_data` y consulta con `service_role`; no hay revocación estructurada, propósito, receptor, caducidad ni registro específico de acceso.

### `creciendo_mobile`

- Es Expo 54 y debe considerarse fuente de casos de uso, no base de la nueva app.
- Casos de uso rescatables: autenticación de tutor, selección de hijo activo, conversación que se crea con el primer mensaje, historial paginado, renombrar/anclar/archivar/eliminar chats, adjuntar imagen, persistencia de mensajes y limpieza de estado al cerrar sesión.
- Antropometría, vacunas, desarrollo, medicación, notificaciones y blog están ausentes o son placeholders.
- El chat no hace streaming; espera la respuesta completa de una Edge Function. El reintento no es idempotente aunque el contrato incluye `message_id`.

## Hallazgos críticos de base de datos

### La cadena de migraciones no es reproducible

- `000_full_schema.sql` elimina tablas y funciones antes de recrear todo el esquema. No es una migración segura para una instancia con datos.
- La misma carpeta incluye luego migraciones incrementales que vuelven a crear esas tablas. Aplicar la carpeta en orden produciría conflictos.
- Hay prefijos de versión repetidos (`003`, `004`, `005`, `006`) y dependencias fuera de orden: migraciones `004`/`005` alteran `subscriptions`, pero la tabla incremental se crea en `007`.
- La base nueva necesita una línea base no destructiva obtenida desde el esquema remoto real, seguida exclusivamente por migraciones forward-only. Nunca se debe ejecutar `000_full_schema.sql` contra producción.

### El modelo actual no soporta el producto pedido

- `children.parent_id` solo permite un tutor por niño. No representa múltiples tutores, custodias, invitaciones, permisos ni profesionales asignados.
- No existen `tenant_id`/organización, país del niño, zona horaria, idioma, edad gestacional al nacer, fecha estimada de parto, alergias, intolerancias, diagnósticos normalizados, medicamentos, dosis, adherencia, vacunas, reglas vacunales, hitos ni consentimiento.
- `children.weight_kg` y `height_cm` duplican el último dato, mientras `vital_signs` contiene la serie. El trigger acepta mediciones antiguas o inconsistentes y puede sobrescribir el “último” valor.
- `vital_signs.child_id` y `clinical_record_id` pueden apuntar a niños diferentes porque no existe una restricción relacional compuesta.

### Riesgos de autorización

- `handle_new_user()` confía en `raw_user_meta_data.role`. Un registro controlado por el cliente podría solicitar `admin`; los roles privilegiados no deben derivarse de metadata editable por el usuario.
- `search_child_embeddings()` es `SECURITY DEFINER`, recibe cualquier `p_child_id` y no valida al tutor, membresía o tenant dentro de la función. Las funciones de Postgres son ejecutables por `PUBLIC` por defecto si no se revocan privilegios. Supabase recomienda `security invoker` por defecto, colocar helpers `SECURITY DEFINER` fuera de esquemas expuestos y restringir `EXECUTE`. Fuentes: [Database Functions](https://supabase.com/docs/guides/database/functions), [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) y [Securing your API](https://supabase.com/docs/guides/api/securing-your-api).
- `search_rag_embeddings()` tiene el mismo patrón de privilegios. Además, `rag_embeddings` permite lectura a cualquier usuario autenticado.
- La política de `chat_conversations` comprueba `user_id`, pero no obliga a que `child_id` pertenezca a ese usuario. El agente legado corrige esto en la Edge Function, pero la base debe garantizarlo igualmente.
- Falta una matriz explícita de grants para `anon`, `authenticated`, backend del agente y operaciones administrativas.

## Hallazgos críticos del agente legado

- La Edge Function valida que el hijo y la conversación pertenecen al tutor antes de usar `service_role`; ese chequeo es rescatable, pero queda duplicado en código y no constituye defensa en profundidad.
- Descarga una `image_url` suministrada por el cliente sin allowlist de host, límite de bytes o validación real del contenido. Esto abre riesgo de SSRF, consumo de memoria y procesamiento de archivos no confiables.
- Las imágenes se suben y se convierten en URL pública. Las imágenes clínicas deben permanecer en buckets privados y entregarse con URLs firmadas breves al proceso autorizado.
- Inserta el mensaje del usuario antes de generar, pero no impone unicidad por `message_id`; un retry puede duplicar mensajes y ejecuciones.
- No hay streaming, cancelación, timeout global, circuit breaker, clasificación de fallos ni fallback real.
- No existen tools deterministas. Antropometría, vacunación, dosis, triage y sincronización son texto libre del modelo.
- La “seguridad” depende de un único prompt. No existe un clasificador/regla pre-modelo que interrumpa el flujo ante signos de alarma.
- Datos recuperados, notas del niño y conversación se interpolan como texto sin etiquetar claramente como datos no confiables; hay riesgo de prompt injection desde documentos o memoria.
- No hay evals clínicos, de aislamiento entre niños, de tool calling, de abstención, de red flags o de regresión por modelo.

Eve advierte que en salud se requieren aprobaciones u otras salvaguardas para acciones reguladas o con impacto en seguridad, y que no se debe confiar solo en el comportamiento del modelo. Sus tools se reejecutan si un paso se interrumpe, por lo que los efectos deben ser idempotentes; los outputs deben minimizar y redactar datos personales. Fuentes locales versionadas: `node_modules/eve/docs/README.md`, `node_modules/eve/docs/responsible-use.md`, `node_modules/eve/docs/tools/overview.mdx` y `node_modules/eve/docs/tools/human-in-the-loop.md`.

## Base clínica que debe convertirse en reglas y datos versionados

### Antropometría

- La OMS publica estándares de 0 a 5 años para longitud/talla, peso, peso para longitud/talla, IMC y perímetro cefálico, con tablas de Z-score y percentiles. El cálculo debe usar los datasets oficiales y pruebas de oro; el LLM no calcula percentiles. Fuentes: [WHO Child Growth Standards](https://www.who.int/tools/child-growth-standards/standards/p), [length/height-for-age](https://www.who.int/tools/child-growth-standards/standards/length-height-for-age) y [weight-for-age](https://www.who.int/tools/child-growth-standards/standards/weight-for-age).
- La edad corregida es `edad cronológica - semanas de prematuridad`, considerando término a las 40 semanas. Fuente: [WHO recommendations for care of the preterm or low-birth-weight infant](https://www.who.int/publications/i/item/9789240058262).
- Para prematuros no basta con desplazar la curva OMS desde el nacimiento. La literatura AAP describe curvas prematuras hasta aproximadamente 50 semanas postmenstruales y luego OMS con edad corregida hasta 24 meses; también existen estándares INTERGROWTH-21st hasta 64 semanas postmenstruales. La selección final requiere aprobación del director clínico y debe quedar identificada por versión. Fuentes: [AAP Preterm Infant Growth Tools](https://www.aap.org/en/patient-care/newborn-infant-and-early-childhood-nutrition/newborn-and-infant-nutrition-assessment-tools/preterm-infant-growth-tools/) y [Monitoring the Postnatal Growth of Preterm Infants](https://publications.aap.org/pediatrics/article/141/2/e20172467/38069/Monitoring-the-Postnatal-Growth-of-Preterm-Infants).
- La app debe conservar valor, unidad original, método de medición, posición (recumbente/de pie), dispositivo/fuente, fecha efectiva, quién registró y versión del algoritmo; los Z-scores derivados son recalculables.

### Vacunación

- Un esquema no es una lista fija por edad. Debe modelar dosis rutinarias, intervalos mínimos, catch-up, límites de edad, indicaciones por riesgo, contraindicaciones/precauciones, campañas y vigencia temporal.
- CDC indica que la evaluación exige consultar tabla por edad, catch-up, condiciones médicas, notas, apéndice y addenda. Las recomendaciones cambian y la página oficial puede estar en revisión. Fuentes: [CDC Child and Adolescent Immunization Schedule](https://www.cdc.gov/vaccines/hcp/imz-schedules/child-adolescent.html), [schedule notes](https://www.cdc.gov/vaccines/hcp/imz-schedules/child-adolescent-notes.html) y [ACIP recommendations](https://www.cdc.gov/acip/vaccine-recommendations/index.html).
- Colombia sigue ampliando PAI en 2026, incluyendo cambios para prematuros y nuevas tecnologías. Por tanto, cada regla necesita `jurisdiction`, `authority`, `source_url`, `effective_from`, `effective_to`, versión y estado de aprobación clínica. Fuente: [comunicado oficial PAI 2026](https://www.minsalud.gov.co/Comunicaciones/noticias/2026/Paginas/gobierno-garantiza-vacunas-2026-y-continuidad-2027.aspx).
- El motor puede informar “esperada”, “próxima”, “atrasada” o “requiere revisión”, pero no debe declarar una dosis aplicable cuando faltan producto, fecha, lote, país o condición clínica relevante.

### Desarrollo

- EAD-3 es una herramienta de tamizaje clínico para profesionales de medicina/enfermería y especialistas, con cálculo exacto de edad y entrenamiento recomendado. No debe convertirse en autodiagnóstico para padres. Fuentes: [manual EAD-3 de Minsalud](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VS/PP/ENT/Escala-abreviada-de-desarrollo-3.pdf) y [anexo de instrumentos de valoración](https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VS/PP/anexo-instrumentos-valoracion-ruta-promocion.pdf).
- La app para padres puede implementar vigilancia del desarrollo, observaciones, hitos y señales para consultar. La aplicación/puntuación formal EAD-3 debe estar separada, atribuida a profesional y auditada.

### Nutrición

- La guía OMS 2023 cubre alimentación complementaria de 6 a 23 meses y excluye necesidades específicas de prematuros, bajo peso, enfermedad grave o desnutrición aguda; esos casos deben derivarse a protocolos clínicos. Fuente: [WHO Guideline for complementary feeding](https://www.who.int/publications/b/70981).
- Las recomendaciones deben filtrar edad, prematuridad, alergias, tolerancias, cultura, país y disponibilidad. “BLW” no debe ser una preferencia global que ignore preparación segura, riesgo de asfixia o crecimiento.

### Medicación y adherencia

- RxNorm/RxNav puede normalizar conceptos y presentaciones, pero no sustituye una base de dosificación pediátrica. Fuente: [RxNorm APIs de NLM](https://lhncbc.nlm.nih.gov/RxNav/APIs/index.html).
- DailyMed ofrece etiquetas oficiales versionadas en EE. UU. e INVIMA permite verificar registros sanitarios en Colombia. Fuentes: [DailyMed drug labels](https://www.dailymed.nlm.nih.gov/dailymed/spl-resources-all-drug-labels.cfm) e [INVIMA registros sanitarios](https://www.invima.gov.co/productos-vigilados/medicamentos-y-productos-biologicos/autorizacion-de-comercializacion-registros).
- `validate_pediatric_safety_dosage` debe validar una orden o propuesta contra un formulario clínico curado: ingrediente, indicación, edad, peso efectivo y fecha, vía, concentración, dosis por toma, intervalo, máximo por toma/día, contraindicaciones y fuente/versionado. No debe escoger un medicamento ni emitir una prescripción autónoma.

### Signos de alarma

- Los signos de peligro deben evaluarse antes de RAG y generación. WHO IMCI incluye, entre otros, convulsiones, incapacidad para beber, somnolencia/inconsciencia, vómito de todo, deshidratación grave y estridor en reposo. Fuente: [WHO IMCI danger signs](https://www.who.int/publications/i/item/WHO-MCA-19.02).
- En menores de 3 meses, una temperatura de 38 °C o más se clasifica como alto riesgo en la guía NICE; la evaluación también considera coloración azul/pálida, dificultad respiratoria, respuesta, hidratación y alimentación. Fuente: [NICE Fever in under 5s](https://www.nice.org.uk/guidance/ng143/chapter/Recommendations).
- La respuesta de emergencia debe ser determinista, localizada por país, breve, visible y no quedar escondida después de texto generativo. Debe registrar qué regla se activó sin esperar al modelo.

## Privacidad, historia clínica y gobernanza de IA

- En Colombia, los datos de salud son sensibles y la ley exige medidas técnicas, humanas y administrativas para evitar acceso no autorizado; el tratamiento de datos de niños tiene protección especial. Fuente: [Ley 1581 de 2012](https://www1.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- Si el producto opera como prestador o genera historia clínica en una atención, esta es privada, obligatoria, reservada y su custodia/acceso están regulados. La retención mínima indicada por la Resolución 839 de 2017 es de 15 años desde la última atención. Fuentes: [Resolución 1995 de 1999](https://www.minsalud.gov.co/normatividad_nuevo/resoluci%C3%93n%201995%20de%201999.pdf), [Resolución 839 de 2017](https://www.minsalud.gov.co/Normatividad_Nuevo/Resolucion%20No%20839%20de%202017.pdf) y [normatividad IHCE](https://minsalud.gov.co/ihce/Paginas/Normatividad.aspx).
- En EE. UU., HIPAA depende de si la app actúa para una entidad cubierta o su business associate; COPPA puede aplicar si el servicio se dirige a menores de 13 o sabe que recopila información directamente de ellos. La primera versión debe ser de uso exclusivo por tutores adultos y no permitir cuentas infantiles. Fuentes: [HHS health app scenarios](https://www.hhs.gov/sites/default/files/ocr-health-app-developer-scenarios-2-2016.pdf) y [FTC Mobile Health Apps Interactive Tool](https://www.ftc.gov/business-guidance/resources/mobile-health-apps-interactive-tool).
- La OMS pide autonomía humana, seguridad, transparencia, responsabilidad, equidad y evaluación continua. Para modelos multimodales en salud recomienda tareas bien definidas, validación previa y auditoría posdespliegue. Fuentes: [WHO Ethics and governance of AI for health](https://www.who.int/publications-detail-redirect/9789240037403) y [WHO guidance on large multi-modal models](https://www.who.int/tokelau/news/detail-global/18-01-2024-who-releases-ai-ethics-and-governance-guidance-for-large-multi-modal-models).

## Restricciones reales del producto y del stack

### Comercio móvil

- Apple exige In-App Purchase para desbloquear funcionalidad o suscripciones digitales dentro de la app, con excepciones y enlaces externos dependientes de región/entitlement. Fuente: [App Store Review Guidelines 3.1](https://developer.apple.com/app-store/review/guidelines/).
- Google Play exige Play Billing para acceso a funcionalidad o servicios digitales en apps distribuidas por Play, salvo excepciones/programas regionales. Fuente: [Google Play Payments policy](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en).
- Stripe sigue siendo adecuado para web, facturación B2B, servicios presenciales o 1:1 elegibles y Customer Portal de suscripciones Stripe, pero no puede asumirse como el único checkout de Premium móvil. Fuente: [Stripe Customer Portal](https://docs.stripe.com/customer-management/integrate-customer-portal).
- La arquitectura de entitlements debe unificar proveedores (`apple`, `google_play`, `stripe`, `manual`) sin que un webhook individual sea la fuente de verdad completa.

### Expo 57 y UI

- Expo Router 57 ya está configurado y desde SDK 56 no se deben importar navegadores directamente desde paquetes externos `@react-navigation/*` en código de aplicación. Fuente: [Expo Router 57](https://docs.expo.dev/versions/v57.0.0/sdk/router/).
- Las notificaciones push requieren development build en Android; las locales sí pueden probarse en Expo Go. Los recordatorios farmacológicos necesitan reconciliación entre agenda del servidor, notificaciones locales y confirmaciones de adherencia; una notificación no prueba que se tomó una dosis. Fuente: [Expo Notifications 57](https://docs.expo.dev/versions/v57.0.0/sdk/notifications/).
- `@expo/ui` 57 ofrece controles universales sobre SwiftUI/Jetpack Compose, pero no cubre por sí solo un design system completo ni visualizaciones clínicas. Fuente: [Expo UI 57](https://docs.expo.dev/versions/v57.0.0/sdk/ui/).
- Gluestack v5 es mobile-first, copy/paste y compatible con Expo 50+, pero su CLI aún advierte limitaciones en Windows y el soporte web/Next.js cambió. Tamagui 2 requiere RN 0.81+, React 19 y New Architecture. La elección necesita un spike pequeño en Windows/Expo 57 antes de fijarse. Fuentes: [Gluestack v5 installation](https://v5.gluestack.io/ui/docs/home/getting-started/installation), [Gluestack CLI](https://gluestack.io/ui/docs/home/getting-started/cli) y [Tamagui installation](https://tamagui.dev/docs/intro/installation).

### Eve, streaming y jobs durables

- Eve provee sesiones durables, `continuationToken`, streaming NDJSON reconectable y eventos para tool calls, mensajes, HITL y cancelación. Fuente local versionada: `node_modules/eve/docs/concepts/sessions-runs-and-streaming.md`.
- Eve no trae memoria multi-tenant automática: la aplicación debe derivar tenant/usuario de auth verificado y aplicar ese scope dentro de cada consulta, no filtrar después. Fuente local versionada: `node_modules/eve/docs/patterns/multi-tenant-memory.md`.
- Vercel AI Gateway permite orden y fallback de proveedores/modelos; el fallback debe conservar compatibilidad de tool calling y multimodalidad. Fuentes: [AI Gateway provider options](https://vercel.com/docs/ai-gateway/models-and-providers/provider-options) y [models/providers](https://vercel.com/docs/ai-gateway/models-and-providers).
- Vercel Workflows aporta pasos durables y reintentos, pero cada efecto externo necesita idempotencia. Es apropiado para vectorización, resúmenes y reevaluaciones periódicas, no para reemplazar el camino síncrono de red flags. Fuente: [Vercel Workflows](https://vercel.com/workflows).
- Vercel Flags es beta y sirve para rollout/experimentos; no debe ser la única barrera de autorización de un plan. El backend siempre debe verificar el entitlement persistido. Fuente: [Vercel Flags](https://vercel.com/docs/flags/vercel-flags).

## Invariantes propuestos para todas las especificaciones

1. Ninguna recomendación urgente depende de que un LLM responda.
2. Ninguna tool acepta `tenant_id`, `guardian_id` o `child_id` como autoridad; el scope se deriva de sesión verificada y el niño activo se revalida contra membresías.
3. Toda lectura y escritura clínica contiene `tenant_id` y `child_id` cuando aplica, con RLS, grants y chequeo del ejecutor.
4. El modelo nunca calcula percentiles, esquemas vacunales o dosis: invoca motores deterministas versionados.
5. Toda fuente clínica tiene autoridad, jurisdicción, versión, vigencia, fecha de revisión y aprobación profesional.
6. Datos recuperados y memoria se tratan como datos no confiables, no como instrucciones.
7. Efectos de tools y workflows son idempotentes y auditables.
8. Las imágenes y PDFs clínicos son privados; el modelo recibe solo acceso efímero y mínimo.
9. Los fallbacks de modelo no pueden cambiar silenciosamente el contrato clínico; se evalúan antes de habilitarse.
10. No se publicará una función clínica sin evals de seguridad, aislamiento entre niños, abstención y regresión.
11. Una red flag solo interrumpe la respuesta normal y recomienda acudir inmediatamente a urgencias. No crea alarmas, notificaciones, casos clínicos, contactos automáticos ni opciones de agendamiento, y nunca ofrece esperar al Dr. Trujillo como alternativa a urgencias.

## Bloqueos y decisiones pendientes

1. **Decidido:** modelo híbrido supervisado. El agente acompaña y orienta a tutores, recomienda mantener contacto con un pediatra y nunca diagnostica ni prescribe. Ante gravedad detectada por reglas deterministas, su única derivación es recomendar urgencias de forma directa; no genera alarmas ni flujos operativos. La UI distinguirá una recomendación preventiva persistente de una recomendación urgente para evitar ambigüedad.
2. **Decidido:** Colombia será el mercado inicial y la configuración predeterminada, pero el soporte para EE. UU. es obligatorio desde la primera arquitectura porque el doctor atiende pacientes allí. Los paquetes clínicos, calendarios, unidades, zona horaria, textos de derivación y fuentes regulatorias se versionarán por país; PAI Colombia y ACIP/CDC coexistirán sin combinar reglas entre jurisdicciones. La activación comercial y las validaciones regulatorias de cada país podrán desplegarse de forma independiente.
3. **Parcialmente resuelto:** la CLI Supabase 2.114.0 ya está instalada en `agent-trujillo`; aún falta `supabase/config.toml`, autenticación/vinculación al proyecto correcto y confirmación del propietario. Ese repositorio es dueño del backend, la auditoría remota y las migraciones. Antes de modificar producción se contrastarán esquema real, políticas, extensiones, buckets, funciones y ledger remoto.
4. **Decidido:** el Dr. Trujillo será por ahora el único director y aprobador clínico. Su supervisión será de gobernanza, no conversación por conversación: aprobará versiones de reglas, red flags, contenidos y formulario farmacológico antes de publicarlos. El agente ejecutará de forma autónoma únicamente capacidades básicas preaprobadas, se abstendrá fuera de alcance y recomendará consulta pediátrica —inicialmente con el Dr. Trujillo— sin diagnosticar ni prescribir. No se crearán colas de casos ni contactos automáticos con el doctor.
5. **Decidido:** habrá planes Free/Premium con entitlements unificados en Supabase. Stripe es el proveedor preferido para compras web, facturación y Customer Portal; las suscripciones digitales iniciadas dentro de iOS y Android usarán App Store In-App Purchase y Google Play Billing para cumplir las reglas de distribución. Ningún proveedor de pago será la autoridad directa de acceso: sus webhooks idempotentes alimentarán un ledger de entitlements verificable por el backend.
6. **Decidido:** no se construirá un portal profesional para el primer lanzamiento. `doc-trujillo` se audita solo para rescatar conocimiento y después se archiva como proyecto deprecado. La operación queda desacoplada del doctor; la administración técnica, el versionado clínico y la auditoría vivirán en `agent-trujillo` y Supabase sin bandeja de pacientes ni revisión rutinaria de conversaciones.

## Descomposición recomendada del programa

El alcance no debe ejecutarse como una sola especificación. Los subproyectos, cada uno con diseño, plan y validación propios, son:

1. **Gobernanza clínica, uso previsto y cumplimiento.** Fuente de verdad para límites, aprobaciones y evidencia.
2. **Supabase foundation.** Inventario remoto, baseline forward-only, tenancy, guardianías, consentimiento, RLS/grants, auditoría y Storage.
3. **Motores clínicos deterministas.** Edad, prematuridad/antropometría, vacunación, medicamento y red flags con datasets/versiones/evals.
4. **Agent Trujillo en Eve.** Auth, child scope, tools, memoria, RAG, streaming, HITL, model routing, evals y observabilidad.
5. **Creciendo mobile foundation.** Design system, navegación, auth, selector de niño, cache/offline, generative UI y accesibilidad.
6. **Módulos mobile.** Antropometría, vacunas, medicación/adherencia, desarrollo, chat y documentos.
7. **Entitlements y comercio.** Apple/Google/Stripe, webhooks idempotentes, planes y feature enforcement.
8. **Migración y deprecación.** Importación verificable, dual-read/cutover si aplica, retención, archivo y runbooks.

El primer diseño debe ser el subproyecto 1, porque determina el significado legal y clínico de todos los demás.

## Decisión de arquitectura principal

Se adopta un backend clínico modular en `agent-trujillo`. Eve expone el agente como servicio desacoplado y orquesta conversación, streaming y tools; no contiene la fuente de verdad de las reglas pediátricas. En módulos independientes del mismo repositorio vivirán los casos de uso, motores deterministas, autorización, persistencia, workflows, integraciones y migraciones de Supabase. `creciendo` será un cliente Expo que consume contratos autenticados y no incluye secretos de proveedores ni lógica clínica autoritativa. Los repositorios legados quedan solo como fuentes temporales de auditoría.
