import { lifetimeStartStep } from '../../../shared/sequenceLifecycle.js';
import { sequenceHeaderBottom } from './diagramSequence.js';
import { sequenceStep, isSequenceMessage } from './diagramSequence.js';
import { connectionGeometry } from './diagramConnections.js';
import { nodeLayout } from './diagramNodes.js';

export const endpointStep = (node, connections) =>
  sequenceStep(
    connections.find(
      (edge) => isSequenceMessage(edge) && [edge.fromId, edge.toId].includes(node.id),
    ) || { type: 'message', step: node.destructionStep ?? 1 },
  );

export function associationClassLink(node, nodes, connections) {
  if (node.type !== 'associationClass' || !node.associationId) return null;
  const edge = connections.find(
    (item) => item.id === node.associationId && item.type === 'association',
  );
  if (!edge) return null;
  const from = nodes.find((item) => item.id === edge.fromId),
    to = nodes.find((item) => item.id === edge.toId);
  if (!from || !to) return null;
  const shape = connectionGeometry(from, to, edge.type),
    layout = nodeLayout(node);
  const x = node.x + layout.width / 2,
    y = node.y + layout.height / 2;

  const targetX = shape.labelX,
    targetY = shape.labelY + 10;
  const dx = targetX - x,
    dy = targetY - y;
  const scale = Math.min(
    dx === 0 ? Infinity : layout.width / 2 / Math.abs(dx),
    dy === 0 ? Infinity : layout.height / 2 / Math.abs(dy),
  );
  const safe = Number.isFinite(scale) ? Math.min(1, scale) : 0;
  return `M ${x + dx * safe} ${y + dy * safe} L ${targetX} ${targetY}`;
}

export function sequenceDisplayNodes(nodes, diagramType, connections = []) {
  if (diagramType !== 'SEQUENCE') return nodes;
  const base = sequenceHeaderBottom(nodes, connections);
  const byId = new Map(nodes.map((node) => [node.id, node]));
  return nodes.map((node) => {
    const start = lifetimeStartStep(node, connections);
    if (start !== undefined)
      return { ...node, _created: true, y: base + start * 40 - nodeLayout(node).headerHeight / 2 };
    if (node.type !== 'destruction' || !node.participantId) return node;
    const owner = byId.get(node.participantId);
    return owner
      ? { ...node, x: owner.x + nodeLayout(owner).width / 2 - nodeLayout(node).width / 2 }
      : node;
  });
}
