# CONTEXT.md — Guía de Contexto para Agentes en CircuitForge

> Documento de entrada rápida para cualquier agente o desarrollador que trabaje en **CircuitForge** fuera de la conversación original. Complementa a `PROJECT_STATUS.md` (historial detallado) y `ENGINEERING_DISCIPLINE.md` (disciplina de ingeniería).

---

## 1. Idea General y Visión del Producto

**CircuitForge** es una estación web CAD/EDA de ingeniería electrónica enfocada en **escritorio** (`1920×1080`, `1440×900`, `1366×768`) para:
1. **Diseño y montaje 3D interactivo** sobre mesa de trabajo y protoboard a escala física.
2. **Cableado físico explícito** con pines tipados, colores configurables y conectores tipo Dupont.
3. **Verificación eléctrica continua (ERC V-1..V-6)** sin bloquear el flujo de edición (`ErcOverlayPanel` + bandeja de telemetría).
4. **Simulación DC MNA + lógica digital** en Web Worker (`@circuitforge/solver`) con sondas y exportación SPICE/BOM.
5. **Firmware C++** integrado en vista dividida (`Arduino UNO / ESP32`) y gestión multiproyecto con persistencia local en IndexedDB y miniaturas reales 2D/3D.

**Regla de prioridad de plataforma:** El producto está orientado exclusivamente a **escritorio**. No invertir esfuerzo en optimizaciones móviles más allá de no romper el layout.

---

## 2. Arquitectura del Monorepo

| Paquete / Carpeta | Responsabilidad | Regla clave |
| --- | --- | --- |
| `packages/netlist` | Fuente de verdad del circuito (`Project`, `Component`, `Wire`, `Net`, `Mount`), registro de componentes (`componentRegistry.ts`), topología de protoboard (`breadboard.ts`, `mounting.ts`) e importación (`importProject.ts`). | Puro TypeScript, **cero** dependencias de React, DOM o Three.js. |
| `packages/solver` | Solver DC MNA (`mna.ts`), kernel digital (`digital.ts`), modelos conductuales y exportador SPICE (`.cir` / `.csv`). | Ejecución aislada en Web Worker desde `apps/web`. |
| `packages/validation` | Reglas eléctricas ERC `V-1..V-6` (`validate.ts`). `V-6` requiere `netVoltages` resueltos y `maxVoltage` en catálogo. | Determinista y sin efectos secundarios. |
| `apps/web` | Interfaz React 19 + React Router 7 + Zustand 5 + Three.js (`features/nexo/`, `features/editor/`, `features/simulation/`, `features/projects/`). | La escena 3D es una vista imperativa sincronizada desde el store, nunca dueña del estado del circuito. |

---

## 3. Decisiones Clave de Diseño y Comportamiento Actual

### A. Idioma y Terminología en UI
- **100% español natural para el usuario final:** evitar abreviaturas internas (`RV1`, `L1`, `BB1`, `D2.anode`) y etiquetas en inglés (`Potentiometer`, `resistor`, `anode`, `passive`, `rail_top_positive_8`) en la interfaz visible.
- Usar el helper centralizado `apps/web/src/features/nexo/spanishLabels.ts` (`formatComponentName`, `formatPinLabel`, `formatPinTypeLabel`, `formatEndpointLabel`) para mantener consistencia en Outliner, Inspector, HUDs y diálogos.

### B. Catálogo y Colocación 3D (`EditorCatalogDrawer` + `EditorPage` + `editor3d.ts`)
- **Clic en tarjeta del catálogo:** solo selecciona e inspecciona especificaciones/parámetros/terminales en el Inspector derecho; **nunca** inserta una pieza automáticamente.
- **Botón `+` o Drag & Drop:** activa el fantasma 3D (`setPlacementPreview`), permite rotar con `R` (`0/90/180/270°`), cancelar con `Esc` y colocar al hacer clic o soltar sobre una zona válida.

