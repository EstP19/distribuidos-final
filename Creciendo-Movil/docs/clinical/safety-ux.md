# Contrato de experiencia y seguridad clínica

## Uso previsto

Creciendo acompaña a tutores con educación, organización y seguimiento básico. No es un dispositivo diagnóstico, no sustituye una consulta, no prescribe y no monitoriza emergencias. El Dr. Trujillo aprueba reglas y contenidos por versión, pero no revisa conversaciones ni recibe casos generados por la app.

## Modos de respuesta

### Orientación normal

- Responde solo dentro de capacidades aprobadas.
- Distingue hechos registrados, inferencias educativas y datos faltantes.
- Presenta fuentes y vigencia cuando usa un paquete clínico.
- Mantiene visible la recomendación de consultar al pediatra.

### Abstención

Se utiliza cuando faltan datos esenciales, no existe regla aprobada, el pedido implica diagnóstico/prescripción, existe conflicto entre fuentes o falla un proveedor necesario. La interfaz explica el límite en lenguaje sencillo y recomienda consultar al pediatra.

### Recomendación de urgencias

- Una regla determinista la activa antes de la generación normal del modelo.
- El contenido es breve, directo y aprobado por país.
- Indica acudir inmediatamente a urgencias.
- No ofrece agendar con el Dr. Trujillo ni esperar una respuesta.
- No contiene botones, teléfonos, mapas, alarmas o contacto automático.
- No programa notificaciones ni crea una bandeja para profesionales.
- El backend puede conservar un evento técnico auditado sin convertirlo en un caso asistencial.

## Presentación permanente

La recomendación de seguimiento pediátrico se muestra como información persistente y no se repite de forma alarmista en cada párrafo. La recomendación de urgencias usa una presentación visual inequívoca y no comparte el mismo estilo que una advertencia preventiva.

## Medicación

- La interfaz pide concentración y unidades de manera separada.
- Un plan debe mostrar su procedencia: indicado por profesional, etiqueta o declaración del tutor.
- El tutor confirma la transcripción completa antes de activar recordatorios.
- La validación de límites nunca se presenta como prescripción o autorización para administrar.
- Datos insuficientes bloquean el cálculo y recomiendan consulta profesional.
- El peso muestra fecha, unidad y antigüedad.

## Desarrollo y crecimiento

- Percentiles y Z-scores se acompañan de estándar y versión.
- Edad cronológica y corregida se muestran juntas cuando corresponde.
- Una observación de desarrollo nunca se transforma visualmente en diagnóstico.
- Los cambios relevantes invitan a conversar con pediatría sin afirmar una enfermedad.

## Imágenes y documentos

Antes de subir una imagen se explica su uso y retención. La vista previa permite cancelar. OCR o extracción del modelo produce un borrador que el tutor debe confirmar; el archivo por sí solo nunca actualiza vacunas, medicación o historia clínica.

## Accesibilidad y comprensión

- Lenguaje claro en español colombiano y variante inglesa para EE. UU.
- Lectura compatible con tecnologías de asistencia y tamaño de texto dinámico.
- Estados expresados con texto, iconos y color.
- Cantidades y fechas se leen sin abreviaturas ambiguas.
- Confirmaciones muestran exactamente qué niño, fecha, cantidad y unidad se guardarán.

## Copies que requieren aprobación clínica

- recomendación preventiva;
- recomendación de urgencias por país;
- abstención farmacológica;
- explicación de percentiles y edad corregida;
- estados del calendario de vacunación;
- límites de nutrición y atragantamiento;
- explicación de EAD-3 y desarrollo.

Cada copy aprobado conserva versión, responsable, fuente, vigencia y hash del artefacto publicado.
