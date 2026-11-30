# Creciendo 1.0 — Especificación Técnica y Roadmap de Rediseño
**Entrega de Diseño: 77 Studio SAS • Producto Creciendo MVP 1.0 (20 Pantallas)**
**Arquitectura Tripartita: Móvil (Expo SDK 57) ⇄ Supabase REST/Auth ⇄ AgentTrujillo (Eve Runtime)**

---

## 1. Resumen Ejecutivo y Alcance

Este documento establece la arquitectura técnica, el sistema de diseño (enfocado en **Modo Oscuro** con reflejo armónico en **Modo Claro**), los contratos de persistencia con **Supabase** y la integración bidireccional con el backend clínico **AgentTrujillo** para materializar las **20 pantallas del MVP 1.0** especificadas por *77 Studio*.

### Principio Rector
* **El Móvil (Expo SDK 57)**: Presenta la interfaz ergonómica (*Thumb Zone*), gestiona el estado local reactivo y renderiza componentes nativos accesibles.
* **Supabase**: Almacén persistente de la verdad clínica de Esteban (`children`, `care_spaces`, `anthropometric_measurements`, `vaccine_administrations`, `medication_plans`, `medication_intakes`).
* **AgentTrujillo (Eve + Gemini)**: Motor de inteligencia clínica pediátrica, evaluación de percentiles OMS, alertas rojas y asistente conversacional interactivo con streaming NDJSON y widgets generativos.

---

## 2. Sistema de Diseño (Tokens Semánticos • Dark First)

Siguiendo la especificación de 77 Studio, la aplicación adopta como identidad visual prioritaria el **Modo Oscuro** (evitando negros puros `#000000` estériles y usando tintes oscuros profundos con alta legibilidad médica), adaptando el **Modo Claro** con la misma paleta cromática semántica.

### Tokens de Color

| Token | Modo Oscuro (Principal) | Modo Claro (Equivalente) | Propósito Clínico |
|---|---|---|---|
| `background.base` | `#0B0F17` (Azul medianoche profundo) | `#F8FAFC` (Slate blanquecino) | Lienzo base de la app |
| `surface.card` | `#131D2E` (Superficie elevada L1) | `#FFFFFF` (Blanco puro con sombra) | Tarjetas de métricas y listas |
| `surface.cardSecondary` | `#1E293B` (Superficie anidada L2) | `#F1F5F9` (Gris suave) | Chips, inputs y badges secundarios |
| `border.subtle` | `#1E2E48` (Borde tenue) | `#E2E8F0` (Borde sutil) | Separadores y contornos |
| `brand.primary` | `#0284C7` (Azul pediátrico vibrante) | `#0284C7` (Azul primario) | Acciones primarias y peso |
| `brand.accent` | `#10B981` (Verde esmeralda OMS) | `#059669` (Verde clínico) | Estados normales, talla y confirmación |
| `brand.purple` | `#8B5CF6` (Violeta suave) | `#7C3AED` (Violeta) | Perímetro cefálico y agente de IA |
| `brand.amber` | `#F59E0B` (Ámbar cálido) | `#D97706` (Ámbar) | Vacunas pendientes y alertas moderadas |
| `brand.rose` | `#F43F5E` (Rojo alerta pediátrica) | `#E11D48` (Rojo urgencia) | Banderas rojas y emergencias |
| `text.primary` | `#F8FAFC` (Blanco marfil) | `#0F172A` (Slate carbón) | Encabezados y valores clave |
| `text.secondary` | `#94A3B8` (Gris legible) | `#64748B` (Gris medio) | Subtítulos y metadatos |
| `text.muted` | `#64748B` (Atenuado) | `#94A3B8` (Atenuado) | Placeholders y marcas temporales |

---

## 3. Arquitectura de Integración Tripartita

```mermaid
graph TD
    subgraph MobileApp [Creciendo Móvil - Expo SDK 57]
        UI[UI 20 Pantallas - BNA UI + Dark/Light Theme]
        Stores[Stores Reactivos: Growth, Immunization, Medication, Chat]
        StreamClient[NDJSON Stream Client /creciendo/v1/sessions]
        SupaSync[Supabase REST Direct Persistence]
    end

    subgraph SupabaseDB [Supabase Cloud]
        AuthUsers[auth.users]
        ChildrenTab[public.children]
        CareSpaces[public.care_spaces]
        Anthropometry[public.anthropometric_measurements]
        Vaccines[public.vaccine_administrations]
        MedPlans[public.medication_plans]
        MedIntakes[public.medication_intakes]
    end

    subgraph AgentTrujilloEngine [Agent Trujillo Backend - Eve 0.27]
        EveRuntime[Eve Runtime & Model Policy Google Gemini]
        ChannelRouter[/creciendo/v1/sessions & /messages & /stream]
        Tools[Agent Clinical Tools: Nutrition, Growth, Vaccine, Medication]
        WHOEngine[WHO Curves & LMS Z-Score Engine]
    end

    UI --> Stores
    Stores --> SupaSync
    SupaSync --> Anthropometry
    SupaSync --> Vaccines
    SupaSync --> MedPlans
    SupaSync --> ChildrenTab
    
    Stores --> StreamClient
    StreamClient --> ChannelRouter
    ChannelRouter --> EveRuntime
    EveRuntime --> Tools
    Tools --> WHOEngine
    Tools -.-> SupabaseDB
```

