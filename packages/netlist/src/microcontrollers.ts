import type { ComponentPinDefinition, MicrocontrollerPinInfo } from './componentRegistry.js'

export interface MicrocontrollerBoardProfile {
  readonly typeId: string
  readonly boardName: string
  readonly moduleName: string
  readonly supplyVoltage: number
  readonly sourceUrl: string
  readonly pins: readonly ComponentPinDefinition[]
}

type GpioOptions = Omit<
  MicrocontrollerPinInfo,
  'header' | 'label' | 'direction' | 'gpioNumber' | 'voltage' | 'restrictions'
> & {
  direction?: MicrocontrollerPinInfo['direction']
  restrictions?: readonly string[]
  gpioNumber: number
  label: string
  header: string
}

const noSpecialRestrictions: readonly string[] = Object.freeze([])

const LOGIC_VOLTAGE = { min: 0, max: 3.3 } as const
const io = (options: GpioOptions): ComponentPinDefinition => ({
  id: options.header.replace('.', '_'),
  type: 'digital',
  required: false,
  microcontroller: {
    ...options,
    restrictions: options.restrictions ?? noSpecialRestrictions,
    direction: options.direction ?? 'bidirectional',
    voltage: LOGIC_VOLTAGE,
  },
})

const power = (
  header: string,
  label: string,
  role: 'input' | 'output',
  voltage: number,
): ComponentPinDefinition => ({
  id: header.replace('.', '_'),
  type: 'power',
  powerRole: role,
  microcontroller: {
    header,
    label,
    direction: role,
    voltage: { min: voltage, max: voltage },
    capabilities: ['power'],
    restrictions: [],
  },
})

const gnd = (header: string): ComponentPinDefinition => ({
  id: header.replace('.', '_'),
  type: 'gnd',
  powerRole: 'reference',
  microcontroller: {
    header,
    label: 'GND',
    direction: 'ground',
    voltage: { min: 0, max: 0 },
    capabilities: ['ground'],
    restrictions: [],
  },
})

const inputOnly = [
  'GPIO de solo entrada',
  'No admite salida digital ni pull-up/pull-down interno',
] as const
const flashReserved = ['Conectado a la memoria flash del módulo', 'No usar como GPIO'] as const
const strapping = [
  'Pin de configuración de arranque (strapping)',
  'Mantener nivel de arranque compatible durante el reset',
] as const
const adc2Wifi = ['ADC2', 'ADC2 no disponible mientras Wi-Fi está activo'] as const

