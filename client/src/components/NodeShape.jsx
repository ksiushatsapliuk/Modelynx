import { classifierTypes, additionalNodes, frameTypes } from '../../../shared/umlElements.js';
import { UmlExtraShape } from './UmlExtraShape';
import { activationRects, activationBottom } from '../../../shared/diagramActivation.js';
import { memo } from 'react';
import { nodeLayout, wrapNodeText } from '../utils/diagramNodes';

export const NodeShape = memo(function NodeShape({
  node,
  selected,
  sequence = false,
  sequenceBottom = 0,
  sequenceBase = 0,
  endpointStep = 1,
  destructionAt,
  paper = false,
}) {
  const layout = nodeLayout(node);
  const { width: w, fontSize, lineHeight, title, headerHeight, attributesHeight } = layout;
  const naturalHeight = Math.max(
    layout.height,
    sequenceBottom,
    sequence ? activationBottom(node, sequenceBase) : 0,
    sequence && node.type === 'actor' ? 280 : 0,
  );
  const h =
    sequence && destructionAt !== undefined
      ? sequenceBase + destructionAt * 40 - node.y
      : naturalHeight;
  const fill = node.fill || '#1e293b';
  const stroke = selected ? '#c084fc' : node.stroke || '#64748b';
  const rgb = fill.match(/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  const light =
    rgb &&
    parseInt(rgb[1], 16) * 0.299 + parseInt(rgb[2], 16) * 0.587 + parseInt(rgb[3], 16) * 0.114 >
      150;
  const externalText = [
    'actor',
    'start',
    'end',
    'flowFinal',
    'pin',
    'acceptTime',
    'fork',
    'join',
    'constraint',
    'messageEnd',
    'destruction',
    'gate',
  ].includes(node.type);
  const textColor =
    (light && !externalText) || (paper && (externalText || frameTypes.includes(node.type)))
      ? '#0f172a'
      : '#e2e8f0';
  const shape = { fill, stroke, strokeWidth: selected ? 2 : 1.5 };
  const textLines = (lines, x, y, centered = false, fontStyle) =>
    lines.map((line, index) => (
      <text
        key={index}
        x={x}
        y={y + index * lineHeight}
        textAnchor={centered ? 'middle' : 'start'}
        fill={textColor}
        fontSize={fontSize}
        fontFamily="monospace"
        fontStyle={fontStyle}
      >
        {line}
      </text>
    ));

  const activationShapes =
    sequence && ['lifeline', 'actor'].includes(node.type) ? (
      <g
        data-activation-bars="true"
        pointerEvents="none"
      >
        {activationRects(node, sequenceBase)
          .map((rect) => {
            const y = node._created ? Math.max(headerHeight, rect.y) : rect.y;
            return { ...rect, y, height: Math.max(0, rect.height - (y - rect.y)) };
          })
          .filter((rect) => rect.y < h && rect.height > 0)
          .map((rect, index) => (
            <rect
              key={index}
              {...rect}
              height={Math.min(rect.height, h - rect.y)}
              fill={paper ? '#ffffff' : '#c4b5fd'}
              stroke={stroke}
              strokeWidth={1.5}
            />
          ))}
      </g>
    ) : null;

  if (['messageEnd', 'destruction', 'gate'].includes(node.type)) {
    const y = sequence ? sequenceBase + endpointStep * 40 - node.y : 24;
    return (
      <>
        <rect
          x={w / 2 - 14}
          y={y - 14}
          width={28}
          height={28}
          fill="transparent"
        />
        {node.type === 'destruction' ? (
          <path
            d={`M${w / 2 - 10} ${y - 10} l20 20 M${w / 2 + 10} ${y - 10} l-20 20`}
            stroke={paper ? '#334155' : '#e2e8f0'}
            strokeWidth={2}
          />
        ) : node.type === 'gate' ? (
          <rect
            x={w / 2 - 5}
            y={y - 5}
            width={10}
            height={10}
            fill={paper ? '#ffffff' : '#0f172a'}
            stroke={stroke}
          />
        ) : (
          <circle
            cx={w / 2}
            cy={y}
            r={6}
            fill={paper ? '#334155' : '#e2e8f0'}
          />
        )}{' '}
        {node.title && textLines(title, w / 2, y + 30, true)}
      </>
    );
  }
  if (Object.hasOwn(additionalNodes, node.type) && !classifierTypes.includes(node.type))
    return (
      <UmlExtraShape
        {...{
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
        }}
      />
    );

  if (node.type === 'note')
    return (
      <>
        <path
          d={`M0 0 H${w - 16} L${w} 16 V${h} H0 Z`}
          {...shape}
        />
        <path
          d={`M${w - 16} 0 V16 H${w}`}
          fill="none"
          stroke={stroke}
        />
        {textLines(title, 10, lineHeight + 10)}
      </>
    );
  if (node.type === 'systemBoundary')
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="none"
          stroke={stroke}
          strokeWidth={selected ? 2.5 : 1.5}
          pointerEvents="stroke"
        />
        <rect
          width={w}
          height={headerHeight}
          fill={fill}
          fillOpacity={0.25}
        />
        <path
          d={`M0 ${headerHeight} H${w}`}
          stroke={stroke}
        />
        {title.map((line, index) => (
          <text
            key={index}
            x={12}
            y={lineHeight + index * lineHeight + 3}
            fill={paper ? '#0f172a' : '#e2e8f0'}
            fontSize={fontSize}
            fontFamily="monospace"
          >
            {line}
          </text>
        ))}
      </>
    );

  if (classifierTypes.includes(node.type))
    return (
      <>
        <rect
          width={w}
          height={h}
          rx={4}
          {...shape}
        />
        {textLines([`«${node.type}»`], w / 2, lineHeight, true)}
        {textLines(
          title,
          w / 2,
          lineHeight * 2,
          true,
          node.type === 'class' && node.isAbstract ? 'italic' : undefined,
        )}
        {node.type === 'class' &&
          node.isAbstract &&
          textLines(['{abstract}'], w / 2, (title.length + 2) * lineHeight, true)}
        <path
          d={`M0 ${headerHeight} H${w}${node.type === 'enumeration' ? '' : ` M0 ${headerHeight + attributesHeight} H${w}`}`}
          stroke={stroke}
        />
        {textLines(layout.attributes, 10, headerHeight + lineHeight + 4)}
        {node.type !== 'enumeration' &&
          textLines(layout.methods, 10, headerHeight + attributesHeight + lineHeight + 4)}
      </>
    );
  if (node.type === 'actor')
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="transparent"
        />
        <circle
          cx={w / 2}
          cy={18}
          r={14}
          {...shape}
        />
        <path
          d={`M${w / 2} 32 V72 M${w / 2 - 28} 49 H${w / 2 + 28} M${w / 2} 72 L${w / 2 - 25} 103 M${w / 2} 72 L${w / 2 + 25} 103`}
          stroke={stroke}
          strokeWidth={2}
          fill="none"
        />
        {textLines(title, w / 2, 120, true)}
        {sequence && (
          <path
            d={`M${w / 2} ${110 + title.length * lineHeight + 10} V${h}`}
            stroke={stroke}
            strokeDasharray="7 5"
            strokeWidth={2}
          />
        )}
        {activationShapes}
      </>
    );
  if (node.type === 'lifeline')
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="transparent"
        />
        <rect
          width={w}
          height={headerHeight}
          rx={3}
          {...shape}
        />
        {textLines(title, w / 2, lineHeight + 3, true)}
        <path
          d={`M${w / 2} ${headerHeight} V${h}`}
          stroke={stroke}
          strokeDasharray="7 5"
          strokeWidth={2}
        />
        {activationShapes}
      </>
    );
  if (node.type === 'start' || node.type === 'end')
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="transparent"
        />
        {node.type === 'end' && (
          <circle
            cx={w / 2}
            cy={24}
            r={20}
            fill="none"
            stroke={stroke}
            strokeWidth={2}
          />
        )}
        <circle
          cx={w / 2}
          cy={24}
          r={14}
          fill={node.stroke || (paper ? '#64748b' : '#e2e8f0')}
          stroke={stroke}
          strokeWidth={2}
        />
        {textLines(title, w / 2, 60, true)}
      </>
    );
  if (['fork', 'join'].includes(node.type)) {
    const captionWidth = Math.min(
      w,
      Math.max(...title.map((line) => line.length * fontSize * 0.65)) + 16,
    );
    return (
      <>
        <rect
          width={w}
          height={h}
          fill="transparent"
        />
        <rect
          y={16}
          width={w}
          height={12}
          rx={2}
          fill={node.fill || (paper ? '#334155' : '#c4b5fd')}
          stroke={stroke}
          strokeWidth={selected ? 2 : 1.5}
        />
        {node.title.trim() && (
          <>
            <rect
              x={(w - captionWidth) / 2}
              y={38}
              width={captionWidth}
              height={title.length * lineHeight + 12}
              rx={3}
              fill={paper ? '#ffffff' : '#0e0a15'}
            />
            {textLines(title, w / 2, 54, true)}
          </>
        )}
      </>
    );
  }
  if (node.type === 'usecase' && node.extensionPoints?.some(Boolean))
    return (
      <>
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={w / 2}
          ry={h / 2}
          {...shape}
        />
        {textLines(title, w / 2, 40, true)}
        <path
          d={`M${w * 0.08} ${40 + title.length * lineHeight} H${w * 0.92}`}
          stroke={stroke}
        />
        {textLines(
          [
            'extension points',
            ...node.extensionPoints
              .filter(Boolean)
              .flatMap((point) => wrapNodeText(point, w * 0.7, fontSize)),
          ],
          w / 2,
          62 + title.length * lineHeight,
          true,
        )}
      </>
    );
  return (
    <>
      {node.type === 'usecase' ? (
        <ellipse
          cx={w / 2}
          cy={h / 2}
          rx={w / 2}
          ry={h / 2}
          {...shape}
        />
      ) : ['decision', 'merge'].includes(node.type) ? (
        <polygon
          points={`${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}`}
          {...shape}
        />
      ) : (
        <rect
          width={w}
          height={h}
          rx={14}
          {...shape}
        />
      )}
      {textLines(title, w / 2, h / 2 - ((title.length - 1) * lineHeight) / 2 + fontSize / 3, true)}
    </>
  );
});
