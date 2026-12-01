# Nueva Composición del Sitio — CircuitForge

> Basado en **skills**: `creative-design/frontend-design`, `creative-design/ui-ux-pro-max`, `creative-design/3d-web-experience`, `creative-design/accessibility-auditor`, `design-to-code/*`, `web-development/react-best-practices`, `web-development/react-component-performance`, `development/senior-frontend`, `development/software-architecture`.
>
> Referencias visuales: `pinterest/cyberpunk-tech-landing.jpg`, `pinterest/frog-game-ui.jpg`.
> Referencia funcional: `learn-esp32/` (HTML/CSS/JS descargados).

---

## 1. Análisis técnico detallado de Learn ESP32 (fuente descargada)

### 1.1 Arquitectura del layout (`style.css`)
- **Artboard base:** `1672×941px`, `position:absolute`, escalado por `fit()` en `main.js`.
- **Sidebar:** `104px` de ancho, `top:98px`, `bottom:0`, `left:0`.
- **Brand:** `top:18px`, `left:32px`, logo `88×70`, título Barlow Condensed 48px.
- **Stage 3D:** `inset: 0 500px 140px 72px` (z-index 1).
- **Status card:** `486×80px`, `top:16px`, `right:18px`.
- **Info card:** `486×405px`, `top:112px`, `right:18px`, pestañas 50px, `info-body` inset `58px 8px 7px`.
- **Code card:** `486×256px`, `top:527px`, `right:18px`, editor 188px, consola 92px deslizable.
- **Schematic card:** `184×126px`, `bottom:30px`, `right:26px`, redimensionable y arrastrable.
- **Lessons:** `bottom:28px`, `left:122px`, scroll horizontal con fade masks.
- **Flyout:** `304px` (idioma `600px`), `left:116px`, `transform:translate(-10px)`, easing `cubic-bezier(.2,.8,.2,1)`.
- **Inspector:** `292px`, arrastrable, `insp-in` animation.

### 1.2 Sistema de color
- `--bg: #f8f1e6` (beige cálido), `--card: #fffdf9`, `--panel: #faf4eb`.
- `--accent: #f0611a` (naranja), gradiente `#fb7d33 → #f0611a`.
- `--navy: #24324a`, `--ink: #5b6168`, `--faint: #9a948a`.
- `--line: #e6d9c6`, `--track: #e2d6c5`, `--green: #27a689`.
- Líneas decorativas del scenery: teal `#93bcb2`, hill `#6f9fa6`, ochre `#e3b46a`, cactus `#93c19b`, sol `#fdd27f`.

### 1.3 Tipografía
- `--cond`: Barlow Condensed (títulos uppercase, letter-spacing .03–.16em).
- `--sans`: Barlow (cuerpo 15–17px).
- `--mono`: JetBrains Mono (código, telemetría, reloj).

### 1.4 Animaciones y microinteracciones
- **Keyframes:** `loader-shine`, `halo`, `nudge`, `pulse`, `celebrate`, `badge-pop`, `insp-in`, `row-pulse`, `param-flash`, `line-flash`, `insp-up`.
- **Easing unificado:** `cubic-bezier(.2,.8,.2,1)`.
- **Duraciones:** 0.15s (hover botones), 0.2s (nav svg, switches), 0.25s (lessons), 0.3s (flyout opacity, info-card), 0.45s (loader, info-card height), 0.55s (callouts).
- **Reduced motion:** `.reduce-motion *` → `transition-duration:.01ms!important; animation-duration:.01ms!important`.
- **Focus visible:** `outline:2px solid var(--accent); outline-offset:2px` en todos los controles.

### 1.5 Patrones reutilizables para CircuitForge
| Patrón | Implementación en referencia | Aplicación en CircuitForge |
|---|---|---|
| Callouts con líderes punteados | `.leaders path` dashed + `.dot-halo` animado | Marcadores ERC/sondas en 3D |
| Inspector arrastrable | `.inspector` con header `cursor:grab` | Inspector derecho flotante |
| Consola deslizable | `.console` `transform:translateY(102%)` | Monitor serie / log de simulación |
| Badge de progreso animado | `.lesson.just-done` `celebrate` + `badge-pop` | Confirmación de simulación/export |
| Parámetros editables en código | `.param` con `param-flash` | Edición de valores en firmware C++ |
| Tarjetas de lección con thumb | `.lesson-thumb` `opacity` + `scale(1.06) rotate(-2deg)` | Miniaturas 2D/3D de proyectos |

