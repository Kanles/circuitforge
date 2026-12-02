# Plan — motor de simulación y programación de microcontroladores

Fecha de auditoría: 2 de diciembre de 2026  
Solicitud fuente: texto pegado por el usuario, «Implementación del motor de simulación y programación de microcontroladores — CircuitForge».

## Objetivo verificable

Construir una práctica persistible de ESP32 + protoboard + pulsador + LED + resistencia + buzzer activo. Al ejecutar un sketch del subconjunto Arduino documentado, pulsar el control físico virtual debe llevar `digitalRead()` a LOW y encender LED y buzzer mediante GPIO. Liberarlo debe devolver la entrada a HIGH y apagar ambas salidas. Errores de topología, pinout, límites eléctricos o código deben impedir que la práctica se marque exitosa y mostrar corrección concreta.

El proyecto serializado/netlist existente sigue siendo la fuente única de verdad. Estados de ejecución, reloj y GPIO son transitorios; el sketch y el circuito continúan guardándose con el bundle de proyecto existente.

## Skills y perfiles consultados

- El repositorio no contiene carpeta `skills/`. El catálogo local `.codex/skills/` sí se inspeccionó; ofrece utilidades generales, pero ninguna skill de electrónica, simulación, arquitectura TypeScript o runtime que aplique a este dominio.
- `agents/` contiene plantillas para Claude Code. Se inspeccionaron sus nombres y perfiles relacionados (`frontend-developer`, `cli-ui-designer`, `build-checker`, `component-reviewer`, `component-improver`, `component-researcher`, entre otros); no existen perfiles CircuitForge llamados Architecture & Persistence, Frontend UI/UX & Accessibility ni QA & Performance.
- Para satisfacer la revisión especializada solicitada, se consultaron auditorías de arquitectura/persistencia, UI/accesibilidad y QA/rendimiento contra el repositorio. Sus hallazgos se incorporan abajo. Los perfiles `component-reviewer` y `build-checker` son de otro producto y no se usan como criterios específicos de CircuitForge.

## Auditoría: arquitectura actual y límites

### Fuente de verdad y recorrido de una conexión

1. `Project` en `packages/netlist/src/types.ts` serializa componentes, referencias de pines, cables físicos (`wires`), montajes (`mounts`) y redes derivadas (`nets`).
2. `EditorPage` coordina la interfaz; `projectController` traduce gestos a acciones de `useEditorStore`.
3. `NexoScene` crea la escena Three.js. `editor3d.ts` hace picking por raycast y emite `PinEndpoint` (`componentId` + `pinId`) para pines de componente y contactos de protoboard.
4. El store valida/guarda cables con el paquete netlist. `topology.ts` deriva unión de cables, contactos internos de pulsadores, contactos de montaje y grupos internos de protoboard. `nets` no se determina por proximidad visual.
5. `simulationClient.ts` envía `SOLVE_DC` a `simulationWorker.ts`; el worker ejecuta `solveDC` y devuelve tensiones/corrientes/potencia. La validación `packages/validation` ejecuta reglas ERC.
6. `firmwareCode` ya se guarda con el proyecto mediante `ProjectBundle` y autoguardado. El estado de ejecución no debe añadirse al esquema persistente.

### Reutilizable

- La protoboard ya representa 30 filas, grupos independientes de cinco, canal central aislado y cuatro rieles continuos (dos positivos y dos negativos, 30 contactos cada uno). Los rieles son conductores, no fuentes. La continuidad es la variante actual y debe conservarse hasta que exista un modelo físico alternativo explícito.
- La topología une automáticamente orificios de la misma tira, contactos mecánicos montados, cables y estado del pulsador. No se debe reimplementar este grafo.
- El solver MNA, el worker, la validación ERC, el store y persistencia local son bases existentes que deben ampliarse.
- `editor3d.ts` ya detecta hover/picking de pines, resalta el pin, tiene modo de cable, punto de origen, previsualización dinámica, captura de puntero y cancelación. Falta contextualizar los destinos con los datos eléctricos y validar antes de confirmar.

### Brechas críticas

- `esp32` sólo declara `3V3`, `GND`, `GPIO2`, `GPIO4` y `GPIO34`; no hay dirección, rangos de tensión, capacidades, restricciones ni un modelo de variante concreta. El GPIO34 es input-only y no admite pull interno.
- El catálogo no confirma qué placa se representa. Se selecciona explícitamente **Espressif ESP32-DevKitC V4 con módulo ESP32-WROOM-32**, variante para la que existe guía y esquema oficial y cuya lista de encabezado incluye GPIO18, GPIO19 y GPIO23, necesarios para la práctica. Mantener `esp32` como alias de compatibilidad hacia la variante documentada solo si la auditoría de importación/pruebas demuestra que no se cambia silenciosamente otro hardware.
- `firmwareRuntime.ts` usa regex para extraer un solo pin y llamadas `digitalWrite`, `delay` y `Serial.print/println`; no ejecuta `setup`, `pinMode`, `digitalRead`, condicionales ni variables de estado. `FirmwareConsole` usa `setTimeout` en el hilo UI y cambia un booleano local de LED, sin modificar el circuito o la escena. No es ejecución C++.
- El worker sólo acepta `SOLVE_DC`. El solver es una instantánea estática; no hay entrada digital por GPIO ni buzzer activo conectado al resultado eléctrico.
- El pulsador existente se modela como corto ideal mediante parámetro persistente `pressed`; la interacción debe cambiar el estado transitorio de entrada y recalcular topología sin guardar presión como parte del sketch.
- ERC tiene reglas V-1..V-7, pero todavía no recorre ramas para certificar resistor en serie, ni comprueba capabilities reales del pin MCU, salida GPIO sobrecargada, nodo flotante funcional, o cortos entre fuentes de tensión distinta.
- La escena es geométricamente ilustrativa para algunas placas. El pinout eléctrico central debe ser la autoridad; el mapeo de terminales visibles a ese pinout requiere prueba explícita.

