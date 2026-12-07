import {
  moveNodeGroup,
  duplicateNodeGroup,
  selectedNodeIds,
  arrangeSelection,
} from '../utils/diagramGroups.js';
import { destructionStep } from '../../../shared/sequenceLifecycle.js';
import { umlNodeError, umlGraphError } from '../../../shared/umlElements.js';
import { activationError } from '../../../shared/diagramActivation.js';
import { connectionError } from '../utils/diagramConnections.js';
import { nextSequenceStep, isSequenceMessage } from '../utils/diagramSequence.js';
export const HISTORY_LIMIT = 101;
const content = (state) => ({
  diagramType: state.diagramType,
  nodes: state.nodes,
  connections: state.connections,
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export function createDiagramState(diagram) {
  const initial = {
    diagramType: diagram?.type || 'CLASS',
    nodes: diagram?.data.nodes || [],
    connections: diagram?.data.connections || [],
  };
  return {
    ...initial,
    selectedNodeIds: [],
    moveFrameContents: true,
    selectedElement: null,
    history: [initial],
    historyIndex: 0,
    transaction: null,
    connectionType: null,
    connectionFrom: null,
    connectionError: '',
  };
}

function commit(state, next) {
  if (equal(content(state), content(next))) return next;
  if (state.transaction) return next;
  const history = [...state.history.slice(0, state.historyIndex + 1), content(next)].slice(
    -HISTORY_LIMIT,
  );
  return { ...next, history, historyIndex: history.length - 1 };
}

function endChange(state) {
  if (!state.transaction) return state;
  const next = { ...state, transaction: null };
  return commit({ ...state, ...state.transaction, transaction: null }, next);
}

export function diagramReducer(state, action) {
  switch (action.type) {
    case 'BEGIN_CHANGE':
      return state.transaction ? state : { ...state, transaction: content(state) };
    case 'END_CHANGE':
      return endChange(state);
    case 'LOAD_DIAGRAM':
      return createDiagramState(action.payload);
    case 'SET_DIAGRAM_TYPE':
      if (action.payload === state.diagramType) return state;
      return commit(state, {
        ...state,
        diagramType: action.payload,
        nodes: [],
        connections: [],
        selectedElement: null,
        connectionType: null,
        connectionFrom: null,
        connectionError: '',
      });
    case 'SET_CONNECTION_TYPE':
      return {
        ...state,
        connectionType: action.payload || null,
        connectionFrom: null,
        selectedElement: null,
        connectionError: '',
      };
    case 'CONNECT_NODE': {
      if (!state.connectionType) return state;
      if (!state.connectionFrom)
        return { ...state, connectionFrom: action.payload.nodeId, connectionError: '' };
      const connection = {
        id: action.payload.connectionId,
        fromId: state.connectionFrom,
        toId: action.payload.nodeId,
        type: state.connectionType,
        label: '',
      };
      if (state.diagramType === 'SEQUENCE' && isSequenceMessage(connection))
        connection.step = nextSequenceStep(state.connections);
      if (state.nodes.find((node) => node.id === connection.toId)?.type === 'destruction')
        connection.messageKind = 'delete';
      const error =
        connectionError(state.diagramType, state.nodes, state.connections, connection) ||
        umlGraphError(state.nodes, [...state.connections, connection], state.diagramType);
      if (error) return { ...state, connectionError: error };
      return commit(state, {
        ...state,
        connections: [...state.connections, connection],
        selectedElement: { id: connection.id, type: 'connection' },
        connectionType: null,
        connectionFrom: null,
        connectionError: '',
      });
    }
    case 'SELECT_ALL_NODES':
      return {
        ...state,
        selectedNodeIds: state.nodes.map((node) => node.id),
        selectedElement: state.nodes.length ? { id: state.nodes[0].id, type: 'node' } : null,
        connectionError: '',
      };
    case 'TOGGLE_NODE_SELECTION': {
      const id = action.payload;
      if (!state.nodes.some((node) => node.id === id)) return state;
      const current = selectedNodeIds(state),
        ids = current.includes(id) ? current.filter((key) => key !== id) : [...current, id];
      return {
        ...state,
        selectedNodeIds: ids,
        selectedElement: ids.length ? { id: ids.at(-1), type: 'node' } : null,
        connectionError: '',
      };
    }
    case 'ARRANGE_SELECTION': {
      const result = arrangeSelection(state, action.payload);
      return result.error
        ? { ...state, connectionError: result.error }
        : commit(state, { ...state, nodes: result.nodes, connectionError: '' });
    }
    case 'SELECT_ELEMENT':
      return {
        ...state,
        selectedElement: action.payload,
        selectedNodeIds: action.payload?.type === 'node' ? [action.payload.id] : [],
        connectionError: '',
      };
    case 'ADD_NODE':
      return commit(state, {
        ...state,
        nodes: [...state.nodes, action.payload],
        selectedElement: { id: action.payload.id, type: 'node' },
        selectedNodeIds: [action.payload.id],
      });
    case 'SET_MOVE_FRAME_CONTENTS':
      return { ...state, moveFrameContents: Boolean(action.payload) };
    case 'DUPLICATE_SELECTED_NODE': {
      if (state.selectedElement?.type !== 'node') return state;
      const group = duplicateNodeGroup(state, state.selectedElement.id, action.payload?.token);
      if (!group) return state;
      const error = umlGraphError(group.nodes, group.connections, state.diagramType);
      if (error) return { ...state, connectionError: error };
      return commit(state, { ...state, ...group, connectionError: '' });
    }
    case 'UPDATE_NODE_POS': {
      const nodes = moveNodeGroup(state, action.payload.id, action.payload.x, action.payload.y);
      return nodes === state.nodes ? state : commit(state, { ...state, nodes });
    }
    case 'NUDGE_SELECTED_NODE': {
      if (state.connectionType || state.selectedElement?.type !== 'node') return state;
      if (
        state.nodes.some(
          (node) =>
            node.id === state.selectedElement.id &&
            node.type === 'destruction' &&
            node.participantId,
        )
      )
        return state;
      const { dx, dy } = action.payload;
      if (![dx, dy].every(Number.isFinite)) return state;
      const node = state.nodes.find((item) => item.id === state.selectedElement.id);
      if (!node) return state;
      return commit(state, {
        ...state,
        nodes: moveNodeGroup(state, node.id, node.x + dx, node.y + dy),
      });
    }
    case 'UPDATE_NODE_PROPS': {
      const existing = state.nodes.find((node) => node.id === action.payload.id);
      if (!existing) return state;
      const candidate = { ...existing, ...action.payload.props };
      const error =
        umlNodeError(candidate) ||
        activationError(candidate, state.diagramType) ||
        umlGraphError(
          state.nodes.map((node) => (node.id === candidate.id ? candidate : node)),
          state.connections,
          state.diagramType,
        );
      if (error) return { ...state, connectionError: error };
      return commit(state, {
        ...state,
        nodes: state.nodes.map((node) => (node.id === candidate.id ? candidate : node)),
        connectionError: '',
      });
    }
    case 'ADD_CONNECTION':
      if (
        connectionError(state.diagramType, state.nodes, state.connections, action.payload) ||
        umlGraphError(state.nodes, [...state.connections, action.payload], state.diagramType)
      )
        return state;
      return commit(state, { ...state, connections: [...state.connections, action.payload] });
    case 'UPDATE_CONNECTION_PROPS': {
      const existing = state.connections.find((connection) => connection.id === action.payload.id);
      if (!existing) return state;
      const candidate = { ...existing, ...action.payload.props };
      const error =
        connectionError(
          state.diagramType,
          state.nodes,
          state.connections,
          candidate,
          candidate.id,
        ) ||
        umlGraphError(
          state.nodes,
          state.connections.map((edge) => (edge.id === candidate.id ? candidate : edge)),
          state.diagramType,
        );
      if (error) return { ...state, connectionError: error };
      return commit(state, {
        ...state,
        connections: state.connections.map((connection) =>
          connection.id === candidate.id ? candidate : connection,
        ),
        connectionError: '',
      });
    }
    case 'DELETE_ELEMENT': {
      const selected = state.selectedElement;
      if (!selected) return state;
      const selectedIds = new Set(selectedNodeIds(state));
      const removed = new Set(
        selected.type === 'node'
          ? [
              ...selectedIds,
              ...state.nodes
                .filter(
                  (node) => node.type === 'destruction' && selectedIds.has(node.participantId),
                )
                .map((node) => node.id),
            ]
          : [],
      );
      const connections = state.connections.filter((edge) =>
        selected.type === 'node'
          ? !removed.has(edge.fromId) && !removed.has(edge.toId)
          : edge.id !== selected.id,
      );
      const nodes = state.nodes
        .filter((node) => !removed.has(node.id))
        .map((node) => {
          let next =
            node.associationId && !connections.some((edge) => edge.id === node.associationId)
              ? { ...node, associationId: '' }
              : node;
          if (node.type === 'destruction' && node.participantId) {
            const step = destructionStep(node, state.connections);
            if (step !== undefined) next = { ...next, destructionStep: step };
          }
          return next;
        });
      return commit(state, {
        ...state,
        selectedElement: null,
        selectedNodeIds: [],
        nodes,
        connections,
      });
    }
    case 'CLEAR_CANVAS':
      return commit(state, {
        ...state,
        nodes: [],
        connections: [],
        selectedElement: null,
        connectionType: null,
        connectionFrom: null,
        connectionError: '',
      });
    case 'UNDO':
    case 'REDO': {
      const settled = endChange(state);
      const index = settled.historyIndex + (action.type === 'UNDO' ? -1 : 1);
      if (index < 0 || index >= settled.history.length) return settled;
      return {
        ...settled,
        ...settled.history[index],
        historyIndex: index,
        selectedNodeIds: [],
        selectedElement: null,
        connectionType: null,
        connectionFrom: null,
        connectionError: '',
      };
    }
    default:
      return state;
  }
}
