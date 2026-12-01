# Análisis REF-02B y Referencias Locales (`referenciasComponentes/`)

> **Nota de invalidación:** La referencia previa `REF-02` (`https://pin.it/7ztE26td6`) quedó **descartada e invalidada**. Este documento consolida el análisis directo de `REF-02B` y las tres referencias locales de `referenciasComponentes/`.

## 1. Inventario procesado

- **`REF-02B`** (`https://pin.it/1gQWmS0UQ` → `REF-02B-777645060710504216.mp4`): Video `14.50 s`, `29` frames extraídos a `2 fps` en `referencias/pinterest/frames/REF-02B-frame-001..029.png`.
- **`LOCAL-01`** (`referenciasComponentes/Grabar_2026_12_01_13_58_00_244.mp4`): Grabación `25.00 s` (`424×676`), `50` frames extraídos a `2 fps` en `referencias/locales/frames/LOCAL-01-frame-001..050.png`.
- **`LOCAL-02`** (`referenciasComponentes/ref1.jpg`): Captura estática (`94,517` bytes) de landing amarilla/blanca (`FROGSOUND.`).
- **`LOCAL-03`** (`referenciasComponentes/refPagInicio.mp4`): Video `14.50 s`, `29` frames extraídos a `2 fps` en `referencias/locales/frames/LOCAL-03-frame-001..029.png` (misma secuencia interactiva de inicio que `REF-02B`).

## 2. Análisis de Componentes

### A. Login y Registro (`LOCAL-01`)
- **Estructura:** Tarjeta centrada dividida en 2 columnas (`50% / 50%`): panel contextual curvo con gradiente + formulario.
- **Inputs:** Campo redondeado con icono a la derecha (usuario, correo, candado), estado claro de foco y validación inline.
- **Botones y Toggle:** Botón primario pill para enviar + botón secundario outline (`Register` / `Login`) dentro del panel contextual para alternar de modo sin cambiar de página, además de acceso social opcional (`G`, `f`, `GitHub`, `in`).

### B. Página de Inicio (`REF-02B`, `LOCAL-02`, `LOCAL-03`)
- **Indicador de progreso/paso:** Barra vertical izquierda con línea activa y puntos (`REF-02B` / `LOCAL-03`) o paginador `01/03` + selector de color (`LOCAL-02`).
- **Protagonista visual:** Objeto central grande (en CircuitForge: visor 3D interactivo de placa/protoboard) acompañado de titular de **dos pesos tipográficos** (línea superior ligera + línea inferior bold) y 2 acciones directas debajo (`Abrir el editor` + `Ver catálogo`).
- **Tarjeta lateral derecha flotante (`Overview | Ingredients` en `REF-02B` / `LOCAL-03`):** Tarjeta redondeada con **2 pestañas** (`Resumen` | `Componentes`), badge numérico/estado con color semántico, descripción breve de 2–3 líneas y acciones rápidas.
- **Carrusel/selector inferior de 4 tarjetas:** 4 tarjetas compactas redondeadas con miniatura + título corto (`REF-02B` / `LOCAL-03`) que cambian el estado protagonista y la tarjeta lateral derecha al hacer clic.
- **Adaptación de color (`LOCAL-02` `ref1.jpg` → `tokens.json`):** El amarillo protagonista de `ref1.jpg` se mapea a nuestro token ámbar/cobre **`--pg-amber: #F59E0B`** sobre base `#0F172A` y superficie `#1E293B`, sin reemplazar `tokens.json`.

## 3. Análisis de Animaciones (medición sobre frames a 2 fps)

- **`LOCAL-01` (`frame-005` → `frame-030`):** Al pulsar el botón de cambio (`Register` / `Login`), el panel contextual curvo se desliza horizontalmente de izquierda a derecha mientras cambia de tono (cian → petróleo/violeta) y los campos del formulario alternan suavemente. Duración adaptada en CircuitForge: `320ms cubic-bezier(0.2, 0.8, 0.2, 1)` sin retardo artificial.
- **`REF-02B` / `LOCAL-03` (`frame-003` → `frame-012` → `frame-022` → `frame-025`):**
  - Al cambiar de tarjeta en el carrusel inferior, el objeto protagonista rota y entra suavemente (~`450ms`), el título de dos pesos y la tarjeta lateral derecha hacen transición `fade + rise` (~`260ms–320ms`), y el badge cambia de color semántico.
  - En `frame-025` se observa una salida limpia de los elementos; en CircuitForge esto se adapta con `cf-fade-rise` (`260ms cubic-bezier(0.2, 0.8, 0.2, 1)`) y hover `scale(1.06) rotate(-2deg)` (`170ms`), respetando `prefers-reduced-motion` y el toggle *Reducir movimiento*.
- **Limitación declarada:** La resolución de `LOCAL-01` (`424×676`) y el muestreo a `2 fps` permiten verificar la dirección y secuencia de las transiciones, pero no la curva exacta sub-frame del video original; por ello se estandariza toda la plataforma en `cubic-bezier(0.2, 0.8, 0.2, 1)`.
