# CircuitForge — Guía de Marca y Diseño (BRAND.md)

> Documento maestro de identidad visual, composición y dirección de diseño de CircuitForge.
> Basado en **skills**: `creative-design/frontend-design`, `creative-design/ui-ux-pro-max`, `creative-design/3d-web-experience`, `creative-design/accessibility-auditor`, `design-to-code/*`, `web-development/react-best-practices`, `web-development/react-component-performance`, `development/senior-frontend`, `development/software-architecture`.
> Referencias: `docs/branding-references/` (Pinterest + Learn ESP32).

---

## 1. Concepto: *Precision Playground*

Fusión entre la estética **técnica/cyberpunk** (Pinterest Pin 1), la **jugabilidad colorida** (Pinterest Pin 2) y la **densidad funcional** de Learn ESP32.

```
EXPLORA · CONSTRUYE · CONECTA · CREA
```

CircuitForge debe sentirse como un **instrumento de precisión** (KiCad/Fusion/Blender) pero con la **facilidad de uso** de una app de lecciones interactiva.

---

## 2. Paleta de marca

| Rol | Hex | Uso |
|---|---|---|
| Base editor | `#0F172A` | Fondo del viewport 3D |
| Superficie | `#1E293B` | Paneles y docks |
| Línea | `#334155` | Borders hairline |
| Acento cian | `#22D3EE` | Énfasis técnico, líneas de circuito, glow |
| Acento ámbar | `#F59E0B` | Energía, advertencias, CTA secundario |
| Acento violeta | `#8B5CF6` | Login/registro, zona interactiva |
| Texto | `#E2E8F0` | Contraste AA (≥4.5:1) |
| Texto muted | `#94A3B8` | Etiquetas secundarias |
| Success | `#27A689` | Confirmaciones, progreso |

**Regla de color:** El cian es el color de “circuito vivo”; el ámbar el de “energía/acción”; el violeta el de “identidad de usuario”.

---

## 3. Tipografía

| Rol | Fuente | Uso |
|---|---|---|
| Display | Barlow Condensed | Hero, títulos técnicos, uppercase |
| Cuerpo | Barlow / Inter | Texto de UI y descripciones |
| Datos | JetBrains Mono | Telemetría, código, reloj |

- `font-variant-numeric: tabular-nums` en toda lectura numérica.
- `letter-spacing: .03–.16em` en uppercase técnico.

---

## 4. Composición de la página de inicio (Landing)

Referencia: `docs/branding-references/pinterest/cyberpunk-tech-landing.jpg` + `frog-game-ui.jpg`.

- **Hero interactivo:** placa 3D estilizada tipo robot/hardware con glow cian/ámbar.
- **Microinteracciones:** líneas de circuito animadas, partículas sutiles al hover, `scale(1.06) rotate(-2deg)` en tarjetas.
- **Esquina superior derecha:** `Iniciar sesión` (ghost) y `Registrarse` (primary violeta/ámbar).
- **CTA principal:** “Abrir el editor” → `/editor`.
- **Categorías coloridas** (inspiración Frog UI): Básico, Sensores, Motores, Wi-Fi.
- **Above-the-fold** en `1366×768`, sin scroll horizontal.

---

## 5. Composición del Editor (CAD/EDA compacto)

Referencia: `docs/branding-references/learn-esp32/` (CSS/JS descargados).

- Sidebar de iconos: **44 px**.
- Dock izquierdo compacto: **220 px**.
- Stage 3D central: **≥840 px** en `1366×768`.
- Inspector derecho: **260–292 px**, arrastrable, con sliders y segmented controls.
- Panel derecho con pestañas: **Resumen / Pinout / Código / ERC**.
- Consola deslizable (monitor serie / tabla `.op`): altura ~92 px.
- Statusbar telemétrica: **24 px** con V/I/P/ERC + reloj.
- Esquema flotante redimensionable (tipo `schematic-card` 184×126).
- Command Palette (`Ctrl+K`) y atajos (WASD, rueda, doble clic).

---

## 6. Animaciones y microinteracciones

- **Easing unificado:** `cubic-bezier(.2, .8, .2, 1)`.
- **Duraciones:** 0.15–0.2 s (hover), 0.3–0.45 s (paneles), 0.55 s (callouts 3D).
- **Keyframes adoptables:** `halo`, `pulse`, `celebrate`, `badge-pop`, `insp-in`, `row-pulse`, `param-flash`, `line-flash`.
- **Accesibilidad:** `prefers-reduced-motion` + toggle “Reducir movimiento”; focus visible `outline: 2px solid var(--accent); outline-offset: 2px`.

---

## 7. Patrones reutilizables

| Patrón | Origen | Uso en CircuitForge |
|---|---|---|
| Callouts con líderes punteados | Learn ESP32 `.leaders` | Marcadores ERC/sondas en 3D |
| Inspector arrastrable | Learn ESP32 `.inspector` | Inspector derecho flotante |
| Consola deslizable | Learn ESP32 `.console` | Monitor serie / log de simulación |
| Badge de progreso | Learn ESP32 `celebrate` | Confirmación de simulación/export |
| Parámetros en código | Learn ESP32 `.param` | Edición de valores en firmware C++ |
| Miniaturas de tarjeta | Learn ESP32 `.lesson-thumb` | Miniaturas 2D/3D de proyectos |

---

## 8. Criterios de aceptación

- Landing con hero above-the-fold y login/registro visibles en `1366×768`.
- Editor: stage 3D ≥840 px, 0 scrollbars horizontales.
- WCAG AA: contraste ≥4.5:1, focus visible, `aria-label`.
- `node scripts/verify.mjs` → 5/5 gates.
- 0 errores de consola en Chromium (`1920×1080`, `1440×900`, `1366×768`).

---

## 9. Prompt para el agente de diseño/desarrollo

```
Eres el agente de diseño/desarrollo de CircuitForge.
Lee docs/branding/BRAND.md y docs/branding-references/NUEVA_COMPOSICION.md.
Aplica la identidad *Precision Playground*: paleta, tipografía, landing interactiva con login/registro arriba a la derecha, editor compacto y animaciones con easing cubic-bezier(.2,.8,.2,1).
Respeta WCAG AA, prefers-reduced-motion y los presupuestos de bundle.
Verifica con node scripts/verify.mjs (5/5 gates) y haz commit/push.
Las skills son referencias según la tarea, no obligatorias.
```

---

## 10. Archivos relacionados

- `docs/branding-references/ANALISIS_BRANDING.md`
- `docs/branding-references/NUEVA_COMPOSICION.md`
- `docs/agent-instructions/frontend-modifications.md`
- `docs/agent-instructions/system-functions.md`
- `PROJECT_STATUS.md`
