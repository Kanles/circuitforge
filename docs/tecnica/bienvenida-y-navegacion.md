# Bienvenida y navegación principal

## Alcance

Este documento describe la pantalla de bienvenida y el acceso a las áreas principales de CircuitForge: inicio, biblioteca, proyectos y laboratorio. También documenta las acciones para crear un circuito, importar un archivo JSON y continuar un trabajo existente.

La implementación corresponde a una aplicación web de una sola página (SPA). Las rutas se administran con React Router y comparten `AppShell`, excepto por los detalles de presentación específicos del editor.

## Rutas

| Ruta | Pantalla | Propósito |
| --- | --- | --- |
| `/` | Bienvenida | Presenta el producto, la escena 3D interactiva y accesos al laboratorio, biblioteca, plantillas y proyectos. |
| `/biblioteca` | Biblioteca | Permite buscar, filtrar e inspeccionar componentes; desde una ficha compatible se puede añadir una pieza al proyecto activo. |
| `/proyectos` | Proyectos | Administra los proyectos locales, permite crear, importar, abrir, duplicar, exportar y eliminar proyectos, y muestra plantillas. |
| `/editor` | Laboratorio | Abre el entorno de montaje, conexiones, código y simulación. |
| `/compartido/:id` | Ficha compartida | Muestra una ficha de plantilla identificada por su ruta. |

Las pantallas de biblioteca, proyectos, ficha compartida y editor se cargan de forma diferida. Mientras una ruta diferida se carga, el router muestra el estado `Abriendo el espacio…`. Las rutas desconocidas presentan la pantalla 404. Los errores de ruta tienen una pantalla con opciones para volver al inicio o recargar.

```mermaid
flowchart TD
  A[Inicio /] --> B[Biblioteca /biblioteca]
  A --> C[Proyectos /proyectos]
  A --> D[Laboratorio /editor]
  C -->|Crear circuito| D
  C -->|Importar JSON| D
  C -->|Continuar| D
  C -->|Abrir proyecto| D
  B -->|Añadir pieza compatible| D
  E[Cabecera: Inicio · Biblioteca · Proyectos] --> A
  E --> B
  E --> C
```

## Pantalla de bienvenida

La ruta raíz renderiza `LandingPage`. La pantalla combina una presentación del laboratorio con enlaces de navegación y una escena 3D de demostración.

- **Abrir laboratorio 3D / Entrar al simulador**: navega a `/editor`.
- **Ver catálogo en vivo / Explorar 73 piezas**: navega a `/biblioteca`.
- **Plantillas de un clic**: cada enlace abre `/editor?tpl=<id>`. El editor busca la plantilla, crea una instancia con identificador propio, carga proyecto, código y notas, reinicia el estado de simulación y elimina el parámetro de la URL con navegación de reemplazo.
- **Controles de la demostración 3D**: cambian entre Arduino UNO y ESP32, alternan el estado visual del LED, cambian la vista de cámara y restauran la cámara. Operan sobre la escena de bienvenida; no equivalen a editar el proyecto del laboratorio ni a ejecutar la simulación eléctrica.
- **Gestionar mis proyectos**: navega a `/proyectos`.
- **CircuitForge en el pie de página**: vuelve a `/`.

La escena y otras rutas se cargan bajo demanda. La bienvenida conserva contenido navegable si la escena 3D todavía está cargando.

## Cabecera: Inicio, Biblioteca y Proyectos

`NexoHeader` se incluye desde `AppShell` en las rutas generales. Sus enlaces son:

- **Inicio** (`/`): destino raíz; se marca como activo solo en esa ruta.
- **Biblioteca** (`/biblioteca`): catálogo de componentes.
- **Proyectos** (`/proyectos`): gestión de proyectos y plantillas.
- **Abrir laboratorio** (`/editor`): acceso directo al editor.

La cabecera se oculta dentro del editor para reservar el espacio de trabajo. El editor proporciona sus propios controles. Al cambiar de ruta, `AppShell` mueve el foco al contenido principal y desplaza su área de contenido al inicio. También ofrece un enlace para saltar la navegación y acceder directamente al contenido.

## Proyectos: crear, importar y continuar

Las acciones de proyecto se muestran en el encabezado de `ProjectsPage`. En la interfaz actual, la acción visible dice **Nuevo proyecto**; crea un circuito vacío llamado **Nuevo circuito**.

### Crear nuevo circuito

1. Se genera un identificador de proyecto nuevo con la hora actual codificada en base 36.
2. Se crea un proyecto vacío con nombre `Nuevo circuito`.
3. Se empaqueta con código y notas vacíos y se solicita guardarlo en el repositorio local.
4. Se establece el identificador como proyecto activo y se reinicia el estado de simulación.
5. Se carga el circuito vacío en el store del editor; se vacían el código y las notas de sesión.
6. Se navega a `/editor`.

