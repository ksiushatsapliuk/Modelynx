import { additionalNodes, classifierTypes, frameTypes } from '../../../shared/umlElements.js';
export const nodeDefinitions = {
  ...additionalNodes,
  class: { label: 'Клас', title: 'Новий клас', width: 180, height: 120 },
  interface: { label: 'Інтерфейс', title: 'Новий інтерфейс', width: 180, height: 120 },
  enumeration: {
    label: 'Перелік (enum)',
    title: 'Новий перелік',
    width: 200,
    height: 120,
    hint: 'Перелічує допустимі значення, наприклад статуси діаграми.',
  },
  actor: { label: 'Актор', title: 'Користувач', width: 140, height: 150 },
  usecase: { label: 'Варіант використання', title: 'Нова дія', width: 180, height: 90 },
  systemBoundary: {
    label: 'Межа системи',
    title: 'Система',
    width: 480,
    height: 400,
    hint: 'Рамка для варіантів використання. Акторів розташовуйте ззовні. У властивостях можна перемикати переміщення рамки разом із вмістом.',
  },
  note: {
    label: 'Примітка',
    title: 'Текст примітки',
    width: 200,
    height: 100,
    hint: 'Пояснення до діаграми. Використайте пунктирний «Зв’язок примітки» для прив’язки до елемента.',
  },
  action: { label: 'Дія', title: 'Нова дія', width: 180, height: 70 },
  lifeline: { label: 'Учасник', title: 'Учасник', width: 160, height: 280 },
  start: { label: 'Початок', title: 'Початок', width: 100, height: 80 },
  end: { label: 'Завершення', title: 'Кінець', width: 100, height: 80 },
  decision: { label: 'Умова', title: 'Умова?', width: 160, height: 110 },
  merge: {
    label: 'Злиття альтернатив',
    title: 'Злиття',
    width: 160,
    height: 110,
    hint: 'Об’єднує альтернативні гілки без очікування всіх потоків.',
  },
  fork: {
    label: 'Розділення потоків',
    title: '',
    width: 240,
    height: 70,
    hint: 'Один вхід і кілька паралельних виходів.',
  },
  join: {
    label: 'Синхронізація',
    title: '',
    width: 240,
    height: 70,
    hint: 'Кілька входів і один вихід після завершення всіх паралельних гілок.',
  },
};

export const diagramPalettes = {
  CLASS: [
    'class',
    'interface',
    'enumeration',
    'dataType',
    'primitiveType',
    'associationClass',
    'package',
    'constraint',
    'note',
  ],
  USE_CASE: ['systemBoundary', 'actor', 'usecase', 'constraint', 'note'],
  SEQUENCE: [
    'lifeline',
    'actor',
    'combinedFragment',
    'interactionUse',
    'stateInvariant',
    'messageEnd',
    'destruction',
    'gate',
    'continuation',
    'constraint',
    'note',
  ],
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
    'pin',
    'dataStore',
    'centralBuffer',
    'partition',
    'sendSignal',
    'acceptEvent',
    'acceptTime',
    'callBehavior',
    'structuredActivity',
    'interruptibleRegion',
    'expansionRegion',
    'constraint',
    'note',
  ],
};

export function createDiagramNode(type, x, y) {
  const definition = nodeDefinitions[type];
  if (!definition) return null;
  return {
    ...(type === 'combinedFragment' ? { fragmentOperator: 'alt', guards: ['умова', 'else'] } : {}),
    id: 'node_' + crypto.randomUUID(),
    type,
    x: Math.max(0, x),
    y: Math.max(0, y),
    title: definition.title,
    width: definition.width,
    height: definition.height,
    attributes:
      type === 'class' ? ['- id: int'] : type === 'enumeration' ? ['НОВИЙ', 'ЗБЕРЕЖЕНИЙ'] : [],
    methods: ['class', 'interface'].includes(type) ? ['+ виконати(): void'] : [],
  };
}

export function wrapNodeText(text, width, fontSize) {
  const limit = Math.max(1, Math.floor(width / (fontSize * 0.65)));
  return String(text)
    .split('\n')
    .flatMap((line) => {
      const result = [];
      while (line.length > limit) {
        const space = line.lastIndexOf(' ', limit);
        const at = space > 0 ? space : limit;
        result.push(line.slice(0, at));
        line = line.slice(at).trimStart();
      }
      result.push(line);
      return result;
    });
}

const layoutCache = new WeakMap();
export function nodeLayout(node) {
  const signature = JSON.stringify([
    node.type,
    node.title,
    node.width,
    node.height,
    node.fontSize,
    node.isAbstract,
    node.attributes,
    node.methods,
    node.extensionPoints,
    node.guards,
  ]);
  const cached = layoutCache.get(node);
  if (cached?.signature === signature) return cached.layout;
  const layout = computeNodeLayout(node);
  layoutCache.set(node, { signature, layout });
  return layout;
}

function computeNodeLayout(node) {
  const fontSize = node.fontSize ?? 12;
  const width = Math.max(80, node.width);
  const lineHeight = fontSize * 1.5;
  const title = wrapNodeText(
    node.title,
    width * (['decision', 'merge'].includes(node.type) ? 0.55 : 1) - 24,
    fontSize,
  );
  const attributes = (node.attributes || [])
    .filter(Boolean)
    .flatMap((line) => wrapNodeText(line, width - 20, fontSize));
  const methods = (node.methods || [])
    .filter(Boolean)
    .flatMap((line) => wrapNodeText(line, width - 20, fontSize));
  const classifier = classifierTypes.includes(node.type);
  const headerHeight =
    title.length * lineHeight +
    (classifier ? lineHeight + 16 : 16) +
    (node.type === 'class' && node.isAbstract ? lineHeight : 0);
  const attributesHeight = Math.max(lineHeight, attributes.length * lineHeight) + 16;
  const methodsHeight = Math.max(lineHeight, methods.length * lineHeight) + 16;
  const extensionHeight =
    node.type === 'usecase' && node.extensionPoints?.some(Boolean)
      ? (node.extensionPoints
          .filter(Boolean)
          .flatMap((point) => wrapNodeText(point, width * 0.7, fontSize)).length +
          3) *
        lineHeight
      : 0;
  const fragmentHeight =
    node.type === 'combinedFragment'
      ? 50 +
        (node.guards || ['']).reduce(
          (sum, guard) => sum + wrapNodeText(guard, width - 28, fontSize).length * lineHeight + 22,
          0,
        )
      : 0;
  const height = Math.max(
    node.height,
    fragmentHeight,
    extensionHeight ? extensionHeight + title.length * lineHeight + 50 : 0,
    classifier
      ? headerHeight + attributesHeight + (node.type === 'enumeration' ? 0 : methodsHeight)
      : frameTypes.includes(node.type)
        ? headerHeight + 80
        : node.type === 'actor'
          ? 110 + title.length * lineHeight
          : ['fork', 'join'].includes(node.type)
            ? title.length * lineHeight + 56
            : title.length * lineHeight + 40,
  );
  return {
    width,
    height,
    fontSize,
    lineHeight,
    title,
    attributes,
    methods,
    headerHeight,
    attributesHeight,
  };
}
