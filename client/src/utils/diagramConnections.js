import { sequenceLifecycleError } from '../../../shared/sequenceLifecycle.js';
import { umlConnectionError } from '../../../shared/umlElements.js';
import { activationEdge } from '../../../shared/diagramActivation.js';
import { nodeLayout, wrapNodeText } from './diagramNodes.js';
import { multiplicityError, supportsMultiplicity } from './diagramMultiplicity.js';
import { isSequenceMessage, sequenceStep, sequenceStepError } from './diagramSequence.js';

export function connectionLabelLayout(connection) {
  const label =
    `${isSequenceMessage(connection) && connection.step !== undefined ? `${connection.step}. ` : ''}${['include', 'extend'].includes(connection.type) ? `«${connection.type}» ` : ''}${connection.label || ''}`.trim();
  const decoration =
    connection.messageKind === 'create'
      ? '«create» '
      : connection.guard
        ? `[${connection.guard}] `
        : connection.type === 'packageImport'
          ? '«import» '
          : connection.type === 'packageMerge'
            ? '«merge» '
            : '';
  const decorated = decoration + label;
  const lines = decorated ? wrapNodeText(decorated, 220, 12) : [];
  return {
    lines,
    width: Math.min(228, Math.max(40, ...lines.map((line) => line.length * 7 + 16))),
    height: lines.length * 18 + 4,
  };
}

