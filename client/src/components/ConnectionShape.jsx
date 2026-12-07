import { memo } from 'react';
import {
  connectionDefinitions,
  connectionGeometry,
  connectionLabelLayout,
} from '../utils/diagramConnections';
import { nodeDefinitions } from '../utils/diagramNodes';
import { multiplicityLabels, supportsMultiplicity } from '../utils/diagramMultiplicity';
import { isSequenceMessage } from '../utils/diagramSequence';

export const ConnectionShape = memo(function ConnectionShape({
  connection,
  from,
  to,
  selected,
  onSelect,
  interactive = true,
  paper = false,
  sequenceBase,
}) {
  const id =
    'edge-' + Array.from(connection.id, (char) => char.codePointAt(0).toString(16)).join('-');
  const baseDefinition =
    connectionDefinitions[connection.type] || connectionDefinitions.association;
  const definition =
    connection.type === 'message' && ['async', 'create'].includes(connection.messageKind)
      ? { ...baseDefinition, end: 'arrow' }
      : connection.toNavigable && supportsMultiplicity(connection.type)
        ? { ...baseDefinition, end: 'arrow' }
        : baseDefinition;
  const geometry = connectionGeometry(
    from,
    to,
    connection.type,
    connection.step,
    sequenceBase,
    connection.messageKind,
    connection.routing,
  );
  const color = selected ? '#c084fc' : paper ? '#475569' : '#94a3b8';
  const background = paper ? '#ffffff' : '#0f172a';
  const { lines, width: labelWidth, height: labelHeight } = connectionLabelLayout(connection);
  const events = interactive
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Зв’язок ${definition.label}${isSequenceMessage(connection) && connection.step !== undefined ? `, крок ${connection.step}` : ''}: ${from.title || nodeDefinitions[from.type]?.label} → ${to.title || nodeDefinitions[to.type]?.label}`,
        onPointerDown: (event) => event.stopPropagation(),
        onClick: (event) => {
          event.stopPropagation();
          event.currentTarget.focus({ preventScroll: true });
          onSelect(connection.id);
        },
        onKeyDown: (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(connection.id);
          }
        },
        className: 'cursor-pointer outline-none',
      }
    : {};
  return (
    <g {...events}>
      <defs>
        <marker
          id={`${id}-end`}
          viewBox="0 0 12 12"
          markerWidth="12"
          markerHeight="12"
          refX="10"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          {definition.end === 'triangle' ? (
            <path
              d="M 0 0 L 10 6 L 0 12 Z"
              fill={background}
              stroke={color}
            />
          ) : (
            <path
              d="M 1 1 L 10 6 L 1 11"
              fill={definition.end === 'filled-arrow' ? color : 'none'}
              stroke={color}
              strokeWidth="1.5"
            />
          )}
        </marker>
        <marker
          id={`${id}-start`}
          viewBox="0 0 16 12"
          markerWidth="16"
          markerHeight="12"
          refX="0"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path
            d="M 0 6 L 8 0 L 16 6 L 8 12 Z"
            fill={definition.start === 'filled-diamond' ? color : background}
            stroke={color}
          />
        </marker>
      </defs>
      {interactive && (
        <path
          d={geometry.d}
          fill="none"
          stroke="transparent"
          strokeWidth="16"
          pointerEvents="stroke"
        />
      )}
      <path
        d={geometry.d}
        fill="none"
        stroke={color}
        strokeWidth={selected ? 2.5 : 1.5}
        strokeDasharray={
          definition.dashed || connection.messageKind === 'create' ? '7 5' : undefined
        }
        markerStart={definition.start ? `url(#${id}-start)` : undefined}
        markerEnd={definition.end ? `url(#${id}-end)` : undefined}
        pointerEvents="none"
      />
      {lines.length > 0 && (
        <>
          <rect
            x={geometry.labelX - labelWidth / 2}
            y={geometry.labelY - 15}
            width={labelWidth}
            height={labelHeight}
            rx="3"
            fill={background}
            fillOpacity="0.95"
          />
          {lines.map((line, index) => (
            <text
              key={index}
              x={geometry.labelX}
              y={geometry.labelY + index * 18}
              textAnchor="middle"
              fill={color}
              fontSize="12"
            >
              {line}
            </text>
          ))}
        </>
      )}
      {multiplicityLabels(connection, geometry).map((label) => (
        <g key={label.side}>
          <rect
            x={label.x - label.width / 2}
            y={label.y - 15}
            width={label.width}
            height={20}
            rx={3}
            fill={background}
            fillOpacity="0.95"
          />
          <text
            x={label.x}
            y={label.y}
            textAnchor="middle"
            fill={color}
            fontSize={12}
          >
            {label.text}
          </text>
        </g>
      ))}
    </g>
  );
});