### C. Protoboard y Encaje Automático (`breadboard.ts`, `mounting.ts`, `editor3d.ts`)
- **Escala:** `BREADBOARD_PITCH = 0.28` (`1.75×` respecto a la escala inicial; cuerpo `9.45 × 6.475` en Three.js, footprint `240 × 168`).
- **Auto-encaje y elevación fluida:** al colocar o arrastrar componentes compatibles (`getMountFootprint`) sobre los contactos de una protoboard, encajan automáticamente (`MOUNT_ELEVATION = 0.555`) con patas formadas (`createMountedGeometry`). Cualquier componente que pase sobre la protoboard se eleva suavemente (`lerp` en `requestAnimationFrame`) por encima de la superficie (`≥ 0.44`) para no quedar tapado.
- **Prioridad de eventos:** mientras `placementMode` está activo en `editor3d.ts`, `pointerDown` y `handleHoverMove` ceden el control para que el clic sobre un agujero de la protoboard coloque la pieza en vez de iniciar modo cableado.

### D. Cables 3D y Confirmación de Desconexión (`wireConnections.ts`, `WireBarHUD.tsx`, `WireConfirmDialog.tsx`)
- **Modelado 3D:** cables PBR (`MeshPhysicalMaterial`) con capuchones/collarines Dupont en los extremos, hit-collider invisible ancho (`radius: 0.115`) para facilitar la selección 3D y resaltado `hover` / `selected`.
- **Colores:** `Wire.color?: string` persistido con Deshacer/Rehacer (`setWireColor`) y paleta de 8 colores técnicos en `WireBarHUD.tsx`.
- **Seguridad:** cualquier acción que desconecte un cable (`Suprimir`, barra de cable o Inspector) debe abrir `WireConfirmDialog` (`role="alertdialog"`, cancelable con `Esc`).

### E. Simulación, ERC y Miniaturas
- **Huella topológica:** `computeElectricalFingerprint` en `useSimulationStore.ts` evita relanzar el solver cuando solo cambia la posición 2D/3D o el nombre del proyecto; al pausar, se limpian las advertencias `V-6` dependientes de tensión.
- **Miniaturas 2D/3D:** `CircuitThumbnail.tsx` + `thumbnail3d.ts` renderizan previsualizaciones reales del circuito guardado (con selector `3D | 2D` y estado vacío).

---

## 4. Guardrails Críticos y Presupuestos de Bundle

1. **Verificación obligatoria:** ejecutar siempre `node scripts/verify.mjs` tras la última edición. Valida 5 gates:
   - Gate 1: `biome lint` (0 errores).
   - Gate 2: `tsc -b` estricto en monorepo.
   - Gate 3: `vitest run` (65 suites / 1243 tests al corte actual).
   - Gate 4: `vite build`.
   - Gate 5: `scripts/check-bundle-budget.mjs`.
2. **Regla crítica de presupuesto CSS/JS:**
   - `EditorPage-*.css` está al límite (`45.0 / 45.0 KB` raw): **NO añadir reglas nuevas en `EditorPage.css` ni `EditorWorkspaceBase.css`**. Usar `apps/web/src/styles/nexo.css` o CSS propio de un componente `React.lazy()`.
   - `EditorPage-*.js` tiene límite estricto de `85.0 KB` raw (`83.1 KB` actual): cualquier nuevo HUD, modal o panel secundario debe cargarse con `React.lazy()`.

---

## 5. Flujo de Trabajo Recomendado para Nuevos Agentes

1. Leer `CONTEXT.md` (este archivo) y la sección `Próximo Paso` de `PROJECT_STATUS.md`.
2. Revisar `git status` y `git log -n 5 --oneline`.
3. Antes de modificar UI o 3D, leer los archivos destino y mantener las funciones puras desacopladas de React.
4. Validar cambios con `node scripts/verify.mjs` y, si hay cambios visuales/3D, probar en navegador sobre `vite preview` (`1920×1080`, `1440×900`, `1366×768`).
5. **Dirección de diseño:** leer [`docs/branding/BRAND.md`](docs/branding/BRAND.md) antes de cualquier cambio visual. La identidad es *Precision Playground*: paleta navy `#0F172A` + cian `#22D3EE` + ámbar `#F59E0B` + violeta `#8B5CF6`, tipografía Barlow Condensed / Barlow / JetBrains Mono, landing interactiva con login/registro arriba a la derecha y editor compacto (stage ≥840px). Análisis y referencias en `docs/branding-references/`.
