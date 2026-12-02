import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SUBSCRIPTION_PLAN, SubscriptionPlans } from './SubscriptionPlans'

describe('subscription plan section', () => {
  it('shows an informative future plan without enabling payment actions', () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <SubscriptionPlans />
      </MemoryRouter>,
    )
    expect(markup).toContain('CircuitForge Plus')
    expect(markup).toContain(SUBSCRIPTION_PLAN.priceLabel)
    expect(markup).toContain('No hay cobros activos')
    expect(markup).toContain('disabled=""')
    expect(markup).toContain('cuando CircuitForge tenga pagos')
  })
})
