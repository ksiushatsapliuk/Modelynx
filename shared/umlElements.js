import { lifecycleNodeError, sequenceLifecycleError } from './sequenceLifecycle.js';
export const fragmentOperators = [
  'alt',
  'opt',
  'loop',
  'par',
  'break',
  'critical',
  'seq',
  'strict',
  'neg',
  'assert',
  'ignore',
  'consider',
];
export const frameTypes = [
  'systemBoundary',
  'package',
  'combinedFragment',
  'interactionUse',
  'partition',
  'structuredActivity',
  'interruptibleRegion',
  'expansionRegion',
];
export const classifierTypes = [
  'class',
  'interface',
  'enumeration',
  'dataType',
  'primitiveType',
  'associationClass',
];

export const additionalNodes = {
  associationClass: { label: 'Клас асоціації', title: 'Клас асоціації', width: 180, height: 120 },
  messageEnd: {
    label: 'Зовнішній кінець повідомлення',
    title: '',
    width: 80,
    height: 80,
    hint: 'Чорна крапка для знайденого або втраченого повідомлення. Вертикальне положення визначає крок єдиного повідомлення.',
  },
  destruction: {
    label: 'Знищення учасника',
    title: '',
    width: 80,
    height: 80,
    hint: 'Оберіть учасника у властивостях: хрестик прив’яжеться до лінії життя й завершить її на заданому кроці.',
  },
  gate: {
    label: 'Шлюз взаємодії',
    title: '',
    width: 80,
    height: 80,
    hint: 'Малий шлюз на рамці фрагмента або взаємодії; розташуйте на контурі вручну.',
  },
  continuation: { label: 'Продовження взаємодії', title: 'Продовження', width: 180, height: 65 },
  constraint: { label: 'Обмеження', title: 'умова', width: 180, height: 75 },
  package: {
    label: 'Пакет',
    title: 'Пакет',
    width: 400,
    height: 300,
    hint: 'Візуальне групування. У властивостях можна перемикати переміщення рамки разом із вмістом.',
  },
  dataType: { label: 'Тип даних', title: 'Тип даних', width: 180, height: 120 },
  primitiveType: { label: 'Примітивний тип', title: 'Тип', width: 160, height: 90 },
  combinedFragment: {
    label: 'Комбінований фрагмент',
    title: 'Фрагмент',
    width: 580,
    height: 280,
    hint: 'Рамка alt, opt, loop та інших операторів. Умови гілок задаються у властивостях; вкладені повідомлення розміщуйте вручну.',
  },
  interactionUse: {
    label: 'Виклик взаємодії (ref)',
    title: 'Назва взаємодії',
    width: 400,
    height: 120,
  },
  stateInvariant: { label: 'Інваріант стану', title: 'Умова стану', width: 180, height: 65 },
  flowFinal: { label: 'Завершення потоку', title: 'Кінець потоку', width: 100, height: 80 },
  objectNode: { label: 'Об’єкт даних', title: 'дані: Тип', width: 180, height: 70 },
  dataStore: { label: 'Сховище даних', title: 'Сховище', width: 180, height: 90 },
  centralBuffer: { label: 'Буфер об’єктів', title: 'Буфер', width: 180, height: 90 },
  pin: {
    label: 'Порт даних (pin)',
    title: 'дані',
    width: 80,
    height: 65,
    hint: 'Малий вузол входу або виходу даних. Розташуйте біля межі дії; він переміщується окремо.',
  },
  partition: {
    label: 'Доріжка відповідальності',
    title: 'Виконавець',
    width: 300,
    height: 600,
    hint: 'Вертикальна доріжка з заголовком. Вміст розміщується й переміщується окремо.',
  },
  sendSignal: { label: 'Надсилання сигналу', title: 'Надіслати сигнал', width: 180, height: 75 },
  acceptEvent: { label: 'Приймання події', title: 'Отримати подію', width: 180, height: 75 },
  acceptTime: { label: 'Очікування часу', title: 'Після затримки', width: 140, height: 100 },
  callBehavior: { label: 'Виклик поведінки', title: 'Викликати дію', width: 180, height: 90 },
  structuredActivity: {
    label: 'Структурована діяльність',
    title: 'Група дій',
    width: 400,
    height: 300,
  },
  interruptibleRegion: { label: 'Область переривання', title: 'Область', width: 400, height: 300 },
  expansionRegion: {
    label: 'Область розширення',
    title: 'Обробка колекції',
    width: 400,
    height: 300,
  },
};

