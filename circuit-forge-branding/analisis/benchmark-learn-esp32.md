# Benchmark Funcional — `https://learn-esp32.vercel.app/`

- **Fecha de inspección:** 2026-12-01 (Chromium `1440×900`, idioma detectado: Español).
- **Evidencia visual guardada:** `referencias/learn-esp32/learn-esp32-desktop.png`.

## 1. Estructura general

- **Splash de carga:** Fondo reticular cálido con icono, nombre y barra de progreso (`CARGANDO LA VISTA 3D`).
- **Espacio de trabajo de 3 columnas (sin barra inferior de lecciones en CircuitForge):**
  1. **Rail izquierdo vertical (`Principal`):** Icono + etiqueta corta (`Inicio`, `Lecciones`, `Componentes`, `Referencia`, `Ajustes`, `Idioma`), que abre un cajón flotante lateral sin comprimir el lienzo.
  2. **Centro protagonista:** Lienzo 3D amplio con barra flotante inferior de 6 controles y píldora de atajos al pasar el cursor.
  3. **Columna derecha apilada:** Tarjeta de información con pestañas + tarjeta de código (`Pruébalo tú`) con monitor serial deslizable.

## 2. Visor 3D, controles y esquema

- **Controles de cámara en píldora flotante inferior:** `Girar a la izquierda`, `Girar a la derecha`, `Alejar`, `Acercar`, `Esquema` (`aria-pressed`) y `Restablecer la vista`.
- **Atajos claros para principiantes:** Arrastrar / `WASD` para moverse, `Q`/`E` para girar, rueda para acercar/alejar, doble clic para enfocar o restablecer.
- **Ventana flotante `Esquema`:** Mini-ventana acoplada en la esquina inferior derecha del lienzo 3D con asa de redimensionado (`Resize`) y botón de cierre (`Ocultar el esquema`).

## 3. Hotspots educativos

- **Estado inicial:** 6 tarjetas blancas flotantes conectadas con líneas punteadas de colores y puntos indicadores hacia partes clave de la placa (`Pines GPIO`, `Módulo ESP32`, `Antena`, `USB-C`, `3V3 · GND`, `LED azul`).
- **Interacción:** Al pulsar un hotspot, la cámara encuadra la parte y las tarjetas completas se colapsan en píldoras compactas para no tapar el 3D. Al pulsar `Restablecer la vista`, regresan al encuadre general.

## 4. Pestañas de información, editor y monitor serial

- **4 pestañas en el panel derecho:** `Resumen` (introducción + 3 puntos clave con iconos), `Pines` (tabla `Pin | Se conecta a | Qué hace`), `Ejemplo` (explicación línea por línea) y `Ficha técnica` (rejilla de 2 columnas). Incluye botón `Ampliar el panel`.
- **Editor + Monitor serie (`Pruébalo tú`):** Botones `Ampliar`, `Copiar` y `Ejecutar el programa` / `Detener el programa`. Al ejecutar, se desliza un cajón inferior `Monitor serie` con estado en vivo (`En marcha`), divisor redimensionable y resaltado simultáneo en el código y en el LED del modelo 3D.

## 5. Microcopy y estética

- **Estética:** Cuaderno técnico limpio, sombras suaves, alto contraste en títulos y acento único dominante para acciones primarias.
- **Tono del copy:** Directo, sin suponer conocimientos previos (ej. *"Para circuitos: 3,3 V, no 5 V"*, *"Alimenta la placa y sube tu código"*).

## 6. Qué patrones trasladar a CircuitForge

1. **Rail lateral compacto + cajón contextual sin apretar el 3D.**
2. **Hotspots con líneas punteadas y copy de 1 frase** que explican qué es cada pin/zona al usuario nuevo (en lugar de mostrar códigos crípticos como `BB1.a1` o `RV1`).
3. **Panel derecho con pestañas (`Resumen / Pines / Código / ERC`) y botón para ampliar.**
4. **Monitor serial / tabla `.op` deslizable y redimensionable** sincronizado con el resaltado en 3D.
5. **Menú de Ajustes accesible:** incluir siempre el toggle explícito de **Reducir movimiento** y guía rápida de controles (`WASD`, rueda, doble clic).
6. **Qué NO copiar literalmente:** CircuitForge es un **laboratorio libre de diseño y simulación** (no un curso lineal de 20 lecciones), por lo que **no se incluye la barra inferior de lecciones**, dejando ese espacio vertical libre para el lienzo 3D y la barra de estado compacta (`24px`).
