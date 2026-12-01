import type React from 'react'
import { lazy, Suspense, useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/authClient'
import type { SceneAPI } from '@/features/nexo/NexoScene'
import { RevealText } from '@/ui/RevealText'

const GatingModal = lazy(() =>
  import('@/features/auth/GatingModal').then((m) => ({ default: m.GatingModal })),
)

const QUICK_TEMPLATES = [
  { id: 'voltage-divider-12v', label: 'Divisor 12 V' },
  { id: 'led-resistor-5v', label: 'LED + 220 Ω' },
  { id: 'sensor-divider-ldr', label: 'Sensor LDR' },
  { id: 'relay-spdt-switch', label: 'Relé SPDT' },
] as const

const CATEGORIES = [
  {
    id: 'basic',
    name: 'Básico',
    desc: 'Resistencias, LEDs, fuentes y protoboard',
    tone: 'basic',
    board: 'uno' as const,
    ledOn: true,
    count: '24 piezas',
    summary:
      'Empieza aquí si es tu primer circuito: aprende cómo fluye la corriente desde la batería hasta un LED protegido por una resistencia.',
    parts: ['Protoboard de 420 puntos', 'Resistencia limitadora', 'LED de 5 mm', 'Batería de 9 V'],
  },
  {
    id: 'sensors',
    name: 'Sensores',
    desc: 'LDR, termistores y entradas analógicas',
    tone: 'sensors',
    board: 'uno' as const,
    ledOn: true,
    count: '16 piezas',
    summary:
      'Mide luz, temperatura o posición con divisores de tensión simples y observa el cambio de voltaje en vivo.',
    parts: ['Sensor de luz (LDR)', 'Termistor NTC', 'Potenciómetro giratorio', 'Botón pulsador'],
  },
  {
    id: 'motors',
    name: 'Motores',
    desc: 'Actuadores, relés y control de potencia',
    tone: 'motors',
    board: 'uno' as const,
    ledOn: false,
    count: '18 piezas',
    summary:
      'Controla cargas de mayor energía usando interruptores, transistores y relés sin dañar la placa.',
    parts: ['Relé de un canal', 'Transistor NPN', 'Diodo de protección', 'Motor / carga DC'],
  },
  {
    id: 'wifi',
    name: 'Wi-Fi',
    desc: 'ESP32, Arduino UNO y conectividad IoT',
    tone: 'wifi',
    board: 'esp32' as const,
    ledOn: true,
    count: '15 piezas',
    summary:
      'Programa microcontroladores reales en C++ junto al circuito 3D y verifica cada pin antes de conectar cables físicos.',
    parts: ['ESP32 con Wi-Fi', 'Arduino UNO R3', 'Regulador de 3,3 V', 'Cables Dupont'],
  },
] as const

const NexoScene = lazy(() =>
  import('@/features/nexo/NexoScene').then((module) => ({ default: module.NexoScene })),
)

export function LandingPage() {
  const authenticated = useAuthStore((s) => s.authenticated)
  const [gatingPrompt, setGatingPrompt] = useState<{ label: string; next: string } | null>(null)
  const [sceneApi, setSceneApi] = useState<SceneAPI | null>(null)
  const [selectedBoard, setSelectedBoard] = useState<'uno' | 'esp32'>('uno')
  const [isLedOn, setIsLedOn] = useState(true)
  const [viewMode, setViewMode] = useState<'perspective' | 'top'>('perspective')
  const [activeCatId, setActiveCatId] = useState<(typeof CATEGORIES)[number]['id']>('basic')
  const [overviewTab, setOverviewTab] = useState<'resumen' | 'componentes'>('resumen')
  const activeCat = CATEGORIES.find((c) => c.id === activeCatId) ?? CATEGORIES[0]

  const guardLabAction = useCallback(
    (event: React.MouseEvent, label: string, next: string) => {
      if (authenticated) return
      event.preventDefault()
      setGatingPrompt({ label, next })
    },
    [authenticated],
  )

  const handleBoardChange = useCallback(
    (board: 'uno' | 'esp32') => {
      setSelectedBoard(board)
      sceneApi?.setBoard(board)
      sceneApi?.locate(board)
    },
    [sceneApi],
  )

  const handleToggleLed = useCallback(() => {
    setIsLedOn((prev) => {
      const next = !prev
      sceneApi?.setLed(next)
      return next
    })
  }, [sceneApi])

  const handleToggleView = useCallback(
    (view: 'perspective' | 'top') => {
      setViewMode(view)
      sceneApi?.setView(view)
    },
    [sceneApi],
  )

  const handleSceneReady = useCallback((api: SceneAPI | null) => {
    setSceneApi(api)
    if (api) {
      api.setBoard('uno')
      api.setLed(true)
    }
  }, [])

  return (
    <div className="nx-landing">
      {/* ── SECCIÓN 1: HERO CON INSPECCIÓN ESPACIAL 3D ─────────────── */}
      <section className="nx-hero" aria-labelledby="hero-title">
        <svg
          className="cf-hero-traces"
          viewBox="0 0 1200 420"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="cf-circuit-trace"
            d="M40 80 H260 L310 130 H520"
            stroke="rgba(34, 211, 238, 0.28)"
            strokeWidth="2"
          />
          <path
            className="cf-circuit-trace"
            d="M1160 340 H940 L890 290 H690"
            stroke="rgba(245, 158, 11, 0.25)"
            strokeWidth="2"
          />
        </svg>
        <div className="nx-hero-copy">
          <div className="nx-feature-chip" style={{ width: 'fit-content', marginBottom: '16px' }}>
            <span className="nx-hud-badge-dot" />
            <span>Laboratorio 3D en vivo</span>
          </div>

          <RevealText as="h1" text="Cada componente cuenta." className="nx-hero-title" />

          <p>
            Explora, conecta y valida microcontroladores, protoboards y más de 70 componentes
            electrónicos reales. Simulación espacial con verificación eléctrica continua
            directamente en tu navegador.
          </p>

          <div className="nx-hero-actions">
            <Link
              className="nx-button nx-button-primary cf-hero-cta-amber"
              to="/editor"
              onClick={(e) => guardLabAction(e, 'abrir el editor completo', '/editor')}
            >
              <span className="cf-btn__roll">
                <span className="cf-btn__text">Abrir el editor</span>
                <span className="cf-btn__text" aria-hidden="true">
                  Entrar al laboratorio 3D
                </span>
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                style={{ width: 16, height: 16, flexShrink: 0 }}
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>

            <Link className="nx-button nx-button-secondary" to="/biblioteca">
              <span className="cf-btn__roll">
                <span className="cf-btn__text">Ver catálogo en vivo</span>
                <span className="cf-btn__text" aria-hidden="true">
                  Explorar 73 piezas
                </span>
              </span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div
            style={{
              position: 'relative',
              zIndex: 5,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '6px',
              marginTop: '10px',
            }}
          >
            <span style={{ fontSize: '12px', color: 'var(--cf-text-secondary)', fontWeight: 600 }}>
              Plantillas 1 clic:
            </span>
            {QUICK_TEMPLATES.map((tpl) => (
              <Link
                key={tpl.id}
                className="nx-button"
                style={{ minHeight: '28px', padding: '3px 10px', fontSize: '12px' }}
                to={`/editor?tpl=${tpl.id}`}
                onClick={(e) =>
                  guardLabAction(e, `editar la plantilla ${tpl.label}`, `/editor?tpl=${tpl.id}`)
                }
              >
                {tpl.label}
              </Link>
            ))}
          </div>
        </div>

        {/* ── LIENZO 3D CON HUD FLOTANTE (ESTILO NOOMO LABS) ─────────── */}
        <figure className="nx-hero-object">
          <Suspense
            fallback={
              <div
                className="nx-hero-scene"
                role="status"
                style={{ display: 'grid', placeItems: 'center', color: 'var(--nx-muted)' }}
              >
                <span>Iniciando motor Three.js PBR…</span>
              </div>
            }
          >
            <NexoScene mode="hero" className="nx-hero-scene" onReady={handleSceneReady} />
          </Suspense>

          {/* Badges superiores flotantes dentro de la tarjeta */}
          <div className="nx-hero-card-top">
            <div className="nx-feature-chip">
              <span className="nx-hud-badge-dot" />
              <span>Inspección espacial 3D</span>
            </div>
            <span className="nx-hud-badge">
              <span>PBR 60 FPS</span>
            </span>
          </div>

          {/* Dock flotante inferior integrado estilo Apple iOS */}
          <div
            className="nx-hero-dock"
            role="toolbar"
            aria-label="Controles de placa y perspectiva 3D"
          >
            <div className="nx-hud-pills">
              <button
                type="button"
                className="nx-hud-pill"
                aria-pressed={selectedBoard === 'uno'}
                onClick={() => handleBoardChange('uno')}
                title="Inspeccionar Arduino UNO R3"
              >
                Arduino UNO R3
              </button>
              <button
                type="button"
                className="nx-hud-pill"
                aria-pressed={selectedBoard === 'esp32'}
                onClick={() => handleBoardChange('esp32')}
                title="Inspeccionar ESP32 NodeMCU"
              >
                ESP32 NodeMCU
              </button>
            </div>

            <div className="nx-hud-dock-divider" />

            <div className="nx-hud-pills">
              <button
                type="button"
                className="nx-hud-pill"
                aria-pressed={isLedOn}
                onClick={handleToggleLed}
                title="Conmuta la alimentación del LED de prueba"
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: isLedOn ? '#10b981' : 'var(--nx-faint)',
                  }}
                />
                <span>LED {isLedOn ? '5V ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                className="nx-hud-pill"
                aria-pressed={viewMode === 'top'}
                onClick={() => handleToggleView(viewMode === 'perspective' ? 'top' : 'perspective')}
                title="Alterna entre perspectiva isométrica y vista cenital"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="12"
                  height="12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="12" height="12" rx="2" />
                  <circle cx="8" cy="8" r="2" />
                </svg>
                <span>{viewMode === 'perspective' ? 'Cenital' : '3D Órbita'}</span>
              </button>

              <button
                type="button"
                className="nx-hud-pill"
                onClick={() => sceneApi?.reset()}
                title="Restaura la cámara a la posición inicial"
              >
                ↺ Reset
              </button>
            </div>
          </div>
        </figure>

        <div className="nx-hero-bottom">
          <span>CircuitForge &bull; Entorno 3D de ingeniería de hardware</span>
          <span>73 componentes modelados &bull; Validación eléctrica en tiempo real</span>
        </div>
      </section>

      {/* ── SECCIÓN 2: PILARES TECNOLÓGICOS (3 CARDS GLASSMORPHISM) ─ */}
      <section className="nx-section nx-idea" id="idea" aria-labelledby="idea-title">
        <h2 className="nx-section-title" id="idea-title">
          La ingeniería electrónica
          <br />
          merece un espacio
          <br />
          <em>interactivo y preciso.</em>
        </h2>

        <div className="nx-idea-copy">
          <p>
            CircuitForge combina el realismo de un laboratorio físico con la agilidad del diseño
            digital. Ensambla sobre protoboard, verifica tensiones y exporta esquemas sin tocar un
            soldador.
          </p>
        </div>

        <nav className="cf-cat-grid" aria-label="Categorías de componentes">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`cf-cat-card is-${cat.tone}${activeCatId === cat.id ? ' is-selected' : ''}`}
              aria-pressed={activeCatId === cat.id}
              onClick={() => {
                setActiveCatId(cat.id)
                handleBoardChange(cat.board)
                setIsLedOn(cat.ledOn)
                sceneApi?.setLed(cat.ledOn)
              }}
            >
              <strong>{cat.name}</strong>
              <span>{cat.desc}</span>
            </button>
          ))}
        </nav>

        <article className="cf-landing-overview cf-fade-rise" key={activeCat.id}>
          <div className="cf-overview-head">
            <span className={`cf-overview-badge is-${activeCat.tone}`}>{activeCat.count}</span>
            <div className="cf-overview-tabs" role="tablist" aria-label="Detalle de categoría">
              <button
                type="button"
                role="tab"
                aria-selected={overviewTab === 'resumen'}
                className={overviewTab === 'resumen' ? 'is-active' : ''}
                onClick={() => setOverviewTab('resumen')}
              >
                Resumen
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={overviewTab === 'componentes'}
                className={overviewTab === 'componentes' ? 'is-active' : ''}
                onClick={() => setOverviewTab('componentes')}
              >
                Componentes
              </button>
            </div>
          </div>
          {overviewTab === 'resumen' ? (
            <p className="cf-overview-copy">
              <strong>{activeCat.name}:</strong> {activeCat.summary}
            </p>
          ) : (
            <ul className="cf-overview-list">
              {activeCat.parts.map((part) => (
                <li key={part}>{part}</li>
              ))}
            </ul>
          )}
        </article>

        <div className="nx-pillars-grid">
            <article className="nx-pillar-card">
              <div className="nx-pillar-icon" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                >
                  <rect x="2" y="3" width="20" height="18" rx="2" />
                  <path d="M7 8h10M7 12h10M7 16h6" />
                </svg>
              </div>
              <h3>Montaje Espacial en Protoboard</h3>
              <p>
                Coloca componentes con snap magnético sobre 830 puntos de contacto. Detección física
                de pines, polaridad visual y cables con curvas dinámicas.
              </p>
            </article>

            <article className="nx-pillar-card">
              <div className="nx-pillar-icon" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                >
                  <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <h3>Verificación Eléctrica ERC</h3>
              <p>
                Análisis continuo de reglas de diseño: previene sobrecorrientes, cortocircuitos y
                polaridades invertidas antes de conectar el hardware físico.
              </p>
            </article>

            <article className="nx-pillar-card">
              <div className="nx-pillar-icon" aria-hidden="true">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                >
                  <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
                </svg>
              </div>
              <h3>Netlist SPICE y Código C++</h3>
              <p>
                Generación automática de netlists formales y esqueletos de firmware listos para
                Arduino IDE o PlatformIO con un solo clic.
              </p>
            </article>
          </div>

          <div className="nx-paths">
            <Link className="nx-button" to="/biblioteca">
              <span className="cf-btn__roll">
                <span className="cf-btn__text">Explorar los 73 componentes</span>
                <span className="cf-btn__text" aria-hidden="true">
                  Explorar los 73 componentes
                </span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="nx-button nx-button-primary"
              to="/editor"
              onClick={(e) => guardLabAction(e, 'iniciar un laboratorio nuevo', '/editor')}
            >
              <span className="cf-btn__roll">
                <span className="cf-btn__text">Iniciar laboratorio en blanco</span>
                <span className="cf-btn__text" aria-hidden="true">
                  Iniciar laboratorio en blanco
                </span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="nx-button"
              to="/proyectos"
              onClick={(e) => guardLabAction(e, 'gestionar tus proyectos guardados', '/proyectos')}
            >
              <span className="cf-btn__roll">
                <span className="cf-btn__text">Gestionar mis proyectos</span>
                <span className="cf-btn__text" aria-hidden="true">
                  Gestionar mis proyectos
                </span>
              </span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
      </section>

      {/* ── FOOTER DE IDENTIDAD ─────────────────────────────────────── */}
      <footer className="nx-footer">
        <div>
          <Link className="nx-brand nx-footer-brand" to="/" aria-label="CircuitForge, inicio">
            CircuitForge
          </Link>
          <p style={{ marginTop: '6px', color: 'var(--nx-muted)' }}>
            CircuitForge &bull; Entorno interactivo de diseño y simulación electrónica en 3D.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '16px', color: 'var(--nx-muted)', fontSize: '12px' }}>
          <span>73 componentes activos</span>
          <span>&copy; 2026 CircuitForge</span>
        </div>
      </footer>

      <Suspense fallback={null}>
        {gatingPrompt && (
          <GatingModal
            open
            actionLabel={gatingPrompt.label}
            nextPath={gatingPrompt.next}
            onClose={() => setGatingPrompt(null)}
          />
        )}
      </Suspense>
    </div>
  )
}
