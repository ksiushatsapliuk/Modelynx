import { wrapNodeText } from '../utils/diagramNodes';
import { frameTypes } from '../../../shared/umlElements.js';

export function UmlExtraShape({
  node,
  w,
  h,
  shape,
  textColor,
  stroke,
  lineHeight,
  fontSize,
  title,
  textLines,
  headerHeight,
}) {
  if (frameTypes.includes(node.type) && node.type !== 'systemBoundary') {
    const fragment = node.type === 'combinedFragment';
    const kind = fragment
      ? node.fragmentOperator || 'alt'
      : {
          interactionUse: 'ref',
          structuredActivity: '«structured»',
          expansionRegion: '«iterative»',
        }[node.type];
    const guards = node.guards?.length ? node.guards : ['умова'];
    const bar = Math.min(Math.max(headerHeight, 32), h / 2);
    return (
      <>
        <rect
          y={node.type === 'package' ? 20 : 0}
          width={w}
          height={node.type === 'package' ? h - 20 : h}
          rx={
            ['interruptibleRegion', 'expansionRegion', 'structuredActivity'].includes(node.type)
              ? 12
              : 0
          }
          fill="none"
          stroke={stroke}
          strokeWidth={shape.strokeWidth}
          strokeDasharray={
            ['interruptibleRegion', 'expansionRegion', 'structuredActivity'].includes(node.type)
              ? '7 5'
              : undefined
          }
          pointerEvents="stroke"
        />
        {node.type === 'package' ? (
          <>
            <rect
              y={0}
              width={Math.min(w, 130)}
              height={20}
              fill={shape.fill}
              stroke={stroke}
            />
            <rect
              y={20}
              width={w}
              height={bar}
              fill={shape.fill}
              fillOpacity={0.25}
            />
            {textLines(title, 12, lineHeight + 26)}
          </>
        ) : (
          <>
            {kind ? (
              <>
                <path
                  d={`M0 0 H${Math.min(w, 140)} V22 L${Math.min(w, 140) - 12} 34 H0 Z`}
                  fill={shape.fill}
                  stroke={stroke}
                />
                <text
                  x={10}
                  y={22}
                  fill={textColor}
                  fontSize={fontSize}
                >
                  {kind}
                </text>
              </>
            ) : (
              <>
                <rect
                  width={w}
                  height={bar}
                  fill={shape.fill}
                  fillOpacity={0.25}
                />
                <path
                  d={`M0 ${bar} H${w}`}
                  stroke={stroke}
                />
                {textLines(title, w / 2, lineHeight + 6, true)}
              </>
            )}
            {kind && !fragment && textLines(title, w / 2, Math.max(58, h / 2), true)}
            {fragment &&
              guards.map((guard, index) => (
                <g key={index}>
                  {index > 0 && (
                    <path
                      d={`M0 ${40 + (index * (h - 40)) / guards.length} H${w}`}
                      stroke={stroke}
                      strokeDasharray="7 5"
                    />
                  )}
                  {textLines(
                    wrapNodeText('[' + guard + ']', w - 28, fontSize),
                    14,
                    58 + (index * (h - 40)) / guards.length,
                  )}
                </g>
              ))}
            {node.type === 'expansionRegion' &&
              [0, 1, 2].map((index) => (
                <rect
                  key={index}
                  x={20 + index * 16}
                  y={h - 16}
                  width={16}
                  height={16}
                  fill={shape.fill}
                  stroke={stroke}
                />
              ))}
          </>
        )}
      </>
    );
  }
  if (node.type === 'flowFinal')
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="transparent"
        />
        <circle
          cx={w / 2}
          cy={24}
          r={19}
          fill="none"
          stroke={stroke}
          strokeWidth={2}
        />
        <path
          d={`M${w / 2 - 11} 13 l22 22 M${w / 2 + 11} 13 l-22 22`}
          stroke={stroke}
          strokeWidth={2}
        />
        {textLines(title, w / 2, 62, true)}
      </>
    );
  if (node.type === 'constraint')
    return (
      <>
        {textLines(
          title.map(
            (line, index) =>
              (index === 0 ? '{' : '') + line + (index === title.length - 1 ? '}' : ''),
          ),
          w / 2,
          lineHeight + 8,
          true,
        )}
      </>
    );
  if (
    [
      'objectNode',
      'dataStore',
      'centralBuffer',
      'pin',
      'stateInvariant',
      'continuation',
      'constraint',
      'sendSignal',
      'acceptEvent',
      'acceptTime',
      'callBehavior',
    ].includes(node.type)
  )
    return (
      <>
        {node.type === 'pin' ? (
          <rect
            x={w / 2 - 8}
            y={8}
            width={16}
            height={16}
            {...shape}
          />
        ) : node.type === 'sendSignal' ? (
          <path
            d={`M0 0 H${w - 25} L${w} ${h / 2} L${w - 25} ${h} H0 Z`}
            {...shape}
          />
        ) : node.type === 'acceptEvent' ? (
          <path
            d={`M0 0 H${w} V${h} H0 L25 ${h / 2} Z`}
            {...shape}
          />
        ) : node.type === 'acceptTime' ? (
          <path
            d={`M${w / 2 - 20} 5 H${w / 2 + 20} L${w / 2 - 20} 48 H${w / 2 + 20} Z`}
            {...shape}
          />
        ) : (
          <rect
            width={w}
            height={h}
            rx={['stateInvariant', 'continuation', 'callBehavior'].includes(node.type) ? 12 : 0}
            {...shape}
          />
        )}
        {['dataStore', 'centralBuffer'].includes(node.type) &&
          textLines(
            [node.type === 'dataStore' ? '«datastore»' : '«centralBuffer»'],
            w / 2,
            lineHeight + 6,
            true,
          )}
        {textLines(
          title,
          w / 2,
          ['pin', 'acceptTime'].includes(node.type)
            ? h - 8
            : ['dataStore', 'centralBuffer'].includes(node.type)
              ? h / 2 + lineHeight
              : h / 2 - ((title.length - 1) * lineHeight) / 2 + fontSize / 3,
          true,
        )}
        {node.type === 'callBehavior' && (
          <path
            d={`M${w - 27} ${h - 18} v-12 m0 6 h14 m0-6 v12 m-7-6 v9`}
            stroke={stroke}
            fill="none"
          />
        )}
      </>
    );
  return null;
}
