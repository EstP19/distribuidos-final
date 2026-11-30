# Controles: corrección del guardado después de activar RLS

Fecha: 2026-11-03. Estado: Android 15 instalado con sesión conservada y guardado de Controles verificado; iOS 15 disponible en TestFlight QA. Auditoría RLS ampliada por petición del usuario.

## Causa comprobada

El catálogo de CreciendoApp confirma RLS y FORCE RLS activos en development_observations, una política de lectura limitada por has_child_permission y el bloqueo restrictivo de cuentas pendientes. La función record_development_observation existe, es SECURITY DEFINER con search_path fijo y permite ejecución al rol autenticado tras comprobar permiso record.

La ruta de Controles todavía insertaba directamente en development_observations. Antes intentaba insertar medidas directamente en anthropometric_measurements y descartaba su error. El recorded_by podía usar como respaldo el creador del niño aunque no fuese el actor actual. Esto no es una interrupción de internet ni se corrige abriendo INSERT o desactivando RLS.

## Cambio

CheckupWriter usa la RPC existente, con confirmación del formulario, digests SHA-256 y clave aleatoria estable. El servidor deriva recorded_by. La procedencia indica un registro del tutor; el nombre del profesional sigue siendo información declarada, no una autenticación profesional.

El control se confirma antes de sus medidas opcionales. Estas usan growthStore.addMeasurement, el mismo contrato autorizado de Crecer, sin calcular unidades clínicas o evaluaciones en esta ruta. Son comandos separados: si falla una medida después del control, la app explica el guardado parcial y permite completar con los mismos datos. El reintento vuelve a verificar permisos en la RPC, conserva claves y no repite medidas ya confirmadas. No se anuncia una transacción atómica entre todos los comandos ni recuperación de la clave después de cerrar/reiniciar la app.

El alcance y la fecha confirmados se copian antes de esperar operaciones asíncronas. Cambio de niño/cuenta o cierre de sesión impide seguir escribiendo. No hay fallback de permisos, escrituras directas ni impresión de errores con contenido clínico.

Se alineó además la descripción de eliminación del perfil con el contrato por etapas que el usuario ya autorizó. El IPA 14 contiene el aviso viejo de INSERT y la promesa de recuperación de 30 días; ambas ausencias y el nuevo marcador de confirmación son puertas del verificador de archivos 15.

## Pruebas

- Reproducción en la ruta anterior: dos regresiones fallan por el mismo rechazo RLS de la captura. Restauración exacta de la ruta corregida después del ensayo.
- Pruebas finales del escritor/ruta: 12 pasan. Incluyen recibo inválido, error de red, confirmación inmutable, permiso revocado, reintento parcial y cambio de niño/cuenta.
- Pruebas de Controles, Crecer y eliminación: 5 suites / 31 pruebas pasaron; la regresión de Controles volvió a pasar sobre el snapshot enviado a compilación.
- Suite completa: 291 suites / 975 pruebas pasaron antes del último caso adicional de inmutabilidad y del ajuste del texto de eliminación. Esos cambios finales se verificaron con las suites afectadas; no se atribuye el caso nuevo a aquel recuento completo.
- TypeScript sin errores. Lint sin errores. La comprobación final de los cuatro archivos de Controles conserva dos avisos de dependencias de hooks en la ruta: careSpaceId sobra en el cálculo de edad y falta en loadAllData; no se presentan como corregidos ni como cero avisos. Hay además avisos heredados de pruebas de perfil. Puertas native-only, thin routes y scope pasan.
- PostgreSQL local 17, contenedor de pruebas con etiqueta comprobada y network=none: se reprodujo el INSERT bloqueado, luego la RPC creó y reprodujo el mismo control. Actor derivado, conflicto de payload, otro niño del mismo espacio, usuario solo lectura, cuenta pendiente y anónimo se comprueban; todo termina con rollback verificado.

## Producción y entrega

La corrección local y las comprobaciones de catálogo no modificaron políticas, grants, funciones ni migraciones de producción. Posteriormente se guardó un único control sintético mediante la app, autorizado por el usuario y descrito abajo. No se borró ninguna cuenta.

EAS producción, firmas existentes con freeze-credentials:
- Android 15: 05db5180-d7a9-441f-83fd-9947c26cfc47.
- iOS 15: 0fd401e1-a657-4b06-a981-cbffc72ec315.

El Android fue reconocido por USB con autorización y versión 14. Instalar con conservación de datos solo después de verificar el APK 15. TestFlight se limita al grupo Creciendo QA existente; no invitar personas ni reenviar a revisión pública antes de la evidencia física y el video pendiente de Apple.

