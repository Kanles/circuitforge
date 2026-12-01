# Indicaciones para Agente Gemini — Modificaciones Frontend (Compactación Visual)

> **Dirección de diseño obligatoria:** leer primero [`docs/branding/BRAND.md`](../branding/BRAND.md) y `docs/branding-references/NUEVA_COMPOSICION.md`. Toda modificación visual debe seguir la identidad *Precision Playground*.

> **Basado en skills:** `development/senior-frontend`, `creative-design/frontend-design`, `creative-design/ui-ux-pro-max`, `web-development/react-best-practices`, `web-development/react-component-performance`, `web-development/zustand-store-ts`, `development/software-architecture`, `development/verification-before-completion`.

## Objetivo
Compactar la interfaz de CircuitForge para que sea visualmente más densa y fácil de usar, inspirándose en el layout del sitio de referencia (Learn ESP32), **sin** la barra inferior de lecciones.

## Reglas de uso de skills
- Las skills listadas son **referencias disponibles según la tarea**, no requisitos obligatorios.
- Usar la skill que mejor se ajuste a cada sub-tarea (ej. `ui-ux-pro-max` para contraste/espaciado, `react-component-performance` para evitar re-renders).

## Tareas concretas

### 1. Compactación del shell CAD (`EditorPage.css` / `EditorPage.tsx`)
- Header CAD: `46px` → `40px`.
- Tool rail: `44px` → `40px`.
- Dock izquierdo: `256px` → `220px`.
- Inspector derecho: `284px` → `260px`.
- Statusbar: `28px` → `24px`.
- Gaps/padding: `12-16px` → `8-10px`.

### 2. Tipografía y densidad
- Tipografía base en paneles: `14px` → `13px` con `tabular-nums`.
- Filas del catálogo: `38px` → `32px`.
- Unificar easing a `cubic-bezier(0.2, 0.8, 0.2, 1)`.

### 3. Microinteracciones
- Hover en botones y dock items: `0.15-0.2s` transitions (background, border-color, box-shadow).
- `prefers-reduced-motion`: transiciones casi instantáneas (toggle en settings).

### 4. Accesibilidad
- Contraste mínimo 4.5:1 en texto muted (WCAG AA).
- Focus visible en todos los controles interactivos.
- `aria-label` en iconos sin texto.

### 5. No tocar
- Lógica de simulación, solver, ERC, persistencia IndexedDB.
- Rutas y estructura de componentes (solo estilos/layout).

## Criterios de aceptación
- `node scripts/verify.mjs` → 5/5 gates en verde.
- Stage 3D en `1366×768` ≥ 840 px de ancho.
- 0 errores de consola en `/`, `/editor`, `/proyectos`, `/biblioteca`.
- `0` scrollbars horizontales en las 3 resoluciones de escritorio.

## Verificación
```bash
pnpm install --frozen-lockfile
node scripts/verify.mjs
```
Inspección visual en Chromium a `1920×1080`, `1440×900` y `1366×768`.