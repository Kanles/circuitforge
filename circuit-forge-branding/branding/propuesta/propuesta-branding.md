# Propuesta de Branding — CircuitForge ("Precision Playground")

## 1. Concepto de marca y personalidad

- **Concepto:** *Tu primer laboratorio de electrónica en 3D, sin miedo a quemar nada.*
- **Personalidad:**
  - **Didáctica y cercana:** Habla como un mentor paciente, nunca como un manual de ingeniería críptico.
  - **Visual y tangible:** El usuario entiende qué ocurre porque ve las piezas a escala física, los pines iluminados y explicaciones directas en español.
  - **Confiable sin intimidar:** Mantiene rigor eléctrico real (análisis DC, reglas de seguridad, exportación SPICE) bajo una interfaz limpia y ordenada.

## 2. Paleta y tokens (`branding/tokens/tokens.json`)

| Token | Hex | Uso principal |
| --- | --- | --- |
| `--pg-bg` | `#0F172A` | Fondo principal de portada y modo oscuro |
| `--pg-surface` | `#1E293B` | Tarjetas, paneles elevados y modales |
| `--pg-line` | `#334155` | Bordes de inputs, tarjetas y separadores |
| `--pg-cyan` | `#22D3EE` | Circuito vivo, flujo, halo de sonda y foco |
| `--pg-amber` | `#F59E0B` | Energía y botón principal *Abrir el editor* |
| `--pg-violet` | `#8B5CF6` | Flujo de acceso (*Crear cuenta* / *Iniciar sesión*) |
| `--pg-text` | `#E2E8F0` | Texto principal sobre fondo oscuro |
| `--pg-muted` | `#94A3B8` | Subtítulos y ayudas contextuales (WCAG AA) |
| `--pg-success` | `#27A689` | Confirmación de circuito válido y éxito |

## 3. Tipografía

- **Display y UI:** `Manrope, system-ui, -apple-system, sans-serif` (alta legibilidad en `13px` dentro de paneles compactos).
- **Mono / Telemetría:** `ui-monospace, "SF Mono", Menlo, monospace` con `font-variant-numeric: tabular-nums` para que los números de voltaje/corriente nunca salten horizontalmente al cambiar.

## 4. Lenguaje visual y sistema de motion

- **Curva única:** `cubic-bezier(0.2, 0.8, 0.2, 1)` en toda la plataforma.
- **Duraciones:** `150–200 ms` en hover/botones, `300–450 ms` en paneles/modales y `550 ms` en callouts/halos.
- **Accesibilidad de movimiento:** Respeto automático de `prefers-reduced-motion: reduce` más botón explícito **Reducir movimiento** en la barra inferior del editor (`data-reduced-motion="true"`), y foco visible universal de `2px solid`.

## 5. Reglas de voz y microcopy para audiencia no técnica

1. **Cero códigos internos expuestos:** Prohibido mostrar `BB1.a1`, `N16`, `RV1`, `D2.anode`, `NC` o `M2` sin nombre descriptivo. Mostrar siempre `Protoboard · Fila A, col. 1`, `Potenciómetro`, `Ánodo (+)` y `Sin conectar`.
2. **Explicar cada sigla en su primera aparición:**
   - **ERC:** *Revisión de seguridad eléctrica (ERC)* — explica qué revisa (cortocircuitos, cables sueltos, polaridad).
   - **MNA:** *Cálculo eléctrico del circuito* — explicar errores en español accionable (*"Añade una conexión a Tierra (GND) o una batería para cerrar el circuito"*).
   - **Protoboard:** Explicar visualmente que los 5 orificios de una fila están unidos por dentro y que el canal central separa la mitad superior de la inferior.
3. **Mensajes orientados a la acción:** Cada advertencia debe decir qué pasó y cómo resolverlo en una frase corta.
