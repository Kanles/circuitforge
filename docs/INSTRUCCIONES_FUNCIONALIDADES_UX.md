0. Objetivo
Definir las funcionalidades reales y la experiencia de usuario que CircuitForge debe cumplir, independientemente de la paleta de colores elegida. El sitio actual tiene una base funcional pero presenta problemas de UX, bugs críticos y falta de profundidad en las funcionalidades prometidas. Este prompt se enfoca en QUÉ debe hacer el sitio y CÓMO debe sentirse el usuario, no en cómo se ve visualmente.
1. Estado actual del sitio (diagnóstico funcional)
1.1 Estructura existente
Navegación superior con enlaces a Inicio, Biblioteca, Proyectos, y botones de autenticación.
Hero con título principal, descripción, llamadas a la acción, y un panel 3D interactivo.
Sección de valor con tres tarjetas de características principales.
Botones de acción para explorar componentes, iniciar laboratorio y gestionar proyectos.
Página de biblioteca con buscador, filtros por categoría, lista de componentes y panel de detalle.
Páginas de login y registro con formularios básicos.
1.2 Problemas funcionales detectados
El título principal aparece sin espacios en el DOM, lo que afecta accesibilidad y SEO.
Las rutas de login y biblioteca devuelven error 404 en acceso directo, rompiendo la navegación externa y las recargas.
El banner de error en login persiste al alternar entre inicio de sesión y registro.
El panel 3D del hero es estático; no hay interacción real más allá de los botones de control.
Las funcionalidades prometidas (verificación eléctrica ERC, generación de netlist SPICE, código C++) no están implementadas; solo hay texto descriptivo.
No hay sistema de lecciones ni progreso visible.
El monitor serial mencionado no existe en la interfaz actual.
No hay validación en tiempo real de circuitos.
La biblioteca muestra componentes pero no permite arrastrarlos a un espacio de trabajo.
1.3 Problemas de experiencia de usuario
La jerarquía visual no guía claramente al usuario hacia la acción principal.
Los términos técnicos (ERC, SPICE, SPDT, PBR) aparecen sin explicación, asumiendo conocimiento previo.
No hay onboarding ni guía para usuarios nuevos.
Las llamadas a la acción compiten entre sí sin prioridad clara.
El feedback del sistema es mínimo; el usuario no sabe si sus acciones tienen efecto.
No hay estados de carga, error o vacío bien definidos.
La transición entre páginas es abrupta; no hay continuidad en la experiencia.
2. Funcionalidades core que DEBEN existir (no negociables)
2.1 Visor 3D interactivo con modelos reales
Renderizado de modelos tridimensionales de placas de desarrollo (Arduino UNO, ESP32), protoboard y componentes electrónicos básicos (resistencias, LEDs, capacitores, botones, sensores).
Cámara orbital con controles intuitivos: arrastrar para rotar, scroll para zoom, teclas para desplazamiento y rotación precisa.
Materiales que permitan distinguir claramente cada componente y sus pines de conexión.
Iluminación que resalte los detalles técnicos sin sacrificar legibilidad.
Carga diferida del canvas para no bloquear el primer renderizado de la página.
Limpieza de recursos gráficos al salir de la vista para evitar fugas de memoria.
Interacción fluida sin saltos perceptibles durante la manipulación de la cámara o los objetos.
2.2 Espacio de trabajo con protoboard funcional
Protoboard virtual con 830 puntos de contacto organizados en grid estándar.
Capacidad de colocar componentes desde una biblioteca lateral mediante arrastrar y soltar o clic.
Ajuste automático al grid más cercano al soltar un componente.
Opciones de rotar y eliminar componentes ya colocados.
Estado persistente durante la sesión; los componentes no desaparecen al interactuar con otras partes de la interfaz.
Representación visual clara de los pines de cada componente y su orientación.
2.3 Sistema de cableado con validación en tiempo real
Creación de conexiones entre pines haciendo clic en origen y destino.
Trazado de cables con curvas suaves que no se superpongan confusamente.
Motor de validación que verifique en cada cambio:
Cortocircuitos: dos puntos de diferente potencial conectados directamente.
Sobrecorriente: corriente calculada excede el límite seguro del componente.
Polaridad invertida: componentes polarizados conectados al revés.
Pines flotantes: entradas sin conexión que deberían estar vinculadas (advertencia, no error bloqueante).
Panel de mensajes que muestre errores y advertencias con lenguaje claro y accionable.
Indicadores visuales en los componentes afectados por un problema.
2.4 Simulador de circuitos básico
Interpretación de código simple (no compilación completa) para patrones educativos comunes:
Control de LED: encendido/apagado con intervalos definidos.
Lectura de sensores digitales y analógicos con salida a monitor.
Circuitos resistivos con cálculo de corriente y voltaje según Ley de Ohm.
Actualización visual del estado de los componentes en el modelo 3D (LED que parpadea, sensor que cambia de valor).
Máquina de estados clara: detenido, ejecutando, error.
Controles de iniciar, detener y reiniciar la simulación.
Velocidad de simulación ajustable o sincronizada con los delays del código.
2.5 Monitor serial integrado
Ventana que muestre la salida de la simulación en formato de terminal.
Estados visibles: detenido, recibiendo datos, error.
Formato legible con marca de tiempo por línea y diferenciación entre tipos de mensaje (información, advertencia, error).
Desplazamiento automático hacia abajo cuando llegan nuevos datos.
Botón para limpiar la salida.
Fuente monoespaciada para alineación correcta de datos tabulares.
2.6 Editor de código con ejemplos funcionales
Área de edición con numeración de líneas y resaltado de sintaxis para C++/Arduino.
Ejemplos precargados por lección o plantilla, editables por el usuario.
Botón de ejecutar que dispare la simulación y alimente el monitor serial.
Tour guiado opcional que explique línea por línea el código de ejemplo.
Guardado automático o manual del código en el contexto del proyecto actual.
Exportación del código como archivo descargable.
2.7 Pestañas de información por componente
Resumen: descripción en lenguaje llano de qué es el componente y para qué sirve.
Pines: diagrama o lista de pines con explicación de cada uno (función, voltaje, tipo).
Ejemplo: código mínimo que usa el componente con comentarios explicativos.
Especificaciones: tabla técnica con valores nominales (voltaje, corriente, frecuencia, tolerancia, dimensiones).
Contenido específico por componente, no genérico ni repetido.
Transición suave entre pestañas sin recargar la vista.
2.8 Biblioteca de componentes con búsqueda y filtros
Catálogo completo de componentes disponibles con miniatura o icono representativo.
Buscador por nombre o identificador.
Filtros por categoría (pasivos, semiconductores, microcontroladores, sensores, actuadores, fuentes, conectividad).
Conteo visible de resultados y por categoría.
Panel de detalle al seleccionar un componente con: disponibilidad, descripción corta, parámetros clave, pines, y acción para insertar en el proyecto.
Acción de insertar que coloque el componente en el espacio de trabajo o lo agregue a una lista de materiales.
2.9 Sistema de lecciones con progreso
Estructura de lecciones organizadas por dificultad o tema (básicos, sensores, motores, comunicación).
Cada lección con: título, descripción, componentes requeridos, código inicial, criterios de completado.
Criterios de completado verificables: ejecutar simulación sin errores, obtener salida esperada en monitor, validar circuito sin errores críticos.
Progreso visible: contador de lecciones completadas sobre total, indicador visual por lección (pendiente, en progreso, completada).
Persistencia del progreso entre sesiones para usuarios autenticados; almacenamiento local para usuarios anónimos.
Navegación entre lecciones con indicación clara de la actual y las siguientes.
Desbloqueo secuencial opcional o acceso libre configurable.
2.10 Generación de netlist y código exportable
Generación de netlist en formato SPICE a partir del grafo real de conexiones del circuito armado.
Generación de esqueleto de código C++ que refleje los componentes colocados y sus pines asignados.
Exportación como archivo descargable (.spice, .ino) o copia al portapapeles.
Vista previa del contenido generado antes de exportar.
Actualización automática cuando el circuito cambia, o botón explícito de regenerar.
2.11 Autenticación y gestión de proyectos
Registro con correo y contraseña, con validación de campos y mensajes claros.
Inicio de sesión con credenciales, con recuperación de contraseña.
Sesión persistente con expiración y aviso previo antes de cerrar.
Proyectos guardados asociados al usuario, con lista, apertura, renombrado y eliminación.
Cuenta demo visible para pruebas sin registro.
Protección de rutas: acceder al editor o laboratorio sin sesión redirige a login con retorno a la página original.
Verificación de autenticación en servidor, no solo en cliente.
3. Experiencia de usuario (cómo debe sentirse)
3.1 Principios rectores
Aprender haciendo: el usuario entiende conceptos tocando componentes, no leyendo manuales.
Feedback inmediato: cada acción tiene respuesta visual o textual en menos de un segundo.
Sin riesgo: equivocarse no rompe nada; los errores se explican y se pueden corregir.
Progresión clara: siempre se sabe dónde se está, qué sigue, y cuánto falta.
Lenguaje llano: los términos técnicos se explican en el momento en que aparecen.
3.2 Onboarding y primera experiencia
Al entrar por primera vez, el usuario ve un circuito de ejemplo ya armado con explicaciones paso a paso.
Hotspots sobre los componentes que, al pasar el cursor o tocar, muestran una frase breve explicando qué es y para qué sirve.
Guía opcional de 3 pasos: colocar un componente, conectar un cable, ejecutar la simulación.
Mensaje de bienvenida que establezca expectativas: aquí puedes armar circuitos, probar código, y exportar lo que hagas.
Acceso inmediato al laboratorio sin registro obligatorio; el registro se pide solo al guardar proyectos.
3.3 Jerarquía de acciones
Una acción principal por pantalla, claramente destacada.
En el hero: la acción principal es entrar al laboratorio o empezar una lección guiada.
En el laboratorio: la acción principal es ejecutar la simulación o validar el circuito.
En la biblioteca: la acción principal es insertar el componente seleccionado en el proyecto.
Acciones secundarias visibles pero no competidoras: explorar catálogo, gestionar proyectos, ver documentación.
3.4 Feedback del sistema
Cada interacción tiene respuesta: hover resalta, clic selecciona, arrastrar mueve, soltar coloca.
Estados de carga visibles cuando una operación toma más de 300 milisegundos.
Mensajes de éxito discretos pero claros cuando se completa una acción importante.
Errores explicados en lenguaje humano, con sugerencia de cómo corregirlos, nunca códigos crudos.
Validación en tiempo real mientras se arma el circuito, no solo al ejecutar.
Confirmación antes de acciones destructivas (eliminar proyecto, limpiar todo).
3.5 Explicación de términos técnicos
Cada término técnico que aparezca en la interfaz debe tener una explicación accesible:
Tooltip al pasar el cursor sobre el término.
O definición en la misma frase entre paréntesis o guiones.
O enlace a una entrada de glosario breve.
Ejemplos:
ERC: revisión automática que previene cortocircuitos y sobrecorrientes.
SPICE: formato estándar para describir circuitos electrónicos.
GPIO: pines de entrada/salida por donde la placa se comunica con componentes externos.
PWM: señal que simula voltajes variables encendiendo y apagando muy rápido.
Ningún acrónimo o término especializado aparece sin contexto para un usuario nuevo.
3.6 Navegación y continuidad
Transiciones suaves entre vistas, no recargas abruptas de página completa.
Breadcrumb o indicador de ubicación cuando se está dentro de una lección o proyecto.
Botón de volver siempre disponible y predecible.
Estado del laboratorio preservado al navegar a otra sección y regresar.
Atajos de teclado para acciones frecuentes (ejecutar, guardar, deshacer).
3.7 Accesibilidad
Navegación completa por teclado: Tab para mover foco, Enter/Space para activar, Escape para cerrar, flechas para navegar listas y carruseles.
Foco visible en todos los elementos interactivos.
Contraste suficiente entre texto y fondo para lectura cómoda.
Etiquetas asociadas a campos de formulario.
Mensajes de error anunciados a lectores de pantalla.
Respeto a la preferencia de movimiento reducido del sistema operativo.
Textos alternativos para iconos y elementos gráficos no decorativos.
3.8 Rendimiento percibido
Primera carga rápida: el usuario ve contenido útil en menos de 2 segundos.
Interacciones fluidas sin saltos perceptibles en el visor 3D y animaciones de interfaz.
Operaciones pesadas (carga de modelos, simulación compleja) con indicador de progreso.
Optimistic UI: la interfaz responde inmediatamente mientras se procesa en segundo plano, con reconciliación si falla.
4. Bugs críticos a corregir (prioridad máxima)
4.1 Título principal sin espacios
El DOM muestra el título sin separación entre palabras. Corregir el markup o CSS para que el texto sea legible, accesible para lectores de pantalla, y correcto para SEO.
4.2 Rutas 404 en acceso directo
Las páginas de login, biblioteca y editor deben responder correctamente cuando se accede directamente por URL, se recarga la página, o se llega desde un enlace externo. Configurar el servidor o el enrutamiento para servir la aplicación en todas las rutas válidas.
4.3 Banner de error persistente en autenticación
Al alternar entre inicio de sesión y registro, cualquier mensaje de error debe limpiarse. El estado de error no debe sobrevivir al cambio de modo.
4.4 Falta de funcionalidad real en promesas de marketing
Las características anunciadas (verificación ERC, generación SPICE, código C++) deben funcionar realmente, no ser solo texto descriptivo. Si no están listas, ajustar el copy para no prometer lo que no existe, o implementarlas como prioridad.
5. Prioridades de implementación
Fase 1 — Corrección de bugs y funcionalidad mínima viable
Corregir título principal, rutas 404, y banner persistente.
Implementar visor 3D con al menos 3 modelos reales y controles orbitales funcionales.
Implementar protoboard con colocación de componentes y snap a grid.
Implementar cableado básico entre pines.
Implementar simulador LED blink con monitor serial.
Implementar autenticación funcional con protección de rutas en servidor.
Fase 2 — Validación y feedback
Motor ERC con reglas de cortocircuito, sobrecorriente y polaridad.
Panel de errores y advertencias con mensajes llanos.
Hotspots con tooltips explicativos en todos los componentes.
Pestañas de información por componente con contenido real.
Estados de carga, error y vacío en todas las vistas.
Fase 3 — Sistema educativo
5 lecciones básicas con código, criterios de completado y progreso persistido.
Editor de código con resaltado de sintaxis y botón de ejecutar.
Generación de netlist SPICE y esqueleto C++ desde el circuito real.
Exportación de archivos y copia al portapapeles.
Fase 4 — Pulido de experiencia
Onboarding con circuito de ejemplo y guía de 3 pasos.
Jerarquía de acciones clara por pantalla.
Transiciones suaves entre vistas.
Atajos de teclado y accesibilidad completa.
Glosario de términos técnicos accesible desde cualquier parte.
6. Criterios de aceptación generales
Todas las rutas funcionan en acceso directo, recarga y bookmark.
El visor 3D mantiene interacción fluida sin saltos perceptibles con 10 componentes en escena.
Colocar, conectar y simular un circuito básico toma menos de 2 minutos para un usuario nuevo.
Los errores de circuito se detectan en tiempo real y se explican en lenguaje llano.
El progreso de lecciones persiste entre sesiones.
La exportación genera archivos válidos que pueden abrirse en herramientas externas.
La navegación por teclado es completa y el foco siempre visible.
Los términos técnicos tienen explicación accesible en el momento en que aparecen.
Ninguna funcionalidad prometida en la interfaz es solo decorativa; todas hacen lo que dicen.
7. Definición de hecho
CircuitForge es un laboratorio de electrónica virtual donde un estudiante puede entrar sin cuenta, ver un circuito de ejemplo explicado, colocar componentes en una protoboard 3D, conectar cables con validación en tiempo real, escribir o editar código, ejecutar una simulación que actualiza el estado visual de los componentes y muestra salida en un monitor serial, recibir feedback claro si algo está mal, completar lecciones con progreso guardado, y exportar el resultado como netlist SPICE y código C++ listos para usar en hardware real. Todo esto con una experiencia fluida, accesible, y en lenguaje que no asume conocimientos previos. El sitio no depende de una paleta específica para cumplir su propósito; la funcionalidad y la experiencia de usuario son lo que lo hace valioso.
