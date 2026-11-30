# Guia CSS, Colores y Atributos de Diseno
**Fecha:** 2026-04-10  
**Directorio analizado:** `Creciendo-Doctrujillo`

## 1) Como funciona el CSS en este directorio

### Stack de estilos
- Base: Tailwind CSS v4 + shadcn/ui (`radix-nova`) + `tw-animate-css`.
- Punto de entrada global: `src/app/globals.css`.
- Tipografia global: `Nunito` cargada en `src/app/layout.tsx` y enlazada a `--font-nunito`.

### Flujo de estilos (orden de prioridad)
1. Tokens globales definidos en `:root` y `.dark` dentro de `src/app/globals.css`.
2. Mapeo de tokens a utilidades via `@theme inline` (ej: `--color-primary -> var(--primary)`).
3. Componentes base en `src/components/ui/*` con variantes (`cva`) y clases semanticas (`bg-primary`, `text-muted-foreground`, etc.).
4. Overrides locales por feature/pagina usando clases utilitarias (en varios modulos se usan tonos `emerald-*`, `red-*`, etc.).

### Implicacion tecnica
- El sistema SI tiene una capa de diseno semantica (tokens).
- Tambien existe color directo por modulo (hardcode utilitario), lo que acelera UI puntual pero puede fragmentar consistencia visual si crece.

## 2) Sistema de colores

### 2.1 Tokens semanticos globales (fuente de verdad)
Definidos en `src/app/globals.css` con espacio de color `oklch`.

- Base UI: `--background`, `--foreground`, `--card`, `--popover`, `--border`, `--input`, `--ring`.
- Marca/UI primaria: `--primary`, `--primary-foreground`.
- Secundarios: `--secondary`, `--secondary-foreground`, `--muted`, `--accent`.
- Estado destructivo: `--destructive`.
- Sidebar: `--sidebar`, `--sidebar-primary`, `--sidebar-accent`, `--sidebar-border`, `--sidebar-ring`.
- Graficas: `--chart-1` a `--chart-5`.
- Escala de radios: `--radius` + derivados (`sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`).

### 2.2 Modo oscuro
- Activacion por clase `.dark`.
- En dark mode, los tokens se redefinen (fondos y textos pasan a escala neutra oscura).
- Nota: la paleta de sidebar en dark incluye un primario violeta puntual (`--sidebar-primary`), diferente al verde de la identidad light.

### 2.3 Colores hardcodeados detectados (uso contextual)
Aparecen en componentes/paginas especificas:
- Familia principal contextual: `emerald-*`.
- Soporte/estado: `red-*`, `green-*`, `amber-*`, `yellow-*`, `blue-*`, `orange-*`, `purple-*`.
- Neutros directos: `slate-*`, `zinc-*`, `gray-*`.

Recomendacion:
- Mantener hardcodeados solo para casos de estado semantico fuerte (error, warning, success).
- Para branding y layout base, preferir tokens (`primary`, `secondary`, `muted`, etc.).

## 3) Atributos de diseno que utiliza "nombre del archivo"

Usa esta matriz para cualquier archivo que quieras auditar. Debes reemplazar `nombre del archivo` por la ruta real.

### Plantilla de lectura rapida
- Archivo: `nombre del archivo`
- Tipo de componente: pagina | modal | ui-base | sidebar | formulario
- Tokens semanticos usados: (ej: `bg-card`, `text-muted-foreground`, `border-border`)
- Colores hardcodeados usados: (ej: `bg-emerald-600`, `text-red-600`)
- Tipografia: (ej: `font-sans`, `font-semibold`, `tracking-tight`, `leading-relaxed`)
- Bordes y radios: (ej: `rounded-lg`, `rounded-xl`, `border`, `ring-1`)
- Elevacion/sombra: (ej: `shadow-sm`, `shadow-2xl`)
- Layout/espaciado: (ej: `flex`, `grid`, `gap-*`, `p-*`, `max-w-*`)
- Estados/interaccion: (ej: `hover:*`, `focus-visible:*`, `data-[state=*]:*`, `disabled:*`)
- Motion: (ej: `transition-all`, `duration-*`, `animate-*`, `animate-in`)

## 4) Atributos de diseno observados por archivo (muestra real)

### `src/app/globals.css`
- Rol: core del design system.
- Define: tokens de color, radios, dark mode, base styles.
- Atributos clave: `oklch`, `@theme inline`, `@layer base`, `@custom-variant dark`.

### `src/app/layout.tsx`
- Rol: inyeccion tipografica y clases globales del documento.
- Atributos clave: `Nunito`, `antialiased`, estructura `h-full`/`min-h-full`.

### `src/components/ui/button.tsx`
- Rol: boton estandar reutilizable.
- Atributos clave:
  - Variantes: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`.
  - Estados: `hover`, `focus-visible`, `active`, `disabled`, `aria-invalid`.
  - Radios y tamanos: `rounded-lg` + escalas `xs/sm/lg/icon`.

### `src/components/ui/card.tsx`
- Rol: contenedor estandar.
- Atributos clave:
  - Base: `bg-card`, `text-card-foreground`, `ring-1`.
  - Estructura: header/content/footer con paddings consistentes.
  - Radio principal: `rounded-xl`.

### `src/components/ui/badge.tsx`
- Rol: etiqueta compacta para estado/categoria.
- Atributos clave:
  - Variantes: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link`.
  - Forma: `rounded-4xl`, alto fijo compacto.

### `src/components/ui/sidebar.tsx`
- Rol: sistema de navegacion lateral completo.
- Atributos clave:
  - Tokens propios: `bg-sidebar`, `text-sidebar-foreground`, `ring-sidebar-ring`.
  - Estados por data-attributes: `data-state`, `data-collapsible`, `data-variant`.
  - Responsive: ancho desktop/mobile y version colapsable.

### `src/components/app-sidebar.tsx`
- Rol: aplicacion del sistema sidebar al producto.
- Atributos clave:
  - Branding: `bg-primary/10`, `text-primary`.
  - Jerarquia textual: `text-sm`, `text-xs`, `font-semibold`.
  - Acciones destructivas: `text-destructive`.

### `src/app/dashboard/create-child-modal.tsx`
- Rol: modal de flujo con identidad visual fuerte.
- Atributos clave:
  - Paleta contextual intensa: `emerald-*` en fondo, bordes, textos y foco.
  - Superficie: `bg-slate-50`, `shadow-2xl`, `rounded-2xl`.
  - Formularios: `focus-visible:ring-emerald-500`, error `text-destructive`.

## 5) Diagnostico rapido (practico)
- Fortaleza actual: existe un design system semantico bien encaminado en `globals.css` + `ui/*`.
- Riesgo actual: algunos modulos de negocio aplican muchos colores hardcodeados; puede derivar en inconsistencia futura.
- Recomendacion operativa:
  1. Mantener `emerald-*` como acento de modulo solo donde aporte contexto medico/flujo.
  2. Migrar gradualmente textos/fondos base a tokens semanticos (`primary`, `muted`, `card`, `border`).
  3. Crear una mini guia interna por feature: que clases SI/NO usar para nuevos PRs.