---

## 2. Propuesta de nueva composición para CircuitForge

### 2.1 Concepto: *Precision Playground*
Fusión de la estética **cyberpunk/tech** (Pin 1) con la **jugabilidad colorida** (Pin 2) y la **densidad funcional** de Learn ESP32.

### 2.2 Paleta propuesta
| Rol | Color | Uso |
|---|---|---|
| Base editor | `#0F172A` | Fondo del viewport 3D |
| Superficie | `#1E293B` | Paneles y docks |
| Línea | `#334155` | Borders hairline |
| Acento cian | `#22D3EE` | Énfasis técnico, líneas de circuito, glow |
| Acento ámbar | `#F59E0B` | Energía, advertencias, CTA secundario |
| Acento violeta | `#8B5CF6` | Login/registro, zona interactiva |
| Texto | `#E2E8F0` | Contraste AA (≥4.5:1) |
| Texto muted | `#94A3B8` | Etiquetas secundarias |

### 2.3 Tipografía
- **Display:** Barlow Condensed (hero y títulos técnicos).
- **Cuerpo:** Barlow / Inter.
- **Datos:** JetBrains Mono con `font-variant-numeric: tabular-nums`.

### 2.4 Página de inicio (según Pin 1 + Pin 2)
- **Hero interactivo:** placa 3D estilizada tipo robot/hardware con glow cian/ámbar; al hover, líneas de circuito animadas y partículas sutiles.
- **Esquina superior derecha:** `Iniciar sesión` (ghost) y `Registrarse` (primary violeta/ámbar).
- **CTA principal:** “Abrir el editor” → `/editor`.
- **Categorías coloridas** (inspiración Frog UI): Básico, Sensores, Motores, Wi-Fi — tarjetas con ilustración SVG y microinteracción `scale(1.06) rotate(-2deg)`.
- **Above-the-fold** en `1366×768`; sin scroll horizontal.

### 2.5 Editor compacto (según Learn ESP32)
- Sidebar de iconos (44px) + dock izquierdo compacto (220px).
- Stage 3D central amplio (≥840px en 1366×768).
- Panel derecho con pestañas: **Resumen / Pinout / Código / ERC**.
- Inspector flotante arrastrable (292px) con sliders y segmented controls.
- Consola de simulación deslizable (monitor serie / `.op` table).
- Statusbar telemétrica 24px con V/I/P/ERC + reloj.
- Command Palette (`Ctrl+K`) y atajos (WASD, rueda, doble clic).

### 2.6 Animaciones
- Easing unificado `cubic-bezier(.2,.8,.2,1)`.
- Hover: 0.15–0.2s; transiciones de paneles: 0.3–0.45s; callouts 3D: 0.55s.
- `prefers-reduced-motion` + toggle “Reducir movimiento”.
- Badge de éxito: `celebrate` + `badge-pop` al completar simulación/export.

---

## 3. Criterios de aceptación
- Landing con hero above-the-fold y login/registro visibles en `1366×768`.
- Editor compacto: stage 3D ≥840px, 0 scrollbars horizontales.
- WCAG AA: contraste ≥4.5:1, focus visible, aria-labels.
- `node scripts/verify.mjs` → 5/5 gates.
- 0 errores de consola en Chromium (`1920×1080`, `1440×900`, `1366×768`).

## 4. Archivos de referencia descargados
- `pinterest/cyberpunk-tech-landing.jpg` (736×552)
- `pinterest/frog-game-ui.jpg` (736×552)
- `learn-esp32/index.html` (23 KB)
- `learn-esp32/style.css` (55 KB)
- `learn-esp32/app.js` (166 KB)
- `learn-esp32/home-viewport.jpeg` (captura)
