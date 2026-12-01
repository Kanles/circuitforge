import type React from 'react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/core/authClient'
import type { SceneAPI } from '@/features/nexo/NexoScene'
import './LandingPage.css'

const GatingModal = lazy(() =>
  import('@/features/auth/GatingModal').then((m) => ({ default: m.GatingModal })),
)

const NexoScene = lazy(() =>
  import('@/features/nexo/NexoScene').then((module) => ({ default: module.NexoScene })),
)

export interface CarouselSlide {
  id: 'arduino-uno' | 'esp32' | 'protoboard' | 'ldr-sensor'
  indexLabel: string
  categoryLabel: string
  titleLight: string
  titleBold: string
  specMono: string
  halo: 'ember' | 'signal' | 'copper' | 'alert'
  board: 'uno' | 'esp32'
  view: 'perspective' | 'top'
  ledOn: boolean
  templateId: string
  summary: string
  beginnerNote: string
  pins: readonly string[]
}

export const FIRST_SLIDE: CarouselSlide = {
  id: 'arduino-uno',
  indexLabel: '01',
  categoryLabel: 'Microcontrolador base',
  titleLight: 'Placa',
  titleBold: 'Arduino UNO',
  specMono: '5V · 16MHz · 14 GPIO',
  halo: 'ember',
  board: 'uno',
  view: 'perspective',
  ledOn: true,
  templateId: 'led-resistor-5v',
  summary:
    'Ideal para tu primer proyecto: controla LEDs, botones y sensores con protección eléctrica antes de armar en físico.',
  beginnerNote:
    'GPIO (pines de entrada y salida digital) · Simulación SPICE (cálculo eléctrico exacto en tiempo real).',
  pins: [
    '5V / 3.3V regulados',
    '14 pines digitales (6 PWM)',
    '6 entradas analógicas A0–A5',
    'Puerto USB-B + entrada DC',
  ],
}

export const CAROUSEL_SLIDES: readonly CarouselSlide[] = [
  FIRST_SLIDE,
  {
    id: 'esp32',
    indexLabel: '02',
    categoryLabel: 'Conectividad IoT',
    titleLight: 'Módulo',
    titleBold: 'ESP32 Wi-Fi',
    specMono: '3.3V · 240MHz · Wi-Fi',
    halo: 'signal',
    board: 'esp32',
    view: 'perspective',
    ledOn: true,
    templateId: 'voltage-divider-12v',
    summary:
      'Conecta sensores a internet y programa lógica en C++ mientras verificas voltajes seguros en cada terminal.',
    beginnerNote:
      'ERC (verificación automática de reglas eléctricas que previene cortocircuitos antes de encender).',
    pins: [
      '3.3V lógico (no tolera 5V)',
      '34 pines GPIO configurables',
      'Wi-Fi 802.11 b/g/n integrado',
      'Conversor ADC de 12 bits',
    ],
  },
  {
    id: 'protoboard',
    indexLabel: '03',
    categoryLabel: 'Montaje sin soldadura',
    titleLight: 'Base',
    titleBold: 'Protoboard 420',
    specMono: '420 puntos · Paso 2.54mm',
    halo: 'copper',
    board: 'uno',
    view: 'top',
    ledOn: true,
    templateId: 'relay-spdt-switch',
    summary:
      'Conecta resistencias, cables y relés con ajuste magnético sobre rieles reales de alimentación positiva y negativa.',
    beginnerNote:
      'PBR (renderizado físico realista de cobre y plástico) · SPDT (interruptor de un polo y dos posiciones).',
    pins: [
      'Buses laterales (+ y -)',
      '30 columnas A–E y F–J',
      'Canal central DIP 7.62mm',
      'Clips internos de cobre',
    ],
  },
  {
    id: 'ldr-sensor',
    indexLabel: '04',
    categoryLabel: 'Sensado ambiental',
    titleLight: 'Sensor',
    titleBold: 'Fotorresistencia LDR',
    specMono: '10kΩ–1MΩ · Analógico',
    halo: 'alert',
    board: 'esp32',
    view: 'top',
    ledOn: false,
    templateId: 'sensor-divider-ldr',
    summary:
      'Mide cambios de iluminación ambiental armando un divisor de tensión sencillo y observa el voltaje resultante en vivo.',
    beginnerNote:
      'LDR (resistencia dependiente de la luz: su valor en ohmios baja cuando recibe mayor claridad).',
    pins: [
      'Terminal A (entrada 5V / 3.3V)',
      'Terminal B (divisor con 10kΩ)',
      'Pico espectral ~540 nm',
      'Componente sin polaridad fija',
    ],
  },
] as const

export const AUTOPLAY_MS = 2800

