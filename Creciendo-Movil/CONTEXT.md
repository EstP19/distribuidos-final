# Creciendo Mobile

Lenguaje canónico de la experiencia para tutores. Las palabras describen conceptos del producto y no estructuras de implementación.

## Personas y alcance

**Tutor**:
Adulto autenticado con permiso explícito para consultar o registrar información de uno o más niños.
_Evitar_: Padre, usuario final, paciente

**Niño**:
Persona menor de edad cuyo crecimiento y cuidado se acompañan en Creciendo, desde el nacimiento hasta la adolescencia.
_Evitar_: Paciente, perfil infantil, dependiente

**Niño activo**:
Niño seleccionado explícitamente para una interacción; todo contenido, conversación y acción se limita a él hasta que el tutor cambie la selección.
_Evitar_: Paciente actual, contexto global

**Espacio de cuidado**:
Contenedor aislado que reúne niños, tutores, permisos y suscripción. Es la unidad de separación entre familias o grupos de cuidado.
_Evitar_: Tenant, cuenta familiar, organización

## Salud y seguimiento

**Observación del tutor**:
Dato o acontecimiento comunicado por un tutor que conserva su procedencia y no equivale a una conclusión clínica.
_Evitar_: Diagnóstico, hallazgo confirmado

**Medición antropométrica**:
Registro fechado de peso, longitud o talla, o perímetro cefálico con unidad, método y procedencia conocidos.
_Evitar_: Signo vital, medida actual

**Evaluación de crecimiento**:
Resultado reproducible calculado por un motor clínico versionado a partir de mediciones, edad, sexo de referencia y, cuando aplica, edad corregida.
_Evitar_: Diagnóstico nutricional

**Recomendación preventiva**:
Orientación no urgente para conversar o hacer seguimiento con un pediatra.
_Evitar_: Remisión, orden médica

**Recomendación de urgencias**:
Mensaje directo que indica acudir inmediatamente a urgencias cuando una regla determinista detecta una red flag. No crea alertas, casos, notificaciones ni contacto automático.
_Evitar_: Alerta urgente, alarma, remisión automática

**Plan de medicación**:
Transcripción confirmada de una indicación profesional o del etiquetado aplicable que permite organizar recordatorios y adherencia; no es una prescripción creada por la aplicación.
_Evitar_: Receta, recomendación de dosis

**Observación de desarrollo**:
Registro del tutor sobre un comportamiento o hito. No es una evaluación diagnóstica ni reemplaza una escala aplicada por un profesional.
_Evitar_: Resultado EAD-3, retraso confirmado

## Conversación

**Orientación pediátrica**:
Información educativa y contextualizada que Agent Trujillo ofrece dentro de capacidades básicas aprobadas, siempre con límites y recomendación de consulta profesional.
_Evitar_: Consulta médica, diagnóstico, tratamiento

**Widget generativo**:
Representación móvil permitida y validada que muestra una respuesta estructurada del backend; nunca es código ejecutable enviado por el modelo.
_Evitar_: Componente remoto, UI arbitraria

**Abstención**:
Respuesta explícita mediante la cual el agente reconoce que no puede resolver una solicitud de manera segura y recomienda consultar al pediatra.
_Evitar_: Error del agente, respuesta vacía

## Acceso comercial

**Entitlement**:
Derecho vigente a una capacidad Free o Premium, independientemente de si se originó en Apple, Google, Stripe o una asignación administrativa.
_Evitar_: Suscripción de Stripe, bandera Premium
