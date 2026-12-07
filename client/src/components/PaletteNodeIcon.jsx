import { memo } from 'react';
import { NodeShape } from './NodeShape';
import { nodeDefinitions, nodeLayout } from '../utils/diagramNodes';
import { classifierTypes, frameTypes } from '../../../shared/umlElements.js';

export const PaletteNodeIcon = memo(function PaletteNodeIcon({ type }) {
  const definition = nodeDefinitions[type];
  if (!definition) return null;
  const node = {
    ...definition,
    id: `palette-${type}`,
    type,
    x: 0,
    y: 0,
    title: '',
    attributes: [],
    methods: [],
    stroke: '#d5b0f0',
    fill: '#24162f',
    fontSize: 12,
  };
  if (classifierTypes.includes(type)) {
    node.width = 150;
    node.height = 120;
  }
  if (frameTypes.includes(type)) {
    node.width = 260;
    node.height = 190;
  }
  if (type === 'partition') {
    node.width = 105;
    node.height = 180;
  }
  if (type === 'lifeline') {
    node.width = 110;
    node.height = 180;
  }
  if (type === 'combinedFragment') {
    node.fragmentOperator = 'alt';
    node.guards = ['', ''];
  }
  if (type === 'constraint') {
    node.title = '…';
    node.width = 80;
    node.height = 50;
    node.fontSize = 20;
  }
  if (['fork', 'join'].includes(type)) {
    node.width = 120;
    node.fill = '#c4b5fd';
  }

  const layout = nodeLayout(node);
  let viewBox = `-5 -5 ${layout.width + 10} ${layout.height + 10}`;
  if (type === 'actor') viewBox = `${layout.width / 2 - 34} 0 68 110`;
  if (['start', 'end', 'flowFinal'].includes(type)) viewBox = `${layout.width / 2 - 25} 0 50 48`;
  if (type === 'pin') viewBox = `${layout.width / 2 - 14} 2 28 28`;
  if (['messageEnd', 'destruction', 'gate'].includes(type))
    viewBox = `${layout.width / 2 - 16} 7 32 34`;
  if (type === 'acceptTime') viewBox = `${layout.width / 2 - 25} 0 50 53`;
  if (['fork', 'join'].includes(type)) viewBox = '-5 -5 130 58';
  if (type === 'constraint') viewBox = '0 4 80 35';
  if (type === 'associationClass') viewBox = '-5 -5 160 195';

  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      className="editor-node-miniature"
      data-node-type={type}
    >
      {type === 'fork' && (
        <path
          d="M60 0 V16 M30 28 V48 M90 28 V48"
          fill="none"
          stroke={node.stroke}
        />
      )}
      {type === 'join' && (
        <path
          d="M30 0 V16 M90 0 V16 M60 28 V48"
          fill="none"
          stroke={node.stroke}
        />
      )}
      <NodeShape
        node={node}
        selected={false}
      />
      {type === 'associationClass' && (
        <>
          <path
            d="M75 120 V180"
            stroke={node.stroke}
            strokeDasharray="6 5"
          />
          <path
            d="M15 180 H135"
            stroke={node.stroke}
          />
        </>
      )}
    </svg>
  );
});
