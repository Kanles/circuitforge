# Método, estructura y patrón de la documentación técnica

## Objetivo

Registrar cómo se está construyendo la documentación técnica de CircuitForge, qué estructura se seguirá y qué criterio se usa para describir el diseño de software. La documentación se ampliará por partes, comenzando con las zonas de la aplicación cuya interfaz y comportamiento se consideran estables.

## Pasos de trabajo

1. **Delimitar el alcance con el usuario.** Registrar las pantallas, acciones y funciones que entran en la sección actual. No asumir que toda la aplicación tiene el mismo nivel de estabilidad.
2. **Inspeccionar la implementación existente.** Revisar rutas, páginas, componentes, stores, repositorios y tipos relacionados con el flujo solicitado.
3. **Seguir el flujo de datos.** Identificar qué inicia cada acción, qué estado modifica, qué persistencia usa y a qué ruta navega.
4. **Separar comportamiento implementado y límites.** Describir solo lo que el código realiza. Distinguir la escena ilustrativa de la simulación, el almacenamiento local de servicios remotos y el código generado de su ejecución.
5. **Elegir una estructura por responsabilidad.** Crear documentos enfocados que puedan enlazarse desde una futura página índice, evitando mezclar bienvenida, editor, modelo eléctrico y despliegue en un único archivo extenso.
6. **Nombrar el diseño sin forzar etiquetas.** Identificar patrones visibles en el código y justificar su uso con archivos concretos. No etiquetar el sistema entero como MVC si la implementación no tiene esa división.
7. **Añadir referencias de código.** Incluir rutas de archivos de implementación para que cada descripción pueda verificarse y actualizarse cuando cambie el producto.
8. **Revisar consistencia y alcance.** Comprobar que los nombres de botones, rutas, almacenamiento y limitaciones correspondan al código actual y a la parte aprobada para documentar.

## Estructura documental en creación

Los documentos técnicos se guardan en `docs/tecnica/` y se escriben en español.

```text
docs/
└── tecnica/
    ├── bienvenida-y-navegacion.md
    └── metodo-y-estructura-documental.md
```

Cada documento funcional sigue, cuando aplica, esta estructura:

1. **Alcance**: qué cubre y qué queda fuera.
2. **Mapa de rutas o componentes**: entradas y responsabilidades principales.
3. **Flujos de usuario**: pasos observables de cada acción.
4. **Estado y persistencia**: fuentes de datos y duración del estado.
5. **Arquitectura/patrones**: organización que realmente aparece en el código.
6. **Referencias de implementación**: archivos que sustentan lo descrito.

La estructura puede omitir secciones que no correspondan al tema; no se agregarán encabezados vacíos solo para mantener uniformidad.

## Patrón de diseño documental

La documentación usa un patrón **por funcionalidad y flujo**, apoyado en referencias de código:

- **Una unidad por área estable**: bienvenida/navegación, proyectos, editor, biblioteca, validación, solver y operación/desarrollo pueden documentarse por separado.
- **De afuera hacia adentro**: empieza por lo que ve o activa la persona usuaria, continúa con el flujo de la aplicación y termina con los módulos que implementan el comportamiento.
- **Hechos antes que intención**: diferencia el comportamiento actual de objetivos futuros y registra las limitaciones relevantes en la misma sección que la función.
- **Trazabilidad**: cada flujo importante apunta a los archivos que contienen la ruta, componente, estado o persistencia correspondiente.
- **Lenguaje estable**: usa los nombres de interfaz actuales y señala alias o diferencias de nomenclatura cuando el texto visible no coincide con el concepto técnico.

Este patrón mantiene la documentación navegable y facilita actualizar una sección sin reescribir las demás. La fuente primaria es el código vigente; archivos de producto, especificaciones y diseño aportan contexto, pero una discrepancia se debe resolver comparándolos con la implementación.

## Criterios de mantenimiento

- Actualizar el documento de una funcionalidad cuando cambien sus rutas, etiquetas, flujos o persistencia.
- Fechar o versionar afirmaciones que puedan variar, como cantidades del catálogo o formatos de almacenamiento.
- No presentar contenido de demostración como una capacidad de edición o simulación del circuito.
- Registrar preguntas pendientes y discrepancias concretas en vez de completar detalles por suposición.
- Mantener la guía de desarrollo y la documentación técnica del producto separadas: una explica cómo preparar el entorno; la otra explica cómo está construido y cómo se comporta el sistema.

