# Plan de trabajo — CircuitForge

Plan derivado de `docs/INSTRUCCIONES_FUNCIONALIDADES_UX.md` y contrastado con el estado actual del repositorio el 1 de diciembre de 2026. Las tareas marcadas «existente» requieren evidencia fresca antes de considerarlas verificadas. Las estimaciones son de implementación, no de ejecución de gates.

## Fase 1 — Bugs críticos y MVP funcional

| ID | Tarea | Est. | Dependencias | Criterio de aceptación verificable | Estado |
|---|---|---:|---|---|---|
| F1.1 | Corregir y verificar el título accesible del hero | 0.5 h | — | El DOM expone el texto con espacios en un único encabezado y lectores de pantalla no reciben letras separadas. | Verificado: espacio textual normal y etiqueta accesible; prueba `RevealText` pasa. |
| F1.2 | Verificar acceso directo/recarga para `/`, `/editor`, `/biblioteca` y `/proyectos` | 0.5 h | — | El router reconoce las cuatro rutas y Vercel reescribe rutas válidas a `index.html`; verificación de build/preview sin 404. | Verificado: preview de producción respondió 200 `text/html` en las cuatro rutas. |
| F1.3 | Implementar simulación educativa LED blink y monitor serial con estados, marcas de tiempo y limpiar | 4 h | F1.1 | Un ejemplo Arduino ejecuta/detiene/reinicia una secuencia reproducible, actualiza el LED y agrega líneas legibles al monitor; pruebas de parser y estado. | Verificado en lógica y build: ejecutar/detener/reiniciar, LED virtual, serial, errores explicativos; 6 pruebas nuevas pasan. El intérprete soporta un subconjunto Arduino documentado en UI. |
| F1.4 | Revisar cableado y colocación/snap de protoboard ya existentes | 1 h | — | La inserción y conexión usan el proyecto persistente, la colocación respeta contactos y se conserva al cambiar paneles; cubrir con pruebas existentes. | Verificado por suites de `netlist`, montaje de protoboard, cableado y controlador; 1,220 pruebas de la suite web pasan. |
| F1.5 | Revisar visor 3D, modelos y controles orbitales ya existentes | 1 h | — | Se cargan al menos tres modelos distintos, la cámara responde a interacción y recursos se liberan al desmontar; verificar implementación actual. | Verificado por build y pruebas de cámara, picking, modelos y ciclo de recursos; falta recorrido manual de 10 componentes. |
| F1.6 | Resolver arquitectura de autenticación real antes de proteger rutas | Bloqueada por decisión | — | Definir backend/proveedor, persistencia de usuarios y recuperación; la autorización de ruta se verifica en servidor. | Pendiente de respuesta del usuario. No hay backend ni credenciales; no se simula auth cliente. |
| F1.7 | Checkpoint Fase 1 | 1 h | F1.1–F1.6 | Build, lint, tests y flujo demo manual pasan; registrar resultados y límites pendientes. | Gates técnicos 8/8 pasan el 1 dic 2026; suite web 1,220 tests, build y presupuesto correctos. Rutas 200 en preview. Demo interactiva manual y autenticación pendientes. |

## Fase 2 — Validación y feedback

