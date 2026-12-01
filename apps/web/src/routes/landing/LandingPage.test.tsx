import { describe, expect, it } from 'vitest'
import { AUTOPLAY_MS, CAROUSEL_SLIDES, formatSlideCounter } from './LandingPage'

describe('LandingPage carousel specification', () => {
  it('defines the 4 required interactive 3D slides', () => {
    expect(CAROUSEL_SLIDES).toHaveLength(4)
    expect(CAROUSEL_SLIDES.map((s) => s.titleBold)).toEqual([
      'Arduino UNO',
      'ESP32 Wi-Fi',
      'Protoboard 420',
      'Fotorresistencia LDR',
    ])
  })

  it('uses the measured 2800ms autoplay interval', () => {
    expect(AUTOPLAY_MS).toBe(2800)
  })

  it('formats the mono slide counter as 01/04 through 04/04', () => {
    expect(formatSlideCounter(0, CAROUSEL_SLIDES.length)).toBe('01/04')
    expect(formatSlideCounter(1, CAROUSEL_SLIDES.length)).toBe('02/04')
    expect(formatSlideCounter(3, CAROUSEL_SLIDES.length)).toBe('04/04')
  })

  it('includes beginner-friendly explanations for SPICE, ERC, SPDT, PBR, GPIO and LDR', () => {
    const combined = CAROUSEL_SLIDES.map((s) => `${s.summary} ${s.beginnerNote}`).join(' ')
    expect(combined).toContain('GPIO')
    expect(combined).toContain('SPICE')
    expect(combined).toContain('ERC')
    expect(combined).toContain('PBR')
    expect(combined).toContain('SPDT')
    expect(combined).toContain('LDR')
  })
})
