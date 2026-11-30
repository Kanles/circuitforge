/** Canonical 30-row breadboard geometry and electrical infrastructure.
 * Rows run along local x; columns along local z. The center channel isolates
 * a–e from f–j. Each of the four power rails is CONTINUOUS across all 30 holes
 * (no midpoint break). Rail labels are markings, never voltage sources.
 */
export const BREADBOARD_TYPE_ID = 'breadboard'
export const BREADBOARD_PITCH = 0.28

export interface BreadboardContact {
  readonly pinId: string
  readonly groupId: string
  readonly x: number
  readonly z: number
}

export interface BreadboardGroup {
  readonly id: string
  readonly pinIds: readonly string[]
}

const p = (steps: number) => Number((steps * BREADBOARD_PITCH).toFixed(2))

const columns = [
  ['a', p(-6)],
  ['b', p(-5)],
  ['c', p(-4)],
  ['d', p(-3)],
  ['e', p(-2)],
  ['f', p(2)],
  ['g', p(3)],
  ['h', p(4)],
  ['i', p(5)],
  ['j', p(6)],
] as const
const rails = [
  ['rail_top_positive', p(-10)],
  ['rail_top_negative', p(-9)],
  ['rail_bottom_negative', p(9)],
  ['rail_bottom_positive', p(10)],
] as const
const contacts: BreadboardContact[] = []
for (let row = 1; row <= 30; row++) {
  const x = Number(((row - 15.5) * BREADBOARD_PITCH).toFixed(2))
  for (const [column, z] of columns) {
    contacts.push(
      Object.freeze({
        pinId: `${column}${row}`,
        groupId: `strip_${column <= 'e' ? 'ae' : 'fj'}_${row}`,
        x,
        z,
      }),
    )
  }
  for (const [rail, z] of rails) {
    contacts.push(Object.freeze({ pinId: `${rail}_${row}`, groupId: rail, x, z }))
  }
}
export const BREADBOARD_CONTACTS: readonly BreadboardContact[] = Object.freeze(contacts)
const groups = new Map<string, string[]>()
for (const contact of contacts) {
  const pins = groups.get(contact.groupId) ?? []
  pins.push(contact.pinId)
  groups.set(contact.groupId, pins)
}
export const BREADBOARD_GROUPS: readonly BreadboardGroup[] = Object.freeze(
  [...groups].map(([id, pinIds]) => Object.freeze({ id, pinIds: Object.freeze(pinIds) })),
)
