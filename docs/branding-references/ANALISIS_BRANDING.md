# Análisis de Referencias y Propuesta de Branding — CircuitForge

## Fuentes analizadas

### 1. Pinterest — `https://pin.it/7ztE26td6`
- **Título:** *Estilo moderno online impactante | Robot tag, Tech graphic design posters, Robot graphic design style*
- **Descripción:** Cyberpunk UI graphics, cyberpunk UI aesthetic, hardware background.
- **Fuente:** `landing-marketing-digital.lovable.app`
- **Imagen:** `cyberpunk-tech-landing.jpg` (736×552)
- **Uso solicitado:** Referencia para la **página de inicio interactiva** de CircuitForge.

### 2. Pinterest — `https://pin.it/1Owl4Goj4`
- **Título:** *Frog sound design | Game ui colorful, Frog ui design with illustration, Web design with illustration*
- **Descripción:** UI de juego colorida, ilustración, diseño web con ilustración.
- **Fuente:** `payhip.com`
- **Imagen:** `frog-game-ui.jpg` (736×552)

### 3. Learn ESP32 — `https://learn-esp32.vercel.app/`
- **Referencia de funcionalidades** (no imagen): SPA Vite + vanilla JS + Three.js.
- **Layout compacto:** sidebar 74px, stage 3D 504px, panel derecho 346px.
- **Tema:** light cálido (`#F8F1E6`), Barlow 16px, animaciones suaves (`cubic-bezier(0.2,0.8,0.2,1)`).
- **Captura:** `learn-esp32/home-viewport.jpeg`

> Nota: `yt-dlp` no pudo descargar los pines porque son imágenes, no videos. Se obtuvieron las URLs originales de `i.pinimg.com` y se descargaron directamente.

## Propuesta de nuevo branding para CircuitForge

### Concepto: “Precision Playground”
Fusión entre la estética **técnica/cyberpunk** (Pin 1) y la **jugabilidad colorida** (Pin 2), con la **densidad y claridad** de Learn ESP32.

### Paleta
| Rol | Color | Uso |
|---|---|---|
| Base oscura | `#0F172A` | Fondo del editor 3D |
| Superficie | `#1E293B` | Paneles |
| Acento cian | `#22D3EE` | Énfasis técnico, líneas, glow |
| Acento ámbar | `#F59E0B` | Energía, advertencias, CTA |
| Acento violeta | `#8B5CF6` | Zona interactiva / login |
| Texto | `#E2E8F0` | Contraste AA |

### Tipografía
- **Display:** Barlow (técnica, legible) o Space Grotesk ( cyberpunk).
- **Datos:** JetBrains Mono / `tabular-nums` para telemetría.

### Página de inicio (según Pin 1 + Pin 2)
- Hero interactivo con placa 3D estilizada (tipo robot/hardware), glow cian/ámbar.
- Microinteracciones al hover: partículas, líneas de circuito animadas.
- **Esquina superior derecha:** botones `Iniciar sesión` (ghost) y `Registrarse` (primary violeta/ámbar).
- CTA principal: “Abrir el editor” → `/editor`.
- Inspiración adicional: tarjetas coloridas tipo “Frog UI” para categorías (Básico, Sensores, Motores, Wi-Fi).

### Funcionalidades a adoptar de Learn ESP32
- Navegación lateral compacta (iconos + etiqueta).
- Panel derecho denso con pestañas (Resumen / Pinout / Código).
- Editor de código con “Ejecutar” y monitor serie.
- Atajos de teclado y gestos 3D (WASD, rueda, doble clic).

### Animaciones
- Easing unificado: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Duraciones: 0.15–0.3 s para UI, 0.45–0.55 s para callouts 3D.
- `prefers-reduced-motion` y toggle de “Reducir movimiento”.

## Criterios de aceptación
- Landing en `1366×768` con hero above-the-fold y login/registro visibles.
- 0 errores de consola, `node scripts/verify.mjs` 5/5.
- Contraste WCAG AA en texto y focus visible.
