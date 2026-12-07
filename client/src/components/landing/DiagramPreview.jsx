import { useId } from 'react';

export const DiagramPreview = ({ type = 'class', className = '' }) => {
  const arrow = useId().replaceAll(':', '');
  const box = (x, y, w, h, title, lines = []) => (
    <g key={`${x}-${y}`}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={type === 'activity' ? 10 : 3}
        fill="#15101f"
        stroke="currentColor"
      />
      <text
        x={x + w / 2}
        y={y + 21}
        textAnchor="middle"
        fill="#e2d9ef"
        stroke="none"
      >
        {title}
      </text>
      {lines.length > 0 && <path d={`M${x} ${y + 32}h${w}`} />}
      {lines.map((line, i) => (
        <text
          key={line}
          x={x + 12}
          y={y + 51 + i * 17}
          fill="#a89bb9"
          stroke="none"
          fontSize="9"
        >
          {line}
        </text>
      ))}
    </g>
  );
  return (
    <svg
      viewBox="0 0 480 240"
      className={`diagram-preview ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={arrow}
          markerWidth="9"
          markerHeight="8"
          refX="8"
          refY="4"
          orient="auto"
        >
          <path
            d="M1 1L8 4L1 7"
            fill="none"
            stroke="currentColor"
          />
        </marker>
      </defs>
      <g
        fontFamily="monospace"
        fontSize="11"
      >
        {type === 'class' && (
          <>
            <path
              d="M166 82H224V66H286M166 82H224V178H286"
              markerEnd={`url(#${arrow})`}
            />
            {box(34, 40, 132, 86, 'Користувач', ['− id: UUID', '+ увійти(): void'])}
            {box(286, 24, 158, 86, 'Діаграма', ['− назва: String', '+ зберегти(): void'])}
            {box(286, 144, 158, 78, 'Простір', ['+ створити(): Діаграма'])}
            <text
              x="190"
              y="70"
              stroke="none"
              fill="#8f7ba9"
              fontSize="9"
            >
              1
            </text>
            <text
              x="270"
              y="55"
              stroke="none"
              fill="#8f7ba9"
              fontSize="9"
            >
              *
            </text>
          </>
        )}
        {type === 'usecase' && (
          <>
            <rect
              x="170"
              y="15"
              width="270"
              height="210"
              rx="5"
              strokeDasharray="4 5"
              opacity=".5"
            />
            <text
              x="305"
              y="38"
              textAnchor="middle"
              fill="#a89bb9"
              stroke="none"
              fontSize="9"
            >
              СИСТЕМА MODELYNX
            </text>
            <circle
              cx="78"
              cy="82"
              r="13"
            />
            <path d="M78 95v50m-27-33h54m-27 33l-22 33m22-33l22 33M105 110L228 77M105 110L228 140M105 110L228 196" />
            <text
              x="78"
              y="201"
              textAnchor="middle"
              fill="#d8cde6"
              stroke="none"
            >
              Проєктувальник
            </text>
            {[
              ['Створити діаграму', 75],
              ['Редагувати елементи', 135],
              ['Зберегти роботу', 195],
            ].map(([name, y]) => (
              <g key={name}>
                <ellipse
                  cx="315"
                  cy={y}
                  rx="86"
                  ry="23"
                  fill="#15101f"
                />
                <text
                  x="315"
                  y={y + 4}
                  textAnchor="middle"
                  fill="#d8cde6"
                  stroke="none"
                >
                  {name}
                </text>
              </g>
            ))}
          </>
        )}
        {type === 'activity' && (
          <>
            <circle
              cx="30"
              cy="120"
              r="8"
              fill="currentColor"
            />
            <path
              d="M38 120H65"
              markerEnd={`url(#${arrow})`}
            />
            {box(65, 94, 125, 52, 'Перевірити дані')}
            <path
              d="M190 120H232"
              markerEnd={`url(#${arrow})`}
            />
            <path
              d="M260 92l28 28-28 28-28-28Z"
              fill="#15101f"
            />
            <text
              x="260"
              y="124"
              textAnchor="middle"
              fill="#d8cde6"
              stroke="none"
            >
              ?
            </text>
            <path
              d="M288 120H330"
              markerEnd={`url(#${arrow})`}
            />
            <text
              x="307"
              y="108"
              fill="#a89bb9"
              stroke="none"
              fontSize="9"
            >
              так
            </text>
            {box(330, 94, 105, 52, 'Зберегти')}
            <path
              d="M435 120H455"
              markerEnd={`url(#${arrow})`}
            />
            <circle
              cx="467"
              cy="120"
              r="10"
            />
            <circle
              cx="467"
              cy="120"
              r="6"
              fill="currentColor"
            />
            <path
              d="M260 148v42H127v-44"
              markerEnd={`url(#${arrow})`}
            />
            <text
              x="270"
              y="173"
              fill="#a89bb9"
              stroke="none"
              fontSize="9"
            >
              ні
            </text>
          </>
        )}
        {type === 'sequence' && (
          <>
            {[
              ['Клієнт', 55],
              ['Сервер', 195],
              ['База даних', 335],
            ].map(([name, x]) => (
              <g key={name}>
                {box(x, 18, 90, 34, name)}
                <path
                  d={`M${x + 45} 52v170`}
                  strokeDasharray="4 5"
                  opacity=".55"
                />
              </g>
            ))}
            <rect
              x="231"
              y="77"
              width="18"
              height="114"
              fill="#30203f"
            />
            <rect
              x="371"
              y="110"
              width="18"
              height="48"
              fill="#30203f"
            />
            <path
              d="M100 83H230M249 117H370"
              markerEnd={`url(#${arrow})`}
            />
            <path
              d="M371 155H250M231 188H101"
              strokeDasharray="4 4"
              markerEnd={`url(#${arrow})`}
            />
            <text
              x="164"
              y="74"
              textAnchor="middle"
              stroke="none"
              fill="#a89bb9"
              fontSize="9"
            >
              створити()
            </text>
            <text
              x="308"
              y="108"
              textAnchor="middle"
              stroke="none"
              fill="#a89bb9"
              fontSize="9"
            >
              зберегти()
            </text>
            <text
              x="165"
              y="210"
              textAnchor="middle"
              stroke="none"
              fill="#675875"
              fontSize="9"
            >
              201 створено
            </text>
          </>
        )}
      </g>
    </svg>
  );
};
