import { lifetimeEndStep } from '../../../shared/sequenceLifecycle.js';
import { endpointStep, associationClassLink, sequenceDisplayNodes } from './diagramUmlGeometry';
import { frameTypes } from '../../../shared/umlElements.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { NodeShape } from '../components/NodeShape';
import { ConnectionShape } from '../components/ConnectionShape';
import { connectionGeometry } from './diagramConnections';
import { sequenceHeaderBottom } from './diagramSequence';
import { validateDiagramDocument } from './diagramFile';
import { diagramImageName, imageLayout, pngDimensions, xmlText } from './diagramImage';

function prepare(document) {
  const result = validateDiagramDocument({
    ...document,
    title: document.title?.trim() || 'Діаграма',
  });

  return {
    ...result,
    title: xmlText(result.title),
    data: {
      nodes: result.data.nodes.map((node) => ({
        ...node,
        title: xmlText(node.title),
        attributes: node.attributes.map(xmlText),
        methods: node.methods.map(xmlText),
      })),
      connections: result.data.connections.map((connection) => ({
        ...connection,
        label: xmlText(connection.label || ''),
      })),
    },
  };
}

function diagramSvg(document, rasterSize) {
  const clean = prepare(document);
  const { connections } = clean.data;
  const nodes = sequenceDisplayNodes(clean.data.nodes, clean.type, connections);
  const layout = imageLayout(nodes, connections, clean.type);
  const messageBase =
    clean.type === 'SEQUENCE' ? sequenceHeaderBottom(nodes, connections) : undefined;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const connectionShapes = connections.map((connection) => (
    <ConnectionShape
      key={connection.id}
      connection={connection}
      sequenceBase={messageBase}
      from={byId.get(connection.fromId)}
      to={byId.get(connection.toId)}
      selected={false}
      interactive={false}
      paper
    />
  ));
  const markup = renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={rasterSize?.width || layout.width}
      height={rasterSize?.height || layout.height}
      viewBox={`${layout.x} ${layout.y} ${layout.width} ${layout.height}`}
      fontFamily="Arial, sans-serif"
      role="img"
      aria-label={clean.title}
    >
      <title>{clean.title}</title>
      <desc>UML-діаграма, створена в Modelynx.</desc>
      <rect
        x={layout.x}
        y={layout.y}
        width={layout.width}
        height={layout.height}
        fill="#ffffff"
      />
      {nodes.map((node) => {
        const d = associationClassLink(node, nodes, connections);
        return d ? (
          <path
            key={`association-class-${node.id}`}
            d={d}
            fill="none"
            stroke="#475569"
            strokeDasharray="7 5"
          />
        ) : null;
      })}
      {clean.type !== 'SEQUENCE' && connectionShapes}
      {[...nodes]
        .sort((a, b) => Number(frameTypes.includes(b.type)) - Number(frameTypes.includes(a.type)))
        .map((node) => {
          const sequence = clean.type === 'SEQUENCE';
          const sequenceBottom = sequence
            ? Math.max(
                0,
                ...connections
                  .filter(
                    (connection) =>
                      ['message', 'return'].includes(connection.type) &&
                      [connection.fromId, connection.toId].includes(node.id),
                  )
                  .map(
                    (connection) =>
                      connectionGeometry(
                        byId.get(connection.fromId),
                        byId.get(connection.toId),
                        connection.type,
                        connection.step,
                        messageBase,
                        connection.messageKind,
                        connection.routing,
                      ).sequenceY -
                      node.y +
                      20,
                  ),
              )
            : 0;
          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
            >
              <NodeShape
                node={node}
                selected={false}
                sequence={sequence}
                sequenceBottom={sequenceBottom}
                sequenceBase={messageBase}
                endpointStep={endpointStep(node, connections)}
                destructionAt={lifetimeEndStep(node, nodes, connections)}
                paper
              />
            </g>
          );
        })}
      {clean.type === 'SEQUENCE' && connectionShapes}
    </svg>,
  );
  return { text: `<?xml version="1.0" encoding="UTF-8"?>\n${markup}`, layout };
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

async function rasterize(text, size) {
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml;charset=utf-8' }));
  const image = new Image();
  let timer;
  try {
    await new Promise((resolve, reject) => {
      timer = setTimeout(
        () => reject(new Error('Не вдалося підготувати PNG вчасно. Спробуйте експорт SVG.')),
        15000,
      );
      image.onload = resolve;
      image.onerror = () =>
        reject(new Error('Не вдалося перетворити діаграму на PNG. Спробуйте експорт SVG.'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context)
      throw new Error('Браузер не підтримує створення PNG. Скористайтеся експортом SVG.');
    try {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, size.width, size.height);
      context.drawImage(image, 0, 0, size.width, size.height);
      return await new Promise((resolve, reject) =>
        canvas.toBlob(
          (blob) =>
            blob
              ? resolve(blob)
              : reject(new Error('PNG завеликий для цього браузера. Скористайтеся SVG.')),
          'image/png',
        ),
      );
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    clearTimeout(timer);
    image.onload = null;
    image.onerror = null;
    URL.revokeObjectURL(url);
  }
}

export async function saveDiagramImage(document, format) {
  const filename = diagramImageName(document.title, format);
  if (document.data.nodes.length === 0)
    throw new Error('Додайте хоча б один елемент, щоб експортувати зображення.');
  if (format === 'svg') {
    const result = diagramSvg(document);
    download(new Blob([result.text], { type: 'image/svg+xml;charset=utf-8' }), filename);
    return 'SVG передано браузеру для завантаження.';
  }
  const clean = prepare(document);
  const size = pngDimensions(imageLayout(clean.data.nodes, clean.data.connections, clean.type));
  await window.document.fonts?.ready;
  const result = diagramSvg(clean, size);
  const blob = await rasterize(result.text, size);
  download(blob, filename);
  return `PNG (${size.width} × ${size.height}) передано браузеру для завантаження.${size.reduced ? ' Велике зображення автоматично зменшено.' : ''}`;
}
