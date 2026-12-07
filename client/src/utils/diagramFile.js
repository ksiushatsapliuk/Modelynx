import {
  umlGraphError,
  umlNodeError,
  umlConnectionError,
  additionalNodes,
} from '../../../shared/umlElements.js';
export const MAX_DIAGRAM_FILE_BYTES = 5 * 1024 * 1024;
const diagramTypes = ['CLASS', 'USE_CASE', 'SEQUENCE', 'ACTIVITY'];
import { nodeDefinitions } from './diagramNodes.js';
import { connectionDefinitions, connectionError } from './diagramConnections.js';
import { multiplicityError, supportsMultiplicity } from './diagramMultiplicity.js';
import { activationError } from '../../../shared/diagramActivation.js';
const nodeTypes = Object.keys(nodeDefinitions);
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function validateDiagramDocument(value) {
  if (
    !object(value) ||
    (value.format !== undefined && value.format !== 'modelynx') ||
    (value.version !== undefined && value.version !== 1)
  ) {
    throw new Error('Файл не є діаграмою Modelynx підтримуваної версії.');
  }
  if (
    typeof value.title !== 'string' ||
    !value.title.trim() ||
    value.title.trim().length > 200 ||
    !diagramTypes.includes(value.type)
  ) {
    throw new Error('У файлі відсутня коректна назва або тип діаграми.');
  }
  if (
    !object(value.data) ||
    !Array.isArray(value.data.nodes) ||
    !Array.isArray(value.data.connections)
  ) {
    throw new Error('У файлі мають бути списки елементів nodes і зв’язків connections.');
  }
  const ids = new Set();
  const nodes = value.data.nodes.map((node) => {
    if (
      !object(node) ||
      typeof node.id !== 'string' ||
      !node.id ||
      ids.has(node.id) ||
      !nodeTypes.includes(node.type) ||
      typeof node.title !== 'string' ||
      !['x', 'y', 'width', 'height'].every((key) => Number.isFinite(node[key])) ||
      node.width <= 0 ||
      node.height <= 0
    ) {
      throw new Error('Файл містить некоректний елемент або повторюваний ідентифікатор.');
    }
    ids.add(node.id);
    const intervalError = umlNodeError(node) || activationError(node, value.type);
    if (intervalError) throw new Error(intervalError);
    if (
      node.isAbstract !== undefined &&
      (typeof node.isAbstract !== 'boolean' || (node.isAbstract && node.type !== 'class'))
    )
      throw new Error(
        'Ознака абстрактності має бути логічним значенням і застосовується лише до класу.',
      );
    if (
      ['fill', 'stroke'].some(
        (key) =>
          node[key] !== undefined &&
          (typeof node[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(node[key])),
      ) ||
      (node.fontSize !== undefined &&
        (!Number.isFinite(node.fontSize) || node.fontSize < 10 || node.fontSize > 20))
    ) {
      throw new Error('Файл містить некоректний колір або розмір тексту.');
    }
    for (const key of ['attributes', 'methods']) {
      if (
        node[key] !== undefined &&
        (!Array.isArray(node[key]) || !node[key].every((item) => typeof item === 'string'))
      ) {
        throw new Error('Атрибути та методи елемента повинні бути списками текстових рядків.');
      }
    }
    if (node.type === 'enumeration' && node.methods?.some(Boolean))
      throw new Error('Ця версія переліку підтримує список значень без методів.');
    return { ...node, attributes: node.attributes ?? [], methods: node.methods ?? [] };
  });
  const connectionIds = new Set();
  for (const connection of value.data.connections) {
    if (
      !object(connection) ||
      typeof connection.id !== 'string' ||
      !connection.id ||
      connectionIds.has(connection.id) ||
      !ids.has(connection.fromId) ||
      !ids.has(connection.toId) ||
      typeof connection.type !== 'string' ||
      !Object.hasOwn(connectionDefinitions, connection.type) ||
      (connection.label !== undefined && typeof connection.label !== 'string')
    ) {
      throw new Error('Файл містить некоректний зв’язок або посилання на відсутній елемент.');
    }
    connectionIds.add(connection.id);
    const notationError = umlConnectionError(connection, value.type);
    if (notationError) throw new Error(notationError);
    for (const key of ['fromMultiplicity', 'toMultiplicity']) {
      const error = multiplicityError(connection[key]);
      if (error) throw new Error(`Некоректна кратність у файлі: ${error}`);
      if (connection[key] && (value.type !== 'CLASS' || !supportsMultiplicity(connection.type)))
        throw new Error('Кратності у файлі несумісні з типом зв’язку або діаграми.');
    }
  }
  const byId = new Map(nodes.map((node) => [node.id, node]));
  for (const connection of value.data.connections) {
    if (
      connection.fromId === connection.toId ||
      connection.fromRole !== undefined ||
      connection.toRole !== undefined ||
      connection.toNavigable !== undefined ||
      connection.messageKind !== undefined ||
      connection.guard !== undefined ||
      ['packageImport', 'packageMerge', 'objectFlow'].includes(connection.type) ||
      [connection.fromId, connection.toId].some((id) =>
        Object.hasOwn(additionalNodes, byId.get(id).type),
      ) ||
      connection.step !== undefined ||
      connection.type === 'noteLink' ||
      (value.type === 'USE_CASE' && connection.type === 'inheritance') ||
      [connection.fromId, connection.toId].some((id) =>
        ['fork', 'join', 'merge', 'enumeration', 'systemBoundary', 'note'].includes(
          byId.get(id).type,
        ),
      )
    ) {
      const error = connectionError(
        value.type,
        nodes,
        value.data.connections,
        connection,
        connection.id,
      );
      if (error) throw new Error(`Файл містить некоректний зв’язок: ${error}`);
    }
  }
  const graphError = umlGraphError(nodes, value.data.connections, value.type);
  if (graphError) throw new Error(graphError);

  return {
    title: value.title.trim(),
    type: value.type,
    data: { nodes, connections: value.data.connections },
  };
}

export function parseDiagramFile(text) {
  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('Не вдалося прочитати JSON. Файл пошкоджений або має інший формат.');
  }
  return validateDiagramDocument(parsed);
}

export function serializeDiagramFile(document) {
  return JSON.stringify(
    { format: 'modelynx', version: 1, ...validateDiagramDocument(document) },
    null,
    2,
  );
}

export async function saveDiagramFile(document, { chooseLocation = false } = {}) {
  const text = serializeDiagramFile(document);
  const filenameStem = [...document.title.trim()]
    .map((character) => (character.codePointAt(0) < 32 ? '_' : character))
    .join('')
    .replace(/[<>:"/\\|?*]/g, '_');
  const filename = `${filenameStem.slice(0, 100) || 'diagram'}.json`;
  if (chooseLocation && typeof window.showSaveFilePicker === 'function') {
    const handle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [{ description: 'Діаграма Modelynx', accept: { 'application/json': ['.json'] } }],
    });
    const writable = await handle.createWritable();
    await writable.write(text);
    await writable.close();
    return 'JSON-файл збережено.';
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' }));
  const link = documentElement(url, filename);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'JSON-файл передано браузеру для завантаження.';
}

function documentElement(url, filename) {
  const link = window.document.createElement('a');
  link.href = url;
  link.download = filename;
  window.document.body.append(link);
  return link;
}
