import { Link } from 'react-router-dom'
import './SubscriptionPlans.css'

export const SUBSCRIPTION_PLAN = {
  name: 'CircuitForge Plus',
  priceLabel: 'Precio por definir',
  cadence: 'por mes',
  features: [
    'Todas las lecciones guiadas y su progreso',
    'Proyectos locales sin límite en este dispositivo',
    'Exportación SPICE y de firmware Arduino',
    'Nuevas herramientas educativas al publicarse',
  ],
} as const

export function SubscriptionPlans() {
  return (
    <section className="cf-plans" id="planes" aria-labelledby="cf-plans-title">
      <div className="cf-plans__intro">
        <p className="cf-plans__eyebrow">Planes sencillos</p>
        <h2 id="cf-plans-title">Empieza gratis. Elige Plus cuando esté disponible.</h2>
        <p>
          No hay cobros activos. Esta sección presenta el plan previsto mientras se configura un
          proveedor de pagos.
        </p>
      </div>
      <div className="cf-plans__grid">
        <article className="cf-plan-card">
          <div className="cf-plan-card__top">
            <div>
              <p className="cf-plans__eyebrow">Disponible ahora</p>
              <h3>Laboratorio gratis</h3>
            </div>
            <span className="cf-plan-card__badge">Gratis</span>
          </div>
          <p className="cf-plan-card__price">
            $0 <span>siempre</span>
          </p>
          <ul>
            <li>Editor 3D y biblioteca de componentes</li>
            <li>Simulación eléctrica y monitor serial</li>
            <li>Guardado de proyectos en este navegador</li>
          </ul>
          <Link className="nx-button nx-button-secondary" to="/editor">
            Entrar al laboratorio
          </Link>
        </article>
        <article
          className="cf-plan-card cf-plan-card--featured"
          aria-label="Plan de suscripción próximo"
        >
          <div className="cf-plan-card__top">
            <div>
              <p className="cf-plans__eyebrow">Suscripción prevista</p>
              <h3>{SUBSCRIPTION_PLAN.name}</h3>
            </div>
            <span className="cf-plan-card__badge">Próximamente</span>
          </div>
          <p className="cf-plan-card__price">
            {SUBSCRIPTION_PLAN.priceLabel} <span>{SUBSCRIPTION_PLAN.cadence}</span>
          </p>
          <ul>
            {SUBSCRIPTION_PLAN.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <button
            className="nx-button nx-button-primary"
            type="button"
            disabled
            aria-describedby="cf-plan-payment-note"
          >
            Suscripción aún no disponible
          </button>
          <p className="cf-plan-card__note" id="cf-plan-payment-note">
            El botón se activará cuando CircuitForge tenga pagos y gestión de cuentas configurados.
          </p>
        </article>
      </div>
    </section>
  )
}