Las modificaciones anteriores del usuario siguen intactas. El snapshot de ejecución 15 queda en .expo/registration-release/checkups-15-source-receipt.json. Los estados y archivos nativos se añadirán a la evidencia cuando terminen.

### Recibo de entrega iOS 15

El IPA de producción terminó y pasó todas las puertas del verificador: identidad 1.0.0 (15), firma y perfil presentes, endpoint de producción, logo autorizado, onboarding, borrado por etapas y nuevo escritor de Controles. SHA-256: 77872f2b660876b4d7f654d09b6f334e9dd9542aa35717cc1e2593777f605f34; 34.954.500 bytes.

La entrega en cola de EAS se canceló antes de empezar la carga para usar la API oficial de Apple. Los siete bloques almacenados fueron cotejados con los bytes locales. Apple confirma carga COMPLETE sin errores ni avisos y build VALID. La versión 15 se asignó al grupo existente Creciendo QA, conservando todas las compilaciones anteriores; internalBuildState=IN_BETA_TESTING. Recibo: ../release-artifacts/apple-15-direct-upload.json, relativo a la raíz móvil. No hubo reenvío a revisión pública. La prueba física del iPhone 15 se solicitó y sigue pendiente.

Android 15 sigue IN_QUEUE con prioridad NORMAL. El dispositivo USB está autorizado y conserva 1.0.0 (14); todavía no se instaló ni se probó la corrección en ese teléfono. Las ocho huellas del snapshot de código siguen coincidiendo con las enviadas a EAS. No se atribuye a la versión 14 el arreglo de la 15.

### Entrega Android y guardado físico comprobado

El estado de cola anterior es histórico. EAS terminó Android 15 el 3 de noviembre a las 17:32:36 UTC. El AAB de 93.295.809 bytes pasó las puertas de archivo, paquete com.creciendo.app, build 15, producción sin túnel, logo, onboarding, borrado, escritor de Controles y alineación de las 64 bibliotecas nativas de 64 bits. SHA-256: f65cbd65ff4496e28a27184b2c5d92d31875720e43d44211654997b705a1de59.

Se derivó un APK universal con la misma clave QA que firmaba la instalación 14. El primer intento en sandbox no pudo mover el archivo temporal del firmador; el reintento con acceso al host terminó correctamente. APK: 136.083.232 bytes; SHA-256 a78c405d94e89bf32987d87b3634b94ca07cbfac64dc45a82a06f7e43b68caac. install -r terminó con Success; dumpsys confirma versión 15. No se desinstaló, borraron datos ni cerró sesión.

Con el teléfono sin interacción concurrente, se seleccionó de forma única el perfil sintético conocido y se guardó el control marcado QACheckup15Nov03, sin medidas inventadas. La lista pasó de cuatro a cinco elementos; el marcador aparece sin aviso RLS ni error de guardado. Persistió al ir a Inicio y volver a Controles, y también tras force-stop/launch y nueva entrada a Controles. La sesión se conserva. No se eliminó el registro para limpiar la prueba.

### Auditoría ampliada de RLS

La revisión estática inventarió 76 puntos de acceso Supabase/RPC/REST. El catálogo remoto se consultó solo en lectura: 72 de 72 tablas públicas tienen RLS activo. Esto no demuestra por sí solo que sus políticas sean correctas.

Hallazgos confirmados:

