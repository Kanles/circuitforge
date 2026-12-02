# CircuitForge — Documentación técnica

| Ficha | Valor |
| --- | --- |
| Versión del producto | 0.1.0 |
| Revisión documental | 2026-11-30 |
| Producción | [circuitforge-mu.vercel.app](https://circuitforge-mu.vercel.app/) |
| Fuente principal | Código del repositorio `circuitforge` |

> **Alcance.** Esta guía describe la arquitectura y el comportamiento que se pueden comprobar en el repositorio. Distingue las capacidades implementadas de las recomendaciones y registra fechas para cifras que cambian con el código.
>
> **Límites funcionales.** La persistencia de proyectos es local al navegador; la simulación documentada es DC; el panel C++ permite editar y exportar código, pero no compilarlo ni ejecutarlo desde CircuitForge. La ruta `/compartido/:id` muestra plantillas y metadatos incluidos en el build, no publica proyectos locales de usuarios.

## Navegación

- [1. Resumen ejecutivo y arquitectura](#1-resumen-ejecutivo-y-arquitectura-del-sistema)
- [2. Stack tecnológico y dependencias](#2-stack-tecnol%C3%B3gico-y-dependencias)
- [3. Estructura del proyecto](#3-estructura-del-proyecto)
- [4. Entorno local y variables de entorno](#4-configuraci%C3%B3n-del-entorno-local-y-variables-de-entorno)
- [5. Rutas, componentes y lógica de negocio](#5-rutas-componentes-y-l%C3%B3gica-de-negocio)
- [6. API, modelos de datos e integraciones](#6-api-modelos-de-datos-e-integraciones)
- [7. Seguridad, rendimiento y errores](#7-seguridad-rendimiento-y-manejo-de-errores)
- [8. Pruebas, CI/CD y despliegue](#8-testing-ci-cd-y-despliegue-en-vercel)
- [9. Mantenimiento y contribución](#9-gu%C3%ADa-de-mantenimiento-y-contribuci%C3%B3n)
- [Apéndice A. Referencias de código](#ap%C3%A9ndice-a-referencias-de-c%C3%B3digo-clave)
- [Apéndice B. Glosario](#ap%C3%A9ndice-b-glosario)

---

## 1. Resumen Ejecutivo y Arquitectura del Sistema

### 1.1 Propósito técnico y problema que resuelve

**CircuitForge** es una aplicación web de escritorio para el **diseño, montaje y simulación de circuitos electrónicos** directamente en el navegador. Permite a estudiantes, ingenieros y entusiastas de la electrónica construir circuitos sobre un lienzo interactivo, validar conexiones eléctricas en tiempo real y simular el comportamiento DC (tensión, corriente, potencia) sin necesidad de instalar software local ni disponer de hardware físico.

Problemas que resuelve:
- **Diseño sin barreras de instalación:** Editor CAD/EDA ejecutándose 100 % en el cliente (Vite + React 19 + Three.js).
- **Validación eléctrica en tiempo real:** Reglas deterministas ERC (V-1 a V-6) que impiden o advierten sobre conexiones inválidas antes de construir el hardware físico.
- **Simulación DC en el navegador:** Motor de Análisis Nodal Modificado (MNA) ejecutado en un Web Worker, sin bloquear la interfaz de usuario.
- **Generación de firmware C++:** Exportación automática de `#define` de pines para Arduino UNO, ESP32, Arduino Nano y Raspberry Pi Pico.
- **Persistencia multiproyecto:** Almacenamiento en IndexedDB con fallback a `localStorage`, autoguardado debounced y sincronización entre pestañas mediante `BroadcastChannel`.

### 1.2 Diagrama de arquitectura (Mermaid)

```mermaid
graph TD
    subgraph Cliente [Cliente — Navegador Web]
        subgraph UI [Interfaz de Usuario — React 19]
            LP[LandingPage / /]
            EP[EditorPage /editor]
            PP[ProjectsPage /proyectos]
            SP[SharedPage /compartido/:id]
            NB[NexoHeader]
            CD[EditorCatalogDrawer]
            ID[EditorInspectorDrawer]
            SD[EditorStatusBar]
            CP[CommandPalette Ctrl+K]
        end
        subgraph Estado [Gestión de Estado — Zustand]
            ES[useEditorStore — Proyecto + Historial Undo/Redo]
            NS[useNexoSession — Código C++, notas, vista]
            SS[useSimulationStore — Simulación DC + telemetría]
            ER[useErcStore — Violaciones ERC]
        end
        subgraph Dominio [Capa de Dominio — Paquetes puros TS]
            NL[@circuitforge/netlist — Tipos, invariantes, netlist]
            VL[@circuitforge/validation — Reglas V-1..V-6]
            SV[@circuitforge/solver — MNA DC solver]
        end
        subgraph Persistencia [Persistencia Local]
            IDB[IndexedDB — circuitforge-workspace]
            LS[localStorage — fallback + splitRatio + activeProjectId]
            BC[BroadcastChannel — multi-pestaña]
        end
        subgraph Motor [Motor 3D y Simulación]
            R3F[React Three Fiber / Three.js — Escena 3D]
            WW[Web Worker — simulationClient.ts + solveDC]
        end
    end

    subgraph Externo [Servicios Externos]
        VC[Vercel — Despliegue, Edge, Preview]
        GH[GitHub — Código fuente, CI/CD]
    end

    UI --> ES
    UI --> NS
    UI --> SS
    UI --> IDB
    UI --> LS
    UI --> R3F
    UI --> WW
    ES --> NL
    SS --> VL
    SS --> SV
    ES --> IDB
    ES --> LS
    UI --> BC
    VC -.-> GH
```

### 1.3 Patrones de diseño y decisiones arquitectónicas clave

| Patrón / Decisión | Descripción | Archivo de referencia |
|-------------------|-------------|----------------------|
| **CSR (Client-Side Rendering)** | La aplicación es una SPA renderizada completamente en el cliente mediante Vite + React 19. No hay SSR ni ISR. | `apps/web/src/main.tsx`, `apps/web/vite.config.ts` |
| **Lazy loading por ruta** | Cada ruta pesada (`EditorPage`, `LibraryPage`, `ProjectsPage`, `SharedPage`) se carga con `React.lazy` + `Suspense` para no bloquear el shell inicial. | `apps/web/src/app/router.tsx` |
| **Estado de dominio con Zustand** | El netlist del proyecto, el historial undo/redo y la sesión de usuario viven en stores Zustand, separados de los componentes de UI. | `apps/web/src/lib/editor/useEditorStore.ts`, `apps/web/src/features/nexo/session.ts` |
| **Historial con pila (Memento)** | Undo/Redo implementado con pila `past` / `present` / `future`, límite de 50 entradas, copias estructurales del proyecto. | `apps/web/src/lib/editor/history.ts` |
| **FSM (Máquina de estados finitos)** | El cableado de pines se gestiona con un FSM (`DRAGGING_WIRE`, `SNAPPED_MAGNETIC`, etc.) que evita estados inválidos. | `apps/web/src/features/editor/canvas/editorFSM.ts` |
| **Web Worker para cómputo pesado** | El solver MNA se ejecuta en un Web Worker mediante `simulationClient.ts`; fallback síncrono en entornos sin Worker (Vitest/Node). | `apps/web/src/features/simulation/simulationClient.ts`, `apps/web/src/features/simulation/simulationWorker.ts` |
| **Persistencia en IndexedDB** | Proyectos guardados en IndexedDB (`circuitforge-workspace`) con fallback a `localStorage`. Autoguardado debounced (500 ms) y `visibilitychange`. | `apps/web/src/core/projectRepository.ts`, `apps/web/src/core/useAutoSaveProject.ts` |
| **Fuente de verdad única (netlist)** | El `Project` de `@circuitforge/netlist` es la fuente de verdad; el lienzo 3D y los símbolos son vistas derivadas. | `packages/netlist/src/types.ts` |
| **Reglas deterministas ERC** | Validación de conexiones mediante 6 reglas puras (V-1 a V-6) sin LLM, testeables y explicables. | `packages/validation/src/validate.ts` |
| **Chunking manual por dominio** | Vite/Rolldown separa chunks: `react`, `router`, `three`, `state-vendor`, `domain-catalog`, `domain-erc`, `spice-solver`. | `apps/web/vite.config.ts` |
| **Sin autenticación de usuario** | No hay login, registro ni autorización basada en usuario. El acceso es público por URL. | `apps/web/src/app/router.tsx` |
| **API interna inexistente** | No hay backend ni endpoints HTTP internos. Toda la lógica corre en el cliente. | `apps/web/package.json` (sin dependencias de servidor) |

---

## 2. Stack Tecnológico y Dependencias

### 2.1 Tabla de tecnologías principales

| Capa | Tecnología | Versión | Rol |
|------|-----------|---------|-----|
| Framework UI | React | ^19.3.1 | Interfaz de usuario y renderizado |
| Lenguaje | TypeScript | ^5.9.3 | Tipado estricto en todo el monorepo |
| Build tool / Bundler | Vite | ^8.3.5 | Servidor de desarrollo y build de producción (Rolldown) |
| Enrutado | React Router DOM | ^7.18.4 | Rutas del lado del cliente (`createBrowserRouter`) |
| Gestión de estado | Zustand | ^5.0.16 | Stores de dominio (editor, simulación, sesión) |
| Motor 3D / Gráfico | Three.js | ^0.186.1 | Renderizado WebGL de escena 3D |
| React Three Fiber | @react-three/fiber | ^9.8.2 | Puente React ↔ Three.js |
| Utilidades 3D | @react-three/drei | ^10.7.9 | Componentes y ayudantes para R3F |
| Estilos | CSS nativo + tokens | — | `tokens.css`, `nexo.css`, `animations.css`, `atmosphere.css` (Tailwind listado en devDependencies pero no usado en runtime) |
| Pruebas unitarias | Vitest | ^3.2.7 | Tests de dominio y componentes (entorno Node) |
| Cobertura | @vitest/coverage-v8 | ^5.0.5 | Cobertura de pruebas |
| Linter / Formatter | @biomejs/biome | ^2.2.5 | Lint y formato unificado para todo el monorepo |
| Monorepo / Workspaces | pnpm + Turborepo | pnpm@11.23.0, turbo@^2.5.8 | Gestión de dependencias y orquestación de builds |
| Despliegue | Vercel | — | Hosting estático, builds y previews por rama |
| Solver de dominio | @circuitforge/solver | workspace:* | MNA DC solver, modelos conductuales, exportación SPICE |
| Validación de dominio | @circuitforge/validation | workspace:* | Reglas ERC V-1..V-6 |
| Netlist de dominio | @circuitforge/netlist | workspace:* | Tipos, invariantes, topología del circuito |

> **Nota:** El `package.json` de `apps/web` lista `tailwindcss` y `@tailwindcss/vite` en `devDependencies`, pero el proyecto usa CSS nativo con tokens CSS (`tokens.css`) y no importa Tailwind en el runtime. Tailwind está configurado como plugin de Vite pero no se evidencia su uso activo en los estilos.

### 2.2 Dependencias críticas del `package.json` (apps/web)

| Dependencia | Versión | Rol específico |
|-------------|---------|----------------|
| `@circuitforge/solver` | workspace:* | Solver MNA DC, modelos conductuales (LDR, NTC, batería, servo), exportación SPICE (.cir) y BOM (.csv) |
| `@circuitforge/validation` | workspace:* | Reglas ERC V-1..V-6, `canConnect()`, `validateCircuit()` |
| `@react-three/drei` | ^10.7.9 | Helpers de Three.js para cámaras, controles, utilidades de escena |
| `@react-three/fiber` | ^9.8.2 | Renderizador React para Three.js (escena 3D del laboratorio) |
| `react` | ^19.3.1 | Framework de interfaz de usuario |
| `react-dom` | ^19.3.1 | Renderizado de React en el DOM |
| `react-router-dom` | ^7.18.4 | Enrutado del lado del cliente con lazy loading por ruta |
| `three` | ^0.186.1 | Motor WebGL para renderizado 3D de componentes y protoboard |
| `zustand` | ^5.0.16 | Gestión de estado global ligero para stores de dominio |

**DevDependencies:**
| Dependencia | Versión | Rol |
|-------------|---------|-----|
| `@circuitforge/netlist` | workspace:* | Tipos y topología del netlist (uso en tests de integración) |
| `@tailwindcss/vite` | ^4.3.3 | Plugin de Vite para Tailwind CSS |
| `@types/node` | ^26.6.5 | Tipos de Node.js para entorno de pruebas |
| `@types/react` | ^19.2.7 | Tipos de React |
| `@types/react-dom` | ^19.2.7 | Tipos de React DOM |
| `@types/three` | ^0.186.0 | Tipos de Three.js |
| `@vitejs/plugin-react` | ^6.1.2 | Plugin de Vite para React (HMR, JSX) |
| `@vitest/coverage-v8` | ^5.0.5 | Generación de cobertura de pruebas |
| `tailwindcss` | ^4.3.3 | Framework de CSS utilitario (configurado, uso limitado) |
| `typescript` | ^5.9.3 | Compilador y checker de tipos |
| `vite` | ^8.3.5 | Servidor de desarrollo y bundler |
| `vitest` | ^3.2.7 | Framework de pruebas unitarias |

**Dependencias del monorepo raíz (`package.json`):**
| Dependencia | Versión | Rol |
|-------------|---------|-----|
| `@biomejs/biome` | ^2.2.5 | Linter y formateador para todo el repositorio |
| `rimraf` | ^6.0.1 | Eliminación de directorios en scripts de limpieza |
| `turbo` | ^2.5.8 | Orquestador de tareas del monorepo (build, test, typecheck) |
| `typescript` | ^5.9.3 | Tipado estricto del monorepo |

---

## 3. Estructura del Proyecto

### 3.1 Árbol de directorios comentado

```
circuitforge/
├── .github/                  # CI/CD y flujos de GitHub Actions
├── agents/                   # Instrucciones de agentes especializados (component-migrator, build-checker, etc.)
├── apps/
│   └── web/                  # Aplicación frontend principal (React + Vite)
│       ├── index.html        # Punto de entrada HTML con <div id="root">
│       ├── vite.config.ts    # Configuración de Vite: plugins, alias @, manualChunks, puerto 5173
│       ├── vitest.config.ts  # Configuración de Vitest: entorno node, alias @, patrones de test
│       ├── tsconfig.json     # Configuración de TypeScript (extends tsconfig.base.json, paths @/*)
│       └── src/
│           ├── main.tsx      # Punto de entrada React: RouterProvider + StrictMode en #root
│           ├── app/
│           │   ├── router.tsx    # Definición de rutas con createBrowserRouter y React.lazy
│           │   └── AppShell.tsx  # Shell de la app: header condicional, main con Outlet, foco y scroll
│           ├── routes/
│           │   ├── landing/LandingPage.tsx       # Página de inicio con escena 3D hero (NexoScene)
│           │   ├── editor/EditorPage.tsx         # Editor principal: canvas 3D, catálogo, inspector, simulación, firmware C++
│           │   ├── editor/EditorPage.css         # Estilos específicos del editor
│           │   ├── editor/EditorWorkspaceBase.css # Estilos base del workspace del editor
│           │   ├── projects/ProjectsPage.tsx     # Project Hub: proyectos IndexedDB, plantillas, import/export
│           │   ├── shared/SharedPage.tsx         # Página de circuito compartido por ID
│           │   └── not-found/NotFoundPage.tsx    # Página 404
│           ├── features/
│           │   ├── editor/                       # Componentes del editor (catálogo, inspector, dock, HUD, shortcuts, etc.)
│           │   ├── nexo/                         # Escena 3D (NexoScene), sesión, controlador de proyecto, capacidades
│           │   ├── simulation/                   # Stores de simulación, Web Worker, cliente, firmware bridge, ERC store
│           │   ├── projects/                     # CircuitThumbnail (miniaturas de proyectos)
│           │   └── landing/                      # useAssemblyTimeline, CircuitAssembly
│           ├── core/
│           │   ├── projectRepository.ts          # Repositorio de proyectos: IndexedDB, localStorage, BroadcastChannel
│           │   ├── useAutoSaveProject.ts         # Autoguardado debounced e hidratación desde IndexedDB
│           │   └── templates.ts                  # Plantillas de circuitos predefinidas (divisor, LED, LDR, relé)
│           ├── lib/
│           │   ├── editor/
│           │   │   ├── useEditorStore.ts         # Store Zustand: proyecto, historial, acciones de edición
│           │   │   └── history.ts                # Pila undo/redo (past/present/future, límite 50)
│           │   ├── fixtures/
│           │   │   ├── components.ts             # Catálogo de componentes (CATALOG, CATALOG_INDEX)
│           │   │   └── projects.ts               # Fixtures de proyectos
│           │   └── cx.ts                         # Utilidad minimal de concatenación de clases CSS
│           ├── styles/
│           │   ├── tokens.css                    # Tokens de diseño (colores, tipografía, espaciado, sombras)
│           │   ├── nexo.css                      # Estilos globales de la aplicación
│           │   ├── animations.css                # Animaciones y transiciones
│           │   └── atmosphere.css                # Estilos de atmósfera y entorno
│           └── assets/
│               ├── components/*.webp             # Imágenes de componentes electrónicos (70+ archivos .webp)
│               └── fonts/manrope.ttf             # Tipografía Manrope
│           └── ui/
│               ├── Button.tsx, Input.tsx, Panel.tsx, Chip.tsx, ...
│               ├── SchematicSymbol.tsx           # Símbolos esquemáticos de componentes
│               ├── TechnicalIcons.tsx            # Iconografía SVG inline
│               ├── RevealText.tsx, Atmosphere.tsx, ViolationMessage.tsx, ...
│               └── index.ts                      # Exportes del sistema de UI
├── packages/
│   ├── netlist/                  # Paquete de dominio: tipos, invariantes, topología del circuito
│   │   ├── src/
│   │   │   ├── types.ts          # PinType, Category, Component, Net, Wire, Mount, Project, etc.
│   │   │   ├── netlist.ts        # Operaciones sobre el proyecto (connectPins, createEmptyProject, etc.)
│   │   │   ├── topology.ts       # Recomputación de nets, materialización de cables
│   │   │   ├── componentRegistry.ts # Registro de definiciones de componentes
│   │   │   ├── breadboard.ts     # Modelo de protoboard (contactos, grupos)
│   │   │   ├── mounting.ts       # Montaje mecánico de componentes en protoboard
│   │   │   ├── importProject.ts  # Parsing y normalización de proyectos importados
│   │   │   └── index.ts          # API pública del paquete
│   ├── solver/                   # Paquete de dominio: solver MNA DC y modelos conductuales
│   │   ├── src/
│   │   │   ├── mna.ts            # Motor de Análisis Nodal Modificado (solveDC)
│   │   │   ├── matrix.ts         # Álgebra lineal: eliminación gaussiana con pivoteo
│   │   │   ├── behavioral.ts     # Modelos conductuales (LDR, NTC, batería, servo, DHT)
│   │   │   ├── digital.ts        # Kernel digital (HIGH/LOW, PWM)
│   │   │   ├── spiceExport.ts    # Exportación a netlist SPICE (.cir) y BOM (.csv)
│   │   │   └── index.ts          # API pública del paquete
│   └── validation/               # Paquete de dominio: reglas ERC V-1..V-6
│       ├── src/
│       │   ├── validate.ts       # Implementación de reglas V-1..V-6 y canConnect()
│       │   ├── rules.ts          # Tipos: Violation, Severity, RuleId, CatalogEntry, Catalog
│       │   └── index.ts          # API pública del paquete
├── scripts/
│   ├── verify.mjs              # Script de verificación: 5 gates (Biome, tsc, Vitest, Vite build, Bundle budget)
│   └── check-bundle-budget.mjs # Verificación de presupuestos de tamaño de chunks
├── docs/                       # Documentación técnica, specs, diseño, referencias
├── vercel.json                 # Configuración de despliegue en Vercel (vite framework, rewrites a index.html)
├── turbo.json                  # Configuración de Turborepo (tasks, dependencias, outputs, caché)
├── pnpm-workspace.yaml         # Workspaces de pnpm (apps/*, packages/*)
├── tsconfig.base.json          # Configuración base de TypeScript para el monorepo
├── biome.json                  # Configuración de Biome (lint, formato, reglas por paquete)
├── package.json                # Monorepo raíz: scripts, engines (Node >=22, pnpm >=10), devDependencies
└── pnpm-lock.yaml              # Archivo de bloqueo de dependencias
```

### 3.2 Convenciones de nombrado y organización

| Convención | Detalle |
|------------|---------|
| **Alias de importación** | `@/` resuelve a `apps/web/src/` (configurado en `vite.config.ts` y `tsconfig.json`) |
| **Paquetes de dominio** | `@circuitforge/netlist`, `@circuitforge/solver`, `@circuitforge/validation` (workspaces de pnpm) |
| **Nombrado de archivos** | `kebab-case` para archivos (`useEditorStore.ts`, `projectRepository.ts`), `PascalCase` para componentes React (`EditorPage.tsx`, `LandingPage.tsx`) |
| **Stores Zustand** | Prefijo `use` (`useEditorStore`, `useSimulationStore`, `useNexoSession`, `useErcStore`) |
| **Componentes lazy** | Se declaran con `React.lazy()` en el router o en la página que los consume, envueltos en `Suspense` |
| **Estilos** | Tokens CSS en `:root` (`--cf-*`, `--nx-*`), archivos CSS por ruta (`EditorPage.css`, `nexo.css`) |
| **Pruebas** | Archivos `.test.ts` y `.test.tsx` colocados junto al código fuente (colocación `src/**/*.test.*`) |
| **Mensajes de error** | En español, sin lanzar excepciones en reglas de validación (retornan `Violation[]` vacío en caso de datos incompletos) |
| **Constantes de almacenamiento** | Prefijo `circuitforge:` para claves de `localStorage` (`circuitforge:splitRatio`, `circuitforge:activeProjectId`, `circuitforge:bundle:*`) |

---

## 4. Configuración del Entorno Local y Variables de Entorno

### 4.1 Prerrequisitos

| Herramienta | Versión mínima | Notas |
|-------------|---------------|-------|
| Node.js | >= 22.0.0 | Especificado en `engines` del `package.json` raíz |
| pnpm | >= 10.0.0 | Gestor de paquetes del monorepo (`packageManager: pnpm@11.23.0`) |
| TypeScript | ^5.9.3 | Verificado con `pnpm run typecheck` |
| Git | Cualquier versión reciente | Control de versiones |

No se requieren herramientas globales adicionales. Todas las dependencias se instalan localmente mediante pnpm workspaces.

### 4.2 Paso a paso: instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd circuitforge

# 2. Instalar dependencias (monorepo completo)
pnpm install

# 3. Ejecutar en modo desarrollo (puerto 5173)
pnpm dev

# 4. Ejecutar pruebas unitarias
pnpm test

# 5. Verificar tipos
pnpm typecheck

# 6. Lint con Biome
pnpm lint

# 7. Build de producción
pnpm build

# 8. Preview del build de producción localmente
pnpm preview

# 9. Verificación completa (5 gates: Biome, tsc, Vitest, Vite build, Bundle budget)
pnpm verify
```

El servidor de desarrollo corre en `http://localhost:5173` (puerto estricto, configurado en `vite.config.ts`).

### 4.3 Variables de entorno (`.env.local`)

El código fuente **no contiene referencias a variables de entorno privadas** (no hay claves de API, URLs de backend ni tokens hardcodeados). Toda la lógica corre en el cliente y la persistencia es local (IndexedDB / `localStorage`).

| Variable | Descripción | Pública / Privada | Valor de ejemplo | Estado en código |
|----------|-------------|-------------------|------------------|------------------|
| `VITE_*` | Cualquier variable expuesta al cliente por Vite | Pública | `VITE_APP_TITLE=CircuitForge` | No utilizada en el código fuente |
| Variables privadas | No se encontraron variables de entorno privadas requeridas por la aplicación | Privada | N/A | No configuradas en el código actual |

> **Nota:** Como la aplicación es estática y se despliega en Vercel sin backend, no se requieren variables de entorno secretas. Si en el futuro se añade un backend (Fastify + Supabase según el stack especificado en `docs/specs/2026-10-25-circuitforge-stack.md`), se deberán definir variables como `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, etc.

---

## 5. Rutas, Componentes y Lógica de Negocio

### 5.1 Mapa de rutas

El enrutado se define en `apps/web/src/app/router.tsx` usando `createBrowserRouter` de React Router DOM v7. Todas las rutas son hijas de `AppShell`.

| Ruta | Propósito | Parámetros | Autenticación | Lazy loading |
|------|-----------|------------|---------------|--------------|
| `/` | Landing page: hero con escena 3D (NexoScene), plantillas rápidas, acceso a rutas principales | Ninguna | No requerida | No (carga inmediata) |
| `/editor` | Editor principal de circuitos: canvas 3D, catálogo, inspector, simulación DC, firmware C++ | Query `tpl` para cargar plantilla (ej. `?tpl=voltage-divider-12v`) | No requerida | Sí (`React.lazy`) |
| `/biblioteca` | Catálogo de componentes electrónicos | Ninguna | No requerida | Sí (`React.lazy`) |
| `/proyectos` | Project Hub: gestión de proyectos guardados en IndexedDB, plantillas, import/export | Ninguna | No requerida | Sí (`React.lazy`) |
| `/compartido/:id` | Ficha de circuito compartido por ID; permite abrir plantilla o proyecto legacy en el laboratorio | `:id` (identificador de plantilla o proyecto) | No requerida | Sí (`React.lazy`) |
| `*` (catch-all) | Página 404 "No encontramos este proyecto" | Ninguna | No requerida | No |

> **¿Cómo se cargan los proyectos compartidos sin backend?** La aplicación es estática y no tiene servidor (§7.4), por lo que `/compartido/:id` **no consulta ninguna API externa**. Resuelve el `:id` contra catálogos embalados en el build del cliente:
> - Plantillas: `findCircuitTemplate(id)` busca en `CIRCUIT_TEMPLATES` (`apps/web/src/core/templates.ts`).
> - Proyectos legacy: `findProject(id)` busca solo metadatos (nombre, resumen, conteos) en `PROJECTS` (`apps/web/src/lib/fixtures/projects.ts`); estos fixtures no contienen netlist.
>
> Al pulsar “Abrir en el laboratorio”, `SharedPage` llama a `instantiateTemplateProject` (clona el proyecto con un ID nuevo), guarda el bundle con `saveProjectBundle(createProjectBundle(...))` en IndexedDB (`apps/web/src/core/projectRepository.ts`, fallback a `localStorage`), activa el proyecto (`setActiveProjectId`), lo carga en `useEditorStore`, restaura código y notas en `useNexoSession` y redirige a `/editor`.

**Manejo de errores de ruta:** Cada ruta tiene un `errorElement` (`RouteError`) que muestra un mensaje amigable con botón de recarga y enlace de regreso al inicio.

### 5.2 Catálogo de componentes clave

| Componente | Archivo | Props principales | Estado interno | Responsabilidad |
|------------|---------|-------------------|----------------|-----------------|
| `AppShell` | `src/app/AppShell.tsx` | Ninguna (usa `Outlet`) | `pathname`, `isEditor` | Shell de la aplicación: header condicional, foco de accesibilidad, scroll al cambiar de ruta |
| `LandingPage` | `src/routes/landing/LandingPage.tsx` | Ninguna | `sceneApi`, `selectedBoard`, `isLedOn`, `viewMode` | Página de inicio con escena 3D hero, plantillas de 1 clic, navegación principal |
| `EditorPage` | `src/routes/editor/EditorPage.tsx` | Ninguna (usa stores) | `snapshot`, `tool`, `activeCadTool`, `catalogOpen`, `toolsOpen`, `zenMode`, `query`, `category`, `pendingPlacement`, `selectedWireId`, etc. | Editor principal: orquesta el canvas 3D, catálogo, inspector, simulación, firmware C++, atajos de teclado, autoguardado |
| `ProjectsPage` | `src/routes/projects/ProjectsPage.tsx` | Ninguna | `savedProjects`, `statusMessage` | Project Hub: listar, crear, abrir, duplicar, exportar, eliminar y importar proyectos |
| `SharedPage` | `src/routes/shared/SharedPage.tsx` | `id` (params) | Ninguna | Ficha de circuito compartido: mostrar metadatos y abrir en el laboratorio |
| `NexoScene` | `src/features/nexo/NexoScene.tsx` | `mode` ("hero" \| "lab"), `snapshot`, `actions`, `onReady`, `className` | API de escena (cámara, vista, placa, LED) | Motor 3D Three.js: renderiza componentes, protoboard, cables y permite interacción espacial |
| `useEditorStore` | `src/lib/editor/useEditorStore.ts` | N/A (Zustand store) | `history`, `project`, `selectedId` | Fuente de verdad del proyecto: añadir/mover/rotar/eliminar componentes, cablear pines, undo/redo, cargar proyecto |
| `useSimulationStore` | `src/features/simulation/useSimulationStore.ts` | N/A (Zustand store) | `isRunning`, `isSolving`, `result`, `metrics`, `error`, `durationMs` | Estado de simulación DC: toggle, ejecución en Web Worker, telemetría (V, I, P), reset |
| `useNexoSession` | `src/features/nexo/session.ts` | N/A (Zustand store) | `code`, `notes`, `view`, `splitRatio`, `help` | Sesión de usuario: código C++, notas, vista (mount/code/split), ratio de división, ayuda contextual |
| `useErcStore` | `src/features/simulation/useErcStore.ts` | N/A (Zustand store) | `violations`, `violationsCount`, `hasError` | Estado de validación ERC: violaciones detectadas, conteo, bandera de error |
| `EditorCatalogDrawer` | `src/features/editor/components/EditorCatalogDrawer.tsx` | `catalogOpen`, `catalog`, `query`, `category`, etc. | Ninguna (props) | Cajón del catálogo de componentes: búsqueda, filtro por categoría, selección para colocación |
| `EditorInspectorDrawer` | `src/features/editor/components/EditorInspectorDrawer.tsx` | `toolsOpen`, `selected`, `fixture`, `project`, `controller`, etc. | Ninguna (props) | Inspector de componente seleccionado: parámetros, notas, cableado |
| `EditorHeader` | `src/features/editor/components/EditorHeader.tsx` | `projectName`, `stats`, `view`, `isSimRunning`, `simError`, etc. | Ninguna (props) | Barra superior del editor: nombre del proyecto, controles de vista, simulación, ERC, atajos |
| `EditorStatusBar` | `src/features/editor/components/EditorStatusBar.tsx` | `activeTool`, `selectedId`, `hasPendingWire`, `ercViolationsCount`, etc. | Ninguna (props) | Barra inferior: herramienta activa, selección, ERC, telemetría resumida |
| `EditorToolRail` | `src/features/editor/components/EditorToolRail.tsx` | `activeTool`, `onSelectTool`, etc. | Ninguna (props) | Rail vertical de herramientas CAD: seleccionar, cablear, sonda, insertar, rotar, atajos |
| `CommandPalette` | `src/features/editor/components/CommandPalette.tsx` (lazy) | `open`, `onAddComponent`, `onLoadTemplate`, etc. | Ninguna (props) | Paleta de comandos (Ctrl+K): añadir componentes, cargar plantillas, toggle simulación, cambiar vista |
| `ExportModal` | `src/features/editor/components/ExportModal.tsx` (lazy) | `open`, `project`, `firmwareCode`, `notes` | Ninguna (props) | Modal de exportación: descargar `.cir` (SPICE), `.csv` (BOM), `main.cpp` |
| `ErcOverlayPanel` | `src/features/editor/components/ErcOverlayPanel.tsx` (lazy) | `open`, `violations`, `project`, `selectedId`, `onLocateComponent` | Ninguna (props) | Panel superpuesto de violaciones ERC V-1..V-6 con recomendaciones y enfoque en lienzo |
| `ProbeCalloutHUD` | `src/features/editor/components/ProbeCalloutHUD.tsx` | `component`, `active` | Ninguna (props) | HUD de sonda: muestra tensión/corriente del componente seleccionado |
| `ActuatorControlHUD` | `src/features/editor/components/ActuatorControlHUD.tsx` (lazy) | `selectedComponent`, `onUpdateParameter`, `onDeselect` | Ninguna (props) | HUD de control de actuadores: ajustar parámetros del componente seleccionado |
| `WireConfirmDialog` | `src/features/editor/components/WireConfirmDialog.tsx` (lazy) | `wire`, `project`, `onCancel`, `onConfirm` | Ninguna (props) | Diálogo de confirmación para desconectar cables (role="alertdialog", focus trap, Esc) |
| `CircuitThumbnail` | `src/features/projects/CircuitThumbnail.tsx` | `project`, `label`, `className` | Ninguna (props) | Miniatura de circuito: vista previa 2D/3D del estado del proyecto |

### 5.3 Lógica central (Core)

#### 5.3.1 Motor de simulación DC (MNA)

**Archivo:** `packages/solver/src/mna.ts`

El solver utiliza **Análisis Nodal Modificado (Modified Nodal Analysis)** para resolver circuitos DC. El flujo es:

1. **Extracción de elementos:** Recorre los componentes del proyecto y crea elementos del solver (resistores, fuentes de voltaje, cortocircuitos, LEDs, diodos, potenciómetros, etc.) basados en el `typeId` y los parámetros de cada componente.
2. **Mapeo de pines a nets:** Construye un mapa `pinKey → netId`. Los pines no conectados reciben un ID virtual único.
3. **Detección de tierra (GND):** Prioridad: (1) pin `gnd` de un componente `gnd_ref`, (2) pin `negative` de la primera `dc_source` o batería, (3) primer pin de tipo `gnd`.
4. **Unión de nodos cortocircuitados:** Usa Union-Find para fusionar nodos conectados por elementos tipo `short` (cables ideales, contactos cerrados).
5. **Construcción de la matriz MNA:** Matriz `[G B; C D]` y vector `[i; e]`.
   - Resistores: estampa conductancia `g = 1/R`.
   - Fuentes de voltaje: estampa corriente desconocida `I_k` y restricción KVL `V_pos - V_neg = V_source`.
   - Fuentes de corriente: inyecta corriente en los nodos correspondientes.
6. **Resolución:** Eliminación gaussiana con pivoteo parcial (`packages/solver/src/matrix.ts`). Si la matriz es singular, retorna error.
7. **Extracción de resultados:** Voltajes por net, corrientes por fuente de voltaje, potencia por componente.

**Tipos de resultado:**
```typescript
interface SolverResult {
  ok: true
  voltages: Record<string, number>      // Voltaje por net (relativo a GND)
  currents: Record<string, number>      // Corriente por rama
  power: Record<string, number>         // Potencia por componente
  sourceIds?: readonly string[]         // IDs de fuentes de voltaje independientes
}
interface SolverError {
  ok: false
  error: string
}
type DCResult = SolverResult | SolverError
```

**Elementos soportados en MNA:** resistor, termistor NTC, LDR, fusible, potenciómetro, fuente DC, batería 9V, LiPo 3S, switch SPST, pushbutton, reed switch, switch SPDT, LED, diodo, diodo zener, diodo schottky, capacitor (circuito abierto en DC), inductor (cortocircuito en DC), cristal (abierto), transformador (abierto), relé SPDT, varistor MOV, DIP switch 4.

**Archivos relacionados:**
- `packages/solver/src/matrix.ts` — Eliminación gaussiana con pivoteo
- `packages/solver/src/behavioral.ts` — Modelos conductuales (LDR, NTC, batería bajo carga, servo, DHT)
- `packages/solver/src/digital.ts` — Kernel digital (HIGH/LOW, PWM)
- `packages/solver/src/spiceExport.ts` — Exportación a netlist SPICE (.cir) y BOM (.csv)
- `apps/web/src/features/simulation/simulationClient.ts` — Cliente asíncrono para Web Worker
- `apps/web/src/features/simulation/simulationWorker.ts` — Ejecución del solver en Web Worker
- `apps/web/src/features/simulation/useSimulationStore.ts` — Store Zustand de simulación

#### 5.3.2 Reglas de validación eléctrica (ERC V-1 a V-6)

**Archivo:** `packages/validation/src/validate.ts`

| Regla | Severidad | Descripción | Condición de bloqueo |
|-------|-----------|-------------|---------------------|
| **V-1** | error | Cortocircuito entre alimentación (`power`) y tierra (`gnd`) en el mismo net | **Bloquea** la conexión (`canConnect` retorna `allowed: false`) |
| **V-2** | warning | Dos pines `power` en el mismo net, o par de tipos incompatibles (digital-power, analog-power, digital-gnd, pwm-gnd) | No bloquea |
| **V-3** | warning | Net con un solo pin (conexión suelta) | No bloquea |
| **V-4** | warning | Polaridad invertida de LED/diodo (ánodo a GND, cátodo a power de una fuente externa) | No bloquea |
| **V-5** | warning | Componente con pines requeridos sin conectar | No bloquea |
| **V-6** | warning | Voltaje del net por encima del `maxVoltage` declarado en el catálogo | No bloquea (requiere tensiones resueltas del solver) |

**Flujo de validación en tiempo real:**
1. Usuario hace clic en un pin (origen).
2. Usuario hace clic en otro pin (destino).
3. `projectController.pin(endpoint)` despacha `PIN_CLICK` al FSM.
4. `canConnect(project, a, b, catalog)` evalúa la conexión hipotética con `ruleV1`.
5. Si `allowed: false`, la conexión se rechaza con el mensaje de la violación.
6. Si `allowed: true`, `connectPins()` se ejecuta y el netlist se actualiza.

#### 5.3.3 Historial undo/redo

**Archivo:** `apps/web/src/lib/editor/history.ts`

Modelo de pila triple: `past` (estados deshacibles), `present` (estado actual), `future` (estados rehacibles). Límite de 50 entradas para acotar memoria. Al empujar un nuevo estado, `future` se descarta y `past` se recorta eliminando la entrada más antigua.

#### 5.3.4 Persistencia de proyectos

**Archivo:** `apps/web/src/core/projectRepository.ts`

- **Almacenamiento primario:** IndexedDB (`circuitforge-workspace`, versión 1, object store `projects` con `keyPath: 'project.id'`).
- **Fallback:** `localStorage` con prefijo `circuitforge:bundle:`.
- **Sincronización multi-pestaña:** `BroadcastChannel` (`circuitforge-projects`).
- **Proyecto activo:** `localStorage` clave `circuitforge:activeProjectId`.
- **Autoguardado:** Debounced a 500 ms, disparado por cambios en `useEditorStore` y `useNexoSession`, y por `visibilitychange` (cuando la pestaña se oculta).
- **Formato del bundle:** `{ schemaVersion: 1, project, firmwareCode, notes, thumbnail? }`.

#### 5.3.5 Plantillas de circuitos

**Archivo:** `apps/web/src/core/templates.ts`

Cuatro plantillas predefinidas, validadas con ERC y simulables con MNA:

| ID | Nombre | Dificultad | Descripción |
|----|--------|------------|-------------|
| `voltage-divider-12v` | Divisor de tensión 12 V | Básico | Dos resistencias 1 kΩ en serie sobre 12 V DC → 6.00 V en nodo medio |
| `led-resistor-5v` | LED + resistencia limitadora 5 V | Básico | Fuente 5 V con resistencia 220 Ω protegiendo LED (~13.6 mA) |
| `sensor-divider-ldr` | Divisor sensor LDR 5 V | Intermedio | Fotorresistencia LDR + R1 10 kΩ para convertir lux en voltaje |
| `relay-spdt-switch` | Conmutación con Relé SPDT | Intermedio | Relé SPDT conmutando carga LED + 330 Ω desde contacto NO |

Cada plantilla incluye código C++ inicial y notas de uso.

#### 5.3.6 Generación de firmware C++

**Archivo:** `apps/web/src/features/simulation/firmwareBridge.ts`

`generateFirmwareDefines(project)` genera directivas `#define` para pines de microcontroladores (Arduino UNO, ESP32, Arduino Nano, Raspberry Pi Pico) conectados a nets activos. Ejemplo de salida:
```cpp
// Mapeo automático generado desde el netlist de CircuitForge
// --- U1 (arduino_uno) ---
#define PIN_U1_D13 13 // -> LED1.anode
```

#### 5.3.7 Flujo de datos de una conexión

**Diagrama de secuencia:** desde que el usuario hace clic en un pin hasta que se renderiza el cable en 3D, se ejecuta la simulación MNA y se autoguarda el proyecto.

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuario
    participant S as NexoScene / contactPicking
    participant F as editorFSM (projectController)
    participant E as useEditorStore
    participant V as canConnect / regla V-1
    participant N as netlist (connectPins, recomputeNets)
    participant H as Historial (Memento)
    participant T as Three.js (scene.ts)
    participant SS as useSimulationStore
    participant C as simulationClient
    participant W as Web Worker (simulationWorker)
    participant M as solver (solveDC + matrix)
    participant A as useAutoSaveProject
    participant R as projectRepository (IndexedDB)

    U->>S: Clic en pin de contacto (raycast / picking)
    S->>F: projectController.pin(endpoint)
    F->>F: FSM: PIN_CLICK (primer pin, luego segundo pin)
    F->>E: connectPins(a, b)
    E->>V: canConnect(project, a, b, catalog)
    V->>V: ruleV1: ¿power + gnd en el mismo net?

    alt Conexión inválida (V-1)
        V-->>E: { allowed: false, violation }
        E-->>U: ErcOverlayPanel muestra violación; FSM rechaza la conexión
    else Conexión válida
        E->>N: connectPins() → recomputeNets (nets y contactos de protoboard)
        E->>H: push del estado (pila undo/redo, límite 50 entradas)
        F->>T: batchDepth → snapshot → scene.ts reconstruye modelos 3D (modelFamilies + anclajes de pines)
        T-->>U: Render 3D: componente, cable y nodos de conexión actualizados
    end

    Note over U, R: Simulación DC (F5 o cambio de parámetros)
    SS->>SS: execute(project) — huella eléctrica evita recálculos innecesarios
    SS->>C: simulationClient.solve(project)

    alt Web Worker disponible
        C->>W: postMessage { type: 'SOLVE_DC', project }
        W->>M: solveDC(project) — extractElements + eliminación gaussiana (matrix.ts)
        M-->>W: DCResult (voltajes, corrientes, potencia por componente)
        W-->>C: postMessage { result, durationMs }
    else Sin Worker (Vitest / Node)
        C->>M: await import('@circuitforge/solver') → solveDC (fallback dinámico)
        M-->>C: DCResult
    end

    C-->>SS: { result, durationMs }
    SS->>SS: computeTelemetryMetrics (tensión máxima, corriente total, potencia total)
    SS-->>UI: EditorHeader, ProbeCalloutHUD, ErcOverlayPanel (V-1..V-6)

    Note over U, R: Autoguardado
    E->>A: suscripción a useEditorStore y useNexoSession (debounce 500 ms)
    A->>R: saveProjectBundle(createProjectBundle(project, code, notes))
    R->>R: IndexedDB (circuitforge-workspace) ← fallback a localStorage
    R->>R: BroadcastChannel (circuitforge-projects) → notifica a otras pestañas
    Note right of R: También al ocultar pestaña (visibilitychange)
    R-->>U: Proyecto persistido
```

---

## 6. API, Modelos de Datos e Integraciones

### 6.1 Endpoints internos o externos

**La aplicación no tiene backend ni endpoints HTTP internos.** Toda la lógica de dominio (simulación, validación, persistencia) ejecuta en el navegador del cliente.

No hay:
- API REST interna
- Endpoints de autenticación
- Webhooks
- Servicios externos de terceros con claves API

Todas las integraciones son locales:
| Integración | Tipo | Propósito | Archivo |
|-------------|------|-----------|---------|
| IndexedDB | Almacenamiento local | Persistencia multiproyecto de bundles de proyecto | `apps/web/src/core/projectRepository.ts` |
| localStorage | Almacenamiento local | Fallback de persistencia, `splitRatio`, `activeProjectId` | `projectRepository.ts`, `session.ts` |
| BroadcastChannel | Comunicación entre pestañas | Notificar cambios de proyectos entre pestañas abiertas | `projectRepository.ts` |
| Web Worker | Cómputo en background | Ejecución del solver MNA sin bloquear la UI | `simulationClient.ts`, `simulationWorker.ts` |
| Selector de archivos y descarga del navegador | Entrada/salida local | Importa mediante `<input type="file">`; exporta mediante `Blob`, URL temporal y `download` | `ProjectsPage.tsx`, `ExportModal.tsx` |

### 6.2 Esquemas de base de datos y tipos TypeScript

#### Netlist — Tipos principales (`packages/netlist/src/types.ts`)

```typescript
// Tipos de pin del sistema (lista cerrada)
export type PinType =
  | 'passive' | 'power' | 'gnd' | 'digital' | 'analog' | 'pwm'
  | 'i2c_sda' | 'i2c_scl' | 'spi_mosi' | 'spi_miso' | 'spi_sck'
  | 'uart_tx' | 'uart_rx'

// Categorías de componentes
export type Category =
  | 'passive' | 'semiconductor' | 'mcu' | 'sensor' | 'actuator'
  | 'esc' | 'source' | 'battery' | 'connectivity'

// Rotaciones permitidas (múltiplos de 90)
export type Rotation = 0 | 90 | 180 | 270

// Valor de parámetro editable
export type ParamValue = number | string | boolean

// Posición y orientación en el lienzo
export interface Position {
  x: number
  y: number
  rotation: Rotation
}

// Referencia a un pin de un componente
export interface PinRef {
  pinId: string
  type: PinType
  netId: string | null   // null = no conectado; un pin pertenece a como máximo un net
}

// Componente colocado en el circuito
export interface Component {
  id: string                    // Ej: "R1", "D1", "U1"
  typeId: string                // Ej: "resistor", "led", "arduino_uno"
  position: Position
  elevation?: number
  params: Record<string, ParamValue>
  pins: PinRef[]
}

// Extremo de una conexión
export interface PinEndpoint {
  componentId: string
  pinId: string
}

// Cable autorizado por el usuario
export interface Wire {
  id: string
  from: PinEndpoint
  to: PinEndpoint
}

// Nodo eléctrico (todos los pines comparten potencial común)
export interface Net {
  id: string                    // Ej: "N1", "N2"
  pins: PinEndpoint[]
}

// Montaje mecánico en protoboard
export interface MountContact {
  readonly pinId: string
  readonly contactId: string
}
export interface Mount {
  componentId: string
  boardId: string
  anchorContactId: string
  rotation: Rotation
  contacts: readonly MountContact[]
}

// Metadatos del proyecto
export interface ProjectMetadata {
  createdAt: string
  updatedAt: string
  author: string
}

// Proyecto completo (fuente de verdad, serializable)
export interface Project {
  id: string
  name: string
  schemaVersion: number
  components: Component[]
  nets: Net[]
  wires?: Wire[]
  mounts?: Mount[]
  nextWireSeq?: number
  metadata: ProjectMetadata
  nextNetSeq?: number
  nextComponentSeq?: Record<string, number>
}
```

#### Validación — Tipos principales (`packages/validation/src/rules.ts`)

```typescript
export type Severity = 'error' | 'warning'
export type RuleId = 'V-1' | 'V-2' | 'V-3' | 'V-4' | 'V-5' | 'V-6'

export interface Violation {
  rule: RuleId
  severity: Severity
  netId?: string
  componentId?: string
  message: string
}

export interface ConnectCheck {
  allowed: boolean
  violation?: Violation
}

export interface CatalogEntry {
  typeId: string
  category: string
  pins: { id: string; type: string; required?: boolean; powerRole?: 'input' | 'output' | 'reference' }[]
  maxVoltage?: number
}
export type Catalog = ReadonlyMap<string, CatalogEntry>

export interface ProjectWithVoltages extends Project {
  netVoltages?: Record<string, number>
}
```

#### Solver — Tipos principales (`packages/solver/src/mna.ts`)

```typescript
export interface NodeVoltages { readonly [netId: string]: number }
export interface BranchCurrents { readonly [branchId: string]: number }

export interface SolverResult {
  readonly ok: true
  readonly voltages: NodeVoltages
  readonly currents: BranchCurrents
  readonly power: Record<string, number>
  readonly sourceIds?: readonly string[]
}

export interface SolverError {
  readonly ok: false
  readonly error: string
}
export type DCResult = SolverResult | SolverError
```

#### Repositorio de proyectos (`apps/web/src/core/projectRepository.ts`)

```typescript
export interface ProjectWorkspaceBundle {
  schemaVersion: 1
  project: Project
  firmwareCode: string
  notes: string
  thumbnail?: string
}

export interface ProjectSummary {
  id: string
  name: string
  updatedAt: string
  componentCount: number
  wireCount: number
  netCount: number
  preview: Pick<Project, 'components' | 'wires' | 'nets' | 'mounts'>
  thumbnail?: string
}

export type SaveResult = { ok: true } | { ok: false; error: string }
export type ParseBundleResult =
  | { ok: true; bundle: ProjectWorkspaceBundle }
  | { ok: false; error: string }
```

#### Almacenamiento local (`localStorage`)

| Clave | Propósito | Ejemplo de valor |
|-------|-----------|------------------|
| `circuitforge:splitRatio` | Ratio de división del editor (0.25–0.8) | `"0.62"` |
| `circuitforge:activeProjectId` | ID del proyecto activo | `"proj-abc123"` |
| `circuitforge:bundle:<id>` | Fallback de bundle de proyecto en localStorage | JSON serializado de `ProjectWorkspaceBundle` |

---

## 7. Seguridad, Rendimiento y Manejo de Errores

### 7.1 Estrategia de autenticación y autorización

| Aspecto | Estado | Detalle |
|---------|--------|---------|
| Autenticación de usuarios | No implementada | No hay login, registro ni sesiones de usuario. |
| Autorización / control de acceso | No implementada | No hay roles ni permisos; las rutas son públicas. |
| Protección de rutas | No requerida | No hay rutas privadas que requieran autenticación. |
| Validación de entradas | Implementada | `validateParameterValue()` en `useEditorStore.ts` valida parámetros de componentes antes de aplicar cambios. `parseProjectBundleJson()` valida JSON importado. |
| CSRF / CORS | N/A | Aplicación estática sin backend, no aplica. |
| CSP / headers de seguridad | No configurados en el repositorio | La política efectiva de producción depende de los encabezados configurados en el despliegue de Vercel. |

### 7.2 Optimizaciones de rendimiento aplicadas

| Optimización | Implementación | Archivo |
|--------------|---------------|---------|
| **Lazy loading por ruta** | `React.lazy()` + `Suspense` para `EditorPage`, `LibraryPage`, `ProjectsPage`, `SharedPage` | `apps/web/src/app/router.tsx` |
| **Lazy loading de componentes pesados** | `React.lazy()` para `CommandPalette`, `ShortcutsModal`, `TelemetryDashboardTray`, `ExportModal`, `ErcOverlayPanel`, `ActuatorControlHUD`, `WireConfirmDialog` | `apps/web/src/routes/editor/EditorPage.tsx` |
| **Chunking manual por dominio** | `manualChunks` en Vite/Rolldown separa `react`, `router`, `three`, `state-vendor`, `domain-catalog`, `domain-erc`, `spice-solver` | `apps/web/vite.config.ts` |
| **Presupuesto de bundle** | `chunkSizeWarningLimit: 650` KB; ruta crítica inicial ≤ 200 KB gzip | `apps/web/vite.config.ts`, `scripts/check-bundle-budget.mjs` |
| **Web Worker para simulación** | `simulationClient.ts` despacha MNA a un Web Worker; fallback síncrono en entornos sin Worker | `apps/web/src/features/simulation/simulationClient.ts` |
| **Memoización de huella eléctrica** | `computeElectricalFingerprint()` genera JSON determinista del proyecto para evitar recálculos innecesarios de simulación | `apps/web/src/features/simulation/useSimulationStore.ts` |
| **Coalescing de edición de parámetros** | Ediciones de parámetros dentro de 500 ms se fusionan en una sola entrada de historial | `apps/web/src/lib/editor/useEditorStore.ts` (`PARAM_COALESCE_MS = 500`) |
| **Selección fuera del historial** | `selectComponent()` no empuja al historial (seleccionar no es editar) | `apps/web/src/lib/editor/useEditorStore.ts` |
| **Límite de historial undo** | 50 entradas máximos para acotar memoria | `apps/web/src/lib/editor/history.ts` (`HISTORY_LIMIT = 50`) |
| **Publicación diferida de snapshot** | `projectController` usa `batchDepth` para publicar snapshot solo al finalizar gestos completos | `apps/web/src/features/nexo/projectController.ts` |
| **Autoguardado debounced** | 500 ms de debounce en `useAutoSaveProject` | `apps/web/src/core/useAutoSaveProject.ts` (`SAVE_DEBOUNCE_MS = 500`) |

### 7.3 Manejo global de errores, fallbacks y logging

| Situación | Manejo | Archivo |
|-----------|--------|---------|
| Error de renderizado de ruta | `RouteError` muestra mensaje amigable con botón de recarga y enlace al inicio | `apps/web/src/app/router.tsx` |
| Error en simulación (MNA singular, sin GND) | `useSimulationStore` captura el error, lo almacena en `state.error` y lo muestra en la UI | `apps/web/src/features/simulation/useSimulationStore.ts` |
| Error de conexión inválida | `canConnect()` retorna `{ allowed: false, violation }`; el FSM rechaza la conexión | `packages/validation/src/validate.ts` |
| Error de edición de parámetro | `editError()` retorna `{ ok: false, error: string }` sin lanzar | `apps/web/src/lib/editor/useEditorStore.ts` |
| Error de importación de proyecto | `parseProjectBundleJson()` retorna `{ ok: false, error }` | `apps/web/src/core/projectRepository.ts` |
| IndexedDB no disponible | Fallback automático a `localStorage` | `apps/web/src/core/projectRepository.ts` |
| Web Worker no disponible | Fallback síncrono con `import('@circuitforge/solver')` | `apps/web/src/features/simulation/simulationClient.ts` |
| localStorage bloqueado (modo privado) | `try/catch` silencioso, degradación silenciosa | `projectRepository.ts`, `session.ts` |
| Error de consola | Biome configura `noConsole` como warn (permite `warn`, `error`, `info`) | `biome.json` |
| Logging global | No hay un sistema centralizado; los errores se manejan por componente o store | `biome.json` permite `console.warn`, `console.error` y `console.info` |

### 7.4 Seguridad de la aplicación

Como aplicación estática desplegada en Vercel sin backend:
- No hay claves de API expuestas en el código fuente.
- No hay autenticación ni autorización de usuarios.
- Toda la persistencia es local (IndexedDB / `localStorage` del navegador del usuario).
- No se envían datos a servidores externos.

**Riesgos identificados:**
- Los proyectos se almacenan localmente en el navegador; no hay copia de seguridad en la nube.
- No hay cifrado de datos almacenados localmente.
- Las rutas son públicas. `/compartido/:id` resuelve plantillas y metadatos incluidos en el build; no expone proyectos guardados localmente ni contenido de otros usuarios.
- No hay backend ni API para sincronizar o publicar proyectos. El contenido de los proyectos permanece en el almacenamiento local del navegador.

---

## 8. Testing, CI/CD y Despliegue en Vercel

### 8.1 Estrategia de pruebas

| Tipo de prueba | Herramienta | Alcance | Archivo de configuración |
|----------------|-------------|---------|-------------------------|
| Unitarias (dominio) | Vitest | Funciones puras de netlist, solver, validación, editor store, historial | `apps/web/vitest.config.ts` |
| Unitarias (componentes React) | Vitest + React Testing Library | Componentes UI isolados (entorno Node, no jsdom) | `apps/web/vitest.config.ts` |
| E2E automatizado | No hay suite automatizada en el runner actual | No se encontró Playwright como dependencia. El historial del proyecto registra verificaciones manuales en Chromium a varias resoluciones (último registro: 2026-11-29). | `PROJECT_STATUS.md` (registro fechado) |

**Cobertura registrada en `PROJECT_STATUS.md` (29 de noviembre de 2026):**
- 65 archivos de prueba y 1243 tests pasando.
- Todas las pruebas corren en entorno Node (no jsdom), adecuado para lógica de dominio pura.
- El renderizado de Three.js y React se verifica en navegador real (mencionado en `vitest.config.ts`).

**Comandos de prueba:**
```bash
pnpm test              # Ejecutar todas las pruebas (Vitest)
pnpm test:watch        # Modo watch de Vitest
```

### 8.2 Calidad de código

| Herramienta | Comando | Propósito |
|-------------|---------|-----------|
| Biome | `pnpm lint` / `biome check .` | Lint y formato para todo el monorepo |
| TypeScript | `pnpm typecheck` / `tsc --noEmit` | Verificación de tipos estrictos |
| Verificación completa | `pnpm verify` | 5 gates: Biome, tsc, Vitest, Vite build, Bundle budget |
| Presupuesto de bundle | `pnpm check:budget` | Verifica tamaños de chunks |

### 8.3 CI/CD y despliegue en Vercel

**Configuración de Vercel** (`vercel.json`):

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "pnpm run build && node -e \"import('node:fs').then(fs => { if (!fs.existsSync('dist') && fs.existsSync('apps/web/dist')) fs.cpSync('apps/web/dist', 'dist', { recursive: true }); })\"",
  "outputDirectory": "dist",
  "installCommand": "pnpm install --no-frozen-lockfile",
  "cleanUrls": true,
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Detalles del despliegue:**

| Aspecto | Configuración |
|---------|---------------|
| Proveedor | Vercel (Hobby plan, gratuito) |
| Framework detectado | Vite |
| Comando de build | `pnpm run build` (ejecuta `tsc -b && vite build`) |
| Directorio de salida | `dist` (con fallback de copia desde `apps/web/dist`) |
| Comando de install | `pnpm install --no-frozen-lockfile` |
| URLs limpias | Habilitadas (`cleanUrls: true`) |
| SPA fallback | Todas las rutas se reescriben a `/index.html` (rewrite catch-all) |
| Ramas de preview | Habilitadas automáticamente por Vercel por cada push a ramas no-productión |
| Rama de producción | La rama configurada como producción en Vercel (típicamente `main` o `master`) |

**Orquestación del monorepo** (`turbo.json`):

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "stream",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "typecheck": { "dependsOn": ["^build"], "outputs": [] },
    "test": { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
    "test:watch": { "cache": false, "persistent": true },
    "dev": { "cache": false, "persistent": true },
    "clean": { "cache": false }
  }
}
```

**Flujo de trabajo con GitHub Actions:**
- `.github/workflows/ci.yml` ejecuta lint, typecheck, pruebas, build y presupuesto de bundle ante `push` y `pull_request` a `main`.
- La auditoría de dependencias (`pnpm audit --audit-level=high`) está configurada con `continue-on-error: true`, por lo que informa sin bloquear el flujo.
- `pnpm verify` ofrece además una verificación local integrada.

### 8.4 Métricas de bundle (valores documentados)

| Chunk | Tamaño raw | Tamaño gzip | Presupuesto |
|-------|-----------|-------------|-------------|
| `index-*.css` | 30.9 KB | 7.2 KB | ≤ 60 KB raw |
| `index-*.js` | 19.1 KB | 5.8 KB | ≤ 30 KB raw |
| `EditorPage-*.css` | 45.0 KB | — | ≤ 45 KB raw |
| `EditorPage-*.js` | 78.2 KB | — | ≤ 85 KB raw |
| Carga crítica inicial (HTML + chunks críticos) | — | 109.64 KB gzip | ≤ 200.00 KB gzip |

> **Lectura de la tabla:** el último registro disponible, del 29 de noviembre de 2026, reporta `EditorPage` en `78.2/85 KB` JS, `45.0/45 KB` CSS y `109.64/200 KB` de carga crítica gzip. Los tamaños de `index-*.css` y `index-*.js` son referencias del documento previo y no se midieron de nuevo durante esta revisión. El script `scripts/check-bundle-budget.mjs` calcula la carga crítica sumando `index.html` y sus chunks críticos sobre `apps/web/dist/assets`.

---

## 9. Guía de Mantenimiento y Contribución

### 9.1 Flujo de trabajo con Git

El repositorio no contiene un archivo `CONTRIBUTING.md` ni `git flow` configurado. Basándose en la estructura del proyecto y en `PROJECT_STATUS.md`, se recomienda:

| Aspecto | Recomendación |
|---------|---------------|
| **Ramas** | `main` (producción), ramas de feature (`feature/descripcion`), ramas de fix (`fix/descripcion`) |
| **Commits** | Mensajes descriptivos en español o inglés, siguiendo conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`) |
| **Pull Requests** | Revisar antes de mergear a `main`; ejecutar `pnpm verify` (5 gates) antes de crear el PR |
| **Versionado** | SemVer; versión actual 0.1.0 en `package.json` |

### 9.2 Problemas conocidos y deuda técnica

Basado en `PROJECT_STATUS.md` y el análisis del código:

| Problema | Severidad | Descripción | Archivo(s) |
|----------|-----------|-------------|------------|
| Cero persistencia en la nube | Media | Los proyectos solo viven en IndexedDB/localStorage del navegador; no hay backup ni sincronización multi-dispositivo | `projectRepository.ts` |
| Re-renders durante drag 3D | Baja | `projectController` publica snapshot completo en `useState` de `EditorPage` incluso en `previewDrag` | `EditorPage.tsx`, `projectController.ts` |
| `simulationClient.ts` fallback de `solveDC` | Baja (resuelto) | El fallback sin Web Worker ya usa importación dinámica: `await import('@circuitforge/solver')` dentro de `SimulationClient.solve()`; no hay import estático del solver en el hilo principal. Coincide con §7.3. | `simulationClient.ts` |
| Chunks fuera de regex | Baja | Chunks que no coinciden con los 7 regex de `manualChunks` caen en fallback de 650 KB | `vite.config.ts`, `check-bundle-budget.mjs` |
| Sin suite E2E automatizada | Media | La CI cubre lint, tipos, pruebas, build y bundle; las comprobaciones de navegador registradas son manuales. | `.github/workflows/ci.yml`, `PROJECT_STATUS.md` |
| Sin autenticación | Baja (por diseño) | Aplicación pública; sin control de acceso por usuario | `router.tsx` |
| Tailwind configurado pero no usado | Baja | `tailwindcss` y `@tailwindcss/vite` en devDependencies pero los estilos son CSS nativo | `apps/web/package.json`, `vite.config.ts` |

### 9.3 Recomendaciones de escalabilidad

| Área | Recomendación |
|------|---------------|
| **Backend** | Implementar Fastify + Drizzle + PostgreSQL (Supabase) según `docs/specs/2026-10-25-circuitforge-stack.md` para persistencia en la nube y autenticación |
| **Autenticación** | Integrar Supabase Auth para gestión de usuarios y proyectos multi-dispositivo |
| **Pruebas E2E** | Instalar Playwright y crear suite E2E para flujos críticos en resoluciones 1366×768, 1920×1080, 2560×1440 |
| **CI/CD** | Mantener el workflow actual; evaluar si la auditoría de dependencias debe bloquear merges y añadir E2E automatizado |
| **Monitoreo** | Añadir logging de errores y métricas de rendimiento (Web Vitals) en producción |
| **PWA** | Considerar convertir la app en PWA para uso offline y instalación en escritorio |
| **Solver avanzado** | Evaluar `ngspice-wasm` como escalado si el solver MNA propio no alcanza precisión <10% para circuitos complejos |
| **Física 3D** | Integrar `@react-three/rapier` para simulación mecánica (fase 2 según stack.md) |

### 9.4 Comandos de mantenimiento

```bash
# Verificación completa (recomendado antes de cada commit/PR)
pnpm verify

# Solo lint
pnpm lint

# Auto-fix de lint y formato
pnpm lint:fix

# Solo typecheck
pnpm typecheck

# Solo pruebas
pnpm test

# Build de producción
pnpm build

# Preview local del build
pnpm preview

# Limpieza de dependencias y builds
pnpm clean
```

### 9.5 Cómo añadir un nuevo componente electrónico al catálogo

El catálogo de CircuitForge tiene una **única fuente de verdad** en el paquete de dominio (`@circuitforge/netlist`). Las capas superiores (validación ERC, solver MNA, cajón de catálogo, escena 3D) se derivan de ese registro, por lo que añadir un componente requiere tocar pocos archivos y **ninguno de ellos es de la UI del catálogo**.

#### Archivos exactos a modificar

| Paquete | Archivo | Qué hacer |
|---------|---------|-----------|
| `packages/netlist` | `src/componentRegistry.ts` | Añadir una entrada `define(...)` al array `COMPONENT_DEFINITIONS` con `typeId`, `name`, `description`, `category`, `referencePrefix`, `pins` (`ComponentPinDefinition[]`), `parameters` (`ParameterDefinition[]`), `footprint`, `visualFamily` y `electronic`. `COMPONENT_INDEX`, `getDefaultParameters()` y `validateParameterValue()` se derivan automáticamente de este registro. |
| `packages/solver` | `src/mna.ts` | Si el componente tiene modelo eléctrico en DC, añadir un `case '<typeId>':` en `extractElements()` que estampe el elemento (`resistor`, `vsource`, `isource`, `short`) usando `nodeOf(pinNet, comp.id, '<pinId>')`. Si no tiene modelo DC (p. ej. protoboard, pantalla), no hace falta: el `default:` ya lo salta. Si el componente es una fuente, registrar su `typeId` en la detección de tierra (`findGroundNode`). |
| `packages/solver` | `src/behavioral.ts` | Solo si el componente necesita un modelo conductual (p. ej. estilo `computeLdrResistance`, `computeNtcResistance`, `modelBatteryUnderLoad`). Exportar la función desde `src/index.ts` si se consume fuera del paquete. |
| `packages/solver` | `src/index.ts` | Exportar tipos o funciones nuevas de `behavioral.ts` cuando el editor o la tienda las necesiten. |
| `packages/validation` | (ninguno obligatorio) | Las reglas V-1..V-6 en `src/validate.ts` son genéricas y leen el catálogo: no se modifican por componente nuevo. Solo tocar `src/rules.ts` o `src/validate.ts` si se añade una regla ERC nueva. |
| `packages/validation` | `src/rules.ts` | Solo si se añade un `RuleId` nuevo; `CatalogEntry` ya soporta `maxVoltage`. |
| `apps/web` | `src/lib/fixtures/components.ts` | Entrada opcional en `MAX_VOLTAGE_BY_TYPE[typeId]` para que la regla V-6 (tensión máxima del catálogo) se aplique. `CATALOG` y `CATALOG_INDEX` se construyen automáticamente desde `COMPONENT_DEFINITIONS`: **no editarlos a mano**. |
| `apps/web` | `src/features/nexo/modelFamilies/<familia>.ts` | Añadir el `typeId` al `Set` del archivo de familia correspondiente (`passives.ts`, `semiconductors.ts`, `controls.ts`, `integratedCircuits.ts`, `power.ts`, `boards.ts`, `sensors.ts`, `interfaces.ts`) e implementar su geometría en el `build*Model` de ese archivo. `modelParts.ts` prueba todos los builders en orden mediante `buildFamilyModel`: no hay que registrar el componente en otro sitio. |
| `apps/web` | `src/assets/components/<typeId>.webp` | Añadir la miniatura estática del componente. `thumbnailManifest.ts` descubre los `.webp` mediante `import.meta.glob`, por lo que **no requiere edición**. |

#### Archivos que NO hacen falta modificar

`EditorCatalogDrawer.tsx`, `NexoScene.tsx`, `models.ts`, `useEditorStore.ts`, `useSimulationStore.ts` y `simulationClient.ts` consumen el registro/catálogo de forma genérica y se actualizan solos al añadir la entrada en `componentRegistry.ts`.

#### Pasos resumidos

1. Elegir `typeId` (`snake_case`), categoría (`passive`, `semiconductor`, `mcu`, `sensor`, `actuator`, `source`, `battery`, …) y `referencePrefix`.
2. Añadir la entrada `define(...)` en `packages/netlist/src/componentRegistry.ts`.
3. Si aplica, añadir el estampado MNA en `packages/solver/src/mna.ts` (y el modelo conductual en `behavioral.ts`).
4. Añadir `MAX_VOLTAGE_BY_TYPE[typeId]` en `apps/web/src/lib/fixtures/components.ts` si el componente tiene límite de tensión (regla V-6).
5. Añadir el modelo 3D ilustrativo en el archivo de `modelFamilies/` correspondiente y la miniatura `<typeId>.webp` en `src/assets/components/`.
6. Ejecutar en la raíz: `pnpm typecheck`, `pnpm test`, `pnpm lint` y `pnpm verify`.
7. (Opcional) Añadir una plantilla en `apps/web/src/core/templates.ts` o un proyecto compartido en `apps/web/src/lib/fixtures/projects.ts`.

#### Ejemplo rápido: añadir una “Resistencia 1 kΩ”

1. `define('resistor_1k', 'Resistencia 1 kΩ', 'Limita la corriente en una rama.', 'passive', 'R', passive('a', 'b'), 72, 48, 'axial', [number('resistance', 'Resistencia', 1000, 'ohm')])` en `componentRegistry.ts`.
2. `case 'resistor_1k'` en `mna.ts`, igual que `'resistor'` (estampa resistencia con unidad `ohm`).
3. `resistor_1k.webp` en `src/assets/components/` y geometría en `modelFamilies/passives.ts`.

---

## Apéndice A: Referencias de código clave

| Sección de esta documentación | Archivos fuente principales |
|------------------------------|----------------------------|
| Arquitectura y enrutado | `apps/web/src/app/router.tsx`, `apps/web/src/app/AppShell.tsx`, `apps/web/src/main.tsx` |
| Estado del editor | `apps/web/src/lib/editor/useEditorStore.ts`, `apps/web/src/lib/editor/history.ts` |
| Sesión de usuario | `apps/web/src/features/nexo/session.ts` |
| Simulación | `apps/web/src/features/simulation/useSimulationStore.ts`, `apps/web/src/features/simulation/simulationClient.ts`, `packages/solver/src/mna.ts`, `packages/solver/src/matrix.ts` |
| Validación ERC | `packages/validation/src/validate.ts`, `packages/validation/src/rules.ts` |
| Netlist | `packages/netlist/src/types.ts`, `packages/netlist/src/netlist.ts`, `packages/netlist/src/topology.ts` |
| Persistencia | `apps/web/src/core/projectRepository.ts`, `apps/web/src/core/useAutoSaveProject.ts` |
| Plantillas | `apps/web/src/core/templates.ts` |
| Firmware C++ | `apps/web/src/features/simulation/firmwareBridge.ts` |
| Configuración de build | `apps/web/vite.config.ts`, `turbo.json`, `vercel.json` |
| Calidad | `biome.json`, `apps/web/vitest.config.ts` |
| Estilos | `apps/web/src/styles/tokens.css`, `apps/web/src/styles/nexo.css` |

---

## Apéndice B: Glosario

| Término | Definición |
|---------|------------|
| **Netlist** | Descripción técnica de un circuito electrónico: componentes, conexiones (nets) y cables |
| **MNA** | Modified Nodal Analysis — método de análisis de circuitos para resolver voltajes nodales y corrientes de ramas |
| **ERC** | Electrical Rule Check — reglas de validación eléctrica (V-1 a V-6) |
| **CSR** | Client-Side Rendering — renderizado completo en el navegador del cliente |
| **SPA** | Single Page Application — aplicación de una sola página con enrutado del lado del cliente |
| **Zustand** | Librería ligera de gestión de estado para React |
| **R3F** | React Three Fiber — renderizador de Three.js para React |
| **IndexedDB** | Base de datos NoSQL del navegador para almacenamiento estructurado del lado del cliente |
| **BroadcastChannel** | API del navegador para comunicación entre pestañas/ventanas del mismo origen |
| **Web Worker** | Ejecución de JavaScript en un hilo separado del hilo principal de la UI |

---

*Revisión documental: 2026-11-30. Las capacidades y los límites se describen con referencias al código; las cifras variables conservan la fecha de la medición disponible.*
