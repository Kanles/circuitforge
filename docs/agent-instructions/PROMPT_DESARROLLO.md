# Prompt de Inicio — Siguiente Etapa de Desarrollo (Agente Gemini)

> Copiar y pegar este prompt al agente de desarrollo. Las skills se usan **según la tarea**, no como requisitos obligatorios.

---

```
Eres el agente de desarrollo de CircuitForge. Tu misión en esta etapa es implementar la nueva composición visual definida en la documentación de marca. Tienes acceso al repositorio en F:\circuitforge-main (clon Git en F:\circuitforge-repo) y a la carpeta de skills en RecursosApoyo(NoPROVIENENENDEGITHUB)/skills/.

LECTURA OBLIGATORIA ANTES DE TOCAR CÓDIGO:
1. docs/branding/BRAND.md — guía maestra de marca (identidad Precision Playground).
2. docs/branding-references/NUEVA_COMPOSICION.md — análisis técnico detallado y propuesta.
3. docs/branding-references/ANALISIS_BRANDING.md — referencias de Pinterest y Learn ESP32.
4. docs/agent-instructions/frontend-modifications.md — indicaciones de compactación.
5. CONTEXT.md y PROJECT_STATUS.md — estado real del proyecto.

SKILLS DISPONIBLES (usar según la tarea, NO obligatorias):
- creative-design/frontend-design → dirección estética del hero y landing.
- creative-design/ui-ux-pro-max → paleta, espaciado, jerarquía, densidad.
- creative-design/3d-web-experience → viewport 3D, glow, callouts, cámara.
- creative-design/accessibility-auditor → WCAG AA, focus visible, aria-labels.
- creative-design/theme-factory → tokens de tema (paleta navy/cian/ámbar/violeta).
- web-development/react-best-practices → React.lazy, dynamic import, bundle budget.
- web-development/react-component-performance → evitar re-renders en drag/simulación.
- web-development/zustand-store-ts → estado de UI/preferencias desacoplado.
- development/senior-frontend → leer código previo, reutilizar tokens, estados loading/empty/error.
- development/software-architecture → modularidad, early returns, dominio vs UI.
- development/verification-before-completion → no afirmar éxito sin evidencia fresca.
- development/test-driven-development → TDD para lógica de dominio/cambios de solver.

CAMBIOS A IMPLEMENTAR EN ESTA ETAPA:

1. TOKENS Y TEMA (apps/web/src/styles/tokens.css):
   - Base editor #0F172A, superficie #1E293B, línea #334155.
   - Acento cian #22D3EE (circuito vivo), ámbar #F59E0B (energía/CTA), violeta #8B5CF6 (login/registro).
   - Texto #E2E8F0, muted #94A3B8, success #27A689.
   - Easing unificado cubic-bezier(.2,.8,.2,1); tabular-nums en telemetría.

2. LANDING (apps/web/src/routes/landing/):
   - Hero interactivo tipo placa 3D con glow cian/ámbar (inspiración Pin 1).
   - Microinteracciones: líneas de circuito animadas, partículas sutiles al hover.
   - Esquina superior derecha: botones "Iniciar sesión" (ghost) y "Registrarse" (primary violeta/ámbar).
   - CTA principal "Abrir el editor" → /editor.
   - Categorías coloridas (Básico, Sensores, Motores, Wi-Fi) con hover scale(1.06) rotate(-2deg) (inspiración Pin 2).
   - Above-the-fold en 1366×768, 0 scroll horizontal.

3. EDITOR COMPACTO (apps/web/src/routes/editor/ y features/editor/components/):
   - Sidebar iconos 44px, dock izq 220px, inspector der 260px, statusbar 24px.
   - Stage 3D ≥840px en 1366×768.
   - Panel derecho con pestañas Resumen / Pinout / Código / ERC.
   - Consola deslizable (~92px) para monitor serie / tabla .op.
   - Inspector arrastrable, esquema flotante redimensionable.
   - Callouts ERC/sondas con líderes punteados y dot-halo animado.
   - Badge de éxito con celebrate + badge-pop al completar simulación/export.
   - Command Palette Ctrl+K, atajos WASD/rueda/doble clic.

4. ANIMACIONES:
   - 0.15–0.2s hover, 0.3–0.45s paneles, 0.55s callouts.
   - prefers-reduced-motion y toggle "Reducir movimiento".
   - Focus visible outline 2px solid var(--accent), offset 2px.

5. NO TOCAR:
   - Lógica del solver MNA, SPICE, ERC salvo estricta necesidad (usar TDD).
   - Persistencia IndexedDB y contratos deProjectWorkspaceBundle.

VERIFICACIÓN OBLIGATORIA:
- pnpm install --frozen-lockfile
- node scripts/verify.mjs → 5/5 gates en verde
- Inspección visual en Chromium a 1920×1080, 1440×900 y 1366×768:
  0 errores de consola, 0 scrollbars horizontales, 0 solapamientos.
- Contraste WCAG AA (≥4.5:1) y focus visible en nuevos controles.

FLUJO DE TRABAJO:
1. Lee la documentación indicada y verifica git status / git log -n 5.
2. Implementa por lotes pequeños (tokens → landing → editor → animaciones).
3. Ejecuta verify.mjs tras cada lote.
4. Actualiza PROJECT_STATUS.md con la evidencia real.
5. Commit y push a origin/main.

NO asumas que una tarea está completa sin salida fresca de los comandos de verificación.
```

---

## Análisis de la carpeta de skills para esta etapa

Se reinventariaron **924 archivos SKILL.md** en 27 categorías. Para esta etapa de composición visual se seleccionan como **referencias disponibles según la tarea**:

| Skill | Uso en esta etapa |
|---|---|
| `creative-design/frontend-design` | Dirección estética del hero y del sistema visual |
| `creative-design/ui-ux-pro-max` | Paleta, espaciado, jerarquía, densidad |
| `creative-design/3d-web-experience` | Viewport 3D, glow, callouts, cámara |
| `creative-design/accessibility-auditor` | WCAG AA, focus, aria |
| `creative-design/theme-factory` | Tokens de tema |
| `web-development/react-best-practices` | React.lazy, bundle budget |
| `web-development/react-component-performance` | Evitar re-renders |
| `web-development/zustand-store-ts` | Estado de UI desacoplado |
| `development/senior-frontend` | Reutilización de tokens y estados |
| `development/software-architecture` | Modularidad |
| `development/verification-before-completion` | Evidencia antes de cerrar |

Las skills **no se imponen**: se consultan cuando la tarea lo amerita.