---

## 4. Desglose Módulo por Módulo (Las 20 Pantallas del MVP 1.0)

### MÓDULO A: Onboarding, Autenticación y Selector de Niño (Pantallas 01 a 03)
* **Pantalla 01: Bienvenida y Onboarding Dinámico**:
  - Propósito: Presentar los pilares de Creciendo (Crecimiento, Vacunas, Nutrición, Medicamentos y Pediatra IA).
  - Estado: Modo Oscuro heroico con microanimaciones y botón de entrada unificada.
* **Pantalla 02: Autenticación por Código Seguro (OTP)**:
  - Propósito: Ingreso sin contraseña vía email/código de un solo uso.
  - Conexión: `supabase.auth.signInWithOtp` y renovación automática de JWT.
* **Pantalla 03: Selector de Espacio Familiar y Perfil del Niño**:
  - Propósito: Seleccionar entre hermanos o configurar a Esteban (`child_id`, edad en meses, fecha de nacimiento).
  - Conexión Supabase: `public.children` y `public.care_spaces`.

---

### MÓDULO B: Dashboard / Inicio Integral (Pantalla 04)
* **Pantalla 04: Centro de Control Pediátrico**:
  - **Cabecera**: Saludo personalizado, avatar de Esteban y selector rápido de hijo.
  - **Banner de Estado del Día**: Resumen de alertas (ej. *"Hoy toca control de talla"* o *"Dosis de refuerzo a los 18 meses"*).
  - **Accesos Rápidos en Cuadrícula 2x2**:
    1. ⚖️ **Crecimiento**: Último peso/talla y percentil OMS.
    2. 💉 **Vacunas**: Vacunas aplicadas vs pendientes del PAI.
    3. 🥗 **Nutrición**: Fase actual (BLW / Menús recomendados).
    4. 💊 **Medicamentos**: Próxima toma programada.
  - **Acceso Directo al Pediatra IA (Chat)**: Botón flotante o tarjeta heroica para consultar dudas con AgentTrujillo.

---

### MÓDULO C: Vacunación e Inmunización (Pantallas 05 a 08)
* **Pantalla 05: Esquema Oficial de Vacunación (PAI Colombia)**:
  - Lista agrupada por edad (Recién nacido, 2 meses, 4 meses, 6 meses, 7 meses, 12 meses, 18 meses, 5 años).
  - Bloqueo visual de vacunas ya aplicadas (`✓ Registrada`).
* **Pantalla 06: Formulario de Registro de Dosis**:
  - Selector de vacuna candidata no aplicada, fecha de aplicación, lote, IPS/centro de salud y profesional.
  - Conexión Supabase: Inserción directa en `public.vaccine_administrations` con `confirmation_status: 'draft'` o `'confirmed'`.
* **Pantalla 07: Detalle Clínico de Vacuna**:
  - Enfermedades prevenidas, posibles efectos secundarios comunes y recomendaciones posvacunación.
* **Pantalla 08: Carné Digital de Vacunación y Exportación PDF**:
  - Vista formal del carné digital con QR criptográfico para presentar en jardines o consultas.

---

### MÓDULO D: Crecimiento y Somatometría (Pantallas 09 a 11)
* **Pantalla 09: Historial Somatométrico con Hero Cards**:
  - 3 tarjetas principales: Peso Actual, Talla Actual, Perímetro Cefálico con sus fechas y badges OMS.
  - Filtros en chips táctiles y lista de registros históricos con origen (`Tutor` vs `Clínico`).
  - Conexión Supabase: `public.anthropometric_measurements`.
* **Pantalla 10: Control de Crecimiento Unificado (3 en 1)**:
  - Formulario ágil para registrar Peso, Talla y Perímetro Cefálico de una sola vez con un solo botón de guardado.
* **Pantalla 11: Curvas de Crecimiento Percentilares OMS**:
  - Gráfica interactiva de curvas percentilares (P3, P15, P50, P85, P97) para Peso para la Edad (WFA) y Talla para la Edad (LHFA).
  - Conexión AgentTrujillo: `GET /creciendo/v1/anthropometry/growth`.

