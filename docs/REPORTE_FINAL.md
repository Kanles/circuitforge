# Reporte final — CircuitForge

Fecha: 1 de diciembre de 2026  
Alcance: correcciones críticas y avances de las cuatro fases descritas en `docs/INSTRUCCIONES_FUNCIONALIDADES_UX.md`.

Actualización solicitada el 2 de diciembre de 2026: controles de apariencia de LED, sección de suscripción informativa y alimentación permanente de microcontroladores.

## Qué se hizo

- Se corrigió el espaciado del título accesible del hero y se confirmó el fallback SPA para las rutas principales.
- Se implementó un intérprete educativo acotado para Blink con control virtual del LED, ejecución/detención/reinicio, errores explicativos, marcas de tiempo y monitor serial con límite de salida.
- Se añadió la advertencia ERC V-7 para corriente de LED por encima de 20 mA, conectada a resultados del solver.
- Se añadieron fichas accesibles de biblioteca con resumen, pines, ejemplo/referencia de circuito y especificaciones. Los componentes pasivos tienen topologías de referencia según la decisión del usuario.
- Se añadieron estados de carga, error/reintento y vacío a la lista de proyectos guardados.
- Se añadieron cinco lecciones con circuitos de plantilla, estados de avance en navegador y validación del circuito activo mediante solver y ERC.
- Los LED ahora permiten elegir entre ocho colores y ajustar el brillo de 0.1× a 1.5×. El cambio se guarda como parámetro del componente y afecta el tono del domo, la emisión y la luz puntual cuando simula corriente.
- La portada ahora muestra el plan gratuito y CircuitForge Plus. El precio figura «por definir» y la suscripción permanece desactivada, sin cobros ni checkout mientras no se configure una pasarela.
- El editor muestra un botón naranja «Alimentado» cuando hay microcontroladores. El botón localiza la primera placa; sus rieles se modelan como fuentes ideales permanentes de 5 V (UNO/Nano/ATtiny85) o 3.3 V (ESP32/Pico).
- Se mejoró el editor Arduino con numeración de líneas y resaltado básico de C++/Arduino. El código continúa guardándose con el proyecto y se conecta al intérprete Blink.
- Se añadió exportación `.ino` con mapa de pines e inventario de componentes derivados del circuito, además de vista previa, descarga y copia. La exportación SPICE/BOM que ya existía se conserva.
- Se añadió una guía descartable de tres pasos en el laboratorio, retorno al curso desde la vista de editor y un glosario global de términos técnicos.
- Se documentaron decisiones y pendientes en `docs/DUDAS.md` y `docs/PLAN_TRABAJO.md`.

## Qué se verificó

- `node scripts/verify.mjs`: los 8 gates pasaron, incluidos lint, TypeScript, suites de pruebas, build de producción y presupuesto de bundle. El checkpoint más reciente terminó con 1,240 pruebas web. La ejecución completa necesitó salir del sandbox para que Vitest/esbuild pudiera leer la configuración local de Vite.
- La carga crítica final es 114.48 KB gzip, por debajo del límite de 200 KB. Los chunks diferidos del editor, guía y monitor serial quedaron dentro de sus presupuestos individuales.
- Hay pruebas nuevas para el intérprete de firmware, espaciado accesible, cobertura de referencias pasivas, lógica y persistencia de progreso, resaltado del editor y generación `.ino`.
- Las pruebas también verifican los parámetros de color/brillo del LED y el modelo 3D iluminado, y que el CTA de Plus no active pagos.
- Las pruebas de alimentación verifican que el botón no aparece si no existe un microcontrolador y que los cinco perfiles del solver crean un riel de voltaje permanente nominal.
- Las suites existentes del solver, netlist, validación y aplicación pasan dentro de la verificación completa.
- En la revisión anterior, el preview de producción respondió `200 text/html` en `/`, `/editor`, `/biblioteca` y `/proyectos`. No se hizo un nuevo recorrido manual visual de la interfaz tras los cambios recientes.

## Carpetas modificadas

Las actualizaciones documentadas en los commits `5a854f5` y `fc3146f` tocaron estas carpetas:

- `apps/web/src/features/editor/components/`: botón de alimentación y pruebas.
- `apps/web/src/routes/editor/`: detección y enfoque de microcontroladores.
- `apps/web/src/styles/`: estilos del botón naranja.
- `packages/netlist/src/`: perfiles de alimentación nominal centralizados.
- `packages/solver/src/`: fuentes permanentes y pruebas de voltaje.
- `docs/`: plan de trabajo y este reporte.
- `docs/tecnica/`: documentación técnica y guía.
- `docx_edit_check/`: archivos descomprimidos de revisión documental.

También se actualizaron archivos de nivel raíz: `package.json`, `pnpm-lock.yaml`, `DOCUMENTACION_TECNICA.md` y documentos `.docx`.

## Qué queda pendiente y por qué

- **Autenticación y proyectos por cuenta:** falta seleccionar y configurar un proveedor/backend real, junto con API, almacenamiento de usuarios y credenciales. No se agregó una autenticación simulada solo en cliente. La pregunta sigue registrada en `docs/DUDAS.md`.
- **Hotspots 3D para todos los componentes:** las fichas de biblioteca sí tienen contenido técnico, pero aún no hay tooltips anclados a cada pieza del visor 3D.
- **Sistema de lecciones completo:** las cinco lecciones validan simulación y errores críticos; solo Blink valida una cadena serial esperada. Las otras cuatro necesitan lectura serial específica de sensores/actuadores y soporte en el intérprete.
- **Simulación de firmware más amplia:** el intérprete ejecuta el subconjunto Blink documentado en la UI; no interpreta lecturas analógicas/digitales generales ni bibliotecas de sensores.
- **Onboarding de primera visita:** existe la guía interactiva de colocar, conectar y simular; no se precarga automáticamente un circuito de ejemplo en un espacio vacío para evitar reemplazar trabajo existente.
- **Auditoría final de experiencia y accesibilidad:** queda recorrer manualmente las vistas con teclado y lector de pantalla, revisar hotspots y validar el flujo de circuito correcto e incorrecto en navegador.
- **Progreso de fase:** Fase 1 está técnicamente verificada salvo autenticación y demo manual; Fases 2–4 tienen tareas parciales anotadas fila por fila en el plan. No se declaran completas las fases con criterios aún faltantes.

## Decisiones registradas

- Para piezas pasivas, la pestaña «Ejemplo» muestra un circuito de referencia, según la respuesta del usuario.
- La autenticación real depende de una decisión de backend; mientras tanto se mantiene el modo anónimo y el guardado local.
