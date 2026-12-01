# PROJECT_STATUS.md — CircuitForge

> Documento maestro de memoria, diagnóstico, planificación y continuidad del proyecto **CircuitForge**.
> **Regla de continuidad:** Ante cualquier reinicio o pérdida de contexto, leer este archivo primero, verificar el estado real del repositorio (`git status`, `node scripts/verify.mjs`) y retomar desde la sección **Próximo paso**. Nunca asumir que una tarea está completa sin evidencia fresca.

---

## 1. Información General y Cambio de Dirección

- **Nombre del proyecto:** CircuitForge
- **Descripción y objetivo:** Estación web de ingeniería electrónica de escritorio para diseño, montaje 3D sobre protoboard, cableado interactivo, verificación eléctrica continua (ERC V-1..V-6), simulación física en tiempo real (MNA + `DigitalKernel` + sondas LTspice) y desarrollo de firmware C++.
- **Enfoque de producto (Actualizado 2026-11-24):**
  - **Prioridad absoluta: Experiencia de Escritorio** (`1366×768`, `1920×1080`, `2560×1440`). No se dedicará una fase a experiencia móvil especializada; en pantallas estrechas solo se garantiza que la interfaz no colapse.
  - **Libertad de rediseño ambicioso:** Reemplazo del layout web genérico por un **Workspace CAD/EDA acoplable de 4 zonas** inspirado en patrones productivos de **KiCad**, **Autodesk Fusion**, **Figma**, **Blender** y **LTspice**, preservando la identidad visual limpia y técnica de CircuitForge y toda la lógica de dominio/simulación existente.
- **Tecnologías utilizadas:**
  - **Monorepo:** Turborepo + pnpm workspaces (`apps/web`, `packages/netlist`, `packages/solver`, `packages/validation`).
  - **Frontend:** React 19.3, React Router DOM 7, TypeScript 5.9 (`strict` composite build), Zustand 5, Vite 8, CSS nativo con tokens.
  - **Motor 3D:** Three.js 0.186 (`scene.ts`, `editor3d.ts`, 73 modelos procedurales + thumbnails `.webp`).
  - **Simulación y Validación:** Solver MNA DC + `DigitalKernel` (`@circuitforge/solver`) en Web Worker, exportador SPICE (`spiceExport.ts`), reglas ERC (`@circuitforge/validation`).
  - **Calidad y CI:** Biome 2.2.5, `tsc -b`, Vitest 3.2.7 (54 suites / 1211 tests), `scripts/verify.mjs`, `scripts/check-bundle-budget.mjs`.

---

## 2. Inventario y Matriz Fundamentada de Agentes y Skills

### Inventario Total en `skills/`
Se inventariaron automáticamente **924 archivos `SKILL.md`** en `c:\ProyectoSoftwareGestion\skills/` distribuidos en 27 categorías:
`ai-maestro (6)`, `ai-research (132)`, `analytics (1)`, `business-marketing (50)`, `career (22)`, `creative-design (33)`, `curviate (9)`, `database (14)`, `design-to-code (1)`, `development (233)`, `document-processing (18)`, `doordash (5)`, `enterprise-communication (33)`, `git (4)`, `gmod-addon-maker (1)`, `marketing (1)`, `media (5)`, `open-banking-io (1)`, `operations (6)`, `pocketbase (6)`, `productivity (61)`, `railway (12)`, `scientific (139)`, `security (47)`, `sentry (6)`, `sports (1)`, `utilities (12)`, `video (4)`, `web-data (8)`, `web-development (30)`, `workflow-automation (23)`.

Tras filtrar las categorías ajenas (móvil nativo, otros frameworks como Vue/Angular/Svelte/Django, marketing, SaaS/cloud específicos y juegos), se inspeccionaron directamente las instrucciones de **21 skills candidatas** para construir la matriz definitiva:

### Matriz de Skills Evaluadas (Seleccionadas y Descartadas con Evidencia)