| ID | Tarea | Est. | Dependencias | Criterio de aceptación verificable | Estado |
|---|---|---:|---|---|---|
| F2.1 | Auditar reglas ERC de cortocircuito, sobrecorriente, polaridad y pines flotantes | 3 h | F1.7 | Pruebas por regla cubren positivo, negativo y severidad; ejecución al cambiar el circuito. | Verificado: regla V-7 advierte cuando la corriente de rama de un LED supera 20 mA; se alimenta con resultados del solver y tiene prueba de umbral. Reglas V-1..V-6 existentes. |
| F2.2 | Auditar panel de errores, recomendaciones y localización de componente | 2 h | F2.1 | Cada mensaje explica causa y corrección; seleccionar resultado enfoca el componente implicado. | Verificado: el panel incluye título y recomendación V-7; pruebas existentes cubren el panel y localización. |
| F2.3 | Completar fichas por componente (resumen, pines, ejemplo, especificaciones) y hotspots | 5 h | — | Datos específicos por tipo, sin contenido genérico repetido; interacción accesible por foco y puntero. | Parcial: pestañas accesibles con datos del catálogo, ejemplos Arduino para seis componentes y referencias topológicas verificadas para todos los pasivos; piezas restantes muestran una referencia construida con su descripción, pines y parámetros reales. Hotspots sobre los modelos 3D aún pendientes. |
| F2.4 | Completar estados de carga, error y vacío en las vistas | 2 h | F2.1 | Vistas principales distinguen los tres estados con texto accionable y anuncios accesibles. | Parcial: Project Hub ahora expone carga/error/reintento; biblioteca, ERC y simulador tienen vacío/error; revisar vistas restantes y carga asíncrona. |
| F2.5 | Checkpoint Fase 2 | 1 h | F2.1–F2.4 | Build, lint, tests y demostración de circuito válido e inválido registrados. | Gates técnicos completos pasan el 1 dic 2026; V-7, solver y pruebas del panel cubren circuito inválido. No se realizó recorrido visual manual en navegador. |

## Fase 3 — Sistema educativo

| ID | Tarea | Est. | Dependencias | Criterio de aceptación verificable | Estado |
|---|---|---:|---|---|---|
| F3.1 | Crear cinco lecciones con componentes, código inicial y criterios de finalización | 5 h | F1.3, F2.1 | Cada lección valida simulación, resultado serial y ausencia de errores críticos. | Parcial: cinco lecciones abren circuitos reales y validan solver + ERC; Blink exige la salida serial indicada. En cuatro lecciones la salida esperada está descrita como resultado del solver, no en el monitor serial. |
| F3.2 | Persistir progreso anónimo y mostrar avance | 3 h | F3.1 | El progreso sobrevive recarga y cada lección refleja pendiente/en curso/completada. | Verificado por `lessonProgress` y prueba de estados/parsing; persistencia en localStorage con pantalla de avance. |
| F3.3 | Conectar editor de código al simulador y mejorar resaltado/ejemplos | 5 h | F1.3 | Editar y ejecutar ejemplo cambia la simulación; guardar/restaurar por proyecto. | Parcial: editor con números de línea y resaltado C++/Arduino; el sketch se ejecuta en intérprete Blink y se guarda con el proyecto vía autoguardado existente. Falta tour línea por línea y ampliar intérprete a sensores analógicos/digitales. |
| F3.4 | Generar netlist SPICE y esqueleto C++ desde topología real; revisar exportación | 4 h | F1.4 | Exportaciones descargables y copiables reflejan circuito actual y pasan pruebas de contenido. | Verificado: SPICE/BOM existentes; nueva exportación `.ino` deriva mapeo de pines y conectividad/inventario del proyecto; vista previa, descarga y copia; pruebas del generador. |
| F3.5 | Checkpoint Fase 3 | 1 h | F3.1–F3.4 | Build, lint, tests y flujo de lección/exportación registrados. | Gates técnicos 8/8 pasan el 1 dic 2026, incluidas pruebas nuevas. Flujo de lección ejecutado manualmente aún no se recorrió; F3.1/F3.3 conservan brechas descritas. |

## Fase 4 — Pulido de experiencia

