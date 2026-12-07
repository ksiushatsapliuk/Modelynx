import {
  umlGraphError,
  umlNodeError,
  umlConnectionError,
  additionalNodes,
} from '../../shared/umlElements.js';
import { activationError } from '../../shared/diagramActivation.js';
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nodes = new Set([
  ...Object.keys(additionalNodes),
  'class',
  'interface',
  'enumeration',
  'actor',
  'usecase',
  'systemBoundary',
  'note',
  'lifeline',
  'start',
  'end',
  'action',
  'decision',
  'merge',
  'fork',
  'join',
]);
const connections = new Set([
  'objectFlow',
  'packageImport',
  'packageMerge',
  'association',
  'inheritance',
  'realization',
  'dependency',
  'aggregation',
  'composition',
  'include',
  'extend',
  'message',
  'return',
  'flow',
  'noteLink',
]);
const message = (connection) => ['message', 'return'].includes(connection.type);
const diagramConnections = {
  CLASS: [
    'packageImport',
    'packageMerge',
    'association',
    'inheritance',
    'realization',
    'dependency',
    'aggregation',
    'composition',
    'noteLink',
  ],
  USE_CASE: ['association', 'include', 'extend', 'inheritance', 'noteLink'],
  SEQUENCE: ['message', 'return', 'noteLink'],
  ACTIVITY: ['objectFlow', 'flow', 'noteLink'],
};
const diagramNodes = {
  CLASS: [
    'class',
    'interface',
    'enumeration',
    'dataType',
    'primitiveType',
    'associationClass',
    'package',
  ],
  USE_CASE: ['actor', 'usecase'],
  SEQUENCE: ['actor', 'lifeline', 'messageEnd', 'destruction', 'gate'],
  ACTIVITY: [
    'start',
    'action',
    'decision',
    'merge',
    'fork',
    'join',
    'end',
    'flowFinal',
    'objectNode',
    'dataStore',
    'centralBuffer',
    'pin',
    'sendSignal',
    'acceptEvent',
    'acceptTime',
    'callBehavior',
  ],
};
const multiplicity = (value) => {
  if (value === undefined || value === '') return true;
  if (
    typeof value !== 'string' ||
    !/^(?:\*|(?:0|[1-9]\d{0,8})(?:\.\.(?:\*|0|[1-9]\d{0,8}))?)$/.test(value)
  )
    return false;
  const [lower, upper] = value.split('..');
  return upper === undefined || upper === '*' || Number(lower) <= Number(upper);
};

