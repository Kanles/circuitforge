import type { FC } from 'react'

export interface MicrocontrollerPowerStatus {
  name: string
  count: number
}

export const MicrocontrollerPowerButton: FC<{
  status?: MicrocontrollerPowerStatus | null | undefined
  onLocate?: (() => void) | undefined
}> = ({ status, onLocate }) => {
  if (!status || status.count < 1 || !onLocate) return null

  return (
    <button
      type="button"
      className="cf-mcu-power-btn"
      onClick={onLocate}
      title={`Alimentación permanente activa · localizar ${status.name}`}
      aria-label={`${status.count} ${status.count === 1 ? 'microcontrolador alimentado permanentemente' : 'microcontroladores alimentados permanentemente'}; localizar ${status.name}`}
    >
      <span className="cf-mcu-power-indicator" aria-hidden="true" />
      <span>{status.count === 1 ? 'Alimentado' : `${status.count} alimentados`}</span>
    </button>
  )
}
