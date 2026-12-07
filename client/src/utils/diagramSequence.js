import { nodeLayout } from './diagramNodes.js';

export const isSequenceMessage = (connection) => ['message', 'return'].includes(connection.type);
export const sequenceStep = (connection) =>
  connection.step ?? (connection.type === 'return' ? 2 : 1);
export const nextSequenceStep = (connections) =>
  Math.max(0, ...connections.filter(isSequenceMessage).map(sequenceStep)) + 1;
export const sequenceStepError = (value) =>
  value === undefined || (Number.isInteger(value) && value >= 1 && value <= 999)
    ? ''
    : 'Крок повідомлення має бути цілим числом від 1 до 999.';
export function sequenceHeaderBottom(nodes, connections = []) {
  const created = new Set(
    connections.filter((edge) => edge.messageKind === 'create').map((edge) => edge.toId),
  );
  return Math.max(
    0,
    ...nodes
      .filter((node) => ['actor', 'lifeline'].includes(node.type) && !created.has(node.id))
      .map((node) => {
        const layout = nodeLayout(node);
        return (
          node.y +
          (node.type === 'actor'
            ? 110 + layout.title.length * layout.lineHeight
            : layout.headerHeight)
        );
      }),
  );
}
