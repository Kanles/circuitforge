# Dudas de producto y arquitectura

## Autenticación y proyectos en servidor

**Pregunta:** ¿Qué proveedor o backend debe emitir y validar sesiones de usuario (por ejemplo, un servicio propio, Supabase o Firebase), y dónde se despliega su API?

**Hallazgo:** el repositorio actual es un monorepo de frontend Vite y paquetes de dominio. No hay servidor/API de identidad, base de datos de cuentas, variables de proveedor configuradas ni rutas de login/registro. Los proyectos actuales se guardan en IndexedDB/localStorage del navegador. La regla del proyecto exige validación de sesión en servidor y no permite simularla de forma segura solo con estado cliente.

**Propuesta:** definir proveedor/backend y configuración de despliegue antes de implementar autenticación real. Mantener mientras tanto el laboratorio anónimo y almacenamiento local ya existente; no llamar «sesión autenticada» a una bandera guardada en el navegador.

**Impacto:** F1.6 y la autenticación persistente de Fase 3 no se pueden completar de forma segura sin esta decisión y credenciales/configuración de servidor. Las demás tareas independientes continúan.

## Qué mostrar en «Ejemplo» para componentes pasivos

**Pregunta:** para resistencias, capacitores, diodos y otras piezas sin API de firmware propia, ¿el ejemplo debe ser un circuito de referencia, una netlist SPICE o una explicación del comportamiento eléctrico?

**Respuesta del usuario (2026-12-01):** circuito de referencia.

**Decisión implementada:** la pestaña presenta sketches C++ donde existe una API de firmware y topologías de referencia para los pasivos (resistencia en serie, divisor/filtro RC, fusible, conmutadores, etc.). La ficha identifica los componentes cuyo comportamiento requiere hardware externo o no forma parte del solver DC.
