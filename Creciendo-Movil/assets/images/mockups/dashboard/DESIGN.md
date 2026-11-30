---
name: Creciendo Mobile
colors:
  surface: '#FFFFFF'
  surface-dim: '#d7dae0'
  surface-bright: '#f7f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4fa'
  surface-container: '#ebeef4'
  surface-container-high: '#e5e8ee'
  surface-container-highest: '#dfe3e8'
  on-surface: '#181c20'
  on-surface-variant: '#3f4850'
  inverse-surface: '#2d3135'
  inverse-on-surface: '#eef1f7'
  outline: '#707881'
  outline-variant: '#bfc7d2'
  surface-tint: '#006398'
  primary: '#006194'
  on-primary: '#ffffff'
  primary-container: '#007bb9'
  on-primary-container: '#fdfcff'
  inverse-primary: '#93ccff'
  secondary: '#50616b'
  on-secondary: '#ffffff'
  secondary-container: '#d3e5f1'
  on-secondary-container: '#566771'
  tertiary: '#894d00'
  on-tertiary: '#ffffff'
  tertiary-container: '#ac6200'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cce5ff'
  primary-fixed-dim: '#93ccff'
  on-primary-fixed: '#001d31'
  on-primary-fixed-variant: '#004b73'
  secondary-fixed: '#d3e5f1'
  secondary-fixed-dim: '#b7c9d5'
  on-secondary-fixed: '#0c1e26'
  on-secondary-fixed-variant: '#384953'
  tertiary-fixed: '#ffdcc0'
  tertiary-fixed-dim: '#ffb875'
  on-tertiary-fixed: '#2d1600'
  on-tertiary-fixed-variant: '#6b3b00'
  background: '#F8FAFC'
  on-background: '#181c20'
  surface-variant: '#dfe3e8'
  surfaceSubtle: '#F1F5F9'
  textPrimary: '#0F172A'
  textSecondary: '#334155'
  textMuted: '#64748B'
  border: '#E2E8F0'
  dark-background: '#090D16'
  dark-surface: '#1E293B'
  dark-surfaceSubtle: '#0F172A'
  dark-textPrimary: '#F8FAFC'
  dark-textSecondary: '#CBD5E1'
  dark-textMuted: '#94A3B8'
  dark-actionPrimary: '#38BDF8'
  dark-actionSecondary: '#0C4A6E'
  dark-border: '#334155'
typography:
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 26px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  button:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  xxxl: 48px
  margin-horizontal: 16px
  touch-target-min: 44px
---

# Creciendo Mobile — Design System & UI/UX Specification

## 1. Principios de Diseño
- **Nativo Primero**: Componentes 100% React Native y `@expo/ui`.
- **Accesibilidad Estricta**: Targets táctiles mínimos de **44x44 pt**, contraste WCAG AA+.
- **Resiliencia**: Layouts basados en Flexbox con `SafeAreaView` y `ScrollView`.

## 2. Sistema de Tokens Semánticos
### Colores (Modo Claro)
- `background`: `#F8FAFC`
- `surface`: `#FFFFFF`
- `surfaceSubtle`: `#F1F5F9`
- `textPrimary`: `#0F172A`
- `textSecondary`: `#334155`
- `textMuted`: `#64748B`
- `actionPrimary`: `#0284C7`
- `actionPrimaryText`: `#FFFFFF`
- `actionSecondary`: `#E0F2FE`
- `actionSecondaryText`: `#0369A1`
- `border`: `#E2E8F0`

### Colores (Modo Oscuro)
- `background`: `#090D16`
- `surface`: `#1E293B`
- `surfaceSubtle`: `#0F172A`
- `textPrimary`: `#F8FAFC`
- `textSecondary`: `#CBD5E1`
- `textMuted`: `#94A3B8`
- `actionPrimary`: `#38BDF8`
- `actionPrimaryText`: `#090D16`
- `actionSecondary`: `#0C4A6E`
- `actionSecondaryText`: `#E0F2FE`
- `border`: `#334155`

## 3. Escala Tipográfica
- `titleLarge`: 28px / 34px / Bold (700)
- `titleMedium`: 20px / 26px / SemiBold (600)
- `bodyLarge`: 16px / 22px / Regular (400)
- `bodyMedium`: 14px / 20px / Regular (400)
- `button`: 16px / 22px / SemiBold (600)

## 4. Espaciado
- `xs`: 4px
- `sm`: 8px
- `md`: 12px
- `lg`: 16px
- `xl`: 24px
- `xxl`: 32px
- `xxxl`: 48px