export const connectionDefinitions = {
  objectFlow: { label: 'Потік об’єктів', end: 'arrow' },
  packageImport: { label: 'Імпорт пакета', end: 'arrow', dashed: true },
  packageMerge: { label: 'Злиття пакета', end: 'arrow', dashed: true },
  association: { label: 'Асоціація' },
  inheritance: {
    label: 'Узагальнення (успадкування)',
    end: 'triangle',
    hint: 'Від спеціалізованого елемента до загального; трикутник указує на загальний.',
  },
  realization: {
    label: 'Реалізація',
    end: 'triangle',
    dashed: true,
    hint: 'Від класу до інтерфейсу.',
  },
  dependency: { label: 'Залежність', end: 'arrow', dashed: true },
  aggregation: {
    label: 'Агрегація',
    start: 'diamond',
    hint: 'Спочатку оберіть ціле, потім його частину.',
  },
  composition: {
    label: 'Композиція',
    start: 'filled-diamond',
    hint: 'Спочатку оберіть ціле, потім його частину.',
  },
  include: { label: '«include»', end: 'arrow', dashed: true },
  extend: { label: '«extend»', end: 'arrow', dashed: true },
  message: { label: 'Повідомлення', end: 'filled-arrow' },
  return: { label: 'Повернення', end: 'arrow', dashed: true },
  flow: { label: 'Потік керування', end: 'arrow' },
  noteLink: {
    label: 'Зв’язок примітки',
    dashed: true,
    hint: 'Один із кінців має бути приміткою. Цей зв’язок пояснює елемент і не є потоком чи повідомленням.',
  },
};
export const connectionPalettes = {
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

export function connectionError(diagramType, nodes, connections, candidate, ignoreId) {
  const notationError = umlConnectionError(candidate, diagramType);
  if (notationError) return notationError;
  if (candidate.step !== undefined) {
    const error = sequenceStepError(candidate.step);
    if (error) return error;
    if (diagramType !== 'SEQUENCE' || !isSequenceMessage(candidate))
      return 'Крок доступний лише для повідомлень діаграми послідовності.';
    if (
      connections.some(
        (item) =>
          item.id !== ignoreId && isSequenceMessage(item) && sequenceStep(item) === candidate.step,
      )
    )
      return 'Цей крок уже використовується іншим повідомленням. Оберіть вільний номер.';
  }
  for (const key of ['fromMultiplicity', 'toMultiplicity']) {
    const error = multiplicityError(candidate[key]);
    if (error) return error;
    if (candidate[key] && (diagramType !== 'CLASS' || !supportsMultiplicity(candidate.type)))
      return 'Кратності доступні лише для асоціації, агрегації та композиції діаграми класів.';
  }
  const from = nodes.find((node) => node.id === candidate.fromId);
  const to = nodes.find((node) => node.id === candidate.toId);
  if (!from || !to) return 'Оберіть два наявні елементи.';
  if (from.id === to.id && !(diagramType === 'SEQUENCE' && isSequenceMessage(candidate)))
    return 'Оберіть інший елемент для завершення зв’язку.';
  if (!connectionPalettes[diagramType]?.includes(candidate.type))
    return 'Цей тип зв’язку не підтримується діаграмою.';
  const lifetimeError = sequenceLifecycleError(
    nodes,
    [...connections.filter((edge) => edge.id !== ignoreId), candidate],
    diagramType,
  );
  if (lifetimeError) return lifetimeError;
  if (candidate.type === 'noteLink') {
    if (![from.type, to.type].includes('note'))
      return 'Зв’язок примітки має починатися або закінчуватися приміткою.';
    if (
      connections.some(
        (item) =>
          item.id !== ignoreId &&
          item.type === 'noteLink' &&
          ((item.fromId === from.id && item.toId === to.id) ||
            (item.fromId === to.id && item.toId === from.id)),
      )
    )
      return 'Такий зв’язок уже існує.';
    return '';
  }
  const nodeTypes = {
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
  if (![from.type, to.type].every((type) => nodeTypes[diagramType].includes(type)))
    return 'Ці елементи не підтримують зв’язок обраного типу.';
  if (
    [from.type, to.type].includes('enumeration') &&
    !['association', 'dependency'].includes(candidate.type)
  )
    return 'Для переліку в редакторі доступні асоціація та залежність.';
  if (
    ['include', 'extend'].includes(candidate.type) &&
    (from.type !== 'usecase' || to.type !== 'usecase')
  )
    return '«include» і «extend» з’єднують два варіанти використання.';
  if (
    ['packageImport', 'packageMerge'].includes(candidate.type)
      ? from.type !== 'package' || to.type !== 'package'
      : [from.type, to.type].includes('package')
  )
    return 'Пакети підтримують імпорт, злиття та зв’язки приміток.';
  if (
    candidate.type === 'objectFlow' &&
    (![from.type, to.type].some((type) =>
      ['objectNode', 'dataStore', 'centralBuffer', 'pin'].includes(type),
    ) ||
      [from.type, to.type].some((type) => ['start', 'end', 'flowFinal'].includes(type)))
  )
    return 'Потік об’єктів має приєднувати об’єкт або pin і не з’єднує початок чи завершення.';
  if (
    candidate.type === 'flow' &&
    [from.type, to.type].some((type) =>
      ['objectNode', 'dataStore', 'centralBuffer', 'pin'].includes(type),
    )
  )
    return 'Для вузлів даних використайте потік об’єктів.';
  if (diagramType === 'SEQUENCE' && candidate.type !== 'noteLink') {
    if (
      [from, to].some(
        (node) =>
          ['messageEnd', 'destruction', 'gate'].includes(node.type) &&
          connections.some(
            (edge) =>
              edge.id !== ignoreId &&
              ['message', 'return'].includes(edge.type) &&
              [edge.fromId, edge.toId].includes(node.id),
          ),
      )
    )
      return 'Зовнішній кінець, шлюз або знищення підтримує лише одне повідомлення.';
    const ends = ['messageEnd', 'destruction', 'gate'];
    if (
      from.type === 'destruction' ||
      (to.type === 'destruction' && candidate.messageKind !== 'delete') ||
      (candidate.messageKind === 'delete' && to.type !== 'destruction') ||
      [from, to].every((node) => ends.includes(node.type))
    )
      return 'Повідомлення видалення має завершуватись хрестиком; зовнішній кінець має з’єднуватися з учасником.';
  }
  if (candidate.type === 'realization' && (from.type !== 'class' || to.type !== 'interface'))
    return 'Для реалізації спочатку оберіть клас, потім інтерфейс.';
  if (candidate.type === 'inheritance' && from.type !== to.type)
    return 'Узагальнення з’єднує два елементи одного виду: класи, інтерфейси, акторів або варіанти використання.';
  if (
    candidate.type === 'flow' &&
    (['end', 'flowFinal'].includes(from.type) || to.type === 'start')
  )
    return 'Потік не може виходити із завершення або входити в початок.';
  if (
    !(diagramType === 'SEQUENCE' && isSequenceMessage(candidate) && candidate.step !== undefined) &&
    connections.some(
      (item) =>
        item.id !== ignoreId &&
        item.type === candidate.type &&
        ((item.fromId === from.id && item.toId === to.id) ||
          (candidate.type === 'association' && item.fromId === to.id && item.toId === from.id)),
    )
  )
    return 'Такий зв’язок уже існує.';
  if (['flow', 'objectFlow'].includes(candidate.type)) {
    const others = connections.filter(
      (item) => item.id !== ignoreId && ['flow', 'objectFlow'].includes(item.type),
    );
    if (to.type === 'fork' && others.some((item) => item.toId === to.id))
      return 'Розділення потоків має лише один вхід. Для об’єднання гілок використайте синхронізацію або злиття альтернатив.';
    if (['join', 'merge'].includes(from.type) && others.some((item) => item.fromId === from.id))
      return 'Синхронізація та злиття альтернатив мають лише один вихід. Для розгалуження додайте умову або розділення потоків.';
  }
  return '';
}

export function connectionGeometry(from, to, type, step, sequenceBase, messageKind, routing) {
  const a = nodeLayout(from),
    b = nodeLayout(to);
  const bounds = (node, layout) => {
    if (['start', 'end', 'flowFinal'].includes(node.type)) {
      const radius = ['end', 'flowFinal'].includes(node.type) ? 20 : 14;
      return {
        x: node.x + layout.width / 2 - radius,
        y: node.y + 24 - radius,
        width: radius * 2,
        height: radius * 2,
      };
    }
    if (node.type === 'pin')
      return { x: node.x + layout.width / 2 - 8, y: node.y + 8, width: 16, height: 16 };
    if (node.type === 'acceptTime')
      return { x: node.x + layout.width / 2 - 20, y: node.y + 5, width: 40, height: 43 };
    if (node.type === 'actor')
      return { x: node.x + layout.width / 2 - 28, y: node.y + 4, width: 56, height: 100 };
    if (['fork', 'join'].includes(node.type))
      return { x: node.x, y: node.y + 16, width: layout.width, height: 12 };
    return { x: node.x, y: node.y, width: layout.width, height: layout.height };
  };
  const source = bounds(from, a),
    target = bounds(to, b);
  const ax = source.x + source.width / 2,
    ay = source.y + source.height / 2;
  const bx = target.x + target.width / 2,
    by = target.y + target.height / 2;
  if (routing === 'straight') {
    const anchor = (node, box, dx, dy) => {
      const hw = box.width / 2,
        hh = box.height / 2;
      const factor =
        node.type === 'usecase'
          ? 1 / Math.hypot(dx / hw, dy / hh)
          : Math.min(
              dx === 0 ? Infinity : hw / Math.abs(dx),
              dy === 0 ? Infinity : hh / Math.abs(dy),
            );
      const safe = Number.isFinite(factor) ? factor : 0;
      return { x: box.x + hw + dx * safe, y: box.y + hh + dy * safe };
    };
    const start = anchor(from, source, bx - ax, by - ay),
      end = anchor(to, target, ax - bx, ay - by);
    return {
      d: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      labelX: (start.x + end.x) / 2,
      labelY: (start.y + end.y) / 2 - 10,
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      orientation: 'diagonal',
    };
  }
  if (type === 'flow' && [from.type, to.type].some((kind) => ['fork', 'join'].includes(kind))) {
    const clamp = (value, box) => Math.max(box.x + 8, Math.min(box.x + box.width - 8, value));
    const x1 = ['fork', 'join'].includes(from.type) ? clamp(bx, source) : ax;
    const x2 = ['fork', 'join'].includes(to.type) ? clamp(ax, target) : bx;
    const sign = by >= ay ? 1 : -1;
    const y1 = ay + (sign * source.height) / 2,
      y2 = by - (sign * target.height) / 2;
    const middle = (y1 + y2) / 2;
    return {
      d: `M ${x1} ${y1} V ${middle} H ${x2} V ${y2}`,
      labelX: (x1 + x2) / 2,
      labelY: middle - 10,
    };
  }
  if (['message', 'return'].includes(type)) {
    const header = (node, layout) =>
      ['messageEnd', 'destruction', 'gate'].includes(node.type)
        ? (sequenceBase ?? 0) - node.y
        : node.type === 'actor'
          ? 110 + layout.title.length * layout.lineHeight
          : layout.headerHeight;
    const pairBase = Math.max(from.y + header(from, a), to.y + header(to, b));
    const y =
      step === undefined
        ? pairBase + (type === 'return' ? 80 : 40)
        : (sequenceBase ?? pairBase) + step * 40;
    const actualStep = step ?? (type === 'return' ? 2 : 1);
    const direction = bx >= ax ? 1 : -1;
    const startX = ax + activationEdge(from, actualStep, direction);
    const endX =
      messageKind === 'create'
        ? bx - (direction * b.width) / 2
        : bx + activationEdge(to, actualStep, -direction);
    if (to.type === 'destruction' && to.participantId === from.id) {
      const selfX = ax + activationEdge(from, actualStep - 0.6, 1),
        loopX = ax + 130,
        startY = y - 24;
      return {
        d: `M ${selfX} ${startY} H ${loopX} V ${y} H ${bx}`,
        labelX: ax + 65,
        labelY: startY - 10,
        sequenceY: y,
        bounds: { x: ax, y: startY, width: 130, height: 24 },
      };
    }
    if (from.id === to.id) {
      const loopX = startX + 130,
        bottom = y + 24;
      const returnX = ax + activationEdge(to, actualStep + 24 / 40, 1);
      return {
        d: `M ${startX} ${y} H ${loopX} V ${bottom} H ${returnX}`,
        labelX: ax + 65,
        labelY: y - 10,
        sequenceY: bottom,
        bounds: {
          x: Math.min(startX, returnX),
          y,
          width: loopX - Math.min(startX, returnX),
          height: 24,
        },
      };
    }
    return {
      d: `M ${startX} ${y} L ${endX} ${y}`,
      labelX: (ax + bx) / 2,
      labelY: y - 10,
      sequenceY: y,
    };
  }
  const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay);
  if (horizontal) {
    const sign = bx >= ax ? 1 : -1;
    const x1 = ax + (sign * source.width) / 2,
      x2 = bx - (sign * target.width) / 2;
    const middle = (x1 + x2) / 2;
    return {
      d: `M ${x1} ${ay} H ${middle} V ${by} H ${x2}`,
      labelX: middle,
      labelY: (ay + by) / 2 - 10,
      startX: x1,
      startY: ay,
      endX: x2,
      endY: by,
      orientation: 'horizontal',
    };
  }
  const sign = by >= ay ? 1 : -1;
  const y1 = ay + (sign * source.height) / 2,
    y2 = by - (sign * target.height) / 2;
  const middle = (y1 + y2) / 2;
  return {
    d: `M ${ax} ${y1} V ${middle} H ${bx} V ${y2}`,
    labelX: (ax + bx) / 2,
    labelY: middle - 10,
    startX: ax,
    startY: y1,
    endX: bx,
    endY: y2,
    orientation: 'vertical',
  };
}
