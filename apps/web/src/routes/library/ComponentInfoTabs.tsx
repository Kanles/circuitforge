import { type KeyboardEvent, useRef, useState } from 'react'
import type { CatalogFixture } from '@/lib/fixtures/components'
import './ComponentInfoTabs.css'

type InfoTab = 'summary' | 'pins' | 'example' | 'specs'

const TAB_LABELS: ReadonlyArray<{ id: InfoTab; label: string }> = [
  { id: 'summary', label: 'Resumen' },
  { id: 'pins', label: 'Pines' },
  { id: 'example', label: 'Ejemplo' },
  { id: 'specs', label: 'Especificaciones' },
]
const FIRST_TAB = TAB_LABELS[0]
const LAST_TAB = TAB_LABELS[TAB_LABELS.length - 1]

const PIN_TYPE_LABELS: Readonly<Record<string, string>> = {
  analog: 'Entrada analógica: mide un nivel variable',
  digital: 'Señal digital: lee o escribe 0/1',
  gnd: 'Tierra: referencia de 0 V',
  passive: 'Terminal pasivo: conecta con otra pieza',
  power: 'Alimentación: recibe o entrega voltaje',
  pwm: 'PWM: salida que regula potencia por pulsos',
}

const PIN_NAME_LABELS: Readonly<Record<string, string>> = {
  anode: 'Ánodo (+)',
  cathode: 'Cátodo (−)',
  emitter: 'Emisor',
  collector: 'Colector',
  positive: 'Positivo (+)',
  negative: 'Negativo (−)',
  wiper: 'Cursor',
}

const EXAMPLES: Readonly<Record<string, string>> = {
  arduino_uno: `// Parpadea el LED integrado de Arduino UNO
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`,
  esp32: `// Parpadea el LED en GPIO 2 (ajusta el pin a tu placa)
const int ledPin = 2;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  delay(500);
  digitalWrite(ledPin, LOW);
  delay(500);
}`,
  led: `// Conecta el ánodo al pin 13 mediante una resistencia
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH); // Enciende el LED
  delay(500);
  digitalWrite(13, LOW);  // Apaga el LED
  delay(500);
}`,
  pushbutton: `// Botón entre el pin 2 y GND; usa la resistencia interna
const int buttonPin = 2;

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  Serial.println(digitalRead(buttonPin) == LOW ? "Pulsado" : "Libre");
  delay(100);
}`,
  dht22: `// Requiere la biblioteca DHT sensor library de Adafruit
#include <DHT.h>
DHT sensor(2, DHT22);

void setup() {
  Serial.begin(9600);
  sensor.begin();
}

void loop() {
  Serial.println(sensor.readTemperature());
  delay(2000);
}`,
  ultrasonic_hcsr04: `// TRIG inicia el pulso; ECHO mide su duración
const int trigPin = 9;
const int echoPin = 10;

void setup() {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH);
  Serial.println(duration * 0.034 / 2);
  delay(100);
}`,
}

const SIMULATABLE_EXAMPLES = new Set(['led', 'arduino_uno', 'esp32'])

const CIRCUIT_REFERENCES: Readonly<Record<string, string>> = {
  resistor:
    'Fuente + → resistencia → carga → fuente −. La resistencia va en serie para limitar la corriente.',
  capacitor:
    'VCC → R1 → nodo de salida; capacitor entre nodo de salida y GND. Forma un filtro RC pasa-bajas.',
  capacitor_ceramic:
    'Coloca entre VCC y GND, cerca del pin de alimentación del integrado para desacoplar ruido.',
  capacitor_film: 'Conecta entre la señal y su retorno para acoplo o filtrado; no tiene polaridad.',
  inductor:
    'Coloca en serie con la carga para limitar cambios de corriente; no sustituye una resistencia en DC.',
  potentiometer:
    'Conecta a y b a los extremos de alimentación; usa wiper como salida variable del divisor.',
  thermistor_ntc:
    'Conecta el NTC a VCC y una resistencia fija a GND; mide el nodo entre ambos como divisor.',
  ldr: 'Conecta la LDR a VCC y una resistencia fija a GND; el punto medio cambia con la iluminación.',
  varistor_mov:
    'Conecta entre las dos líneas que quieres proteger, en paralelo con la carga. Se usa como protección de sobretensión.',
  fuse: 'Fuente → fusible → carga. Va en serie para abrir el circuito si la corriente supera su valor nominal.',
  crystal:
    'Conecta entre OSC1 y OSC2 del microcontrolador, con capacitores de carga a GND según su hoja de datos.',
  transformer:
    'Aplica una señal alterna al primario; toma la tensión inducida del secundario aislado. El solver DC no modela esta transformación.',
  switch_spst:
    'Coloca en serie entre la fuente y la carga; abierto interrumpe la corriente, cerrado completa la rama.',
  switch_spdt:
    'Conecta la fuente al común y cada salida a una carga distinta; la posición selecciona una sola ruta.',
  pushbutton:
    'Coloca entre una entrada digital y GND; habilita INPUT_PULLUP para que el pin no quede flotante.',
  dip_switch_4:
    'Usa cada par a1/b1…a4/b4 como interruptor independiente para fijar cuatro señales digitales.',
  reed_switch:
    'Coloca en serie con la entrada; el campo magnético cambia el contacto entre abierto y cerrado.',
  rotary_encoder:
    'Lee los canales A y B para detectar giro y SW1/SW2 como pulsador; este modelo requiere accionamiento manual.',
}