const j1: ComponentPinDefinition[] = [
  power('J1.1', '3V3', 'output', 3.3),
  {
    id: 'J1_2_EN',
    type: 'digital',
    required: false,
    microcontroller: {
      header: 'J1.2',
      label: 'EN',
      direction: 'input',
      voltage: LOGIC_VOLTAGE,
      capabilities: ['reset'],
      restrictions: ['Activo alto; llevar a LOW reinicia el módulo.'],
    },
  },
  io({
    header: 'J1.3',
    label: 'IO36',
    gpioNumber: 36,
    direction: 'input',
    capabilities: ['digital-input', 'adc1', 'rtc'],
    restrictions: [...inputOnly, 'ADC1_CH0', 'S_VP'],
  }),
  io({
    header: 'J1.4',
    label: 'IO39',
    gpioNumber: 39,
    direction: 'input',
    capabilities: ['digital-input', 'adc1', 'rtc'],
    restrictions: [...inputOnly, 'ADC1_CH3', 'S_VN'],
  }),
  io({
    header: 'J1.5',
    label: 'IO34',
    gpioNumber: 34,
    direction: 'input',
    capabilities: ['digital-input', 'adc1', 'rtc'],
    restrictions: [...inputOnly, 'ADC1_CH6'],
  }),
  io({
    header: 'J1.6',
    label: 'IO35',
    gpioNumber: 35,
    direction: 'input',
    capabilities: ['digital-input', 'adc1', 'rtc'],
    restrictions: [...inputOnly, 'ADC1_CH7'],
  }),
  io({
    header: 'J1.7',
    label: 'IO32',
    gpioNumber: 32,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc1', 'touch', 'rtc'],
    restrictions: ['ADC1_CH4', 'TOUCH_CH9'],
  }),
  io({
    header: 'J1.8',
    label: 'IO33',
    gpioNumber: 33,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc1', 'touch', 'rtc'],
    restrictions: ['ADC1_CH5', 'TOUCH_CH8'],
  }),
  io({
    header: 'J1.9',
    label: 'IO25',
    gpioNumber: 25,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'dac', 'rtc'],
    restrictions: [...adc2Wifi, 'ADC2_CH8', 'DAC1'],
  }),
  io({
    header: 'J1.10',
    label: 'IO26',
    gpioNumber: 26,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'dac', 'rtc'],
    restrictions: [...adc2Wifi, 'ADC2_CH9', 'DAC2'],
  }),
  io({
    header: 'J1.11',
    label: 'IO27',
    gpioNumber: 27,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc'],
    restrictions: [...adc2Wifi, 'ADC2_CH7', 'TOUCH_CH7'],
  }),
  io({
    header: 'J1.12',
    label: 'IO14',
    gpioNumber: 14,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc', 'jtag'],
    restrictions: [...adc2Wifi, 'ADC2_CH6', 'TOUCH_CH6', 'JTAG MTMS'],
  }),
  io({
    header: 'J1.13',
    label: 'IO12',
    gpioNumber: 12,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc', 'jtag'],
    restrictions: [...adc2Wifi, ...strapping, 'ADC2_CH5', 'TOUCH_CH5', 'JTAG MTDI'],
  }),
  gnd('J1.14'),
  io({
    header: 'J1.15',
    label: 'IO13',
    gpioNumber: 13,
    capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc', 'jtag'],
    restrictions: [...adc2Wifi, 'ADC2_CH4', 'TOUCH_CH4', 'JTAG MTCK'],
  }),
  io({
    header: 'J1.16',
    label: 'IO9',
    gpioNumber: 9,
    capabilities: [],
    restrictions: [...flashReserved, 'Módulo WROOM-32: SD2'],
  }),
  io({
    header: 'J1.17',
    label: 'IO10',
    gpioNumber: 10,
    capabilities: [],
    restrictions: [...flashReserved, 'Módulo WROOM-32: SD3'],
  }),
  io({
    header: 'J1.18',
    label: 'IO11',
    gpioNumber: 11,
    capabilities: [],
    restrictions: [...flashReserved, 'Módulo WROOM-32: CMD'],
  }),
  power('J1.19', '5V0', 'input', 5),
]

