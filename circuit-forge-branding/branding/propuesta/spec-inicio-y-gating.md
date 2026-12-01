# Especificación de Inicio Público y Gating de Autenticación — CircuitForge

## 1. Principio rector

El visitante nuevo debe poder **ver, explorar y entender** CircuitForge en los primeros 5 segundos sin crear una cuenta, pero **no puede entrar al laboratorio completo (`/editor`, `/proyectos`) ni ejecutar/guardar circuitos** hasta autenticarse con sesión verificada en servidor.

## 2. Primera pantalla pública (`/`)

- **Esquina superior derecha del header:**
  - `Iniciar sesión` (botón estilo `ghost`, lleva a `/iniciar-sesion?next=/editor`).
  - `Crear cuenta` (botón primario violeta `#8B5CF6`, lleva a `/crear-cuenta?next=/editor`).
- **Interacción permitida en modo visitante (Preview del laboratorio):**
  - ✅ Orbitar, hacer zoom y alternar vista cenital en la placa 3D de demostración.
  - ✅ Hacer hover sobre piezas y alternar la demostración visual (cambiar placa UNO/ESP32 o encender/apagar el LED de muestra).
  - ✅ Explorar las categorías descriptivas (*Básico*, *Sensores*, *Motores*, *Wi-Fi*) y leer qué hace cada tipo de pieza.
- **Interacción bloqueada en modo visitante:**
  - 🔒 Abrir el editor completo (`/editor`), ejecutar simulación DC, editar código C++, añadir/cablear piezas o guardar/exportar proyectos.

## 3. Modal amable ante acciones bloqueadas

Cuando un visitante intenta pulsar *Abrir el editor*, *Simular* o *Guardar* sin sesión activa:
- **Nunca** mostrar un error técnico (`401 Unauthorized`, `Acceso denegado`).
- Mostrar un **modal amable** (`role="dialog"`, `aria-modal="true"`, cerrable con `Esc`):
  - **Título:** *"Guarda tus circuitos y ejecuta simulaciones reales"*
  - **Cuerpo:** *"Crea una cuenta gratuita en menos de un minuto para abrir el laboratorio completo, simular tus conexiones y guardar tus proyectos."*
  - **Acciones:**
    1. `Crear cuenta gratis` → `/crear-cuenta?next=<ruta_destino>`
    2. `Ya tengo cuenta (Iniciar sesión)` → `/iniciar-sesion?next=<ruta_destino>`
    3. `Seguir explorando` (cierra el modal y mantiene al usuario en la vista previa).

## 4. Contrato de autenticación y redirección `?next=`

1. **Verificación en servidor (nunca solo en `localStorage`):**
   - El frontend consulta `GET /api/auth/session` (cookie `HttpOnly; Secure; SameSite=Lax`) antes de montar rutas protegidas (`/editor`, `/proyectos`).
   - Si no hay sesión válida en servidor, el guard de ruta redirige a `/iniciar-sesion?next=<ruta_codificada>` (validando que `next` sea una ruta interna relativa que empiece por `/` y no `//` para evitar *open redirect*).
2. **Flujo de Login / Registro (inspirado en `REF-01`):**
   - Tarjeta dual accesible (alternancia fluida `0.32s cubic-bezier(0.2, 0.8, 0.2, 1)` entre *Iniciar sesión* y *Crear cuenta*).
   - Validación inline clara en español (formato de correo, longitud mínima de contraseña, estado de carga y error legible si las credenciales fallan).
   - Al responder `200 OK` el servidor, redirigir automáticamente al valor validado de `?next=` (por defecto `/editor`).
