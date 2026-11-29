import type React from 'react'

export interface TechnicalIconProps {
  size?: number
  className?: string
}

const baseProps = (size: number, className?: string): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...(className ? { className } : {}),
})

export const IconWarningTriangle: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d="M8 2.2 14.2 13H1.8L8 2.2z" />
    <path d="M8 6.2v3.3" />
    <circle cx="8" cy="11.4" r="0.6" fill="currentColor" stroke="none" />
  </svg>
)

export const IconErrorOctagon: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d="M5.4 2h5.2L14 5.4v5.2L10.6 14H5.4L2 10.6V5.4L5.4 2z" />
    <path d="M6 6l4 4M10 6l-4 4" />
  </svg>
)

export const IconShieldCheck: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d="M8 1.8 13 3.8v3.8c0 3.2-2.1 5.6-5 6.6-2.9-1-5-3.4-5-6.6V3.8l5-2z" />
    <path d="M5.6 8.1l1.7 1.7 3.3-3.4" />
  </svg>
)

export const IconCheckCircle: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="6" />
    <path d="M5.5 8.1l1.8 1.8 3.4-3.6" />
  </svg>
)

export const IconTargetCrosshair: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="4.5" />
    <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" />
    <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
)

export const IconCircuitGuide: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <circle cx="3.5" cy="11.5" r="1.6" />
    <circle cx="12.5" cy="4.5" r="1.6" />
    <path d="M5.1 11.5H8V4.5h2.9" />
  </svg>
)

export const IconTelemetryPulse: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d="M1.5 8.5h2.4l1.6-4.2 2.4 7.4 2.1-5.2 1.4 2h3.1" />
  </svg>
)

export const IconLocateTarget: React.FC<TechnicalIconProps> = ({ size = 14, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <circle cx="8" cy="8" r="3.5" />
    <path d="M8 2v2M8 12v2M2 8h2M12 8h2" />
  </svg>
)

export const IconArrowRight: React.FC<TechnicalIconProps> = ({ size = 16, className }) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />
  </svg>
)

export const IconChevron: React.FC<TechnicalIconProps & { up?: boolean }> = ({
  size = 12,
  up = false,
  className,
}) => (
  <svg aria-hidden="true" {...baseProps(size, className)}>
    <path d={up ? 'M3.5 10 8 5.5 12.5 10' : 'M3.5 6 8 10.5 12.5 6'} />
  </svg>
)