| ID | Tarea | Est. | Dependencias | Criterio de aceptación verificable | Estado |
|---|---|---:|---|---|---|
| F4.1 | Onboarding de tres pasos sobre circuito de ejemplo | 4 h | F3.1 | Primera visita permite colocar, conectar y ejecutar con guía descartable y teclado accesible. | Parcial: guía accesible y descartable registra colocación, cableado y simulación; no se precarga un circuito en una sesión vacía para no reemplazar trabajo existente. |
| F4.2 | Revisar jerarquía de acciones y continuidad entre vistas | 3 h | F4.1 | Una acción principal por pantalla, ubicación y retorno claros; proyecto preservado al navegar. | Parcial: nav a lecciones y retorno desde una lección al laboratorio con el proyecto persistido; auditoría de jerarquía en todas las pantallas pendiente. |
| F4.3 | Atajos, foco, movimiento reducido y glosario de términos | 5 h | F4.2 | Acciones frecuentes por teclado, foco visible, reduced-motion respetado y términos explicados. | Parcial: se añade glosario global con ERC, SPICE, GPIO, PWM, SPDT, PBR y MNA; foco y reduced-motion ya existen en áreas principales, falta auditoría completa de teclado/accesibilidad. |
| F4.4 | Checkpoint final y reporte | 1 h | F4.1–F4.3 | Gates finales registrados y `docs/REPORTE_FINAL.md` enumera verificado y pendiente con motivo. | Gates técnicos pasan; se genera reporte con autenticación y verificaciones manuales pendientes. |

## Evidencia inicial del repositorio

- React Router ya define `/editor`, `/biblioteca` y `/proyectos`; `vercel.json` reescribe las rutas a `index.html`.
- `RevealText` ya mantiene el texto completo en `aria-label` y las letras visuales bajo `aria-hidden`; confirmar el DOM renderizado.
- El editor 3D, catálogo, modelos procedurales, montaje en protoboard, cableado, reglas ERC, solver DC, exportador SPICE, exportador C++ y guardado local IndexedDB tienen código y pruebas.
- No se encontraron rutas ni módulo de login/registro. Tampoco existe backend de usuarios en las dependencias o apps del monorepo.
- El editor tiene una zona de texto C++, pero el puente existente solo genera defines; no se encontró aún intérprete Blink ni monitor serial.

## Checkpoints

Registrar en cada fila el comando ejecutado, salida resumida y fecha. No marcar «verificado» sin evidencia nueva. Crear commits pequeños y descriptivos por grupo de tareas, como solicitó el usuario; excluir artefactos ajenos preexistentes.

## Extensiones solicitadas (2026-12-02)

| ID | Tarea | Criterio de aceptación verificable | Estado |
|---|---|---|---|
| E1 | Añadir brillo y color editables a los LED con efecto en la escena 3D | El Inspector ofrece opciones de color y nivel de brillo con límites; el parámetro persiste en el proyecto y el modelo cambia su emisión/luz al actualizarse o simular. Pruebas validan color e intensidad. | Verificado: el control genérico de parámetros valida límites y la prueba `actuator3d` comprueba azul, brillo 1.5× y luz puntual. |
| E2 | Añadir sección de suscripción sin pasarela de pago | La portada muestra plan gratuito y CircuitForge Plus, precio «por definir», estado próximo y ningún checkout/cobro activo. | Verificado por SSR: Plus muestra precio pendiente y CTA deshabilitado; no hay integración de pagos. |
| E3 | Mostrar alimentación permanente de microcontroladores en el editor | Si el circuito contiene una placa MCU, aparece un único botón naranja accesible que indica alimentación activa y enfoca la primera placa al pulsarlo; el solver entrega el riel nominal permanente de cada modelo soportado. Sin MCU, no aparece botón. | Verificado: pruebas de interfaz para presencia/ausencia, pruebas del solver para Arduino UNO/Nano, ESP32, Raspberry Pi Pico y ATtiny85. `node scripts/verify.mjs`: 8/8 gates y 1,240 pruebas web pasan; build y bundle correctos. |

### Evidencia del checkpoint Fase 1 (2026-12-01)