El repositorio usa IndexedDB cuando está disponible y recurre a `localStorage` si IndexedDB no está disponible o falla. El guardado es local al navegador; no sincroniza con una cuenta o servicio remoto.

### Importar JSON

1. **Importar .circuitforge.json** abre un selector de archivo. El control acepta archivos `.json` y `.circuitforge.json`.
2. El contenido se interpreta como un paquete de espacio de trabajo o como un proyecto JSON directo.
3. `parseProjectBundleJson` analiza el JSON y normaliza/valida el proyecto con `parseAndNormalizeProject`.
4. Si el contenido no es válido, la página muestra el error con un mensaje accesible de estado y no carga el proyecto.
5. Si es válido, se asigna un identificador nuevo al proyecto importado. Se conserva el contenido del circuito, el código y las notas reconocidos por el paquete.
6. Se guarda, se establece como proyecto activo, se reinicia la simulación, se cargan proyecto/código/notas y se navega al editor.

El formato de paquete usado por la aplicación tiene `schemaVersion: 1` y los campos `project`, `firmwareCode` y `notes`; `thumbnail` es opcional. Al importar, el proyecto recibe un ID nuevo, por lo que la importación crea una copia de trabajo en vez de sobrescribir un proyecto existente.

### Continuar

**Continuar en laboratorio** enlaza directamente a `/editor`. Al montar el editor, `useAutoSaveProject` lee el ID activo guardado y carga su paquete local si existe. Si no hay un ID activo recuperable, el editor abre el estado que ya tenga en memoria.

El autoguardado observa los cambios del proyecto, del código y de las notas, espera 500 ms después del último cambio y persiste el paquete. También solicita guardar cuando la página pasa a segundo plano y al desmontarse el editor. Los cambios persisten entre recargas en el mismo navegador mientras sus datos locales sigan disponibles.

## Biblioteca

La biblioteca obtiene sus definiciones del registro compartido `@circuitforge/netlist` y permite buscar por nombre o identificador, filtrar por categoría e inspeccionar parámetros y vista previa. Añadir una pieza utiliza el proyecto que ya está en el store, calcula una posición libre, inserta y selecciona el componente, y vuelve a `/editor`.

La biblioteca no crea un proyecto nuevo por sí misma. La capacidad de añadir depende de que el tipo esté marcado como editable. Si la operación falla, presenta un mensaje y conserva el proyecto actual.

## Persistencia y estado

El repositorio `projectRepository` encapsula la lectura y escritura de paquetes de trabajo. IndexedDB usa la base `circuitforge-workspace`, versión 1, y el almacén `projects`, cuya clave es `project.id`. `localStorage` funciona como alternativa y guarda también el identificador del proyecto activo. `BroadcastChannel` notifica cambios entre pestañas cuando está disponible.

El estado de edición del circuito y el estado de sesión (código, notas y preferencias de vista) se gestionan por separado. El paquete persistido agrupa circuito, código y notas. El estado de simulación se reinicia al crear, importar o abrir un proyecto y no forma parte del paquete de trabajo documentado aquí.

## Arquitectura y patrón de diseño observados

- **Shell de aplicación y composición de rutas**: `AppShell` centraliza navegación compartida, foco y marco visual; el router compone cada pantalla bajo ese shell.
- **Carga diferida por ruta**: React `lazy` y `Suspense` reducen el trabajo inicial al separar pantallas y escena 3D.
- **Organización por rutas y funcionalidades**: las páginas viven en `routes`; funciones reutilizables se agrupan en `features`, `core` y `lib`.
- **Repositorio**: `projectRepository` aísla el almacenamiento, el formato de paquete y la alternativa local.
- **Stores con acciones**: Zustand centraliza el estado compartido del editor, la sesión y la simulación; las páginas coordinan acciones y navegación.
- **Normalización en el límite de importación**: el JSON externo se convierte en un modelo de proyecto validado antes de cargarlo.

Se describe como una arquitectura React modular orientada a funcionalidades con patrón de repositorio para persistencia. No se atribuye un patrón MVC general a la aplicación, porque las responsabilidades no están divididas en capas MVC convencionales.

## Referencias de implementación

- `apps/web/src/app/router.tsx`
- `apps/web/src/app/AppShell.tsx`
- `apps/web/src/features/nexo/NexoHeader.tsx`
- `apps/web/src/routes/landing/LandingPage.tsx`
- `apps/web/src/routes/projects/ProjectsPage.tsx`
- `apps/web/src/routes/library/LibraryPage.tsx`
- `apps/web/src/routes/editor/EditorPage.tsx`
- `apps/web/src/core/projectRepository.ts`
- `apps/web/src/core/useAutoSaveProject.ts`

