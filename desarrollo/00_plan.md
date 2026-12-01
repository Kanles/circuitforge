# 00 — Plan de Implementación y Selección de Skills

## 1. Documentación base consultada

Se revisaron los documentos existentes en `circuit-forge-branding/` y en el repositorio:
- `circuit-forge-branding/analisis/benchmark-learn-esp32.md` (benchmark funcional de `https://learn-esp32.vercel.app/`).
- `circuit-forge-branding/analisis/REF-01-login.md`, `REF-02-inicio.md`, `REF-03-visual.md` (análisis de referencias descargadas de Pinterest con `yt-dlp` y `ffmpeg`).
- `circuit-forge-branding/branding/propuesta/propuesta-branding.md` y `circuit-forge-branding/branding/tokens/tokens.json` (fuente única de verdad visual).
- `circuit-forge-branding/branding/propuesta/spec-inicio-y-gating.md` (requisitos de inicio público y gating en servidor).
- `docs/agent-instructions/frontend-modifications.md`, `CONTEXT.md` y `PROJECT_STATUS.md`.

*(Nota: `branding/prompts-branding/prompts-branding.txt` se ignora por completo según la instrucción; no se generan ni proponen imágenes).*

## 2. Skills disponibles en el entorno y selección

Skills instaladas en este entorno: `agy-customizations`, `antigravity-guide`, `automation`, `generative_ui`, `mcp-app-development`, `migrate-agent-settings`, `migrate-workflows`, `plugin`, `run-workflow`, `swarm_monitor`, `swarm_pane`, `ui-plugin-navigation`.

Ninguna de las skills específicas de diseño (`frontend-design`, `ui-ux-pro-max`, `playwright`) está instalada como `SKILL.md` en este entorno; se declara explícitamente y se trabaja aplicando directamente las capacidades de ingeniería frontend senior (React 19, TypeScript estricto, CSS con tokens, Vitest, Node HTTP/crypto y verificación real en Chromium mediante el subagente `browser`).

## 3. Orden de ejecución

1. **TASK-01:** Servidor de autenticación (`HttpOnly` HMAC-SHA256) + `AuthGuard` en rutas protegidas (`/editor`, `/lab/*`, `/proyectos`).
2. **TASK-02:** Página `/login` y `/registro` según `REF-01` + `GatingModal` amable.
3. **TASK-03:** Landing pública con preview 3D limitado y gating en acciones bloqueadas.
4. **TASK-04:** Ajustes de motion (`cf-shake`, `cf-fade-rise`), microcopy no técnico y verificación integral.