- `node scripts/verify.mjs`: 8/8 gates, build de producción y bundle budget correctos; lint con advertencias previas de complejidad (no errores).
- Vitest: netlist 62, solver 54, validation 50 y web 1,218 tests después del último caso del alias de pin.
- Preview local del build: `/`, `/editor`, `/biblioteca`, `/proyectos` respondieron `200 text/html`.
- Presupuesto de carga inicial al checkpoint F1: 112.73 KB gzip / 200 KB; `EditorPage` y el CSS diferido quedaron dentro de sus límites.

### Avance Fase 2 (2026-12-01)

- Se añadió V-7 con límite nominal LED de 20 mA, medido por el solver MNA y mostrado como advertencia en el panel ERC.
- Nueva prueba de umbral V-7. Fichas de biblioteca con cuatro pestañas y contenido técnico real; ejemplos en seis componentes comunes. Project Hub separa carga, error y vacío.
- Checkpoint global repetido: lint, typecheck, 4 grupos Vitest (suite web: 1,220), build y presupuesto pasaron; warnings de complejidad ya existentes siguen informativos.
- F2.3 ahora cubre todos los pasivos con circuitos de referencia y ofrece contenido derivado específico para cada entrada; hotspots 3D aún pendientes. F2.4 sigue parcial por falta de auditoría manual de todas las vistas.

### Checkpoint Fase 3 y final técnico (2026-12-01)

- `node scripts/verify.mjs`: 8/8 gates, typecheck, cuatro grupos de pruebas, build y presupuesto de bundle; ejecutado fuera del sandbox para permitir que esbuild lea `vite.config.ts`.
- Se añadieron cinco lecciones, persistencia de progreso, editor Arduino con resaltado y números de línea, y exportación `.ino` con mapa de pines/inventario derivado del circuito.
- La carga crítica final queda en 113.35 KB gzip frente al presupuesto de 200 KB. El editor de código y la guía se cargan en chunks diferidos.
- F3.1/F3.3 y Fase 4 permanecen parciales por las brechas indicadas en las filas; autenticación sigue pendiente de proveedor/API y recorrido visual manual.

### Checkpoint de extensiones (2026-12-02)

- `node scripts/verify.mjs`: 8/8 gates; suite web 1,233 pruebas, build y presupuesto correctos.
- LED: parámetros de color e intensidad editables en el Inspector; la escena aplica el tono elegido y escala el halo/la luz puntual según el brillo y la corriente del solver.
- Planes: portada muestra Laboratorio gratis y CircuitForge Plus con precio por definir; la suscripción está deshabilitada hasta configurar pagos. Carga crítica: 114.37 KB gzip / 200 KB.

### Checkpoint E3 — alimentación permanente (2026-12-02)

- Se agregó un botón naranja accesible en la cabecera del editor cuando existe al menos un microcontrolador. Indica «Alimentado» o el número de placas y, al activarlo, selecciona y localiza la primera placa; no tiene función de apagado.
- El solver modela el riel de salida con perfiles centralizados: Arduino UNO/Nano y ATtiny85 a 5 V; ESP32 y Raspberry Pi Pico a 3.3 V. Esto representa una fuente ideal permanente para el modelo educativo.
- Criterios: el botón se oculta sin MCU y aparece con MCU; la prueba eléctrica verifica fuente y voltaje para los cinco modelos. Ambos verificados.
- `node scripts/verify.mjs`: 8/8 gates; web 1,240 pruebas, netlist 62, solver 59, validación 51; TypeScript y build pasan. Carga crítica: 114.48 KB gzip / 200 KB.

#### Carpetas afectadas en los commits de esta actualización

- `apps/web/src/features/editor/components/`, `apps/web/src/routes/editor/` y `apps/web/src/styles/` — botón, integración en el editor, estilos y pruebas.
- `packages/netlist/src/` y `packages/solver/src/` — perfiles nominales y modelo MNA de alimentación permanente.
- `docs/`, `docs/tecnica/` y `docx_edit_check/` — plan/reporte, documentación técnica y archivos de revisión documental.
- Archivos en la raíz: `package.json`, `pnpm-lock.yaml`, `DOCUMENTACION_TECNICA.md` y documentos `.docx`.