export function umlNodeError(node) {
  const lifetimeError = lifecycleNodeError(node);
  if (lifetimeError) return lifetimeError;
  if (
    node.associationId !== undefined &&
    (node.type !== 'associationClass' || typeof node.associationId !== 'string')
  )
    return 'Посилання на асоціацію доступне лише класу асоціації.';
  for (const key of ['extensionPoints', 'guards']) {
    if (
      node[key] !== undefined &&
      (!Array.isArray(node[key]) ||
        node[key].length > 30 ||
        node[key].some((value) => typeof value !== 'string' || value.length > 200))
    )
      return 'Точки розширення й умови повинні бути списком до 30 текстових рядків по 200 символів.';
  }
  if (node.extensionPoints !== undefined && node.type !== 'usecase')
    return 'Точки розширення доступні лише для варіанта використання.';
  if (node.guards !== undefined && node.type !== 'combinedFragment')
    return 'Умови операндів доступні лише для комбінованого фрагмента.';
  if (
    node.fragmentOperator !== undefined &&
    (node.type !== 'combinedFragment' || !fragmentOperators.includes(node.fragmentOperator))
  )
    return 'Оберіть підтримуваний оператор комбінованого фрагмента.';
  if (['opt', 'loop', 'break', 'neg'].includes(node.fragmentOperator) && node.guards?.length > 1)
    return 'Цей оператор підтримує одну гілку. Для кількох гілок оберіть alt або par.';
  return '';
}

export function umlConnectionError(connection, type) {
  if (
    connection.routing !== undefined &&
    (!['straight', 'orthogonal'].includes(connection.routing) ||
      type !== 'USE_CASE' ||
      !['association', 'include', 'extend', 'inheritance'].includes(connection.type))
  )
    return 'Пряма або ламана лінія доступна для основних зв’язків діаграми варіантів використання.';
  for (const field of ['fromRole', 'toRole'])
    if (
      connection[field] !== undefined &&
      (typeof connection[field] !== 'string' ||
        connection[field].length > 60 ||
        (connection[field] &&
          (type !== 'CLASS' ||
            !['association', 'aggregation', 'composition'].includes(connection.type))))
    )
      return 'Назви ролей доступні для асоціацій класів і містять до 60 символів.';
  if (
    connection.toNavigable !== undefined &&
    (typeof connection.toNavigable !== 'boolean' ||
      (connection.toNavigable &&
        (type !== 'CLASS' ||
          !['association', 'aggregation', 'composition'].includes(connection.type))))
  )
    return 'Навігація доступна лише для асоціацій класів.';
  if (
    connection.messageKind !== undefined &&
    (type !== 'SEQUENCE' ||
      connection.type !== 'message' ||
      !['sync', 'async', 'delete', 'create'].includes(connection.messageKind))
  )
    return 'Синхронний або асинхронний вид доступний лише для повідомлення послідовності.';
  if (
    connection.guard !== undefined &&
    (typeof connection.guard !== 'string' ||
      connection.guard.length > 200 ||
      !['flow', 'objectFlow', 'extend'].includes(connection.type))
  )
    return 'Умова доступна для потоку або розширення й має містити до 200 символів.';
  return '';
}

export function umlGraphError(nodes, connections, diagramType) {
  for (const node of nodes)
    if (
      node.associationId &&
      !connections.some(
        (edge) =>
          edge.id === node.associationId &&
          edge.type === 'association' &&
          ![edge.fromId, edge.toId].includes(node.id),
      )
    )
      return 'Клас асоціації має посилатися на наявну асоціацію між іншими елементами.';
  return sequenceLifecycleError(nodes, connections, diagramType);
}
