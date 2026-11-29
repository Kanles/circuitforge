import {
  BREADBOARD_CONTACTS,
  BREADBOARD_TYPE_ID,
  type PinEndpoint,
  type Project,
} from '@circuitforge/netlist'

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Physical cables are authoritative; conductive net membership is not a cable route. */
export function projectWireConnections(project: Pick<Project, 'components' | 'wires' | 'nets'>): {
  id: string
  from: PinEndpoint
  to: PinEndpoint
}[] {
  if (project.wires !== undefined) return project.wires
  const connections: { id: string; from: PinEndpoint; to: PinEndpoint }[] = []
  for (const net of [...project.nets].sort((a, b) => compare(a.id, b.id))) {
    const endpoints = [...net.pins].sort(
      (a, b) => compare(a.componentId, b.componentId) || compare(a.pinId, b.pinId),
    )
    const unique = endpoints.filter(
      (pin, index) =>
        index === 0 ||
        pin.componentId !== endpoints[index - 1]?.componentId ||
        pin.pinId !== endpoints[index - 1]?.pinId,
    )
    const from = unique[0]
    if (!from) continue
    for (const to of unique.slice(1)) {
      const component = project.components.find((item) => item.id === from.componentId)
      const fromGroup = BREADBOARD_CONTACTS.find((contact) => contact.pinId === from.pinId)?.groupId
      const toGroup = BREADBOARD_CONTACTS.find((contact) => contact.pinId === to.pinId)?.groupId
      if (
        component?.typeId === BREADBOARD_TYPE_ID &&
        from.componentId === to.componentId &&
        fromGroup !== undefined &&
        fromGroup === toGroup
      )
        continue
      connections.push({ id: net.id, from, to })
    }
  }
  return connections
}