## Iniciativa solicitada — motor de simulación y programación MCU (2026-12-02)

El plan por fases, dependencias, aceptación, límites y matriz de QA está en [`docs/PLAN_MOTOR_SIMULACION.md`](PLAN_MOTOR_SIMULACION.md). La auditoría está completa; ya inició la implementación del pinout real y hover contextual. Runtime, circuito integrado y QA final siguen pendientes.

| ID | Tarea | Criterio de aceptación verificable | Estado |
|---|---|---|---|
| MCU-A | Auditar arquitectura, skills, perfiles, modelo y viabilidad de hardware | Mapa Editor → controller/store → Project/netlist → worker/solver/validation → escena; variant de placa confirmada en fuente oficial y gaps registrados. | Verificado: existe un único Project/netlist como fuente de verdad; breadboard y picking/wire preview ya están implementados; runtime actual es limitado. No hay skills de dominio en el repo, ni perfiles específicos Architecture/QA; se hicieron tres auditorías read-only. Se seleccionó ESP32-DevKitC V4 + ESP32-WROOM-32 con fuente primaria. |
| MCU-B | Pinmap tipado y terminales coincidentes con ESP32-DevKitC V4 | Todos los pines expuestos concuerdan con J1/J3; capacidades/restricciones probadas; GPIO de flash y input-only no se asignan incorrectamente; metadata central reutilizada. | Verificado: mapa 38 pines, pads/anclajes derivados del registro central; GPIO18/19/23, input-only, flash y strapping cubiertos por pruebas. V-6 por pin integrado. |
| MCU-C | Runtime aislado, seguro y conectado a GPIO | Sketch de práctica soportado por parser/intérprete acotado, setup/loop, lectura/escritura, temporizador; worker cancelable con presupuesto; UI no bloqueada. | Pendiente. |
| MCU-D | Driver eléctrico, práctica y diagnóstico | Botón/LED/resistencia/buzzer pasan por netlist real y solver; presionar enciende, liberar apaga; negativos muestran causa y corrección. | Pendiente. |
| MCU-E | Tooltips por pin y cableado asistido con teclado | Pin exacto, función, voltaje y conexión; colocación dinámica sin recorte; prevalidación, preview y foco accesible; destino inválido no se guarda. | Parcial: tooltip por pin con función, voltaje, restricciones y número de conexiones; posición se adapta a los cuatro lados del viewport. Sin QA de navegador/paneles y faltan prevalidación de destino y teclado. |
| MCU-F | Integración física, QA y reporte | Compilar/flashear separado de simular, `verify.mjs`, casos negativos y resoluciones desktop; carga sólo reporta éxito confirmado. | Auditoría: no hay Arduino CLI ni ESPTool instalados ni placa USB en este entorno; implementación/verificación física pendiente. |

### Checkpoint de implementación MCU-B / MCU-E

- Pinmap ESP32-DevKitC V4 con módulo WROOM-32 agregado como componente separado; el tipo legado `esp32` se mantiene explícitamente genérico.
- Se añadió hover contextual en el canvas y límite de voltaje por GPIO en ERC.
- Catálogo visual integrado con símbolo esquemático y miniatura PNG del DevKit; los assets WebP existentes se mantienen. La miniatura tiene 512×512 px y pesa 259 KB.
- `node scripts/verify.mjs`: 8/8 gates; web 1,253, netlist 64, solver 60, validation 52 tests. Build y presupuesto de bundles pasan tras cargar PinTooltip de forma diferida. Carga crítica inicial: 114.48 KB gzip / 200 KB.
- Criterio de fin global aún pendiente: el runtime existente todavía no ejecuta el sketch de botón y no conecta salidas GPIO con el circuito eléctrico.
