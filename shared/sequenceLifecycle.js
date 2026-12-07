const message = (edge) => ['message', 'return'].includes(edge.type);
const stepOf = (edge) => edge.step ?? (edge.type === 'return' ? 2 : 1);
export const destructionMessage = (marker, connections) =>
  connections.find(
    (edge) => edge.toId === marker.id && edge.type === 'message' && edge.messageKind === 'delete',
  );
export const destructionStep = (marker, connections) => {
  const edge = destructionMessage(marker, connections);
  return edge ? stepOf(edge) : marker.destructionStep;
};
const creationMessage = (participant, connections) =>
  connections.find(
    (edge) =>
      edge.type === 'message' && edge.messageKind === 'create' && edge.toId === participant.id,
  );
export const lifetimeStartStep = (participant, connections) => {
  const edge = creationMessage(participant, connections);
  return edge ? stepOf(edge) : undefined;
};
export const lifetimeEndStep = (participant, nodes, connections) => {
  const marker = nodes.find(
    (node) => node.type === 'destruction' && node.participantId === participant.id,
  );
  return marker ? destructionStep(marker, connections) : undefined;
};

export function lifecycleNodeError(node) {
  if (
    node.participantId !== undefined &&
    (node.type !== 'destruction' || typeof node.participantId !== 'string')
  )
    return 'Прив’язка до учасника доступна лише для маркера знищення.';
  if (
    node.destructionStep !== undefined &&
    (node.type !== 'destruction' ||
      !Number.isInteger(node.destructionStep) ||
      node.destructionStep < 1 ||
      node.destructionStep > 999)
  )
    return 'Крок знищення має бути цілим числом від 1 до 999.';
  return '';
}

export function sequenceLifecycleError(nodes, connections, diagramType) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const owners = new Set();
  const created = new Set();
  for (const edge of connections.filter((edge) => edge.messageKind === 'create')) {
    const target = byId.get(edge.toId),
      source = byId.get(edge.fromId);
    if (
      diagramType !== 'SEQUENCE' ||
      edge.type !== 'message' ||
      target?.type !== 'lifeline' ||
      !['actor', 'lifeline'].includes(source?.type) ||
      edge.fromId === edge.toId
    )
      return 'Повідомлення створення має йти від учасника до іншої лінії життя.';
    if (created.has(target.id)) return 'Учасник може мати лише одне повідомлення створення.';
    created.add(target.id);
    const start = stepOf(edge),
      end = lifetimeEndStep(target, nodes, connections);
    if (end !== undefined && start >= end)
      return 'Створення учасника має передувати його знищенню.';
    if ((target.activations || []).some((interval) => interval.startStep < start))
      return 'Активація не може починатися до створення учасника.';
    for (const other of connections) {
      if (
        other.id === edge.id ||
        !message(other) ||
        ![other.fromId, other.toId].includes(target.id)
      )
        continue;
      if (stepOf(other) <= start)
        return 'Учасник не може надсилати чи отримувати повідомлення до створення або на тому самому кроці.';
    }
  }
  for (const marker of nodes) {
    if (marker.participantId === undefined && marker.destructionStep === undefined) continue;
    if (diagramType !== 'SEQUENCE')
      return 'Прив’язане знищення доступне лише в діаграмі послідовності.';
    if (!marker.participantId) continue;
    const participant = byId.get(marker.participantId);
    if (!participant || !['actor', 'lifeline'].includes(participant.type))
      return 'Оберіть наявного учасника або актора для завершення лінії життя.';
    if (owners.has(participant.id))
      return 'Для одного учасника можна прив’язати лише один маркер знищення.';
    owners.add(participant.id);
    const end = destructionStep(marker, connections);
    if (!Number.isInteger(end) || end < 1 || end > 999)
      return 'Задайте крок знищення або приєднайте повідомлення видалення.';
    if ((participant.activations || []).some((interval) => interval.endStep > end))
      return 'Активація не може продовжуватися після знищення учасника. Змініть її завершення або крок знищення.';
    for (const edge of connections) {
      if (!message(edge) || ![edge.fromId, edge.toId].includes(participant.id)) continue;
      if (edge.toId === marker.id && edge.messageKind === 'delete') continue;
      if (stepOf(edge) >= end)
        return 'Учасник не може надсилати чи отримувати повідомлення на кроці знищення або після нього.';
    }
  }
  return '';
}
