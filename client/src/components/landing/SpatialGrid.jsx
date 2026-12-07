import { useId } from 'react';

const project = (x, y) => {
  const u = (x - 720) / 720,
    v = (y - 450) / 450;
  return [720 + u * 765 * (0.79 + 0.21 * v * v), 450 + v * 466 * (0.76 + 0.24 * u * u)];
};
const line = (points) =>
  points
    .map(
      ([x, y], i) =>
        `${i ? 'L' : 'M'}${project(x, y)
          .map((v) => v.toFixed(1))
          .join(' ')}`,
    )
    .join(' ');
const curve = (x1, y1, x2, y2) =>
  line(
    Array.from({ length: 33 }, (_, i) => [x1 + ((x2 - x1) * i) / 32, y1 + ((y2 - y1) * i) / 32]),
  );
const outline = (x, y, w, h) =>
  [
    curve(x, y, x + w, y),
    curve(x + w, y, x + w, y + h),
    curve(x + w, y + h, x, y + h),
    curve(x, y + h, x, y),
  ].join(' ');
const ProjectedText = ({ x, y, width, size = 11, children }) => {
  const id = `projected-text-${useId().replaceAll(':', '')}`;
  return (
    <>
      <defs>
        <path
          id={id}
          d={curve(x, y, x + width, y)}
        />
      </defs>
      <text
        fill="currentColor"
        stroke="none"
        fontSize={size}
      >
        <textPath href={`#${id}`}>{children}</textPath>
      </text>
    </>
  );
};
const ProjectedClass = ({ x, y, name, field, method, width = 172 }) => {
  const text = (content, offset, size = 10) => (
    <ProjectedText
      x={x + 14}
      y={y + offset}
      width={width - 28}
      size={size}
    >
      {content}
    </ProjectedText>
  );
  return (
    <g>
      <path
        d={outline(x, y, width, 110)}
        fill="#0b0911"
        fillOpacity=".7"
      />
      <path d={curve(x, y + 34, x + width, y + 34)} />
      {text(name, 23, 12)}
      {text(field, 58)}
      {text(method, 85)}
    </g>
  );
};
export const SpatialGrid = ({ quiet = false }) => (
  <svg
    className={`spatial-grid ${quiet ? 'spatial-grid--quiet' : ''}`}
    viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={quiet ? 'grid-fade-quiet' : 'grid-fade'}>
        <stop
          offset="0"
          stopColor="white"
          stopOpacity=".18"
        />
        <stop
          offset=".55"
          stopColor="white"
          stopOpacity=".65"
        />
        <stop
          offset="1"
          stopColor="white"
          stopOpacity=".07"
        />
      </radialGradient>
      <mask id={quiet ? 'grid-mask-quiet' : 'grid-mask'}>
        <rect
          width="1440"
          height="900"
          fill={`url(#${quiet ? 'grid-fade-quiet' : 'grid-fade'})`}
        />
      </mask>
    </defs>
    <g
      className="spatial-grid-lines"
      mask={`url(#${quiet ? 'grid-mask-quiet' : 'grid-mask'})`}
      fill="none"
      stroke="currentColor"
      strokeWidth=".7"
    >
      {Array.from({ length: 49 }, (_, i) => (
        <path
          key={`v${i}`}
          d={curve(i * 30, 0, i * 30, 900)}
        />
      ))}
      {Array.from({ length: 31 }, (_, i) => (
        <path
          key={`h${i}`}
          d={curve(0, i * 30, 1440, i * 30)}
        />
      ))}
    </g>
    {!quiet && (
      <g
        className="projected-diagrams"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        fontFamily="monospace"
      >
        <g className="spatial-float spatial-float--one">
          <ProjectedClass
            x={180}
            y={160}
            name="«class» Простір"
            field="− назва: String"
            method="+ створити()"
          />
          <ProjectedClass
            x={440}
            y={135}
            name="«class» Діаграма"
            field="− тип: ТипДіаграми"
            method="+ додати()"
          />
          <path
            d={line([
              [352, 215],
              [393, 215],
              [393, 190],
              [440, 190],
            ])}
          />
          <path
            d={line([
              [430, 184],
              [440, 190],
              [430, 196],
            ])}
          />
        </g>
        <g className="spatial-float spatial-float--two">
          <ProjectedClass
            x={1050}
            y={560}
            name="«interface» Елемент"
            field="− id: UUID"
            method="+ відобразити()"
            width={190}
          />
          <ProjectedClass
            x={800}
            y={685}
            name="«class» Вузол"
            field="− позиція: Точка"
            method="+ з’єднати(вузол)"
          />
          <path
            d={line([
              [886, 685],
              [886, 615],
              [1050, 615],
            ])}
            strokeDasharray="5 5"
          />
          <path
            d={line([
              [1039, 608],
              [1050, 615],
              [1039, 622],
            ])}
          />
        </g>
        <g className="spatial-float spatial-float--three">
          <path d={outline(1100, 160, 135, 37)} />
          <path d={outline(1270, 160, 120, 37)} />
          <path
            d={curve(1167, 197, 1167, 360)}
            strokeDasharray="5 5"
          />
          <path
            d={curve(1330, 197, 1330, 360)}
            strokeDasharray="5 5"
          />
          <path d={curve(1167, 248, 1330, 248)} />
          <path
            d={line([
              [1319, 242],
              [1330, 248],
              [1319, 254],
            ])}
          />
          <path
            d={curve(1330, 318, 1167, 318)}
            strokeDasharray="5 5"
          />
          <ProjectedText
            x={1123}
            y={185}
            width={100}
          >
            Клієнт
          </ProjectedText>
          <ProjectedText
            x={1290}
            y={185}
            width={90}
          >
            Сервер
          </ProjectedText>
        </g>
        <g className="spatial-float spatial-float--four">
          <path d={outline(80, 595, 135, 57)} />
          <path d={outline(275, 710, 145, 57)} />
          <path
            d={line([
              [147, 652],
              [147, 738],
              [275, 738],
            ])}
          />
          <ProjectedText
            x={106}
            y={628}
            width={105}
            size={12}
          >
            Ваша ідея
          </ProjectedText>
          <ProjectedText
            x={295}
            y={743}
            width={120}
            size={12}
          >
            Усе зрозуміло.
          </ProjectedText>
        </g>
      </g>
    )}
  </svg>
);
