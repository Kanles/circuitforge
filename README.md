# CircuitForge

Plataforma web para diseño de circuitos electrónicos en 3D, validación eléctrica (ERC), simulación DC (MNA) y edición de código C++.

## Estructura del monorepo

- [`apps/web`](apps/web) (`@circuitforge/web`): Aplicación web React + Vite + Three.js + Zustand (editor 3D Nexo, biblioteca de componentes, gestión de proyectos en IndexedDB y worker de simulación).
- [`packages/netlist`](packages/netlist) (`@circuitforge/netlist`): Modelo de netlist, topología de nodos, redes y conectividad en protoboard.
- [`packages/solver`](packages/solver) (`@circuitforge/solver`): Solver DC basado en Análisis Nodal Modificado (MNA), exportación de netlist SPICE y pruebas de aceptación.
- [`packages/validation`](packages/validation) (`@circuitforge/validation`): Reglas de validación ERC (Electrical Rules Check) para componentes, pines y cables.
- [`scripts`](scripts): Scripts de verificación (`verify.mjs` y `check-bundle-budget.mjs`).
- [`docs/branding/BRAND.md`](docs/branding/BRAND.md): Guía de marca y diseño (*Precision Playground*) — paleta, tipografía, composición de landing y editor.
- [`docs/branding-references/`](docs/branding-references/): Referencias visuales descargadas y análisis (Pinterest + Learn ESP32).

## Requisitos

- **Node.js**: `>= 22.0.0`
- **pnpm**: `11.23.0` (`packageManager` fijado en `package.json`)

## Comandos principales

```bash
pnpm install --frozen-lockfile
pnpm dev          # Inicia el entorno de desarrollo
pnpm lint         # Verifica estilo y reglas con Biome
pnpm typecheck    # Verificación estricta de TypeScript
pnpm test         # Ejecuta las suites de Vitest en todo el monorepo
pnpm build        # Compila paquetes y bundle de producción
pnpm verify       # Ejecuta los 8 gates de verificación (lint, tsc, tests, build y bundle budget)
```

## Calidad y despliegue

- **Verificación local y pre-deploy**: `node scripts/verify.mjs` ejecuta lint (Biome), `tsc -b`, Vitest por paquete (`netlist`, `solver`, `validation`, `web`), build de producción y control estricto de presupuesto de bundle (`scripts/check-bundle-budget.mjs`).
- **CI (`.github/workflows/ci.yml`)**: Ejecuta `lint`, `typecheck`, `test`, `build` + `check:budget` con `pnpm@11.23.0` y `--frozen-lockfile`.
- **Vercel (`vercel.json`)**: Instala dependencias con `pnpm install --frozen-lockfile` y publica el build de `apps/web`.