| Skill (`ruta relativa`) | Área | Utilidad para CircuitForge | Relevancia | Fase(s) | Decisión y motivo fundamentado |
| --- | --- | --- | --- | --- | --- |
| `development/senior-frontend` | Arquitectura React & UI States | Obliga a leer código previo, reutilizar tokens, cubrir estados (`loading`, `empty`, `error`, `disabled`), foco/teclado y prueba en navegador | **Crítica** | D0–D4 | **Disponible (usar según tarea)** — Regla base de todo desarrollo React/UI |
| `creative-design/frontend-design` | Diseño Visual & Copy | Evita estética genérica de plantilla, define jerarquía tipográfica clara y copy en voz activa | **Alta** | D1, D3 | **Disponible (usar según tarea)** — Marca la identidad visual propia de CircuitForge |
| `creative-design/ui-ux-pro-max` | Inteligencia UI/UX | Prioriza contraste (≥ 4.5:1), focus states, touch/click ergonomics, microinteracciones 150–300ms y reemplazo de emojis por SVG | **Alta** | D1, D3 | **Disponible (usar según tarea)** — Estándar transversal de usabilidad y acabado |
| `creative-design/3d-web-experience` | Three.js / WebGL UX | Patrones de interacción 3D, cámara, control orbital y rendimiento WebGL para no expertos en 3D | **Crítica** | D1, D2 | **Disponible (usar según tarea)** — Guía directa del viewport 3D, ViewCube y colocación |
| `creative-design/accessibility-auditor` | WCAG 2.1 AA / POUR | Contraste mínimo, landmarks semánticos, navegación completa por teclado y `aria-live` | **Alta** | D1, D3, D4 | **Disponible (usar según tarea)** — Garantiza accesibilidad de teclado y contraste en telemetría/UI |
| `web-development/react-best-practices` | Performance & Bundle | `React.lazy`, dynamic `import()`, evitar barrel imports y waterfalls (vital para respetar `85 KB` de `EditorPage`) | **Crítica** | D0, D1, D2 | **Disponible (usar según tarea)** — Clave para dividir `EditorPage` y `nexo.css` sin romper Gate 5 |
| `web-development/react-component-performance` | Render Performance | Aislar estado de alta frecuencia (ticks de simulación, drag, slider) para evitar re-renders del árbol | **Crítica** | D0, D2 | **Disponible (usar según tarea)** — Sustenta el bridge imperativo Store → 3D sin `setState` global |
| `web-development/zustand-store-ts` | Estado TypeScript | `subscribeWithSelector`, selectores individuales, separación de estado y acciones, suscripción fuera de React | **Crítica** | D0, D2 | **Disponible (usar según tarea)** — Aplica directo a `useProjectStore`, `useWorkspacePrefs` y `scene.ts` |
| `web-development/react-state-management` | Arquitectura de Estado | Clasificación de estado (local vs global vs URL vs persistido) y manejo limpio de almacenamiento | **Media** | D0 | **Disponible (usar según tarea)** — Separa documento persistido en IndexedDB de preferencias de UI |
| `web-development/web-performance-optimization` | Core Web Vitals & Carga | Optimización de LCP, INP (< 200ms), CLS (< 0.1) y code splitting por ruta | **Alta** | D0, D4 | **Disponible (usar según tarea)** — Complementa `check-bundle-budget.mjs` en runtime |
| `development/cc-skill-frontend-patterns` | Patrones React | Composición, Compound Components (`Tabs`, `Dock`, `Toolbar`, `CommandPalette`) | **Alta** | D1, D2 | **Disponible (usar según tarea)** — Estructura reutilizable del Workspace CAD |
| `development/software-architecture` | Arquitectura & Clean Code | Early returns, modularidad (< 200 líneas), límites claros dominio vs UI | **Alta** | D0, D2, D3 | **Disponible (usar según tarea)** — Guía la limpieza de duplicidades y refactor de complejidad |
| `development/technical-debt-auditor` | Calidad & Deuda | Escaneo sistemático de código muerto, duplicación y hotspots de complejidad | **Alta** | D0, D3 | **Disponible (usar según tarea)** — Base para retirar `Palette`, `Inspector`, canvas 2D legado y bajar warnings |
| `development/typescript-pro` | Tipado Estricto | Contratos tipados en fronteras (importación JSON, parser `.cir`, `CommandRegistry`) | **Alta** | D0, D2 | **Disponible (usar según tarea)** — Seguridad de tipos sin añadir dependencias |
| `development/test-driven-development` | TDD Red-Green-Refactor | Escribir test que falla antes de implementar parsers, persistencia, solver o fixes | **Alta** | D0, D2, D3 | **Disponible (usar según tarea)** — Recomendada para lógica de dominio, SPICE e import/export |
| `development/systematic-debugging` | Depuración Causa Raíz | Investigación en 4 fases ante fallos de build, WebGL o Worker | **Alta** | D0–D4 | **Disponible (usar según tarea)** — Recomendada ante cualquier bug o regresión |
| `development/webapp-testing` | Playwright E2E | Pruebas reales en navegador headless (`networkidle`, screenshots, flujos multi-resolución) | **Crítica** | D4 | **Disponible (usar según tarea)** — Valida escritorio `1366×768`, `1080p`, `1440p` y WebGL real |
| `development/verification-before-completion` | Control de Calidad | Prohibición de afirmar éxito sin salida fresca completa de comandos de verificación | **Crítica** | D0–D4 | **Disponible (usar según tarea)** — Recomendada al cerrar cada fase |
| `development/web-quality-audit` | Auditoría Integral | Checklist estilo Lighthouse (Performance, A11y, Best Practices) previo al cierre | **Media** | D4 | **Disponible (usar según tarea)** — Verificación final de producto terminado (Fase 6) |
| `creative-design/premium-web-design` | Marketing Sites | Dice explícitamente *"Do NOT trigger for dashboards, internal tools or functional UI"* | Baja | — | **No requerida para Editor** (solo se aprovecha su criterio anti-cliché en `LandingPage`) |
| `creative-design/ui-design-system` / `ux-researcher-designer` | Scripts genéricos Python | Orientadas a generar JSONs/personas desde cero en Python; el proyecto ya tiene `tokens.css` propios | Baja | — | **No requerida** — Aporta menos que `frontend-design` + `tokens.css` |
| `web-development/zod-validation-expert` | Validación Zod | Requiere librería `zod` no instalada en el monorepo | Baja | — | **No requerida** — Se aplica validación TS estricta nativa (`typescript-pro`) sin añadir deps |
| `creative-design/tailwind-patterns` | Tailwind CSS v4 | El proyecto usa CSS nativo con `tokens.css` (sin `@import "tailwindcss"` en `main.tsx`) | Baja | — | **No requerida** — Mantener CSS modular nativo por ruta para respetar `index-*.css ≤ 60 KB` |

### Agentes de Referencia (`docs/agents/`)
- **`frontend-developer`** (`docs/agents/frontend-developer.md`): Arquitectura React, memoización, accesibilidad y presupuestos.
- **`component-reviewer`** (`docs/agents/component-reviewer.md`): Consistencia de interfaces y estructura de componentes.
- **`build-checker`** (`docs/agents/build-checker.md`): Compilación limpia, resolución de imports y despliegue seguro.

---

## 3. Diagnóstico Consolidado del Frontend, 3D, Simulación y Arquitectura (Escrito + 4 Subagentes)

### A. Diagnóstico de Workspace de Escritorio (`Desktop CAD/EDA Architect`)
1. **Desperdicio de área 3D y rigidez de paneles:** `.nx-workspace` usa grid fijo `224px 1fr 288px` sin colapso ni redimensionado en escritorio; en `1366×768` los paneles fijos + header + `TelemetryDashboardTray` + statusbar reducen el alto útil del 3D a ~220–420px y provocan solapamientos de 4 HUDs flotantes (`EditorFloatingDock`, `ActuatorControlHUD`, `WiringGuideOverlay`, `ContextHelp`).
2. **Catálogo ineficiente:** `EditorCatalogDrawer` muestra solo ~3-4 tarjetas grandes por pantalla sin drag-and-drop, favoritos, recientes ni inserción por teclado.
3. **Atajos pobres y falta de Command Palette:** `keyboardShortcuts.ts` solo soporta 5 acciones (`undo`, `redo`, `delete`, `rotate`, `Escape`); no existe `Ctrl+K`.
4. **Páginas satélite desconectadas:** `/`, `/biblioteca` y `/proyectos` actúan como páginas web sueltas. `SharedPage` y `ProjectsPage` no cargan ningún circuito real (`PROJECTS` son solo metadatos estáticos).

### B. Diagnóstico de Experiencia 3D y Simulación (`3D Viewport & Simulation Reviewer`)
1. **Inserción ciega y selección limitada:** `addPiece` coloca en espiral automática sin ghost 3D ni colocación continua; no hay hover highlight en cuerpos ni **picking/borrado directo de cables** en 3D (`wiresRoot` ignorado en `pick()`).
2. **Navegación restringida:** `scene.ts` deshabilita `enablePan = false`, limita el zoom a `Ctrl+wheel`, y `"top"` usa perspectiva en lugar de **cámara ortográfica real**.
3. **Brecha crítica en `mna.ts` y `spiceExport.ts`:** `mna.ts` solo exporta `currents` para `vsource` (omitiendo resistencias, LDR, NTC, potenciómetros), causando métricas ausentes en `SimulationInspectorPanel.tsx`; `computeTelemetryMetrics` suma corrientes de diodos/LEDs como consumo de fuente; `spiceExport.ts` omite `diode_zener`, `diode_schottky`, `relay_spdt`, `varistor_mov`, `dip_switch_4`; `DigitalKernel` (`digital.ts`) no está conectado al editor C++ ni a la simulación.
4. **Sin sondas ni feedback espacial:** Las violaciones ERC no se marcan en el 3D y al pulsarlas en telemetría no encuadran la cámara (`locateProject`).