const BEGINNER_PILLARS = [
  {
    tag: 'Motor SPICE',
    title: 'Simulación eléctrica real',
    desc: 'SPICE (programa de simulación de circuitos integrados) calcula corrientes y voltajes exactos en cada nodo sin riesgo de quemar componentes.',
  },
  {
    tag: 'Guardia ERC',
    title: 'Prevención antes de conectar',
    desc: 'ERC (revisión de reglas eléctricas) detecta cortocircuitos, polaridades invertidas o pines flotantes antes de encender el circuito.',
  },
  {
    tag: 'Escena 3D PBR',
    title: 'Piezas fieles en el navegador',
    desc: 'PBR (materiales con respuesta física a la luz) y guías claras para relés SPDT (un polo, dos tiros), sensores LDR y placas GPIO.',
  },
] as const

export function formatSlideCounter(index: number, total: number): string {
  const current = String(index + 1).padStart(2, '0')
  const count = String(total).padStart(2, '0')
  return `${current}/${count}`
}

export function LandingPage() {
  const authenticated = useAuthStore((s) => s.authenticated)
  const [gatingPrompt, setGatingPrompt] = useState<{ label: string; next: string } | null>(null)
  const [sceneApi, setSceneApi] = useState<SceneAPI | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [activeTab, setActiveTab] = useState<'resumen' | 'pines'>('resumen')
  const [isPaused, setIsPaused] = useState(false)

  const activeSlide = CAROUSEL_SLIDES[activeIndex] ?? FIRST_SLIDE

  const selectSlide = useCallback(
    (index: number) => {
      const normalized = ((index % CAROUSEL_SLIDES.length) + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length
      setActiveIndex(normalized)
      const slide = CAROUSEL_SLIDES[normalized]
      if (slide && sceneApi) {
        sceneApi.setBoard(slide.board)
        sceneApi.setLed(slide.ledOn)
        sceneApi.setView(slide.view)
        sceneApi.locate(slide.board)
      }
    },
    [sceneApi],
  )

  useEffect(() => {
    if (isPaused) return
    if (
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reducedMotion === 'true')
    ) {
      return
    }
    const id = window.setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % CAROUSEL_SLIDES.length
        const slide = CAROUSEL_SLIDES[next]
        if (slide && sceneApi) {
          sceneApi.setBoard(slide.board)
          sceneApi.setLed(slide.ledOn)
          sceneApi.setView(slide.view)
        }
        return next
      })
    }, AUTOPLAY_MS)
    return () => window.clearInterval(id)
  }, [isPaused, sceneApi])

  const handleSceneReady = useCallback((api: SceneAPI | null) => {
    setSceneApi(api)
    if (api) {
      api.setBoard(FIRST_SLIDE.board)
      api.setLed(FIRST_SLIDE.ledOn)
      api.setView(FIRST_SLIDE.view)
    }
  }, [])

  const guardLabAction = useCallback(
    (event: React.MouseEvent, label: string, next: string) => {
      if (authenticated) return
      event.preventDefault()
      setGatingPrompt({ label, next })
    },
    [authenticated],
  )

  const handleInspect3D = useCallback(() => {
    if (!sceneApi) return
    const nextView = activeSlide.view === 'perspective' ? 'top' : 'perspective'
    sceneApi.setBoard(activeSlide.board)
    sceneApi.setView(nextView)
    sceneApi.locate(activeSlide.board)
  }, [activeSlide, sceneApi])

  return (
    <div className="cf-landing">
      <section
        className="cf-carousel-hero"
        aria-roledescription="carousel"
        aria-label="Componentes interactivos en 3D"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsPaused(false)
          }
        }}
      >
        <div className="cf-carousel-halo" data-halo={activeSlide.halo} aria-hidden="true" />

        <div className="cf-carousel-grid">
          <aside className="cf-carousel-rail" aria-label="Navegación de piezas">
            <span className="cf-carousel-counter" aria-live="polite">
              <strong>{activeSlide.indexLabel}</strong> / {String(CAROUSEL_SLIDES.length).padStart(2, '0')}
            </span>
            <div className="cf-rail-dots" role="tablist" aria-label="Seleccionar pieza 3D">
              {CAROUSEL_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Ver ${slide.titleBold}`}
                  className={`cf-rail-dot${idx === activeIndex ? ' is-active' : ''}`}
                  onClick={() => selectSlide(idx)}
                />
              ))}
            </div>
          </aside>

          <div className="cf-carousel-copy">
            <span className="cf-carousel-eyebrow">{activeSlide.categoryLabel}</span>

            <h1 key={activeSlide.id} className="cf-carousel-title">
              <span className="cf-carousel-title-light">{activeSlide.titleLight}</span>
              <span className="cf-carousel-title-bold">{activeSlide.titleBold}</span>
            </h1>

            <div className="cf-spec-card">
              <div className="cf-spec-card-header">
                <div className="cf-spec-tabs" role="tablist" aria-label="Detalles del componente">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'resumen'}
                    className={`cf-spec-tab${activeTab === 'resumen' ? ' is-active' : ''}`}
                    onClick={() => setActiveTab('resumen')}
                  >
                    Resumen
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'pines'}
                    className={`cf-spec-tab${activeTab === 'pines' ? ' is-active' : ''}`}
                    onClick={() => setActiveTab('pines')}
                  >
                    Pines
                  </button>
                </div>
                <span className="cf-spec-mono">{activeSlide.specMono}</span>
              </div>

              <div key={`${activeSlide.id}-${activeTab}`} className="cf-spec-body">
                {activeTab === 'resumen' ? (
                  <>
                    <p className="cf-spec-summary">{activeSlide.summary}</p>
                    <p className="cf-spec-glossary">{activeSlide.beginnerNote}</p>
                  </>
                ) : (
                  <ul className="cf-spec-pins">
                    {activeSlide.pins.map((pin) => (
                      <li key={pin}>{pin}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="cf-carousel-actions">
              <Link
                to={`/editor?template=${activeSlide.templateId}`}
                className="cf-btn-insert"
                onClick={(e) =>
                  guardLabAction(
                    e,
                    `Insertar ${activeSlide.titleBold} en el editor`,
                    `/editor?template=${activeSlide.templateId}`,
                  )
                }
              >
                + Insertar
              </Link>
              <button type="button" className="cf-link-3d" onClick={handleInspect3D}>
                Ver en 3D
              </button>
              <span className={`cf-autoplay-badge${isPaused ? ' is-paused' : ''}`}>
                <span className="cf-autoplay-dot" aria-hidden="true" />
                {isPaused ? 'Carrusel en pausa' : 'Rotación automática'}
              </span>
            </div>
          </div>

          <div className="cf-carousel-stage-wrap">
            <div className="cf-stage-hud">
              <button
                type="button"
                className="cf-stage-chip"
                onClick={() => setIsPaused((p) => !p)}
              >
                {isPaused ? 'Reanudar' : 'Pausar'}
              </button>
              <button
                type="button"
                className="cf-stage-chip"
                onClick={() => sceneApi?.setLed(!activeSlide.ledOn)}
              >
                Probar LED
              </button>
            </div>
            <div key={activeSlide.id} className="cf-carousel-stage-tilt">
              <Suspense fallback={null}>
                <NexoScene mode="hero" onReady={handleSceneReady} />
              </Suspense>
            </div>
          </div>
        </div>

        <nav className="cf-thumb-bar" aria-label="Selector de piezas del laboratorio">
          <span
            className="cf-thumb-pill"
            aria-hidden="true"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
          />
          {CAROUSEL_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              className={`cf-thumb-btn${idx === activeIndex ? ' is-active' : ''}`}
              onClick={() => selectSlide(idx)}
            >
              <span className="cf-thumb-index">{slide.indexLabel}</span>
              <span className="cf-thumb-label">{slide.titleBold}</span>
            </button>
          ))}
        </nav>
      </section>

      <section className="cf-landing-pillars" aria-labelledby="pillars-heading">
        <div className="cf-cat-strip">
          <h2 id="pillars-heading" style={{ margin: 0, fontFamily: 'var(--cf-font-display)' }}>
            Aprende electrónica paso a paso sin quemar piezas
          </h2>
          <div className="cf-cat-pills">
            {CAROUSEL_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`cf-cat-pill${idx === activeIndex ? ' is-active' : ''}`}
                onClick={() => selectSlide(idx)}
              >
                {slide.titleBold}
              </button>
            ))}
          </div>
        </div>

        <div className="cf-pillars-grid">
          {BEGINNER_PILLARS.map((pillar) => (
            <article key={pillar.tag} className="cf-pillar-card">
              <span className="cf-pillar-tag">{pillar.tag}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="cf-landing-footer">
        <span>CircuitForge · Laboratorio interactivo de electrónica en 3D</span>
        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/login">Iniciar sesión</Link>
          <Link
            to="/editor"
            onClick={(e) => guardLabAction(e, 'Abrir el editor de circuitos', '/editor')}
          >
            Abrir editor
          </Link>
        </div>
      </footer>

      {gatingPrompt && (
        <Suspense fallback={null}>
          <GatingModal
            open
            actionLabel={gatingPrompt.label}
            nextPath={gatingPrompt.next}
            onClose={() => setGatingPrompt(null)}
          />
        </Suspense>
      )}
    </div>
  )
}
