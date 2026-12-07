import { frameTypes } from '../../../shared/umlElements.js';
import { nodeLayout } from './diagramNodes.js';

export const selectedNodeIds = (state) =>
  state.selectedElement?.type === 'node'
    ? state.selectedNodeIds?.includes(state.selectedElement.id)
      ? state.selectedNodeIds
      : [state.selectedElement.id]
    : [];
export const supportsFrameGroups = (type) => ['CLASS', 'USE_CASE', 'ACTIVITY'].includes(type);
export function frameGroupIds(nodes, id, diagramType, includeContents = true) {
  const frame = nodes.find((node) => node.id === id);
  if (!frame) return new Set();
  const ids = new Set([id]);
  if (!includeContents || !supportsFrameGroups(diagramType) || !frameTypes.includes(frame.type))
    return ids;
  const bounds = nodeLayout(frame);
  for (const node of nodes) {
    if (node.id === id) continue;
    const size = nodeLayout(node);
    if (
      node.x >= frame.x &&
      node.y >= frame.y &&
      node.x + size.width <= frame.x + bounds.width &&
      node.y + size.height <= frame.y + bounds.height &&
      (node.x > frame.x ||
        node.y > frame.y ||
        size.width < bounds.width ||
        size.height < bounds.height)
    )
      ids.add(node.id);
  }
  return ids;
}

export function moveNodeGroup(state, id, x, y) {
  const node = state.nodes.find((item) => item.id === id);
  if (
    !node ||
    ![x, y].every(Number.isFinite) ||
    (node.type === 'destruction' && node.participantId)
  )
    return state.nodes;
  const roots = selectedNodeIds(state).includes(id) ? selectedNodeIds(state) : [id];
  const ids = new Set(
    roots.flatMap((key) => [
      ...frameGroupIds(
        state.transaction?.nodes || state.nodes,
        key,
        state.diagramType,
        state.moveFrameContents !== false,
      ),
    ]),
  );
  for (const member of state.nodes)
    if (member.type === 'destruction' && member.participantId) ids.delete(member.id);
  const members = state.nodes.filter((item) => ids.has(item.id));
  const dx = Math.max(x - node.x, -Math.min(...members.map((item) => item.x)));
  const dy = Math.max(y - node.y, -Math.min(...members.map((item) => item.y)));
  return state.nodes.map((item) =>
    ids.has(item.id) ? { ...item, x: item.x + dx, y: item.y + dy } : item,
  );
}

export function duplicateNodeGroup(state, id, token) {
  if (!supportsFrameGroups(state.diagramType) || !token) return null;
  const roots = selectedNodeIds(state).includes(id) ? selectedNodeIds(state) : [id];
  const ids = new Set(
    roots.flatMap((key) => [...frameGroupIds(state.nodes, key, state.diagramType, true)]),
  );
  if (!ids.size) return null;
  const edges = state.connections.filter((edge) => ids.has(edge.fromId) && ids.has(edge.toId));
  const nodeIds = new Map([...ids].map((key, index) => [key, token + '_node_' + index]));
  const edgeIds = new Map(edges.map((edge, index) => [edge.id, token + '_edge_' + index]));
  if (
    state.nodes.some((node) => [...nodeIds.values()].includes(node.id)) ||
    state.connections.some((edge) => [...edgeIds.values()].includes(edge.id))
  )
    return null;
  const nodes = state.nodes
    .filter((node) => ids.has(node.id))
    .map((node) => {
      const copy = {
        ...structuredClone(node),
        id: nodeIds.get(node.id),
        x: node.x + 40,
        y: node.y + 40,
      };
      if (copy.associationId) copy.associationId = edgeIds.get(copy.associationId) || '';
      return copy;
    });
  const connections = edges.map((edge) => ({
    ...structuredClone(edge),
    id: edgeIds.get(edge.id),
    fromId: nodeIds.get(edge.fromId),
    toId: nodeIds.get(edge.toId),
  }));
  return {
    nodes: [...state.nodes, ...nodes],
    connections: [...state.connections, ...connections],
    selectedElement: { id: nodeIds.get(id), type: 'node' },
    selectedNodeIds: roots.map((key) => nodeIds.get(key)),
  };
}

export function arrangeSelection(state, mode) {
  if (!supportsFrameGroups(state.diagramType))
    return { error: 'Вирівнювання доступне для класів, варіантів використання та діяльностей.' };
  const ids = new Set(selectedNodeIds(state)),
    nodes = state.nodes.filter((node) => ids.has(node.id));
  if (nodes.length < 2 || nodes.some((node) => frameTypes.includes(node.type)))
    return { error: 'Оберіть щонайменше дві фігури без рамок.' };
  const boxes = nodes.map((node) => ({ node, ...nodeLayout(node) }));
  const left = Math.min(...boxes.map((b) => b.node.x)),
    right = Math.max(...boxes.map((b) => b.node.x + b.width));
  const top = Math.min(...boxes.map((b) => b.node.y)),
    bottom = Math.max(...boxes.map((b) => b.node.y + b.height));
  const positions = new Map();
  if (mode === 'space-x' || mode === 'space-y') {
    if (nodes.length < 3)
      return { error: 'Для однакових відступів оберіть щонайменше три фігури.' };
    const axis = mode === 'space-x' ? 'x' : 'y',
      size = axis === 'x' ? 'width' : 'height',
      start = axis === 'x' ? left : top,
      end = axis === 'x' ? right : bottom;
    const gap = (end - start - boxes.reduce((sum, b) => sum + b[size], 0)) / (nodes.length - 1);
    if (gap < 0)
      return {
        error: 'Розсуньте крайні фігури: для однакових відступів без накладання недостатньо місця.',
      };
    let value = start;
    for (const box of [...boxes].sort((a, b) => a.node[axis] - b.node[axis])) {
      positions.set(box.node.id, { [axis]: value });
      value += box[size] + gap;
    }
  } else
    for (const box of boxes) {
      const p =
        mode === 'left'
          ? { x: left }
          : mode === 'right'
            ? { x: right - box.width }
            : mode === 'center-x'
              ? { x: (left + right - box.width) / 2 }
              : mode === 'top'
                ? { y: top }
                : mode === 'bottom'
                  ? { y: bottom - box.height }
                  : mode === 'center-y'
                    ? { y: (top + bottom - box.height) / 2 }
                    : null;
      if (!p) return { error: 'Невідомий спосіб вирівнювання.' };
      positions.set(box.node.id, p);
    }
  return {
    nodes: state.nodes.map((node) =>
      positions.has(node.id) ? { ...node, ...positions.get(node.id) } : node,
    ),
  };
}
