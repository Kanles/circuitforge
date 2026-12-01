Prácticas de desarrollo obligatorias
1. Estructura de commits
Formato: tipo(área): descripción breve
Tipos: fix, feat, refactor, test, docs, chore
Áreas: visor3d, protoboard, cableado, simulador, serial, editor, erc, lecciones, auth, biblioteca, export, ux, bugs
Ejemplo: feat(simulador): implementar máquina de estados para LED blink
Cada commit debe ser atómico: una sola tarea lógica por commit.
2. Manejo de estado
Estado global en Zustand separado por dominio: useCircuitStore (grafo de conexiones), useSimulationStore (estado de simulación), useProgressStore (lecciones completadas), useAuthStore (sesión y usuario).
Nunca pasar estado complejo por props más de 2 niveles; usar stores o context.
Persistencia: useProgressStore y useAuthStore con middleware de localStorage para demo, backend para usuarios autenticados.
3. Convenciones de código
TypeScript estricto: strict: true en tsconfig, no any salvo justificación documentada.
Nombres descriptivos: validateCircuit() no check(), CircuitGraph no Data.
Funciones puras en domain/: sin efectos secundarios, testeables en aislamiento.
Componentes en ui/: sin lógica de negocio, solo presentación y callbacks.
Lógica de negocio en domain/ y features/: separada de rendering.
4. Testing
Unitarios obligatorios para: motor ERC (cada regla), simulador LED blink (parser y estados), generadores SPICE/C++ (output desde grafo), máquinas de estado (login, simulación).
Cobertura mínima 80% en domain/.
E2E con Playwright para flujos críticos: login→editor, colocar componente→conectar→simular→verificar serial, completar lección→verificar progreso, exportar netlist.
Tests en __tests__/ junto al archivo o en tests/ espejando la estructura.
5. Accesibilidad
Todos los interactivos accesibles por teclado.
Foco visible en todos los elementos enfocables.
ARIA roles correctos en componentes compuestos (tabs, modales, carruseles).
Contraste mínimo AA (4.5:1 texto normal, 3:1 grande/UI).
Respetar prefers-reduced-motion.
Labels asociados a inputs; errores anunciados con aria-live.
6. Rendimiento
Lazy-load para rutas y componentes pesados (visor 3D, editor, modelos).
Dispose de recursos WebGL al desmontar componentes 3D.
Memoización con useMemo/useCallback solo donde hay medición de beneficio.
Evitar re-renders innecesarios: selectores de Zustand granulares, no suscribirse al store completo.
Bundle splitting por ruta; analizar con vite-bundle-visualizer antes de release.
7. Manejo de errores
Try/catch en operaciones asíncronas con fallback UI.
Error boundaries en React para capturar crashes de componentes.
Mensajes de error en lenguaje humano, nunca stack traces crudos al usuario.
Logging estructurado para debugging (nivel, contexto, timestamp).
8. Documentación
README en cada carpeta de domain/ explicando el módulo.
JSDoc/TSDoc en funciones públicas de domain/ y lib/.
Comentarios solo para el "por qué", no para el "qué" (el código debe ser autoexplicativo).
Actualizar docs/PLAN_TRABAJO.md al completar tareas.
9. Seguridad
Autenticación verificada en servidor para rutas protegidas.
No confiar en estado cliente para gating; siempre validar en backend.
Sanitizar inputs del usuario antes de procesar.
No exponer claves ni secretos en el bundle del cliente.
CSP headers configurados en producción.
10. Proceso de revisión
Antes de marcar tarea como hecha: build limpio, lint sin errores, tests pasando, criterio de aceptación verificado manualmente.
Checklist por tarea en docs/PLAN_TRABAJO.md: [ ] build [ ] lint [ ] tests [ ] criterio manual [ ] commit atómico.
No mergear a main sin verificar que las rutas funcionan en acceso directo (no 404).