---

### MÓDULO E: Nutrición y Alimentación Complementaria (Pantallas 12 a 14)
* **Pantalla 12: Centro de Nutrición Infantil**:
  - Selector de etapa: Lactancia exclusiva (0-6m) vs Alimentación Complementaria (6-24m).
  - Métodos: BLW (Baby-Led Weaning) vs Tradicional (Papillas).
* **Pantalla 13: Menús Semanales y Recetas Seguras**:
  - Sugerencias nutricionales adaptadas a la edad de Esteban con alimentos ricos en hierro y zinc.
  - Conexión AgentTrujillo: Tool `suggest_pediatric_nutrition`.
* **Pantalla 14: Semáforo de Alérgenos y Registro de Introducción**:
  - Registro de los 9 grandes alérgenos (huevo, maní, lácteos, pescado, etc.) y regla de los 3 días.

---

### MÓDULO F: Medicamentos y Adherencia (Pantallas 15 a 17)
* **Pantalla 15: Botiquín Activo y Planes de Tratamiento**:
  - Lista de medicamentos activos con barra de progreso de tratamiento.
  - Conexión Supabase: `public.medication_plans`.
* **Pantalla 16: Nuevo Plan de Medicación con Validación de Dosis**:
  - Nombre del medicamento, concentración, peso actual del niño y cálculo de dosis pediátrica segura.
  - Conexión AgentTrujillo: Tool `validate_declared_pediatric_dose`.
* **Pantalla 17: Registro de Tomas y Recordatorios**:
  - Botón rápido *"Registrar Toma Ahora"* con confirmación horaria y registro de adherencia en `public.medication_intakes`.

---

### MÓDULO G: Asistente y Chat Clínico IA (Pantallas 18 a 20)
* **Pantalla 18: Historial de Conversaciones Clínicas**:
  - Lista de chats temáticos con el pediatra virtual (ej. *"Dudas sobre fiebre"*, *"Inicio de sólidos"*, *"Control 18 meses"*).
* **Pantalla 19: Interfaz de Chat con Streaming y Widgets Generativos**:
  - Streaming en tiempo real vía NDJSON (`/creciendo/v1/sessions/{id}/stream`).
  - Renderizado de **Widgets Interactivos**:
    - `vaccination_status_widget`: Tarjeta interactiva de vacunas dentro del chat.
    - `growth_summary_widget`: Gráfica miniatura de percentiles.
    - `emergency_recommendation_widget`: Banner prioritario si detecta signos de alarma (dificultad respiratoria, fiebre persistente).
* **Pantalla 20: Bóveda de Documentos Médicos y Ajustes**:
  - Almacenamiento seguro de exámenes de laboratorio y fórmulas médicas.
  - Selector de Tema: **Modo Oscuro** (predeterminado) / **Modo Claro**.

---

## 5. Hoja de Ruta de Implementación (Roadmap)

```
FASE 1: Sistema de Diseño y Tema Oscuro/Claro (Tokens y Primitives)
├── Paso 1.1: Configurar paleta semántica oscura en semantic-theme.ts
├── Paso 1.2: Adaptar componentes BNA UI (Card, Button, Input, Text, Badges) para Dark Mode
└── Paso 1.3: Crear selector/toggle de tema persistente

FASE 2: Módulo de Crecimiento y Vacunación (Completar Curvas y Carné)
├── Paso 2.1: Perfeccionar la pantalla unificada de Crecimiento con estética oscura
├── Paso 2.2: Conectar Curvas OMS con AgentTrujillo /creciendo/v1/anthropometry/growth
└── Paso 2.3: Implementar carné digital con diseño oscuro y exportación

FASE 3: Módulo de Nutrición y Medicamentos
├── Paso 3.1: Construir vistas de nutrición (BLW, menús y alérgenos)
├── Paso 3.2: Conectar botiquín y registro de tomas a Supabase (medication_plans/intakes)
└── Paso 3.3: Validar dosis pediátrica mediante la tool de AgentTrujillo

FASE 4: Módulo de Chat Clínico con AgentTrujillo
├── Paso 4.1: Conectar chat-stream-adapter.ts a las sesiones del backend /creciendo/v1/sessions
├── Paso 4.2: Implementar renderizado de widgets interactivos dentro del chat
└── Paso 4.3: Incorporar detección de banderas rojas pediátricas

FASE 5: Dashboard Integral (Home 20 Pantallas) y Navegación Definitiva
├── Paso 5.1: Rediseñar la pantalla principal (Home Tab) con la cuadrícula de los 5 módulos
├── Paso 5.2: Enlazar navegación fluida entre las 20 pantallas
└── Paso 5.3: Batería completa de pruebas automatizadas y typecheck
```
