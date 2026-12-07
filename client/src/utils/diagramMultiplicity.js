export const supportsMultiplicity = (type) =>
  ['association', 'aggregation', 'composition'].includes(type);

export function multiplicityError(value) {
  if (value === undefined || value === '') return '';
  if (
    typeof value !== 'string' ||
    !/^(?:\*|(?:0|[1-9]\d{0,8})(?:\.\.(?:\*|0|[1-9]\d{0,8}))?)$/.test(value)
  ) {
    return 'Вкажіть число, *, або діапазон на зразок 0..1 чи 1..*. Без пробілів; до 9 цифр у межі.';
  }
  const [lower, upper] = value.split('..');
  if (upper !== undefined && upper !== '*' && Number(lower) > Number(upper))
    return 'Нижня межа кратності не може перевищувати верхню.';
  return '';
}

export function multiplicityLabels(connection, geometry) {
  if (!supportsMultiplicity(connection.type)) return [];
  const labels = ['from', 'to'].flatMap((side) => {
    const text = connection[`${side}Multiplicity`];
    if (!text || multiplicityError(text)) return [];
    const width = text.length * 7 + 12;
    const start = side === 'from';
    if (geometry.orientation === 'horizontal') {
      const sign = geometry.endX >= geometry.startX ? 1 : -1;
      return [
        {
          side,
          text,
          width,
          x: start
            ? geometry.startX + sign * (width / 2 + 22)
            : geometry.endX - sign * (width / 2 + 12),
          y: (start ? geometry.startY : geometry.endY) + 24,
        },
      ];
    }
    const sign = geometry.endY >= geometry.startY ? 1 : -1;
    return [
      {
        side,
        text,
        width,
        x: (start ? geometry.startX : geometry.endX) + width / 2 + 12,
        y: start ? geometry.startY + sign * 24 : geometry.endY - sign * 16,
      },
    ];
  });
  for (const side of ['from', 'to']) {
    const text = connection[side + 'Role'];
    if (!text) continue;
    const width = text.length * 7 + 12,
      start = side === 'from';
    if (geometry.orientation === 'horizontal') {
      const sign = geometry.endX >= geometry.startX ? 1 : -1;
      labels.push({
        side: side + '-role',
        text,
        width,
        x: start
          ? geometry.startX + sign * (width / 2 + 22)
          : geometry.endX - sign * (width / 2 + 12),
        y: (start ? geometry.startY : geometry.endY) + 44,
      });
    } else {
      const sign = geometry.endY >= geometry.startY ? 1 : -1;
      labels.push({
        side: side + '-role',
        text,
        width,
        x: (start ? geometry.startX : geometry.endX) + width / 2 + 12,
        y: (start ? geometry.startY + sign * 24 : geometry.endY - sign * 16) + 20,
      });
    }
  }
  return labels;
}