1. **Crítico: concesión de acceso sin autorización.** Las políticas INSERT de care_space_members y child_access tienen WITH CHECK true y existen privilegios efectivos de inserción autenticada. Los triggers revisan cuentas pendientes y versiones, pero no autorizan al concedente. Al reproducir esas políticas en PostgreSQL 17 aislado, un usuario sintético inicialmente sin acceso pudo añadirse como miembro y concederse lectura del niño de otra cuenta sintética. Se verificó rollback; no se intentó acceso cruzado en producción. También children_insert y care_spaces_insert tienen WITH CHECK true.
2. **Vacunas: dos caminos de guardado incompatibles con RLS.** La pestaña vaccines.tsx y ImmunizationStore.recordDose insertan directamente en vaccine_administrations, cuya única política permisiva es SELECT. La pestaña muestra el rechazo de la captura. El store alternativo actualiza memoria/cache antes y no comprueba response.ok, pudiendo anunciar éxito sin persistencia. Existe record_confirmed_vaccine_administration y el flujo backend de borrador/confirmación; la UI todavía no los consume en esos caminos.
3. **Perfil del niño: guardado aparente.** updateChildProfileInSupabase hace PATCH directo a children (sin política UPDATE) y POST/PATCH a development_observations (solo SELECT), ignora respuestas HTTP y actualiza caché antes de devolver éxito. Alergias/antecedentes/tipo de sangre también usan dominios fuera del CHECK del esquema. La RPC de medidas al nacer constituye un camino distinto y no debe confundirse con estas escrituras fallidas.
4. **Eliminar perfil del niño: confirmación falsa y posible limpieza parcial.** La cascada desde el móvil intenta DELETE directo en varias tablas sin política DELETE. UPDATE/DELETE filtrados por RLS pueden devolver éxito HTTP con cero filas afectadas. La ruta de perfil además ignora el booleano devuelto y anuncia eliminación. No se probó borrando un niño existente. Esto es distinto del borrado de cuenta por etapas probado previamente.
5. **Hitos: confirmación solo local.** Inicio marca/cachéa el hito antes de upsert/delete directo en development_observations, sin comprobar el error del resultado. Esas operaciones carecen de política permisiva y domain=milestone tampoco satisface el CHECK del esquema. Los hitos personalizados solo se guardan localmente.
6. **Alta de perfil de tutor:** ensureGuardianProfileInSupabase intenta POST/upsert sin política INSERT y descarta el resultado. El trigger de creación Auth ya crea ese perfil; no se atribuye por ello un bloqueo de login demostrado.

Crecer en Android 15 pasa de loading a connectionFailure=true, no permanece necesariamente cargando para siempre. Desde el host, con una sesión diagnóstica separada de la misma cuenta demo: contexto 200, historial 200 y resumen 200/ready. El perfil sintético seleccionado tiene cero mediciones tanto en REST autenticado con RLS como en el backend. DNS del dominio resuelve en Android; eso no prueba conectividad HTTPS de la app. No hay evidencia suficiente para atribuir el fallo de Crecer a RLS; la causa de transporte en el dispositivo sigue pendiente. La sesión diagnóstica se cerró con logout scope=local (204), sin cerrar la del teléfono.

La propuesta ../release-artifacts/proposed-20261103180000-deny-direct-identity-writes.sql retira las cuatro políticas INSERT abiertas y revoca DML directo de esas cuatro tablas a PUBLIC/anon/authenticated. Mantiene RLS, SELECT, guards y comandos SECURITY DEFINER. Se ensayó localmente con rollback: denegación de autoasignación/acceso ajeno, lectura y Controles legítimos, onboarding autenticado, hermanos, medidas al nacer y reintentos pasan. No se aplicó en Supabase; se solicitó autorización expresa por el contrato remoto del repositorio.

### Activación autorizada de la reparación

El usuario aprobó expresamente la reparación de aislamiento. La migración canónica 20261103180000_deny_direct_identity_writes.sql se aplicó a CreciendoApp el 3 de noviembre a las 17:56:23 UTC, tras ensayo remoto con rollback. SHA-256 cc9d3d5bb88e243e3a3f4556dcbe8aa2cd3f3b3399db6efa606b45f6fefc0a4d. El cierre quedó registrado en supabase_migrations.schema_migrations. Las cuatro políticas abiertas y los 24 privilegios DML efectivos de anon/authenticated sobre las cuatro tablas quedan en cero. RLS y las 72 denegaciones de cuentas pendientes permanecen; el digest del conjunto completo de políticas SELECT no cambió. Se comprobaron las condiciones dentro de la transacción antes de commit y otra vez después.

La migración canónica, su nueva regresión SQL de aislamiento y las cuatro suites existentes de lifecycle pasan en el PostgreSQL local aislado. La cuenta demo mantiene login, lectura del niño y contexto/historial/resumen del backend con respuesta 200 después del cambio; se cerró solo la sesión diagnóstica. No se borraron ni modificaron registros de pacientes mediante la migración. La variable pública del backend en EAS production apunta al dominio esperado; el error de conexión de Crecer en el Android todavía requiere diagnóstico de transporte. Los fallos móviles enumerados de Vacunas, perfil e hitos continúan pendientes; aplicar esta reparación de seguridad no los convierte en guardados válidos.

Recibos adicionales en ../release-artifacts: identity-rls-fix-preview.json, identity-rls-fix-apply.json, identity-rls-canonical-tests.json. Las referencias anteriores a propuesta pendiente corresponden al momento anterior a esta autorización y activación.

Evidencia sin datos personales en ../release-artifacts: mobile-rls-audit-2026-11-03.json, mobile-rls-access-local-proof.json, mobile-rls-access-local-fix-proof.json y growth-15-diagnostic.json. Las pruebas de explotación y de propuesta se limitaron al contenedor propio con network=none.
