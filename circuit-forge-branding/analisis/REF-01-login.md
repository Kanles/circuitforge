# Análisis REF-01 — Flujo de Login y Registro (`https://pin.it/xEQ0pmIrG`)

- **Pin ID:** `1125407394443045108`
- **Método de descarga:** `yt-dlp --write-info-json --write-thumbnail` → video MP4 (`576×1024`, `30 fps`, `24.00 s`), miniatura `.jpg` y metadatos `.info.json`.
- **Extracción de frames:** `ffmpeg -vf fps=2` → `48` frames en `referencias/pinterest/frames/REF-01-frame-001.png` .. `048.png`.
- **Paleta dominante observada (`paletas_dominantes.json`):**
  - Fondos / código del video: `#080808` (26.4%), `#282828` (16.1–17.3%), `#282838` (2.7%)
  - Superficie de tarjeta: `#F8F8F8` (9.5%)
  - Acentos cian y petróleo del panel deslizante: `#08D8E8` (3.6%), `#08C8D8` (4.0%), `#08B8C8` (2.2%), `#083848` (3.8%), `#084858` (3.6%)

## Componentes analizados

1. **Contenedor dividido (Split Card):**
   - Tarjeta única con dos mitades (50% panel contextual curvo + 50% formulario).
   - El panel contextual usa un `border-radius` asimétrico grande en el borde interior, creando una transición visual amable entre la bienvenida y el formulario.
2. **Inputs:**
   - Campos redondeados con fondo gris muy suave sobre tarjeta clara (en Circuit Forge adaptados a tema oscuro `#1E293B` / claro con borde `#334155`, foco `2px solid` y etiqueta visible para accesibilidad).
   - Icono descriptivo a la derecha (usuario, correo, candado).
   - En Circuit Forge se añaden validaciones inline en español claro (p. ej. *"Escribe un correo válido"* o *"La contraseña debe tener al menos 8 caracteres"*), nunca códigos técnicos.
3. **Botones y acciones secundarias:**
   - Botón principal tipo píldora con gradiente/acento alto contraste (`Iniciar sesión` / `Crear cuenta`).
   - Botón secundario outline en el panel contextual (`Crear cuenta` / `Iniciar sesión`) para alternar de modo sin recargar la página.
   - Enlace `¿Olvidaste tu contraseña?` y acceso social opcional (`Google`, `GitHub`).

## Animaciones observadas (cuadro a cuadro)

- **Frames `005` → `018`:** Estado *Login* activo. Panel izquierdo en gradiente cian (`#08D8E8` → `#08B8C8`) con texto `"Hello, Welcome"` y botón `"Register"`; formulario derecho con Usuario, Contraseña y botón `"Login"`.
- **Frames `018` → `036`:** Al pulsar `"Register"`, el panel contextual se desliza horizontalmente hacia la derecha cambiando a tono petróleo oscuro (`#083848` → `#084858`), mientras el formulario de registro (`Nombre`, `Correo`, `Contraseña`) aparece en el lado izquierdo.
- **Timing observado en el código del video:** `.form-box { transition: 0.6s ease-in-out 1.2s, visibility 0s 1s; }`.
- **Decisión de adaptación a Circuit Forge:**
  - Mantener la metáfora de tarjeta dual fluida (alternar entre *Iniciar sesión* y *Crear cuenta* sin perder contexto).
  - **Reducir la duración de `0.6s + 1.2s delay` a `0.32s cubic-bezier(0.2, 0.8, 0.2, 1)` sin retardo artificial**, para que un estudiante no sienta lentitud ni bloqueo, y respetar `prefers-reduced-motion` / toggle *Reducir movimiento*.