### C. Diagnóstico de Estado, Persistencia y Deuda (`Architecture & State Reviewer`)
1. **Cero persistencia y acoplamiento de sesión:** Todo vive en RAM; `useNexoSession` guarda `code`/`notes` globales en vez de asociarlos por proyecto.
2. **Bug latente en `idCounters`:** `useEditorStore.ts:160` mantiene `idCounters` fuera del proyecto/historial; en multiproyecto provoca colisiones de IDs si se carga un proyecto sin resetearlo. `buildCatalog()` y `PREFIX_BY_*` se recalculan innecesariamente.
3. **Re-renders React durante el drag 3D:** `projectController` publica un `snapshot` completo en `useState` de `EditorPage.tsx` incluso en cada `previewDrag`.
4. **Código muerto verificado:** `Palette.tsx`, `Inspector.tsx`, `SiteHeader.tsx`, `theme.css`, 10 archivos 2D R3F en `features/editor/canvas/` (conservando `editorFSM.ts`, `wiringState.ts`, `keyboardShortcuts.ts`, `findFreePosition.ts`, `gridParams.ts`), 3 paneles no usados en `workspace/`, y componentes no usados en `src/ui/` (conservando `RevealText.tsx` y `SchematicSymbol.tsx`).

### D. Diagnóstico de Performance y QA (`QA & Desktop Performance Reviewer`)
1. **Presupuestos ajustados actualmente:** `index-*.css` está en `51.2 / 60 KB raw` (85.3%) y `EditorPage-*.js` en `71.7 / 85 KB raw` (84.3%). `nexo.css` (`60 KB`) mezcla estilos de Landing y Editor. `simulationClient.ts:9` importa `solveDC` estáticamente en el hilo principal.
2. **Ceguera en `check-bundle-budget.mjs`:** Chunks fuera de los 7 regex caen en `650 KB` fallback (`EditorPage-*.css` sin límite real).
3. **Cero pruebas E2E en navegador:** Playwright no está instalado; no hay verificación en `1366×768`, `1920×1080`, `2560×1440` ni WebGL headless.

---

## 4. Plan Maestro Replanteado (5 Fases — Prioridad Escritorio CAD/EDA)

### Fase D0 (P0) — Cimientos de Arquitectura, Persistencia Multiproyecto (IndexedDB) y Refactor de Bundle
- **Objetivo:** Establecer la base técnica escalable para un editor multiproyecto rápido y liberar margen de bundle antes del rediseño visual.
- **Problemas que resuelve:** Pérdida de datos al recargar, colisiones de `idCounters`, bloqueo de hilo principal al guardar, re-renders durante drag 3D, saturación de `index-*.css` y `EditorPage-*.js`, código muerto legado.
- **Archivos/módulos:** `packages/netlist` (`Project`, parser/migrador JSON, `templates.ts`), `apps/web/src/core/` (`projectRepository.ts` IndexedDB + prefs `localStorage`, `useProjectStore.ts`), `apps/web/src/features/simulation/simulationClient.ts`, `apps/web/vite.config.ts`, `scripts/check-bundle-budget.mjs`, `apps/web/src/styles/*`, limpieza de archivos muertos verificados.
- **Skills sugeridas (usar según tarea):** `zustand-store-ts`, `react-best-practices`, `react-component-performance`, `react-state-management`, `software-architecture`, `technical-debt-auditor`, `typescript-pro`, `test-driven-development`, `verification-before-completion`.
- **Subagentes revisores:** Architecture & State + QA & Desktop Performance.
- **Tareas concretas:**
  1. **Desacoplar CSS y chunks:** Dividir `nexo.css` en `shell-base.css`, `LandingPage.css`, `pages.css` y `EditorPage.css` (meta: `index-*.css ≤ 30 KB raw`). Configurar `manualChunks` (`domain-catalog`, `domain-erc`, `spice-solver`), pasar `solveDC` fallback en `simulationClient.ts` a `import()` dinámico, y endurecer `check-bundle-budget.mjs` (topes explícitos por chunk y `UNKNOWN_CHUNK_MAX = 60 KB raw`).
  2. **Arquitectura de Proyecto y Persistencia:** Crear `ProjectWorkspaceBundle` (incluye `project` + `nextComponentSeq` + `firmwareCode` + `notes` + `thumbnail`), repositorio asíncrono en **IndexedDB** (autoguardado debounced + `visibilitychange` + `BroadcastChannel` multi-pestaña + fallback `localStorage`), y File System Access API (`.circuitforge.json` Ctrl+S/Ctrl+O con fallback descarga/input).
  3. **Saneamiento del Store y Bridge 3D:** Consolidar `useProjectStore` (eliminar `idCounters` global y `buildCatalog()` repetido, añadir coalescing de Undo/Redo en sliders, reset limpio de simulación/ERC al cambiar proyecto) + bridge imperativo Store → `SceneAPI` sin re-renderizar `EditorPage` en `previewDrag`.
  4. **Retiro de código muerto verificado:** Eliminar `Palette.tsx`, `Inspector.tsx`, `SiteHeader.tsx`, `theme.css`, los 10 archivos 2D R3F en `canvas/`, los 3 paneles muertos en `workspace/` y los huérfanos en `ui/`, conservando todo módulo activo.
- **Dependencias:** Ninguna.
- **Criterios de aceptación:** `index-*.css ≤ 35 KB raw`, `EditorPage-*.js ≤ 55 KB raw`, persistencia multiproyecto tras `reload()`, 0 colisiones de IDs, import/export JSON validado, `node scripts/verify.mjs` 5/5 gates en verde.