export function hasReferenceContent(typeId: string): boolean {
  return Boolean(EXAMPLES[typeId] || CIRCUIT_REFERENCES[typeId])
}

function formatSpecValue(value: number | string | boolean, unit?: string): string {
  return `${String(value)}${unit ? ` ${unit}` : ''}`
}

function describeReference(component: CatalogFixture): string {
  const terminals = component.pins.map((pin) => pin.id).join(', ')
  const defaults = component.parameters
    .map(
      (parameter) =>
        `${parameter.label}: ${formatSpecValue(parameter.defaultValue, parameter.kind === 'number' ? parameter.unit : undefined)}`,
    )
    .join(' · ')
  return [
    `${component.name}: ${component.description}`,
    `Conexiones del modelo: ${terminals || 'sin terminales eléctricos'}.`,
    defaults ? `Valores iniciales del modelo: ${defaults}.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

export function ComponentInfoTabs({ component }: { component: CatalogFixture }) {
  const [activeTab, setActiveTab] = useState<InfoTab>('summary')
  const tabRefs = useRef<Partial<Record<InfoTab, HTMLButtonElement | null>>>({})
  const example = EXAMPLES[component.typeId]
  const panelId = `component-info-${component.typeId}`

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: InfoTab) => {
    const focus = (tab: (typeof TAB_LABELS)[number] | undefined) => {
      if (!tab) return
      setActiveTab(tab.id)
      tabRefs.current[tab.id]?.focus()
    }
    const index = TAB_LABELS.findIndex((tab) => tab.id === current)
    if (event.key === 'Home') {
      event.preventDefault()
      focus(FIRST_TAB)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      focus(LAST_TAB)
      return
    }
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    focus(TAB_LABELS[(index + step + TAB_LABELS.length) % TAB_LABELS.length])
  }

  return (
    <section className="cf-component-info" aria-label={`Información de ${component.name}`}>
      <div
        className="cf-component-info__tabs"
        role="tablist"
        aria-label={`Secciones de ${component.name}`}
      >
        {TAB_LABELS.map((tab) => (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[tab.id] = node
            }}
            id={`${panelId}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${panelId}-panel`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        id={`${panelId}-panel`}
        className="cf-component-info__panel"
        role="tabpanel"
        aria-labelledby={`${panelId}-tab-${activeTab}`}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a tab panel without controls must remain reachable from its selected tab.
        tabIndex={0}
      >
        {activeTab === 'summary' && (
          <div>
            <p>{component.description}</p>
            <p className="cf-component-info__note">
              {component.category === 'passive'
                ? 'Pieza pasiva: su comportamiento depende de la corriente y el voltaje del circuito.'
                : `${component.name} se integra al circuito mediante sus terminales descritos en la pestaña Pines.`}
            </p>
          </div>
        )}
        {activeTab === 'pins' && (
          <ul className="cf-component-info__pins">
            {component.pins.map((pin) => (
              <li key={pin.id}>
                <span>
                  <strong>{PIN_NAME_LABELS[pin.id] ?? pin.id}</strong>
                  <br />
                  <code>{pin.id}</code>
                </span>
                <span>{PIN_TYPE_LABELS[pin.type] ?? `Terminal ${pin.type}`}</span>
                <small>{pin.required === false ? 'Opcional' : 'Requerido'}</small>
              </li>
            ))}
          </ul>
        )}
        {activeTab === 'example' &&
          (example ? (
            <div>
              <p className="cf-component-info__note">
                Ejemplo Arduino para probar {component.name}.
              </p>
              <pre>
                <code>{example}</code>
              </pre>
              <p className="cf-component-info__note">
                {SIMULATABLE_EXAMPLES.has(component.typeId)
                  ? 'Este patrón Blink también funciona en el simulador de CircuitForge.'
                  : 'Este sketch es para una placa real; puede requerir una biblioteca y usa APIs que el intérprete educativo aún no ejecuta.'}
              </p>
            </div>
          ) : CIRCUIT_REFERENCES[component.typeId] ? (
            <div>
              <p>{CIRCUIT_REFERENCES[component.typeId]}</p>
              <p className="cf-component-info__note">
                Respeta el voltaje nominal y consulta la ficha técnica antes de conectar a hardware
                real.
              </p>
            </div>
          ) : (
            <div>
              <p>{describeReference(component)}</p>
              <p className="cf-component-info__note">
                Sigue cada terminal en la pestaña Pines; la simulación eléctrica muestra los cambios
                que admite este modelo.
              </p>
            </div>
          ))}
        {activeTab === 'specs' && (
          <dl className="cf-component-info__specs">
            <div>
              <dt>Identificador</dt>
              <dd>
                <code>{component.typeId}</code>
              </dd>
            </div>
            <div>
              <dt>Huella</dt>
              <dd>
                {component.footprint.width} × {component.footprint.depth} unidades de proyecto
              </dd>
            </div>
            {component.maxVoltage !== undefined && (
              <div>
                <dt>Tensión máxima de referencia</dt>
                <dd>{formatSpecValue(component.maxVoltage, 'V')}</dd>
              </div>
            )}
            {component.parameters.map((parameter) => (
              <div key={parameter.key}>
                <dt>{parameter.label}</dt>
                <dd>
                  {formatSpecValue(
                    parameter.defaultValue,
                    parameter.kind === 'number' ? parameter.unit : undefined,
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}
