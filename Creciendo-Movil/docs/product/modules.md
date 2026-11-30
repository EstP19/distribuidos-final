# Módulos funcionales de Creciendo

## Inicio y selector de niño

El dashboard resume el niño activo, próximas acciones y tendencias sin formular conclusiones diagnósticas. El selector permanece visible y cambiarlo cancela cargas, streams y formularios del niño anterior.

El onboarding captura país de cuidado, zona horaria, fecha de nacimiento, sexo de referencia para curvas, edad gestacional al nacer cuando aplica, alergias declaradas y consentimientos. Los datos sensibles se explican antes de guardarse.

## Antropometría y crecimiento

Funciones:

- registrar peso, longitud/talla y perímetro cefálico con fecha, unidad, método y procedencia;
- mostrar valor original y conversión normalizada;
- calcular edad cronológica y, en prematuros, edad corregida mediante el motor aprobado;
- presentar percentiles y Z-scores con estándar, versión y fecha visibles;
- graficar la evolución y diferenciar observaciones inválidas, pendientes y aceptadas;
- exportar un resumen para compartir voluntariamente con el pediatra.

El gráfico nunca etiqueta por sí solo “desnutrición”, “obesidad”, “microcefalia” ni otra condición. Valores extremos o cambios improbables solicitan confirmar medición y consultar al pediatra.

## Inmunización

El país del niño selecciona un paquete independiente:

- Colombia: PAI vigente aprobado a partir de publicaciones de Minsalud.
- Estados Unidos: ACIP/CDC vigente, incluyendo catch-up cuando esté aprobado.

Estados posibles: aplicada, próxima, pendiente, atrasada, no aplicable, contraindicación declarada o requiere revisión profesional. El semáforo siempre incluye texto e icono.

Las fotos de carnet son evidencia documental, no datos automáticamente confirmados. Cualquier extracción por OCR se presenta al tutor para confirmación. El carnet descargable indica procedencia y no suplanta un registro oficial.

## Medicación y adherencia

Creciendo organiza un plan ya indicado por un profesional o contenido en etiquetado aplicable. No elige medicamentos ni crea prescripciones.

Funciones:

- transcribir medicamento, concentración, cantidad por toma, vía, frecuencia, inicio, fin y zona horaria;
- exigir unidades y confirmación antes de guardar;
- contrastar una dosis declarada con un formulario pediátrico versionado cuando exista información suficiente;
- programar recordatorios locales y registrar tomada, omitida, pospuesta o no registrada;
- suspender el plan y retirar recordatorios restantes;
- mostrar cuándo el peso usado para una validación es antiguo o inexistente.

El resultado farmacológico se expresa como dentro del límite de referencia, excede el límite, datos insuficientes o requiere revisión profesional. Nunca usa la palabra “seguro” como garantía absoluta.

## Desarrollo

El diario permite fotos, notas y observaciones motoras, de lenguaje, sociales y cognitivas. Las sugerencias de hitos dependen de edad y paquete de contenido aprobado.

EAD-3 se trata como instrumento profesional de tamizaje. La app puede educar y preparar información para la consulta, pero no emitir un resultado EAD-3 autoadministrado ni diagnosticar retrasos.

## Nutrición

La orientación considera edad exacta, prematuridad, alergias e intolerancias declaradas, país y preferencias del tutor. Puede presentar alimentación complementaria tradicional o BLW, menús e ideas de recetas.

Toda sugerencia incluye seguridad contra atragantamiento, texturas apropiadas y alimentos que requieren restricción por edad. Alergias, dificultad para alimentarse, pérdida de peso u otras condiciones fuera de alcance provocan abstención y recomendación pediátrica.

## Chat pediátrico

Casos rescatados de `creciendo_mobile`:

- autenticación y selector de niño;
- creación de conversación con el primer mensaje;
- historial con búsqueda y paginación;
- fijar, archivar, renombrar y eliminar conversaciones;
- adjuntar imágenes privadas;
- streaming y persistencia;
- widgets generativos confirmables.

El chat siempre muestra que ofrece orientación y recomienda consultar al pediatra. No diagnostica ni prescribe. En una red flag interrumpe el flujo normal y presenta solo la recomendación de urgencias.

## Suscripciones

- Free: capacidades esenciales y límites explícitos de uso del agente.
- Premium: análisis avanzados aprobados, mayor uso del agente y seguimiento multi-niño según configuración comercial.
- iOS: In-App Purchase.
- Android: Google Play Billing.
- Web: Stripe y Customer Portal.

La app consulta entitlements del backend; nunca desbloquea una función basándose únicamente en un recibo local o una Vercel Flag.
