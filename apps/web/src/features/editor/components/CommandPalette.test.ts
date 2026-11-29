import { describe, expect, it, vi } from 'vitest'
import { type CommandItem, filterCommands } from './CommandPalette'

const SAMPLE_ITEMS: CommandItem[] = [
  { id: '1', group: 'Acción', label: 'Simular DC', shortcut: 'F5', keywords: 'mna', run: vi.fn() },
  { id: '2', group: 'Componente', label: 'Añadir Resistencia', hint: 'resistor', run: vi.fn() },
  { id: '3', group: 'Plantilla', label: 'Cargar plantilla: Divisor de tensión 12 V', run: vi.fn() },
]

describe('filterCommands', () => {
  it('returns all items (up to cap) when query is empty', () => {
    expect(filterCommands(SAMPLE_ITEMS, '')).toHaveLength(3)
    expect(filterCommands(SAMPLE_ITEMS, '   ')).toHaveLength(3)
  })

  it('matches across label, hint, keywords, and group case-insensitively', () => {
    expect(filterCommands(SAMPLE_ITEMS, 'resistor').map((i) => i.id)).toEqual(['2'])
    expect(filterCommands(SAMPLE_ITEMS, 'MNA').map((i) => i.id)).toEqual(['1'])
    expect(filterCommands(SAMPLE_ITEMS, 'plantilla').map((i) => i.id)).toEqual(['3'])
  })
})
