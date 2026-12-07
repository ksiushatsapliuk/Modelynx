import { lifetimeEndStep } from '../../../shared/sequenceLifecycle.js';
import { endpointStep, sequenceDisplayNodes } from './diagramUmlGeometry.js';
import { activationBottom, activationRects } from '../../../shared/diagramActivation.js';
import { nodeLayout } from './diagramNodes.js';
import { connectionGeometry, connectionLabelLayout } from './diagramConnections.js';
import { multiplicityLabels } from './diagramMultiplicity.js';
import { sequenceHeaderBottom } from './diagramSequence.js';

export const MIN_ZOOM = 0.25;
export const MAX_ZOOM = 2;
export const clampZoom = (value) =>
  Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number.isFinite(value) ? value : 1));

export function clientToDiagramPoint(clientX, clientY, rect, world) {
  return {
    x: world.x + ((clientX - rect.left) * world.width) / rect.width,
    y: world.y + ((clientY - rect.top) * world.height) / rect.height,
  };
}

export function zoomScroll(left, top, oldZoom, newZoom, anchorX, anchorY) {
  const ratio = newZoom / oldZoom;
  return {
    left: Math.max(0, (left + anchorX) * ratio - anchorX),
    top: Math.max(0, (top + anchorY) * ratio - anchorY),
  };
}

export function diagramBounds(nodes, connections = [], diagramType = 'CLASS') {
  if (!nodes.length) return null;
  nodes = sequenceDisplayNodes(nodes, diagramType, connections);
  const messageBase =
    diagramType === 'SEQUENCE' ? sequenceHeaderBottom(nodes, connections) : undefined;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const node of nodes) {
    const layout = nodeLayout(node);
    const death =
      diagramType === 'SEQUENCE' ? lifetimeEndStep(node, nodes, connections) : undefined;
    if (diagramType === 'SEQUENCE' && node.type === 'destruction' && node.participantId) {
      const y = messageBase + endpointStep(node, connections) * 40;
      left = Math.min(left, node.x + layout.width / 2 - 14);
      right = Math.max(right, node.x + layout.width / 2 + 14);
      top = Math.min(top, y - 14);
      bottom = Math.max(
        bottom,
        y + 14 + (node.title ? 30 + layout.title.length * layout.lineHeight : 0),
      );
      continue;
    }
    if (diagramType === 'SEQUENCE' && ['messageEnd', 'destruction', 'gate'].includes(node.type)) {
      const y = messageBase + endpointStep(node, connections) * 40;
      top = Math.min(top, y - 14);
      bottom = Math.max(bottom, y + 40 + layout.title.length * layout.lineHeight);
    }
    left = Math.min(left, node.x);
    top = Math.min(top, node.y);
    right = Math.max(
      right,
      node.x + layout.width,
      ...(diagramType === 'SEQUENCE'
        ? activationRects(node, messageBase).map((rect) => node.x + rect.x + rect.width)
        : []),
    );
    bottom = Math.max(
      bottom,
      death !== undefined
        ? messageBase + death * 40
        : node.y +
            Math.max(
              layout.height,
              diagramType === 'SEQUENCE' ? activationBottom(node, messageBase) : 0,
              diagramType === 'SEQUENCE' && node.type === 'actor' ? 280 : 0,
            ),
    );
  }
  for (const connection of connections) {
    const from = byId.get(connection.fromId);
    const to = byId.get(connection.toId);
    if (!from || !to) continue;
    const geometry = connectionGeometry(
      from,
      to,
      connection.type,
      connection.step,
      messageBase,
      connection.messageKind,
      connection.routing,
    );
    if (geometry.bounds) {
      left = Math.min(left, geometry.bounds.x);
      top = Math.min(top, geometry.bounds.y);
      right = Math.max(right, geometry.bounds.x + geometry.bounds.width);
      bottom = Math.max(bottom, geometry.bounds.y + geometry.bounds.height);
    }
    for (const label of multiplicityLabels(connection, geometry)) {
      left = Math.min(left, label.x - label.width / 2);
      right = Math.max(right, label.x + label.width / 2);
      top = Math.min(top, label.y - 15);
      bottom = Math.max(bottom, label.y + 5);
    }

    const label = connectionLabelLayout(connection);
    if (label.lines.length) {
      left = Math.min(left, geometry.labelX - label.width / 2);
      right = Math.max(right, geometry.labelX + label.width / 2);
      top = Math.min(top, geometry.labelY - 16);
      bottom = Math.max(bottom, geometry.labelY - 15 + label.height);
    }
    if (geometry.sequenceY !== undefined) bottom = Math.max(bottom, geometry.sequenceY + 20);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function diagramWorld(bounds) {
  const x = Math.min(0, Math.floor(((bounds?.x ?? 100) - 100) / 20) * 20);
  const y = Math.min(0, Math.floor(((bounds?.y ?? 100) - 100) / 20) * 20);
  return {
    x,
    y,
    width: Math.max(2000, bounds ? bounds.x + bounds.width + 300 : 0) - x,
    height: Math.max(1400, bounds ? bounds.y + bounds.height + 300 : 0) - y,
  };
}

export function extendWorld(previous, next) {
  const x = Math.min(previous.x, next.x);
  const y = Math.min(previous.y, next.y);
  return {
    x,
    y,
    width: Math.max(previous.x + previous.width, next.x + next.width) - x,
    height: Math.max(previous.y + previous.height, next.y + next.height) - y,
  };
}

export function fitDiagram(bounds, world, viewportWidth, viewportHeight) {
  if (!bounds) return { zoom: 1, left: 0, top: 0 };
  const zoom = clampZoom(
    Math.min(
      1,
      Math.max(1, viewportWidth - 64) / Math.max(1, bounds.width),
      Math.max(1, viewportHeight - 64) / Math.max(1, bounds.height),
    ),
  );
  return {
    zoom,
    left: Math.max(0, (bounds.x - world.x + bounds.width / 2) * zoom - viewportWidth / 2),
    top: Math.max(0, (bounds.y - world.y + bounds.height / 2) * zoom - viewportHeight / 2),
  };
}

export function centeredFitDiagram(bounds, world, viewportWidth, viewportHeight) {
  const initial = fitDiagram(bounds, world, viewportWidth, viewportHeight);
  if (!bounds) return { ...initial, world };
  const x = Math.min(world.x, bounds.x + bounds.width / 2 - viewportWidth / (2 * initial.zoom));
  const y = Math.min(world.y, bounds.y + bounds.height / 2 - viewportHeight / (2 * initial.zoom));
  const expanded = extendWorld(world, {
    x,
    y,
    width: world.x + world.width - x,
    height: world.y + world.height - y,
  });
  return { ...fitDiagram(bounds, expanded, viewportWidth, viewportHeight), world: expanded };
}
