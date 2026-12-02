import { useState } from 'react'
import './OnboardingGuide.css'

const ONBOARDING_KEY = 'circuitforge:onboarding-dismissed:v1'

function initiallyDismissed() {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === 'true'
  } catch {
    return false
  }
}

export function OnboardingGuide({
  componentCount,
  connectionCount,
  simulationComplete,
  onAddComponent,
  onConnect,
  onSimulate,
}: {
  componentCount: number
  connectionCount: number
  simulationComplete: boolean
  onAddComponent: () => void
  onConnect: () => void
  onSimulate: () => void
}) {
  const [dismissed, setDismissed] = useState(initiallyDismissed)
  const [expanded, setExpanded] = useState(!initiallyDismissed)
  const steps = [
    {
      title: 'Coloca un componente',
      done: componentCount > 0,
      action: onAddComponent,
      button: 'Abrir biblioteca',
    },
    {
      title: 'Conecta dos pines',
      done: connectionCount > 0,
      action: onConnect,
      button: 'Activar cableado',
    },
    {
      title: 'Ejecuta la simulación',
      done: simulationComplete,
      action: onSimulate,
      button: 'Simular circuito',
    },
  ]
  const currentStep = steps.find((step) => !step.done)

  const dismiss = () => {
    setDismissed(true)
    setExpanded(false)
    try {
      window.localStorage.setItem(ONBOARDING_KEY, 'true')
    } catch {
      // The guide can still be dismissed for the current view without storage.
    }
  }

  if (dismissed && !expanded) {
    return (
      <button type="button" className="cf-onboarding-reopen" onClick={() => setExpanded(true)}>
        Abrir guía de 3 pasos
      </button>
    )
  }

  return (
    <aside className="cf-onboarding" aria-label="Guía inicial del laboratorio">
      <header>
        <div>
          <p>Empieza aquí · {steps.filter((step) => step.done).length} de 3 pasos</p>
          <h2>{currentStep ? currentStep.title : 'Ya conoces el flujo básico'}</h2>
        </div>
        <button
          type="button"
          className="cf-onboarding__close"
          onClick={dismiss}
          aria-label="Cerrar guía"
        >
          ×
        </button>
      </header>
      <ol>
        {steps.map((step, index) => (
          <li
            key={step.title}
            data-done={step.done}
            aria-current={step === currentStep ? 'step' : undefined}
          >
            <span>{step.done ? '✓' : index + 1}</span>
            {step.title}
          </li>
        ))}
      </ol>
      {currentStep ? (
        <button type="button" className="nx-button nx-button-primary" onClick={currentStep.action}>
          {currentStep.button}
        </button>
      ) : (
        <button type="button" className="nx-button nx-button-primary" onClick={dismiss}>
          Listo, continuar
        </button>
      )}
    </aside>
  )
}
