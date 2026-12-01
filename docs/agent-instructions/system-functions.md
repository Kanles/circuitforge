# Indicaciones para Agente Gemini — Funciones del Sistema (Programación, Simulación, ERC)

> **Basado en skills:** `development/test-driven-development`, `development/systematic-debugging`, `development/typescript-pro`, `development/software-architecture`, `web-development/zustand-store-ts`, `scientific/*` (MNA, SPICE), `security/*` (validación de inputs).

## Objetivo
Mantener y extender las funciones core del sistema: simulación DC (MNA), firmware C++, validación ERC (V-1..V-6), exportación SPICE/BOM, y persistencia multiproyecto.

## Reglas de uso de skills
- Las skills listadas son **referencias disponibles según la tarea**, no requisitos obligatorios.
- Usar TDD para cualquier cambio en solver, parsers o persistencia.

## Módulos y responsabilidades

### 1. Solver DC (MNA) — `packages/solver/src/mna.ts`
- Exponer `currents` de ramas pasivas (resistor, LDR, NTC, potentiometer).
- Corregir `computeTelemetryMetrics` (fuentes vs cargas).
- Tests TDD obligatorios para cualquier cambio.

### 2. Exportador SPICE — `packages/solver/src/spiceExport.ts`
- Sincronizar con `mna.ts` (zener, schottky, relay, varistor, dip switch).
- Modal de exportación `.cir` / `.csv` (BOM).
- Saneamiento de títulos y nombres de nodos.

### 3. Kernel Digital — `packages/solver/src/digital.ts`
- Acoplar `digitalWrite`/`analogWrite`/`delay` al ticker de simulación.
- Generación automática de `#define` según nets conectados al MCU.

### 4. Validación ERC — `packages/validation/src/validate.ts`
- Reglas V-1..V-6 deterministas y sin efectos secundarios.
- V-6 requiere `netVoltages` resueltos y `maxVoltage` en catálogo.

### 5. Persistencia — `apps/web/src/core/projectRepository.ts`
- `ProjectWorkspaceBundle` (project + nextComponentSeq + firmwareCode + notes + thumbnail).
- IndexedDB asincrónico + fallback `localStorage` + `BroadcastChannel` + File System Access API.
- Reset limpio de simulación/ERC al cambiar proyecto.

### 6. Firmware C++ — `apps/web/src/features/editor/components/EditorCodePanel` (o similar)
- Vista dividida (3D | C++ | Split).
- Persistencia de `circuitforge:splitRatio` en `localStorage`.
- Botón `Ocultar` para contraer panel.

## Criterios de aceptación
- `node scripts/verify.mjs` → 5/5 gates en verde.
- Vitest: todos los tests pasando (actualmente 65 suites / 1243 tests).
- Exportación `.cir` y `.csv` funcional.
- Persistencia multiproyecto tras `page.reload()`.

## Verificación
```bash
pnpm install --frozen-lockfile
node scripts/verify.mjs
```
Tests específicos:
```bash
node packages/solver/node_modules/vitest/vitest.mjs run
node packages/netlist/node_modules/vitest/vitest.mjs run
node packages/validation/node_modules/vitest/vitest.mjs run
```