const j3ByPosition = new Map<number, ComponentPinDefinition>([
  [1, gnd('J3.1')],
  [
    2,
    io({
      header: 'J3.2',
      label: 'IO23',
      gpioNumber: 23,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'rtc'],
    }),
  ],
  [
    3,
    io({
      header: 'J3.3',
      label: 'IO22',
      gpioNumber: 22,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'rtc'],
    }),
  ],
  [
    4,
    io({
      header: 'J3.4',
      label: 'IO1',
      gpioNumber: 1,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'uart-tx'],
      restrictions: ['UART0 TX; se comparte con programación USB-serie.'],
    }),
  ],
  [
    5,
    io({
      header: 'J3.5',
      label: 'IO3',
      gpioNumber: 3,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'uart-rx'],
      restrictions: ['UART0 RX; se comparte con programación USB-serie.'],
    }),
  ],
  [
    6,
    io({
      header: 'J3.6',
      label: 'IO21',
      gpioNumber: 21,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'i2c-sda'],
    }),
  ],
  [7, gnd('J3.7')],
  [
    8,
    io({
      header: 'J3.8',
      label: 'IO19',
      gpioNumber: 19,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'spi-miso'],
    }),
  ],
  [
    9,
    io({
      header: 'J3.9',
      label: 'IO18',
      gpioNumber: 18,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'spi-sck'],
    }),
  ],
  [
    10,
    io({
      header: 'J3.10',
      label: 'IO5',
      gpioNumber: 5,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'spi-cs'],
      restrictions: [...strapping, 'SPI timing strapping'],
    }),
  ],
  [
    11,
    io({
      header: 'J3.11',
      label: 'IO17',
      gpioNumber: 17,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'uart-tx'],
      restrictions: ['Disponible en ESP32-WROOM-32; reservado en variantes WROVER.'],
    }),
  ],
  [
    12,
    io({
      header: 'J3.12',
      label: 'IO16',
      gpioNumber: 16,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'uart-rx'],
      restrictions: ['Disponible en ESP32-WROOM-32; reservado en variantes WROVER.'],
    }),
  ],
  [
    13,
    io({
      header: 'J3.13',
      label: 'IO4',
      gpioNumber: 4,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc'],
      restrictions: [...adc2Wifi, 'ADC2_CH0', 'TOUCH_CH0'],
    }),
  ],
  [
    14,
    io({
      header: 'J3.14',
      label: 'IO0',
      gpioNumber: 0,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc'],
      restrictions: [...adc2Wifi, ...strapping, 'BOOT/download mode'],
    }),
  ],
  [
    15,
    io({
      header: 'J3.15',
      label: 'IO2',
      gpioNumber: 2,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc'],
      restrictions: [...adc2Wifi, ...strapping, 'Boot mode'],
    }),
  ],
  [
    16,
    io({
      header: 'J3.16',
      label: 'IO15',
      gpioNumber: 15,
      capabilities: ['digital-input', 'digital-output', 'pwm', 'adc2', 'touch', 'rtc', 'jtag'],
      restrictions: [...adc2Wifi, ...strapping, 'ADC2_CH3', 'TOUCH_CH3', 'JTAG MTDO'],
    }),
  ],
  [
    17,
    io({
      header: 'J3.17',
      label: 'IO8',
      gpioNumber: 8,
      capabilities: [],
      restrictions: [...flashReserved, 'Módulo WROOM-32: SD1'],
    }),
  ],
  [
    18,
    io({
      header: 'J3.18',
      label: 'IO7',
      gpioNumber: 7,
      capabilities: [],
      restrictions: [...flashReserved, 'Módulo WROOM-32: SD0'],
    }),
  ],
  [
    19,
    io({
      header: 'J3.19',
      label: 'IO6',
      gpioNumber: 6,
      capabilities: [],
      restrictions: [...flashReserved, 'Módulo WROOM-32: CLK'],
    }),
  ],
])

const j3PinsInPhysicalOrder = Array.from({ length: 19 }, (_, index) => {
  const pin = j3ByPosition.get(19 - index)
  if (!pin) throw new Error(`Falta la definición física J3.${19 - index} del ESP32-DevKitC V4.`)
  return pin
})

/** Physical ESP32-DevKitC V4 header map with the ESP32-WROOM-32 module. */
export const ESP32_DEVKITC_V4: MicrocontrollerBoardProfile = Object.freeze({
  typeId: 'esp32_devkitc_v4',
  boardName: 'ESP32-DevKitC V4',
  moduleName: 'ESP32-WROOM-32',
  supplyVoltage: 3.3,
  sourceUrl:
    'https://docs.espressif.com/projects/esp-idf/en/v4.4/esp32/hw-reference/esp32/get-started-devkitc.html',
  // `J3` is reversed in array order so the rendered board model aligns both headers by row.
  pins: Object.freeze([...j1, ...j3PinsInPhysicalOrder]),
})

export function getMicrocontrollerPin(
  typeId: string,
  pinId: string,
): (ComponentPinDefinition & { microcontroller: MicrocontrollerPinInfo }) | undefined {
  const board = typeId === ESP32_DEVKITC_V4.typeId ? ESP32_DEVKITC_V4 : undefined
  return board?.pins.find((pin) => pin.id === pinId && pin.microcontroller) as
    | (ComponentPinDefinition & { microcontroller: MicrocontrollerPinInfo })
    | undefined
}
