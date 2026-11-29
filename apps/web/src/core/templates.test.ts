import { COMPONENT_DEFINITIONS, type Component } from '@circuitforge/netlist'
import { solveDC } from '@circuitforge/solver'
import { type Catalog, validateCircuit } from '@circuitforge/validation'
import { describe, expect, it } from 'vitest'
import { CIRCUIT_TEMPLATES, findCircuitTemplate } from './templates'

const TEST_CATALOG: Catalog = new Map(
  COMPONENT_DEFINITIONS.map((def) => [
    def.typeId,
    {
      typeId: def.typeId,
      category: def.category,
      pins: def.pins.map((pin) => ({
        id: pin.id,
        type: pin.type,
        ...(pin.powerRole ? { powerRole: pin.powerRole } : {}),
      })),
    },
  ]),
)

function netOfPin(components: Component[], componentId: string, pinId: string): string {
  const netId = components
    .find((item) => item.id === componentId)
    ?.pins.find((pin) => pin.pinId === pinId)?.netId
  if (!netId) throw new Error(`Missing netId for ${componentId}.${pinId}`)
  return netId
}

describe('CIRCUIT_TEMPLATES', () => {
  it('provides 4 distinct templates with valid ERC and DC simulation', () => {
    expect(CIRCUIT_TEMPLATES).toHaveLength(4)

    for (const template of CIRCUIT_TEMPLATES) {
      expect(template.id.length).toBeGreaterThan(0)
      expect(template.name.length).toBeGreaterThan(0)
      expect(template.project.components.length).toBeGreaterThanOrEqual(4)
      expect((template.project.wires ?? []).length).toBeGreaterThanOrEqual(3)

      const violations = validateCircuit(template.project, TEST_CATALOG)
      const errors = violations.filter((v) => v.severity === 'error')
      expect(errors, `ERC errors in ${template.id}: ${JSON.stringify(errors)}`).toEqual([])

      const sim = solveDC(template.project)
      expect(sim.ok, `solveDC failed in ${template.id}`).toBe(true)
    }
  })

  it('computes ~6.0 V at the midpoint of the 12V voltage divider template', () => {
    const divider = findCircuitTemplate('voltage-divider-12v')
    expect(divider).toBeDefined()
    if (!divider) return

    const sim = solveDC(divider.project)
    expect(sim.ok).toBe(true)
    if (!sim.ok) return

    const midNet = netOfPin(divider.project.components, 'R1', 'b')
    expect(sim.voltages[midNet]).toBeCloseTo(6.0, 2)
  })

  it('forward-biases the LED in the 5V LED + resistor template', () => {
    const ledTemplate = findCircuitTemplate('led-resistor-5v')
    expect(ledTemplate).toBeDefined()
    if (!ledTemplate) return

    const sim = solveDC(ledTemplate.project)
    expect(sim.ok).toBe(true)
    if (!sim.ok) return

    const anodeNet = netOfPin(ledTemplate.project.components, 'D1', 'anode')
    const cathodeNet = netOfPin(ledTemplate.project.components, 'D1', 'cathode')
    const vd = (sim.voltages[anodeNet] ?? 0) - (sim.voltages[cathodeNet] ?? 0)
    expect(vd).toBeGreaterThan(1.5)
    expect(vd).toBeLessThan(2.5)
  })

  it('produces an intermediate voltage in the LDR divider and active output in the SPDT relay template', () => {
    const ldrTemplate = findCircuitTemplate('sensor-divider-ldr')
    const relayTemplate = findCircuitTemplate('relay-spdt-switch')
    expect(ldrTemplate).toBeDefined()
    expect(relayTemplate).toBeDefined()
    if (!ldrTemplate || !relayTemplate) return

    const ldrSim = solveDC(ldrTemplate.project)
    expect(ldrSim.ok).toBe(true)
    if (ldrSim.ok) {
      const senseNet = netOfPin(ldrTemplate.project.components, 'R1', 'b')
      const vSense = ldrSim.voltages[senseNet]
      expect(vSense).toBeGreaterThan(0.5)
      expect(vSense).toBeLessThan(4.5)
    }

    const relaySim = solveDC(relayTemplate.project)
    expect(relaySim.ok).toBe(true)
    if (relaySim.ok) {
      const ledAnode = netOfPin(relayTemplate.project.components, 'D1', 'anode')
      expect(relaySim.voltages[ledAnode]).toBeGreaterThan(1.5)
    }
  })
})
