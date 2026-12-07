import { createDiagramNode } from './diagramNodes.js';

export const diagramTemplateTypes = [
  { id: 'CLASS', label: 'Класи', description: 'Користувач, діаграма та перелік її статусів.' },
  {
    id: 'USE_CASE',
    label: 'Варіанти використання',
    description: 'Межа системи, актор і включена перевірка змін.',
  },
  {
    id: 'SEQUENCE',
    label: 'Послідовності',
    description: 'Чотири кроки: користувач, сервіс і база даних.',
  },
  { id: 'ACTIVITY', label: 'Діяльності', description: 'Дві паралельні дії та їхня синхронізація.' },
];

export function createDiagramTemplate(type, blank = false) {
  const definition = diagramTemplateTypes.find((item) => item.id === type);
  if (!definition) throw new Error('Невідомий тип діаграми.');
  const nodes = [],
    connections = [];
  const node = (kind, title, x, y, extra = {}) => {
    const value = { ...createDiagramNode(kind, x, y), title, ...extra };
    nodes.push(value);
    return value.id;
  };
  const connect = (fromId, toId, kind, label = '', extra = {}) =>
    connections.push({
      id: 'connection_' + crypto.randomUUID(),
      fromId,
      toId,
      type: kind,
      label,
      ...extra,
    });
  if (!blank) {
    if (type === 'CLASS') {
      const user = node('class', 'Користувач', 60, 100, {
        attributes: ['- id: int', '- пошта: string'],
        methods: ['+ створитиДіаграму(): void'],
      });
      const diagram = node('class', 'Діаграма', 460, 100, {
        attributes: ['- назва: string', '- статус: СтатусДіаграми'],
        methods: ['+ зберегти(): void'],
      });
      connect(user, diagram, 'association', 'створює', {
        fromMultiplicity: '1',
        toMultiplicity: '0..*',
      });
      const status = node('enumeration', 'СтатусДіаграми', 460, 400, {
        width: 220,
        attributes: ['НОВИЙ', 'ЗБЕРЕЖЕНИЙ', 'АРХІВНИЙ'],
      });
      connect(diagram, status, 'dependency', 'тип статусу');
    } else if (type === 'USE_CASE') {
      node('systemBoundary', 'Modelynx', 260, 20, { width: 360, height: 400 });
      const actor = node('actor', 'Користувач', 40, 110);
      const edit = node('usecase', 'Редагувати діаграму', 330, 60);
      const check = node('usecase', 'Перевірити зміни', 330, 270);
      connect(actor, edit, 'association');
      connect(edit, check, 'include');
    } else if (type === 'SEQUENCE') {
      const user = node('lifeline', 'Користувач', 60, 60);
      const service = node('lifeline', 'Сервіс діаграм', 400, 60, {
        activations: [{ startStep: 1, endStep: 4 }],
      });
      const database = node('lifeline', 'База даних', 740, 60, {
        activations: [{ startStep: 2, endStep: 3 }],
      });
      connect(user, service, 'message', 'Зберегти діаграму', { step: 1 });
      connect(service, database, 'message', 'Записати дані', { step: 2 });
      connect(database, service, 'return', 'Запис підтверджено', { step: 3 });
      connect(service, user, 'return', 'Успішно збережено', { step: 4 });
    } else {
      const start = node('start', 'Початок', 300, 20);
      const fork = node('fork', '', 170, 140, { width: 360 });
      const first = node('action', 'Побудувати діаграму', 60, 280, { width: 200 });
      const second = node('action', 'Підготувати опис', 440, 280, { width: 200 });
      const join = node('join', '', 170, 440, { width: 360 });
      const save = node('action', 'Зберегти результат', 250, 580, { width: 200 });
      const end = node('end', 'Кінець', 300, 740);
      connect(start, fork, 'flow');
      connect(fork, first, 'flow');
      connect(fork, second, 'flow');
      connect(first, join, 'flow');
      connect(second, join, 'flow');
      connect(join, save, 'flow');
      connect(save, end, 'flow');
    }
  }
  return {
    title: blank ? 'Нова діаграма' : `Шаблон: ${definition.label}`,
    type,
    data: { nodes, connections },
  };
}
