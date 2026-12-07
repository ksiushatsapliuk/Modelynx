import { diagramBounds } from './diagramViewport.js';

export const MAX_PNG_SIDE = 8192;
export const MAX_PNG_PIXELS = 16_000_000;

export function imageLayout(nodes, connections, type) {
  const bounds = diagramBounds(nodes, connections, type);
  if (!bounds) throw new Error('Додайте хоча б один елемент, щоб експортувати зображення.');
  const x = Math.floor(bounds.x - 32),
    y = Math.floor(bounds.y - 32);
  const width = Math.ceil(bounds.x + bounds.width + 32) - x;
  const height = Math.ceil(bounds.y + bounds.height + 32) - y;
  if (![x, y, width, height].every(Number.isSafeInteger) || width <= 0 || height <= 0) {
    throw new Error(
      'Координати діаграми завеликі для експорту зображення. Перевірте розташування елементів.',
    );
  }
  return { x, y, width, height };
}

export function pngDimensions(layout) {
  const scale = Math.min(
    2,
    MAX_PNG_SIDE / layout.width,
    MAX_PNG_SIDE / layout.height,
    Math.sqrt(MAX_PNG_PIXELS / (layout.width * layout.height)),
  );
  return {
    width: Math.max(1, Math.floor(layout.width * scale)),
    height: Math.max(1, Math.floor(layout.height * scale)),
    reduced: scale < 2,
  };
}

export function diagramImageName(title, format) {
  if (!['svg', 'png'].includes(format)) throw new Error('Оберіть формат SVG або PNG.');
  let stem = [...String(title || '').trim()]
    .map((character) => (character.codePointAt(0) < 32 ? '_' : character))
    .join('')
    .replace(/[<>:"/\\|?*]/g, '_');
  stem =
    [...stem]
      .slice(0, 100)
      .join('')
      .replace(/[. ]+$/, '') || 'Діаграма';
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem)) stem = `_${stem}`;
  return `${stem}.${format}`;
}

export const xmlText = (value) =>
  [...String(value)]
    .filter((character) => {
      const code = character.codePointAt(0);
      return (
        code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 65534 && code !== 65535)
      );
    })
    .join('');