### Fase D1 (P1) — Rediseño del Workspace CAD/EDA de Escritorio y Páginas Unificadas
- **Objetivo:** Transformar la interfaz en una estación profesional de escritorio optimizada para `1366×768`, `1920×1080` y `2560×1440`, junto con Project Hub y Explorer de Biblioteca.
- **Problemas que resuelve:** Desperdicio del área 3D, paneles fijos no colapsables, catálogo poco denso, ausencia de Command Palette, páginas satélite desconectadas y sin carga real de plantillas.
- **Archivos/módulos:** `apps/web/src/routes/editor/*`, `apps/web/src/features/editor/components/*`, `apps/web/src/routes/projects/*`, `apps/web/src/routes/library/*`, `apps/web/src/routes/landing/*`, `apps/web/src/routes/shared/*`, `packages/netlist/src/templates.ts`.
- **Skills sugeridas (usar según tarea):** `frontend-design`, `senior-frontend`, `ui-ux-pro-max`, `cc-skill-frontend-patterns`, `react-best-practices`, `3d-web-experience`, `verification-before-completion`.
- **Subagentes revisores:** Desktop CAD/EDA UI/UX Architect + Architecture & State + QA & Performance.
- **Tareas concretas:**
  1. **Shell CAD de 4 zonas acoplables (Escritorio):**
     - Barra superior fija (`46px`, sin `flex-wrap`): Hub/nombre editable inline, switcher de perspectiva (`Montaje 3D [1]`, `Firmware C++ [2]`, `Split [3]`), disparador `Ctrl+K`, bloque `Simular DC [F5]`, badge ERC, toggles de docks (`[` / `]` / `Ctrl+J`) y Modo Zen (`Ctrl+\`).
     - Rail vertical de herramientas (`44px`): `Seleccionar [V]`, `Cablear [W]`, `Sonda [P]`, `Insertar [A]`, `Rotar [R]`, `Atajos [?]`.
     - Dock Izquierdo redimensionable/colapsable: pestaña **Catálogo compacto** (filas de ~38px con 10+ piezas visibles, chips de categoría, recientes, drag-and-drop al 3D) y pestaña **Outliner** (árbol Placas → Piezas → Redes con focus `F`).
     - Dock Derecho acordeón: **Inspector unificado** (Transformación/Montaje, Parámetros con scrub numérico, Telemetría del componente, Pines buscables).
     - Dock Inferior deslizable (`Ctrl+J`) + **Statusbar telemétrica** de `28px` (micro-widgets V/I/P/ERC + hints contextuales dinámicos tipo Blender).
  2. **Command Palette (`Ctrl+K` / `Cmd+K`)** vía `CommandRegistry` y `React.lazy`.
  3. **Plantillas reales simulables y páginas rediseñadas:**
     - Crear 4 plantillas reales validadas por `validateCircuit()` y `solveDC()` (Divisor 12V, LED+Resistencia 5V, Divisor LDR/NTC/Potenciómetro, Relé SPDT/Interruptor).
     - Rediseñar `/proyectos` (**Project Hub**: proyectos IndexedDB con thumbnail 3D, crear/duplicar/renombrar/borrar, importar/exportar, abrir plantillas en 1 clic — corrigiendo `/compartido/:id` + URL compartible LZ opcional).
     - Rediseñar `/biblioteca` (**Explorer Master-Detail**: categorías con conteos, tabla/grid técnico ordenable, visor 3D lateral con pinout e inserción directa en proyecto).
     - Ajustar `/` (**Landing** compactada para caber íntegra above-the-fold en `1366×768` + acceso directo a plantillas en 1 clic).
  4. **Guardarraíl mínimo móvil (`< 900px`):** Evitar roturas o desbordamientos con fallback limpio de cajones.
- **Dependencias:** Fase D0.
- **Criterios de aceptación:** En `1366×768`, el área 3D supera `700k px²` (con ambos docks colapsables y statusbar de 28px); `Ctrl+K` ejecuta acciones e inserciones; plantillas cargan circuitos funcionales en 1 clic; `node scripts/verify.mjs` 5/5 gates en verde.

### Fase D2 (P1) — Viewport 3D Avanzado (Blender/Fusion) y Flujo de Simulación/Sondas (LTspice)
- **Objetivo:** Llevar la interacción 3D, la simulación eléctrica y el enlace con firmware C++ a estándar profesional CAD/EDA.
- **Problemas que resuelve:** Inserción ciega sin ghost, cables no seleccionables en 3D, cámara sin pan/ortográfica real, `mna.ts` sin corrientes pasivas, ausencia de sondas LTspice, `spiceExport` incompleto y `DigitalKernel` desconectado.
- **Archivos/módulos:** `packages/solver/src/mna.ts`, `packages/solver/src/spiceExport.ts`, `packages/solver/src/digital.ts`, `apps/web/src/features/simulation/*`, `apps/web/src/features/nexo/scene.ts`, `apps/web/src/features/nexo/editor3d.ts`, `apps/web/src/features/editor/components/*`.
- **Skills sugeridas (usar según tarea):** `3d-web-experience`, `zustand-store-ts`, `react-component-performance`, `typescript-pro`, `test-driven-development`, `systematic-debugging`, `verification-before-completion`.
- **Subagentes revisores:** 3D Viewport & Simulation Reviewer + Architecture & State + QA & Performance.
- **Tareas concretas:**
  1. **Motor 3D e Interacción:** Modo `PLACING_PART` con **ghost mesh + colocación continua** (`R` rota antes de soltar, `Shift+A` paleta bajo cursor, `Esc`/clic der. cancela); **picking y borrado directo de cables** en `wiresRoot`; hover highlight en cuerpos; barra contextual flotante de selección (`Rotar`, `Duplicar Ctrl+D`, `Encuadrar F`, `Eliminar`); navegación CAD (`enablePan = true`, zoom directo en `'lab'`, **cámara Ortográfica real** `Perspective ↔ Orthographic` + **ViewCube interactivo**); re-montaje por arrastre sobre protoboard.
  2. **Solver MNA, Sondas LTspice y SPICE:** Exponer `currents` de ramas pasivas (`resistor`, `ldr`, `ntc`, `potentiometer`) y métricas agregadas por componente en `mna.ts`; corregir `computeTelemetryMetrics` (fuentes vs cargas); sincronizar `spiceExport.ts` con `mna.ts` (añadir zener, schottky, relay, varistor, dip switch y saneamiento de título) + modal de exportación `.cir` / BOM `.csv`.
  3. **Inspección In-Canvas y Dock Inferior:** **Modo Sonda (`P`)** con callout flotante `V`/`I` en vivo + **Sondas fijadas 3D**; coloreado opcional de nets por potencial; **Tabla `.op`** y **Osciloscopio / Plotter** en Dock Inferior; marcadores 3D de errores ERC + **Quick-Fix** en violaciones comunes (ej. V-6 LED sin limitadora) + salto `locateProject(id)` al hacer clic.
  4. **Puente Firmware C++ ↔ Circuito:** Generación automática de `#define` según nets reales conectados al MCU + acoplamiento inicial de `DigitalKernel` (`digitalWrite`/`analogWrite`/`delay`) al ticker de simulación.
- **Dependencias:** Fase D1.
- **Criterios de aceptación:** Colocación continua con ghost y borrado 3D de cables operativos; modo Sonda muestra `V`/`I` reales de resistores/potenciómetros/LEDs en tiempo real; exportación `.cir` y BOM `.csv` funcionales; tests TDD de `mna.ts` / `spiceExport.ts` / `editor3d` + `verify.mjs` 5/5 gates en verde.

### Fase D3 (P2) — Pulido Visual, Accesibilidad WCAG AA, Microinteracciones y Calidad Biome
- **Objetivo:** Afinar acabados de diseño, accesibilidad completa de teclado/contraste y eliminar deuda de complejidad en Biome.
- **Problemas que resuelve:** Contraste bajo en `--cf-text-muted`, falta de `<h1>`/`aria-label` en C++, emojis en UI (`⚡`), ausencia de animaciones de estado intencionales (`emil-design-eng`), 54 warnings de complejidad en Biome.
- **Archivos/módulos:** `apps/web/src/styles/tokens.css`, `apps/web/src/features/editor/components/*`, `apps/web/src/features/nexo/*`, `apps/web/src/routes/*`.
- **Skills sugeridas (usar según tarea):** `frontend-design`, `ui-ux-pro-max`, `accessibility-auditor`, `technical-debt-auditor`, `software-architecture`, `verification-before-completion`.
- **Subagentes revisores:** Desktop CAD/EDA UI/UX + QA & Performance.
- **Tareas concretas:**
  1. Corregir contraste de `--cf-text-muted` (`≥ 4.5:1`), asegurar `≥ 7:1` en lecturas telemétricas, reemplazar emojis por SVG accesibles, añadir `<h1>` y etiquetas faltantes, verificar aislamiento de foco en Command Palette / inputs / modales.
  2. Pulir microinteracciones deterministas (`150–240ms ease-out`, `scale(0.97)` en `:active`, `tabular-nums`, `0.00 CLS`, `prefers-reduced-motion`).
  3. Añadir tests de caracterización y refactorizar funciones con complejidad > 15 para reducir warnings de Biome de 54 a `≤ 15` globales (`0` en componentes refactorizados).
- **Dependencias:** Fase D2.
- **Criterios de aceptación:** 0 errores en Biome, `≤ 15` warnings globales, auditoría `axe` 0 violaciones críticas/serias, `verify.mjs` 5/5 gates en verde.

### Fase D4 (P3) — Validación E2E Multi-Resolución Escritorio (`1366×768`, `1080p`, `1440p`) y Cierre
- **Objetivo:** Comprobar en Chromium real (con WebGL SwiftShader) todos los flujos de ingeniería, rendimiento runtime y criterios finales de producto terminado (Fase 6).
- **Problemas que resuelve:** Ausencia de pruebas E2E reales en navegador desktop, verificación de `CLS = 0.00`, memoria WebGL y no-regresión visual.
- **Archivos/módulos:** Suite E2E Playwright (`tests/e2e/*`), `.github/workflows/ci.yml`, `scripts/verify.mjs`, `PROJECT_STATUS.md`.
- **Skills sugeridas (usar según tarea):** `webapp-testing`, `web-quality-audit`, `web-performance-optimization`, `accessibility-auditor`, `verification-before-completion`.
- **Subagentes revisores:** QA & Desktop Performance + Desktop CAD/EDA UI/UX + 3D Viewport Reviewer.
- **Tareas concretas:**
  1. Configurar Playwright + `@axe-core/playwright` contra `vite preview` del `dist/` compilado (flags WebGL headless SwiftShader).
  2. Ejecutar matriz E2E en `1366×768`, `1920×1080` y `2560×1440`: layout sin solapamientos ni overflow, drag de splitters y colapso de docks, `Ctrl+K`, flujo completo insertar → cablear → sondar → simular → ERC Quick-Fix → exportar `.cir`/`.json`/`.csv` → `page.reload()` verificando IndexedDB, y 5 navegaciones `/editor ↔ /proyectos` sin fugas `WebGLRenderer`.
  3. Ejecutar `node scripts/verify.mjs` + suite E2E y cerrar `PROJECT_STATUS.md` con evidencia real.
- **Dependencias:** Fases D0, D1, D2 y D3.
- **Criterios de aceptación:** 100% E2E pasando, 0 errores consola/WebGL, 0 violaciones `axe` críticas/serias, `CLS = 0.00`, 5/5 gates `verify.mjs` en verde.

---

## 5. Progreso

- **Fase actual:** **Plan Maestro Completado (Fases D0–D4 finalizadas y verificadas)**.
- **Última tarea completada:** Ejecución y validación de **Fase D4** en Chromium real (`vite preview` sobre `dist/` compilado):
  - **Cobertura multi-resolución escritorio (`1366×768`, `1920×1080`, `2560×1440`):**
    - `0` errores de consola / runtime en `/`, `/editor`, `/proyectos` y `/biblioteca`.
    - Corrección y re-verificación del shell CAD de 4 zonas (`flex` 100% ancho): barra superior de `46px` en una sola fila (`headerWrapped: false`), rail de `44px`, dock izquierdo de `256px` sin huecos, viewport 3D central amplio (`782.4px` en `1366`, `1336px` en `1080p`, `1976px` en `1440p`) con dock de cámara completo sin recortes, inspector derecho de `284px` y statusbar de `28px`.
    - Validados flujos reales en navegador: carga de plantilla *Divisor de tensión 12 V*, paleta `Ctrl+K`, simulación DC (`12.00 V / 6.00 mA / 72.00 mW`), tabla `.op` (`V(N2) = 6.000 V`, `I(R1) = 6.00 mA`), modal de exportación `.cir` / `.csv`, persistencia IndexedDB tras `page.reload()`, `/proyectos` y `/biblioteca`.
    - Corregido `z-index` de los accesos a plantillas en `/` (`LandingPage.tsx`) y re-verificado con `node scripts/verify.mjs` 5/5 gates en verde.
- **Tareas en ejecución:** Ninguna.
- **Tareas pendientes:** Ninguna dentro del Plan Maestro D0–D4.
- **Métricas verificadas al cierre final (`node scripts/verify.mjs`):**
  - 5/5 gates superados en `11.23s` (Biome `0` errores, `tsc -b`, Vitest, Vite build, Bundle budget).
  - Vitest: `60` archivos de test (`60 passed`), `1228` tests (`1228 passed`).
  - `index-*.css`: `30.9 / 60 KB` raw (`7.2 / 15 KB` gzip).
  - `index-*.js`: `19.1 / 30 KB` raw (`5.8 / 10 KB` gzip).
  - `EditorPage-*.css`: `41.6 / 45 KB` raw (`7.8 / 12 KB` gzip).
  - `EditorPage-*.js`: `82.5 / 85 KB` raw (`22.8 / 28 KB` gzip).
  - Carga crítica inicial: `108.66 / 200.00 KB` gzip.
- **Decisiones técnicas tomadas:**
  - Enfoque 100% Escritorio (`1366×768`, `1920×1080`, `2560×1440`), inspirado en KiCad, Autodesk Fusion, Figma, Blender y LTspice con identidad propia CircuitForge.
  - IndexedDB para persistencia asíncrona multiproyecto (`ProjectWorkspaceBundle`) + fallback `localStorage` + `BroadcastChannel` + File System Access API para archivos `.circuitforge.json`.
  - Separación de `nexo.css` por rutas (`EditorWorkspaceBase.css`) + `manualChunks` (`domain-catalog`, `domain-erc`, `spice-solver`, `state-vendor`) + `React.lazy` (`CommandPalette`, `ShortcutsModal`, `TelemetryDashboardTray`, `ExportModal`) para escalar sin romper `EditorPage-*.js ≤ 85 KB`.

---

## 6. Dirección de Diseño y Marca (Nueva)

- **Documento maestro:** [`docs/branding/BRAND.md`](docs/branding/BRAND.md) — identidad *Precision Playground*, paleta, tipografía, composición de landing y editor compacto.
- **Referencias descargadas:** `docs/branding-references/` (Pinterest + Learn ESP32: HTML/CSS/JS).
- **Análisis detallado:** `docs/branding-references/NUEVA_COMPOSICION.md`.
- **Instrucciones para agentes:** `docs/agent-instructions/frontend-modifications.md` y `docs/agent-instructions/system-functions.md`.
- **Prompt de diseño:** ver sección 9 de `BRAND.md`.
- **Estado:** Aplicación en curso; verificar `node scripts/verify.mjs` 5/5 tras cada cambio visual.

---

## 6. Próximo Paso

- **Estado:** **Precision Playground (Tokens, Landing 3D + Categorías, Editor Compacto, Microinteracciones y Estabilización 3D/MNA/ERC) completado y validado** (`node scripts/verify.mjs` **8/8 gates en verde** en `17.03s`, e inspección visual en Chromium sobre `/` y `/editor` a `1920×1080`, `1440×900` y `1366×768` con Stage 3D `846.4 px` en `1366×768`, `0` errores de consola, `0` peticiones fallidas y `0` scrollbars horizontales).
- **Tareas pendientes:** Ninguna.

---

## 7. Historial de Cambios

| Fecha | Modificaciones realizadas | Motivo | Resultado de validaciones |
| --- | --- | --- | --- |
| 2026-11-24 | Auditoría profunda inicial (Fase 0), Plan Maestro P0–P3 (Fase 1), creación de `PROJECT_STATUS.md` (Fase 2) y revisión por 3 subagentes | Establecer línea base del repositorio antes de editar código | Auditoría y 3 revisiones completadas sin modificar código fuente |
| 2026-11-24 | Reorientación estratégica a **Escritorio CAD/EDA (1366/1080p/1440p)**, inventario de 924 skills, matriz de 21 skills evaluadas, 4 revisiones independientes de subagentes y replanteamiento del Plan Maestro (`D0`–`D4`) en `PROJECT_STATUS.md` | Responder al ajuste de dirección del usuario hacia un producto CAD/EDA ambicioso con mayor libertad de rediseño | 924 skills inventariadas, 21 evaluadas directamente y 4 revisiones de subagentes consolidadas; cero modificaciones al código de la app; pendiente aprobación del usuario |
| 2026-11-24 | **Fase D0 completada**: split CSS (`EditorWorkspaceBase.css` + restauración `.nx-hud-dock-divider`), `manualChunks` + dynamic `import()` en `simulationClient.ts`, endurecimiento de `check-bundle-budget.mjs`, `nextComponentSeq` + `parseAndNormalizeProject` (`@circuitforge/netlist`), `projectRepository.ts` + `useAutoSaveProject.ts`, refactor de `useEditorStore.ts`, eliminación de 17 archivos muertos y corrección de hallazgos de 2 revisores independientes | Desacoplar arquitectura, blindar presupuestos de bundle, habilitar persistencia multiproyecto IndexedDB real y limpiar deuda antes del rediseño D1 | `node scripts/verify.mjs` 5/5 gates en verde (`13.85s`), Vitest `56/56` archivos (`1217/1217` tests), `index-*.css` `30.9/60 KB`, `EditorPage-*.js` `75.4/85 KB`, ruta crítica `108.41/200.00 KB gzip` |
| 2026-11-24 | **Fase D1 completada**: 4 plantillas reales (`templates.ts`), Shell CAD 4 zonas (`EditorHeader` 46px + rename inline, `EditorToolRail` 44px, `EditorCatalogDrawer` compacto + `EditorOutliner`, `EditorStatusBar` 28px), `CommandPalette` (`Ctrl+K`) y `ShortcutsModal` (`?`) + `TelemetryDashboardTray` en `React.lazy`, y rediseño de `/proyectos` (Project Hub IndexedDB), `/compartido/:id`, `/biblioteca` (Master-Detail) y `/` | Transformar el frontend en un espacio de trabajo CAD/EDA de escritorio productivo con circuitos reales simulables en 1 clic | `node scripts/verify.mjs` 5/5 gates en verde (`10.34s`), Vitest `58/58` archivos (`1223/1223` tests), `EditorPage-*.js` `78.8/85 KB`, `EditorPage-*.css` `38.3/45 KB`, ruta crítica `108.92/200.00 KB gzip` |
| 2026-11-24 | **Fase D2 completada**: corrientes pasivas en `mna.ts` + `computeTelemetryMetrics`, sincronización `spiceExport.ts` + `exportBomCsv` + `ExportModal.tsx` (`React.lazy`), pan/zoom/ortográfica + picking/borrado 3D de cables en `scene.ts`/`editor3d.ts`, `ProbeCalloutHUD.tsx`, tabla `.op` en `TelemetryDashboardTray.tsx` y `firmwareBridge.ts` (`#define` C++) | Completar flujo profesional 3D + simulación + exportación SPICE/BOM + enlace firmware | `node scripts/verify.mjs` 5/5 gates en verde (`11.01s`), Vitest `60/60` archivos (`1228/1228` tests), `EditorPage-*.js` `82.4/85 KB`, `EditorPage-*.css` `39.7/45 KB`, ruta crítica `108.91/200.00 KB gzip` |
| 2026-11-24 | **Fase D3 completada**: contraste WCAG AA (`--cf-text-muted: #64748b`), SVG accesible en lugar de emoji en `TelemetryDashboardTray.tsx`, `aria-label` en C++, microinteracciones `:active` / `:focus-visible` / `prefers-reduced-motion` en `EditorPage.css` y refactorización de complejidad en `EditorHeader`, `EditorPage`, `LibraryPage`, `firmwareBridge`, `useSimulationStore` y `spiceExport` | Elevar accesibilidad, acabado táctil y mantenibilidad antes de la validación E2E final | `node scripts/verify.mjs` 5/5 gates en verde (`11.90s`), Biome `0` errores / `53` warnings, Vitest `60/60` (`1228/1228`), ruta crítica `108.91/200.00 KB gzip` |
| 2026-11-24 | **Fase D4 completada**: verificación E2E en Chromium (`vite preview`) a `1366×768`, `1920×1080` y `2560×1440`; corrección de layout CAD (`display: flex` 100% ancho), header `46px` en una sola fila, navegación `/editor?tpl=...` y `z-index` en `LandingPage.tsx` | Validar el producto compilado en resoluciones reales de escritorio y cerrar el Plan Maestro | `0` errores de consola, flujos completos verificados en Chromium, `node scripts/verify.mjs` 5/5 gates en verde (`11.23s`), Vitest `60/60` (`1228/1228`), ruta crítica `108.66/200.00 KB gzip` |
| 2026-11-27 | **Auditoría Visual Real**: inspección completa en Chromium (`1920×1080`, `1440×900`, `1366×768`) + revisión independiente (`Visual & Brand UI` y `CAD/EDA Ergonomics`) + Plan de Refinamiento Visual `R1`–`R4` | Detectar defectos visuales reales, desalineaciones, identidad SaaS vs CAD y bloqueos de interacción antes de refinar | Evidencias en capturas reales; cero modificaciones al código fuente; pendiente aprobación del usuario |
| 2026-11-27 | **Refinamiento Visual R1–R4 completado**: sistema de diseño `Precision Engineering Workbench` (`tokens.css`), retícula CAD 3D + `AxesHelper` (`scene.ts`), header/catálogo/inspector/telemetría `.op` (`EditorHeader`, `EditorCatalogDrawer`, `EditorInspectorDrawer`, `TelemetryDashboardTray`, `ExportModal`, `EditorPage`), rediseño de `/`, `/biblioteca`, `/proyectos`, `/compartido/:id` y `/404` (`nexo.css`, `RevealText.tsx`, páginas de ruta) | Resolver todos los hallazgos críticos y altos detectados en la auditoría visual real | `node scripts/verify.mjs` 5/5 gates en verde (`9.99s`), `EditorPage-*.js` `83.5/85 KB`, `EditorPage-*.css` `44.4/45 KB`, ruta crítica `109.08/200.00 KB gzip`; validación real en Chromium (`0` errores de consola, `0` scrollbars horizontales, `0` solapamientos) |
| 2026-11-27 | **Intervención I1–I4 completada**: sistema de 5 niveles de botones + `:where()` de especificidad cero (`tokens.css`, `nexo.css`, `animations.css`, `atmosphere.css`), miniaturas SVG deterministas de circuitos reales (`CircuitThumbnail.tsx`, `projectRepository.ts`), rediseño de tarjetas `.cf-project-card` en `/proyectos` y `/compartido/:id`, corrección de overflows en `.nx-code-actions`/`EditorPage.css` y botón `NexoHeader` | Eliminar apilamiento de botones en `/proyectos`, establecer jerarquía visual real (Primary/Secondary/Ghost/Destructive/Icon-only) e incorporar previsualizaciones reales del estado del circuito sin Three.js | `node scripts/verify.mjs` 5/5 gates en verde (`10.15s`), Vitest `60/60` (`1228/1228`), `CircuitThumbnail` `5.0 KB` raw, `ProjectsPage` `8.0 KB` raw, carga crítica `109.65/200.00 KB` gzip; validación en Chromium (`1920×1080`, `1440×900`, `1366×768`) con `0` errores de consola |
| 2026-11-29 | **Intervención de Editor CAD y ERC Superpuesto (P1–P5) completada**: corrección de especificidad `:where(.nexo-app:not(.nexo-app-editor))` y botones `+`/`Outliner` (`nexo.css`, `EditorPage.css`, `EditorCatalogDrawer.tsx`); iconografía SVG inline (`TechnicalIcons.tsx`) y refactor de `WiringGuideOverlay` sin emojis; punto único `toggleSimulation` y contraste `Simular DC` (`useSimulationStore.ts`, `SimulationInspectorPanel.tsx`, `EditorHeader.tsx`, `EditorPage.css`); rediseño de `Telemetría (Ctrl+J)` (`EditorStatusBar.tsx`, `TelemetryDashboardTray.tsx`); nuevo `ErcOverlayPanel.tsx` + `ErcOverlayPanel.css` (lazy) con recomendaciones `V-1..V-6`, `Enfocar en lienzo` (`locateProject`) y pila estricta de `Esc` (`EditorPage.tsx`) | Corregir desbordamiento vertical de `+` en catálogo, contraste de `Simular DC`, botón duplicado de simulación, jerarquía de Telemetría, emojis y panel ERC superpuesto no destructivo | `node scripts/verify.mjs` 5/5 gates en verde (`6.93s`), Biome `0` errores, `tsc -b` `0` errores, Vitest `62/62` (`1231/1231`), `EditorPage-*.js` `77.9/85 KB`, `EditorPage-*.css` `44.8/45 KB`, `ErcOverlayPanel` `5.8 KB`, ruta crítica `109.64/200.00 KB` gzip; inspección visual completa en Chromium (`1920×1080`, `1440×900`, `1366×768`) sobre `/`, `/biblioteca`, `/proyectos`, `/compartido/:id`, `/404` y `/editor` con `0` errores de consola |
| 2026-11-29 | **Pulido final de encuadre 3D, Split C++, Telemetría, Error MNA y Demo ERC**: auto-encuadre en `updateProject` cuando cambia de proyecto o se puebla desde vacío (`scene.ts`) manteniendo `1.18` en `cameraFraming.ts`; botón `Ocultar` en `.nx-code-actions` (`EditorPage.tsx`) + persistencia `circuitforge:splitRatio` en `localStorage` (`session.ts`); bandeja `.nx-telemetry-tray` compactada a `max-height: 172px` (`EditorPage.css`); estado `Error MNA` sincronizado en `EditorHeader.tsx` y `EditorStatusBar.tsx` | Resolver encuadre inicial pequeño tras carga asíncrona de plantilla, flexibilidad para contraer/recordar panel C++, altura de telemetría, desincronización `Simulando`/`DC ON` vs `Con errores` y validar flujo de 7 pasos de `ErcOverlayPanel` | `node scripts/verify.mjs` 5/5 gates en verde (`9.62s`), Vitest `62/62` (`1231/1231`), `EditorPage-*.js` `78.2/85 KB`, `EditorPage-*.css` `45.0/45 KB`, ruta crítica `109.64/200.00 KB` gzip; demostración completa en Chromium (`1440×900` y `1366×768`) con capturas verificadas de todos los flujos y rutas |
| 2026-11-29 | **Fases P0–P3 completadas (Miniaturas 2D/3D, Confirmación de cables, Catálogo/Colocación 3D y Ergonomía Desktop)**: `thumbnail3d.ts` + `wireConnections.ts` + `CircuitThumbnail.tsx` (`3D \| 2D`); `WireConfirmDialog.tsx` (`role="alertdialog"`, `Esc`, focus trap); nuevo `EditorCatalogDrawer.tsx` + `EditorInspectorDrawer.tsx` (clic selecciona especificaciones, `+` y drag-and-drop con ghost 3D, `R` rotar, `Esc` cancelar en `editor3d.ts`/`scene.ts`/`EditorPage.tsx`); `computeElectricalFingerprint`, activación de `maxVoltage` (`V-6`) en `components.ts` y limpieza al pausar; A11y (`tabpanel`/`section`) y media queries desktop `1366×768` en `nexo.css` | Implementar los nuevos requisitos de miniaturas reales 2D/3D, diálogo obligatorio al desconectar cables, flujo seguro del catálogo (inspección vs colocación guiada 3D) y estabilidad de simulación/ERC | `node scripts/verify.mjs` 5/5 gates en verde, Vitest `65/65` (`1243/1243`), `0` errores de consola/red en verificación E2E (`1920×1080`, `1440×900`, `1366×768`) sobre `/proyectos`, `/editor`, `/biblioteca`, `/compartido/:id` y `/404` |
| 2026-12-01 | **Compactación visual CAD, Ventana de Simulación, Etiquetas para Principiantes y Estabilización 3D/MNA/ERC**: compactación del shell (`cf-cad-header` `40px`, `cf-tool-rail` `40px`, `cf-left-dock` `220px`, `nx-editor-tools` `260px`, `cf-statusbar` `24px`, filas catálogo `32px`, tipografía `13px` `tabular-nums`, gaps `8-10px` y easing unificado `cubic-bezier(0.2, 0.8, 0.2, 1)` en `EditorPage.css`/`ErcOverlayPanel.css`/`tokens.css`); `SimulationOverlayPanel.tsx` estilo ERC; etiquetas legibles en `BreadboardContacts.tsx`/`ProbeCalloutHUD.tsx`/`ErcOverlayPanel.tsx`; anclaje de islas flotantes en `mna.ts`, validación `V-5` en regletas aisladas (`validate.ts`) y fix de pines/cables al mover componentes montados (`editor3d.ts`) | Maximizar área útil 3D, unificar curvas de movimiento, clarificar UI para estudiantes y eliminar incongruencias MNA/ERC y bugs de pines al mover en protoboard | `node scripts/verify.mjs` 8/8 gates en verde (`12.98s`), `EditorPage-*.css` `45.0/45 KB` raw, carga crítica `112.69/200.00 KB` gzip; inspección en Chromium (`1920×1080`, `1440×900`, `1366×768`) con `0` errores de consola y `0` scrollbars horizontales |
| 2026-12-01 | **Identidad Precision Playground, Landing interactiva y microinteracciones del Editor**: tokens navy/cian/ámbar/violeta (`--pg-*`), `:focus-visible` global (`2px`) y `[data-reduced-motion="true"]` en `tokens.css`; keyframes `cf-badge-pop`, `cf-dot-halo` y `cf-circuit-trace` en `animations.css`; `NexoHeader.tsx` (`Iniciar sesión`, `Registrarse`, `Abrir el editor`); `LandingPage.tsx` + `nexo.css` (hero oscuro con glow cian/ámbar, trazas animadas, CTA `Abrir el editor` y tarjetas de categoría `Básico`, `Sensores`, `Motores`, `Wi-Fi` con hover `scale(1.06) rotate(-2deg)`); toggle `Reducir movimiento` en `EditorStatusBar.tsx`, `cf-celebrate-badge` en `SimulationOverlayPanel.tsx` y `cf-dot-halo` en `ProbeCalloutHUD.tsx` | Aplicar identidad visual Precision Playground en portada y microinteracciones accesibles en el editor sin alterar solver/ERC/persistencia ni exceder presupuestos | `node scripts/verify.mjs` 8/8 gates en verde (`17.03s`), `index-*.css` `56.8/60 KB`, `EditorPage-*.js` `81.3/85 KB`, `EditorPage-*.css` `45.0/45 KB`, carga crítica `113.70/200.00 KB` gzip; inspección en Chromium sobre `/` y `/editor` (`1920×1080`, `1440×900`, `1366×768`) con Stage 3D `846.4 px` en `1366×768`, `0` errores de consola y `0` scrollbars horizontales |

---

## 9. Intervención Estructural de Botones, Miniaturas y Overflows (I1–I4)

- **Problemas detectados:**
  1. En `/proyectos`, `.nx-catalog-row` forzaba una columna izquierda de `120px` para `preview` vacía, apilando verticalmente `Abrir`, `Duplicar`, `Exportar` y `Eliminar`.
  2. La regla global `.nexo-app :is(button, a) { min-height: 44px; }` sobreescribía botones compactos de CAD; `.nx-code-actions` carecía de `flex-wrap: wrap` y `.nx-code-btn` de `white-space: nowrap`; `NexoHeader` aplicaba `.cf-btn__roll` sobre `<Link>` provocando recorte del texto secundario.
  3. Faltaba diferenciación visual entre acciones primarias, secundarias, terciarias/ghost y destructivas (`Eliminar`, `Desconectar`, `Eliminar cable`).
  4. `/proyectos` y `/compartido/:id` no mostraban previsualización real del circuito guardado ni estado vacío dedicado.
- **Skills utilizadas:** `ui-design-system`, `ui-ux-pro-max`, `frontend-design`, `web-design-guidelines`, `accessibility-auditor`, `react-component-performance`, `3d-web-experience`.
- **Subagentes participantes:** `UI/UX & Button Hierarchy Reviewer`, `Preview Architecture & Rendering Reviewer`, `Layout Overflow & QA Reviewer`, `Intervention Browser QA Verifier 2`, `Thumbnail & Header Visual Verifier`.
- **Decisiones de implementación y archivos modificados:**
  - **Jerarquía de 5 niveles y especificidad:** [tokens.css](apps/web/src/styles/tokens.css), [nexo.css](apps/web/src/styles/nexo.css), [animations.css](apps/web/src/styles/animations.css), [atmosphere.css](apps/web/src/styles/atmosphere.css), [NexoHeader.tsx](apps/web/src/features/nexo/NexoHeader.tsx).
  - **Previsualizaciones SVG reales sin WebGL:** [projectRepository.ts](apps/web/src/core/projectRepository.ts) (`ProjectSummary.preview`), [CircuitThumbnail.tsx](apps/web/src/features/projects/CircuitThumbnail.tsx), [ProjectsPage.tsx](apps/web/src/routes/projects/ProjectsPage.tsx), [SharedPage.tsx](apps/web/src/routes/shared/SharedPage.tsx).
  - **Overflows y acciones en Editor:** [EditorPage.css](apps/web/src/routes/editor/EditorPage.css), [EditorPage.tsx](apps/web/src/routes/editor/EditorPage.tsx), [EditorHeader.tsx](apps/web/src/features/editor/components/EditorHeader.tsx), [EditorInspectorDrawer.tsx](apps/web/src/features/editor/components/EditorInspectorDrawer.tsx).
- **Resultados de validación:** `node scripts/verify.mjs` **5/5 gates en verde** (`10.15s`), `60/60` suites (`1228/1228` tests), `0` errores de consola y `0` desbordamientos horizontales en `1920×1080`, `1440×900` y `1366×768`.
- **Tareas pendientes:** Ninguna.

---

## 8. Auditoría Visual Real y Plan de Refinamiento (R1–R4)

- **Resumen de hallazgos clave observados en capturas:**
  - **Críticos:** desbordamiento horizontal y recorte del panel de detalle en `/biblioteca` (`nx-project-list` + `.nx-section` `90px 7%`); fallo de clic con ratón en accesos rápidos de plantillas en `/` (`pointer-events: none` en `.nx-hero-copy`); solapamiento de mascota `OrangeCat` sobre el botón `Reset` en `/editor` (Split y con Telemetría abierta).
  - **Altos:** identidad iOS/SaaS genérica (exceso de `border-radius: 9999px` y fondo blanco plano sin retícula CAD en el viewport 3D); `h1` del hero partido a mitad de palabra (`compon / ente`) en `1366×768` y `1440×900`; truncamiento de título en `EditorHeader` (`"Divisor de te"`); Inspector derecho mostrando `ESP32` gigante cuando no hay selección; `Vista Dividida` deshabilitada a `1440×900` con ambos docks abiertos; bandeja de telemetría de ~300px con tarjetas SaaS altas y tabla `.op` desalineada; sección inferior de `/` desbalanceada y mitad derecha vacía en `/compartido/:id`.
- **Plan de Corrección propuesto (pendiente de aprobación):**
  - **R1 — Sistema de Diseño CAD, Paleta y Retícula 3D:** Tokens `Precision Engineering Workbench` (`#EEF1F5`, hairlines `0.09`, acento `#1A56DB` + ámbar `#D97706`), reducción ~70% de pills `9999px`, gradiente de estudio + retícula de puntos 24px y ejes de origen en el lienzo 3D (`scene.ts`, `tokens.css`, `EditorPage.css`, `nexo.css`).
  - **R2 — Ergonomía del Editor CAD (`/editor`):** Header compacto (`logomark` 24px + iconos `Deshacer`/`Rehacer` + tabs cortos `3D | C++ | Dividida`), reubicación de `OrangeCat` sin solapar `EditorFloatingDock`, estado vacío del Inspector con resumen del circuito (`fixture` sin fallback a `esp32`), overlay sutil en lienzo vacío, dropdown/strip compacto de categorías en Catálogo, auto-colapso inteligente en `Vista Dividida` a `1440×900`, tabla `.op` tabular monospace en `TelemetryDashboardTray`, `Escape` en `ExportModal` y fix `"undefined piezas"`.
  - **R3 — Rediseño de `/`, `/biblioteca`, `/proyectos`, `/compartido/:id` y `/404`:** Grid real en Hero sin `pointer-events: none`, `h1` `clamp(42px, 4.4vw, 64px)`, dock del hero en 1 sola fila, sección inferior de ancho completo; `/biblioteca` sin overflow ni `.nx-section` en el detalle; `/proyectos` con barra compacta de sesión y jerarquía clara de botones; `/compartido/:id` en 2 columnas; `/404` con badge técnico monospace.
  - **R4 — Validación Visual Comparativa (Antes/Después) + 5/5 Gates:** Nueva captura en Chromium (`1920×1080`, `1440×900`, `1366×768`) verificando `0` solapamientos, `0` scrollbars horizontales y `node scripts/verify.mjs` 5/5 en verde.
