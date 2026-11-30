# Cliente móvil delgado con backend clínico único

Creciendo será un cliente Expo desacoplado y `agent-trujillo` será dueño de comandos, reglas y persistencia clínica. Se rechazó escribir directamente en tablas clínicas desde cada pantalla porque duplicaría reglas y ampliaría la superficie RLS; el acceso móvil directo a Supabase queda limitado a Auth, Realtime acotado y transferencias privadas autorizadas.