## Modelo ESP32 elegido y fuentes primarias

- **Placa para la primera vertical:** ESP32-DevKitC V4, con ESP32-WROOM-32. La guía oficial confirma el módulo, el puente USB-UART, EN/BOOT, las alternativas mutuamente excluyentes de alimentación y la posición/función de los pines de los encabezados J1 y J3: [guía oficial ESP32-DevKitC V4](https://docs.espressif.com/projects/esp-idf/en/v4.4/esp32/hw-reference/esp32/get-started-devkitc.html).
- La referencia oficial de GPIO confirma las GPIO disponibles, strapping GPIO0/2/5/12/15, flash integrada en GPIO6–11 (y en módulo WROOM GPIO16–17 en la guía de placa), GPIO34–39 input-only sin pull interno y ADC2 incompatible con Wi-Fi activo: [GPIO & RTC GPIO ESP32](https://docs.espressif.com/projects/esp-idf/en/v5.4.2/esp32/api-reference/peripherals/gpio.html).
- Para la práctica, reservar GPIO18 (botón, INPUT_PULLUP), GPIO23 (LED, salida) y GPIO19 (driver/entrada de buzzer). No usar pines de strapping ni flash para estas salidas.
- `esptool-js` puede detectar y flashear imágenes existentes desde navegador mediante Web Serial, pero no compila ELF a binarios; la compilación requiere Arduino CLI/ESP-IDF u otro toolchain: [repositorio oficial esptool-js](https://github.com/espressif/esptool-js).
- La auditoría local no encontró `arduino-cli`, `esptool` ni `esptool-js` instalados. El entorno tampoco tiene placa USB física conectada para validar flasheo. No declarar la carga física completada por un flujo simulado.

## Fases y criterios de aceptación

| Fase | Trabajo | Criterio verificable | Estado |
|---|---|---|---|
| A — Auditoría y viabilidad | Revisar arquitectura, perfiles, catálogo, solver, topología, persistencia, herramientas y documentación oficial del hardware. | Mapa de comunicación y límites registrados; variant de placa sustentada por fuente primaria; perfiles inexistentes documentados. | **Completada:** esta auditoría y tres revisiones de especialidad; no se modificó código en esta fase. |
| B — Pinmap y modelo de terminales | Añadir un pinmap central tipado para ESP32-DevKitC V4/ESP32-WROOM-32; representar número físico, GPIO, funciones, dirección, tensión y restricciones; alinear terminales y hover 3D. | Pruebas contrastan todos los terminales expuestos y funciones; GPIO6–11 no asignables, GPIO34–39 no output ni INPUT_PULLUP, límites 3.3 V; no se duplica pin metadata en UI/runtime. | **Completada para el pinout/modelo:** mapa de 38 posiciones J1/J3 y pads de escena derivados del mismo registro; restricciones, J3.2/8/9 y límites GPIO probados. V-6 ahora considera el límite por pin. Validación de configuración GPIO y pull-up durante ejecución permanece en Fase C. |
| C — Runtime aislado | Sustituir regex por lexer/parser e intérprete acotado; ejecutar setup/loop, constantes/variables, `pinMode`, `digitalWrite`, `digitalRead`, `delay`, `millis`, if/ternario y llamadas de buzzer apropiadas. Usar Worker con protocolos de entrada/salida, scheduler, presupuesto y cancelación. | Sketch de práctica compila al IR admitido o devuelve diagnóstico con línea/columna; stop/reset termina inmediatamente, presupuesto detiene loops abusivos, ninguna ejecución evalúa JS arbitrario o bloquea UI. | Pendiente de implementación. |
| D — GPIO y circuito eléctrico | Adaptar drivers GPIO como estado transitorio y fuente limitada al solver; leer nivel de entrada desde nodo conectado y pull-up; modelar LED/corriente/polaridad y buzzer activo seguro. | Las salidas del VM afectan el mismo netlist/MNA consumido por UI; buzzer sólo se activa con topología válida/driver o carga nominal segura; resultados invalidos nunca se muestran como éxito. | Pendiente de implementación. |
| E — Práctica completa | Agregar plantilla de circuito real con ESP32, protoboard, botón, LED, resistencia 220–330 Ω, buzzer y etapa de driver si su hoja de datos/corriente lo exige. Mantener sketch persistible con el proyecto. | Presionar: entrada LOW, LED y buzzer ON; liberar: entrada HIGH, ambos OFF; montaje/rails/cables usan `Project` y `topology` reales. Ejecutar desde UI y prueba de integración comparten el fixture. | Pendiente de implementación. |
| F — Diagnóstico y UX de pines | Tooltip semántico por endpoint con posición de viewport sin recorte; estados válidos/incompatibles antes de confirmar cable; alternativa accesible por teclado/lector. | Pruebas de cuatro bordes, resize/zoom/panel abierto, navegación por teclado; destino incompatible se explica y no modifica proyecto; estados no dependen sólo del color. | **Parcial:** hover contextual identifica terminal, función, tensión, restricciones y conexiones; prioriza derecha/izquierda/arriba/abajo y recorta al viewport. Falta probar bordes y paneles, estado de compatibilidad en preview y acceso por teclado/lector. |
| G — Hardware físico | Implementar base local de compilación Arduino CLI (si está disponible/configurable) y flasheo Web Serial/esptool-js de artefacto generado; separar Simular de Cargar. | Pruebas unitarias con transporte/toolchain simulado y un recorrido en dispositivo real documentado. Sin dispositivo, compile/flash quedan marcados como parcial/no verificado, nunca éxito ficticio. | Auditoría completada; toolchain/placa física no disponibles. |
| H — QA y checkpoint | Ampliar pruebas unitarias, integración, casos negativos, gates, bundle y cuatro resoluciones de escritorio solicitadas. | `node scripts/verify.mjs` pasa; integración de botón/LED/buzzer pasa; casos negativos fallan con regla, pin y recomendación; tamaños 1280×800, 1440×900, 1600×900 y 1920×1080 documentados. | Pendiente de implementación. |

## Matriz de pruebas que acompaña las fases

- **Hardware virtual:** pinmap y anclajes; mismo net por tira de cinco; a–e separado de f–j; continuidad actual de rieles; cables exactos y montajes; presión/release y pull-up; sketch controla GPIO; MNA calcula LED/resistencia y buzzer/driver; stop/reset apagan outputs.
- **Negativas:** GPIO output en GPIO34–39, pull interno en esos GPIO, pin flash/strapping conflictivo, >3.3 V, LED invertido/sin resistor/corriente excesiva, falta de GND, corto entre alimentaciones, entrada y salida del botón al mismo nodo, filas aisladas, buzzer fuera de corriente, código no admitido y loop infinito.
- **Runtime:** reloj determinista; `delay` y `millis`; `digitalRead`; múltiples pins; límite de instrucciones; error con ubicación; mensajes serial acotados; stop mientras espera; reset; respuesta obsoleta ignorada; teardown del worker.
- **Tooltip/wire UX:** cuatro bordes, cámara/zoom, resize/panel lateral; hover/origen/destino ok/incompatible/conectado/error visibles con icono/shape además del color; Escape, Undo y lector de pantalla.
- **Integración:** preservar todos los proyectos viejos, guardado local y budgets de `scripts/check-bundle-budget.mjs`; probar en 1280×800, 1440×900, 1600×900 y 1920×1080.

## Requisitos de herramientas ausentes

- No se halló un `skills/` de CircuitForge ni agentes de esos tres roles. Esto se registra para que futuros cambios no afirmen uso de perfiles que no están.
- No hay Arduino CLI, esptool instalado ni hardware USB presente en este entorno. Antes de reportar compilación/flasheo físico real, configurar el toolchain y probar con dispositivo físico.
- La placa ESP32 no se deduce de la ficha actual `esp32`; la vertical adopta ESP32-DevKitC V4 + ESP32-WROOM-32 como modelo nuevo documentado, sin elevar el pinout genérico preexistente a certificado sin migración explícita.

## Checkpoint de implementación — modelo y UX inicial (2026-12-02)

- El nuevo `esp32_devkitc_v4` conserva `esp32` como modelo genérico heredado. El registro técnico describe 38 pines físicos, capacidades/funciones y restricciones; los pads y anclajes 3D se generan desde ese registro.
- La validación V-6 revisa el voltaje máximo del pin individual cuando hay metadata de MCU. Pruebas: pin GPIO a 3.4 V advertido (límite 3.3 V), a 3.3 V aceptado; perfil y mapa físico comprobados.
- El hover del canvas presenta un tooltip contextual de pin con posición calculada respecto al viewport. No se ha verificado aún en navegador real ni con paneles abiertos.
- Checkpoint global: `node scripts/verify.mjs` completó 8/8 gates; typecheck, suite netlist (64), solver (60), validation (52), web (1,253), build y presupuesto de bundle pasan. La carga crítica es 114.48 KB gzip/200 KB. Se ejecutó con permisos ampliados porque esbuild no podía resolver Vite desde el sandbox.
- Runtime seguro, práctica integrada, workers, pruebas visuales y hardware físico siguen pendientes; este checkpoint no certifica el criterio final de éxito.