export function diagramDataError(data, diagramType) {
  if (!Object.hasOwn(diagramConnections, diagramType)) return 'Оберіть підтримуваний тип діаграми.';
  if (!object(data) || !Array.isArray(data.nodes) || !Array.isArray(data.connections))
    return 'Дані діаграми повинні містити списки елементів і зв’язків.';
  const byId = new Map();
  for (const node of data.nodes) {
    if (
      !object(node) ||
      typeof node.id !== 'string' ||
      !node.id ||
      byId.has(node.id) ||
      !nodes.has(node.type) ||
      typeof node.title !== 'string' ||
      !['x', 'y', 'width', 'height'].every((key) => Number.isFinite(node[key])) ||
      node.width <= 0 ||
      node.height <= 0
    )
      return 'Некоректний елемент або повторюваний ідентифікатор елемента.';
    if (
      ['attributes', 'methods'].some(
        (key) =>
          node[key] !== undefined &&
          (!Array.isArray(node[key]) || !node[key].every((value) => typeof value === 'string')),
      )
    )
      return 'Атрибути та методи повинні бути списками текстових рядків.';
    if (
      ['fill', 'stroke'].some(
        (key) =>
          node[key] !== undefined &&
          (typeof node[key] !== 'string' || !/^#[0-9a-f]{6}$/i.test(node[key])),
      ) ||
      (node.fontSize !== undefined &&
        (!Number.isFinite(node.fontSize) || node.fontSize < 10 || node.fontSize > 20))
    )
      return 'Некоректний колір або розмір тексту елемента.';
    if (
      node.isAbstract !== undefined &&
      (typeof node.isAbstract !== 'boolean' || (node.isAbstract && node.type !== 'class'))
    )
      return 'Ознака абстрактності доступна лише для класу та має бути логічним значенням.';
    if (node.type === 'enumeration' && node.methods?.some(Boolean))
      return 'Перелік підтримує значення без методів.';
    const intervalError = umlNodeError(node) || activationError(node, diagramType);
    if (intervalError) return intervalError;
    byId.set(node.id, node);
  }
  const ids = new Set(),
    steps = new Map(),
    edges = new Set(),
    forkInputs = new Set(),
    joinedOutputs = new Set();
  for (const connection of data.connections) {
    if (
      !object(connection) ||
      typeof connection.id !== 'string' ||
      !connection.id ||
      ids.has(connection.id) ||
      !byId.has(connection.fromId) ||
      !byId.has(connection.toId) ||
      !connections.has(connection.type) ||
      (connection.label !== undefined && typeof connection.label !== 'string')
    )
      return 'Некоректний зв’язок, повторюваний ідентифікатор або посилання на відсутній елемент.';
    ids.add(connection.id);
    const notationError = umlConnectionError(connection, diagramType);
    if (notationError) return notationError;
    const from = byId.get(connection.fromId),
      to = byId.get(connection.toId);
    if (!diagramConnections[diagramType].includes(connection.type))
      return 'Цей тип зв’язку не підтримується діаграмою.';
    if (
      connection.type === 'noteLink'
        ? ![from.type, to.type].includes('note')
        : ![from.type, to.type].every((type) => diagramNodes[diagramType].includes(type))
    )
      return 'Ці елементи не підтримують зв’язок обраного типу.';
    if (
      [from.type, to.type].includes('enumeration') &&
      !['association', 'dependency', 'noteLink'].includes(connection.type)
    )
      return 'Для переліку доступні асоціація, залежність і зв’язок примітки.';
    if (
      ['include', 'extend'].includes(connection.type) &&
      (from.type !== 'usecase' || to.type !== 'usecase')
    )
      return '«include» і «extend» з’єднують два варіанти використання.';
    if (
      ['packageImport', 'packageMerge'].includes(connection.type)
        ? from.type !== 'package' || to.type !== 'package'
        : [from.type, to.type].includes('package') && connection.type !== 'noteLink'
    )
      return 'Пакети підтримують імпорт, злиття та зв’язки приміток.';
    if (
      connection.type === 'objectFlow' &&
      (![from.type, to.type].some((type) =>
        ['objectNode', 'dataStore', 'centralBuffer', 'pin'].includes(type),
      ) ||
        [from.type, to.type].some((type) => ['start', 'end', 'flowFinal'].includes(type)))
    )
      return 'Потік об’єктів має приєднувати об’єкт або pin і не з’єднує початок чи завершення.';
    if (
      connection.type === 'flow' &&
      [from.type, to.type].some((type) =>
        ['objectNode', 'dataStore', 'centralBuffer', 'pin'].includes(type),
      )
    )
      return 'Для вузлів даних використайте потік об’єктів.';
    if (diagramType === 'SEQUENCE' && connection.type !== 'noteLink') {
      if (
        [from, to].some(
          (node) =>
            ['messageEnd', 'destruction', 'gate'].includes(node.type) &&
            data.connections.some(
              (edge) =>
                edge.id !== connection.id &&
                ['message', 'return'].includes(edge.type) &&
                [edge.fromId, edge.toId].includes(node.id),
            ),
        )
      )
        return 'Зовнішній кінець, шлюз або знищення підтримує лише одне повідомлення.';
      const ends = ['messageEnd', 'destruction', 'gate'];
      if (
        from.type === 'destruction' ||
        (to.type === 'destruction' && connection.messageKind !== 'delete') ||
        (connection.messageKind === 'delete' && to.type !== 'destruction') ||
        [from, to].every((node) => ends.includes(node.type))
      )
        return 'Повідомлення видалення має завершуватись хрестиком; зовнішній кінець має з’єднуватися з учасником.';
    }
    if (connection.type === 'realization' && (from.type !== 'class' || to.type !== 'interface'))
      return 'Для реалізації спочатку оберіть клас, потім інтерфейс.';
    if (connection.type === 'inheritance' && from.type !== to.type)
      return 'Узагальнення з’єднує два елементи одного виду: класи, інтерфейси, акторів або варіанти використання.';
    if (
      connection.type === 'flow' &&
      (['end', 'flowFinal'].includes(from.type) || to.type === 'start')
    )
      return 'Потік не може виходити із завершення або входити в початок.';
    if (diagramType !== 'SEQUENCE' || connection.type === 'noteLink') {
      const endpoints = ['association', 'noteLink'].includes(connection.type)
        ? [from.id, to.id].sort()
        : [from.id, to.id];
      const edge = JSON.stringify([connection.type, ...endpoints]);
      if (edges.has(edge)) return 'Такий зв’язок уже існує.';
      edges.add(edge);
    }
    if (['flow', 'objectFlow'].includes(connection.type)) {
      if (to.type === 'fork') {
        if (forkInputs.has(to.id)) return 'Розділення потоків має лише один вхід.';
        forkInputs.add(to.id);
      }
      if (['join', 'merge'].includes(from.type)) {
        if (joinedOutputs.has(from.id))
          return 'Синхронізація та злиття альтернатив мають лише один вихід.';
        joinedOutputs.add(from.id);
      }
    }
    if (
      connection.fromId === connection.toId &&
      !(
        diagramType === 'SEQUENCE' &&
        message(connection) &&
        ['actor', 'lifeline'].includes(byId.get(connection.fromId).type)
      )
    )
      return 'Самозв’язок дозволений лише для повідомлень учасника діаграми послідовності.';
    if (connection.step !== undefined) {
      if (
        diagramType !== 'SEQUENCE' ||
        !message(connection) ||
        !Number.isInteger(connection.step) ||
        connection.step < 1 ||
        connection.step > 999
      )
        return 'Крок повідомлення має бути цілим числом 1–999 у діаграмі послідовності.';
      if (
        ![connection.fromId, connection.toId].every((id) =>
          ['actor', 'lifeline', 'messageEnd', 'destruction', 'gate'].includes(byId.get(id).type),
        )
      )
        return 'Повідомлення повинно з’єднувати учасників діаграми послідовності.';
    }
    if (message(connection)) {
      const step = connection.step ?? (connection.type === 'return' ? 2 : 1);
      const previous = steps.get(step);

      if (previous && (previous.explicit || connection.step !== undefined))
        return 'Цей крок уже використовується іншим повідомленням.';
      steps.set(step, { explicit: connection.step !== undefined });
    }
    for (const key of ['fromMultiplicity', 'toMultiplicity']) {
      if (!multiplicity(connection[key])) return 'Некоректна кратність зв’язку.';
      if (
        connection[key] &&
        (diagramType !== 'CLASS' ||
          !['association', 'aggregation', 'composition'].includes(connection.type))
      )
        return 'Кратності доступні лише для асоціації, агрегації та композиції класів.';
    }
  }
  return umlGraphError(data.nodes, data.connections, diagramType);
}
