import { describe, expect, it } from 'vitest'
import { ESP32_DEVKITC_V4, getMicrocontrollerPin } from './microcontrollers.js'

describe('ESP32-DevKitC V4 pin map', () => {
  const byHeader = (header: string) =>
    ESP32_DEVKITC_V4.pins.find((pin) => pin.microcontroller?.header === header)

  it('defines the two 19-pin headers with stable physical IDs', () => {
    expect(ESP32_DEVKITC_V4.boardName).toBe('ESP32-DevKitC V4')
    expect(ESP32_DEVKITC_V4.moduleName).toBe('ESP32-WROOM-32')
    expect(ESP32_DEVKITC_V4.pins).toHaveLength(38)
    expect(new Set(ESP32_DEVKITC_V4.pins.map((pin) => pin.id)).size).toBe(38)
    expect(byHeader('J1.1')?.microcontroller?.label).toBe('3V3')
    expect(byHeader('J1.19')?.microcontroller?.label).toBe('5V0')
    expect(byHeader('J3.9')?.microcontroller?.gpioNumber).toBe(18)
    expect(byHeader('J3.8')?.microcontroller?.gpioNumber).toBe(19)
    expect(byHeader('J3.2')?.microcontroller?.gpioNumber).toBe(23)
  })

  it('preserves input-only, flash, strapping, voltage, and pull restrictions', () => {
    const gpio34 = byHeader('J1.5')?.microcontroller
    expect(gpio34?.direction).toBe('input')
    expect(gpio34?.voltage).toEqual({ min: 0, max: 3.3 })
    expect(gpio34?.restrictions.join(' ')).toContain('No admite salida digital ni pull-up/pull-down interno')
    expect(byHeader('J1.16')?.microcontroller?.capabilities).toEqual([])
    expect(byHeader('J3.14')?.microcontroller?.restrictions.join(' ')).toContain('strapping')
    expect(getMicrocontrollerPin('esp32_devkitc_v4', 'J3_9')?.microcontroller.gpioNumber).toBe(18)
    expect(getMicrocontrollerPin('esp32_devkitc_v4', 'J3_8')?.microcontroller.gpioNumber).toBe(19)
    expect(getMicrocontrollerPin('esp32_devkitc_v4', 'J3_2')?.microcontroller.gpioNumber).toBe(23)
    expect(getMicrocontrollerPin('esp32', 'J3_9')).toBeUndefined()
  })
})
