import { selectedNodeIds } from '../utils/diagramGroups';
import { lifetimeEndStep } from '../../../shared/sequenceLifecycle.js';
import {
  endpointStep,
  associationClassLink,
  sequenceDisplayNodes,
} from '../utils/diagramUmlGeometry';
import { frameTypes } from '../../../shared/umlElements.js';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDiagram } from '../context/DiagramContext';
import { createDiagramNode, nodeDefinitions } from '../utils/diagramNodes';
import { keyboardMove } from '../utils/diagramKeyboard';
import { NodeShape } from './NodeShape';
import { ConnectionShape } from './ConnectionShape';
import { connectionGeometry } from '../utils/diagramConnections';
import { sequenceHeaderBottom } from '../utils/diagramSequence';
import {
  MIN_ZOOM,
  MAX_ZOOM,
  clampZoom,
  clientToDiagramPoint,
  zoomScroll,
  diagramBounds,
  diagramWorld,
  extendWorld,
  centeredFitDiagram,
} from '../utils/diagramViewport';

export const DiagramCanvas = forwardRef(function DiagramCanvas(_props, ref) {
  const { state, dispatch } = useDiagram();
  const svgRef = useRef(null);
  const viewportRef = useRef(null);
  const zoomRef = useRef(1);
  const pendingScroll = useRef(null);
  const panRef = useRef(null);
  const draggingRef = useRef(null);
  const suppressClick = useRef(false);
  const keyboardMoving = useRef(false);
  const [zoom, setZoom] = useState(1);
  const [handTool, setHandTool] = useState(false);
  const [panning, setPanning] = useState(false);
  const messageBase = useMemo(
    () =>
      state.diagramType === 'SEQUENCE'
        ? sequenceHeaderBottom(state.nodes, state.connections)
        : undefined,
    [state.nodes, state.connections, state.diagramType],
  );
  const displayNodes = useMemo(
    () => sequenceDisplayNodes(state.nodes, state.diagramType, state.connections),
    [state.nodes, state.connections, state.diagramType],
  );
  const nodesById = useMemo(
    () => new Map(displayNodes.map((node) => [node.id, node])),
    [displayNodes],
  );
  const paintNodes = useMemo(
    () =>
      [...displayNodes].sort(
        (a, b) => Number(frameTypes.includes(b.type)) - Number(frameTypes.includes(a.type)),
      ),
    [displayNodes],
  );
  const selectionIds = useMemo(
    () =>
      selectedNodeIds({
        selectedElement: state.selectedElement,
        selectedNodeIds: state.selectedNodeIds,
      }),
    [state.selectedElement, state.selectedNodeIds],
  );
  const bounds = useMemo(
    () => diagramBounds(state.nodes, state.connections, state.diagramType),
    [state.nodes, state.connections, state.diagramType],
  );
  const selectConnection = useCallback(
    (id) => {
      dispatch({ type: 'SET_CONNECTION_TYPE', payload: null });
      dispatch({ type: 'SELECT_ELEMENT', payload: { id, type: 'connection' } });
    },
    [dispatch],
  );
  const [previousWorld, setWorld] = useState(() => diagramWorld(null));
  const world = extendWorld(previousWorld, diagramWorld(bounds));
  if (
    world.x !== previousWorld.x ||
    world.y !== previousWorld.y ||
    world.width !== previousWorld.width ||
    world.height !== previousWorld.height
  ) {
    setWorld(world);
  }
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const applyView = useCallback((value, position) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const next = clampZoom(value);
    const previous = zoomRef.current;
    const scroll =
      position ||
      zoomScroll(
        viewport.scrollLeft,
        viewport.scrollTop,
        previous,
        next,
        viewport.clientWidth / 2,
        viewport.clientHeight / 2,
      );
    if (next === previous) {
      viewport.scrollTo(scroll.left, scroll.top);
      return;
    }
    pendingScroll.current = scroll;
    zoomRef.current = next;
    setZoom(next);
  }, []);

  useLayoutEffect(() => {
    if (pendingScroll.current && viewportRef.current) {
      viewportRef.current.scrollTo(pendingScroll.current.left, pendingScroll.current.top);
      pendingScroll.current = null;
    }
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    const onWheel = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      if (panRef.current || draggingRef.current) return;
      const rect = viewport.getBoundingClientRect();
      const previous = zoomRef.current;
      const next = clampZoom(previous * Math.exp(-event.deltaY * 0.002));
      applyView(
        next,
        zoomScroll(
          viewport.scrollLeft,
          viewport.scrollTop,
          previous,
          next,
          event.clientX - rect.left,
          event.clientY - rect.top,
        ),
      );
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
  }, [applyView]);

  const { x: worldX, y: worldY, width: worldWidth, height: worldHeight } = world;
  const diagramPoint = useCallback(
    (event) =>
      clientToDiagramPoint(event.clientX, event.clientY, svgRef.current.getBoundingClientRect(), {
        x: worldX,
        y: worldY,
        width: worldWidth,
        height: worldHeight,
      }),
    [worldX, worldY, worldWidth, worldHeight],
  );

  useImperativeHandle(
    ref,
    () => ({
      addNode(type) {
        const viewport = viewportRef.current;
        if (!viewport || !svgRef.current) return;
        const rect = viewport.getBoundingClientRect();
        const point = clientToDiagramPoint(
          rect.left + viewport.clientWidth / 2,
          rect.top + viewport.clientHeight / 2,
          svgRef.current.getBoundingClientRect(),
          world,
        );
        const node = createDiagramNode(type, point.x, point.y);
        if (!node) return;
        node.x = Math.max(0, point.x - node.width / 2);
        node.y = Math.max(0, point.y - node.height / 2);
        dispatch({ type: 'END_CHANGE' });
        dispatch({ type: 'ADD_NODE', payload: node });
        svgRef.current.focus({ preventScroll: true });
      },
    }),
    [dispatch, world],
  );

  const handleDrop = (e) => {
    e.preventDefault();
    const nodeType = e.dataTransfer.getData('nodeType');
    if (!nodeType) return;

    const { x, y } = diagramPoint(e);

    const newNode = createDiagramNode(nodeType, x, y);
    if (!newNode) return;

    dispatch({ type: 'ADD_NODE', payload: newNode });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleNodeMouseDown = useCallback(
    (e, node) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      svgRef.current.focus({ preventScroll: true });
      dispatch({ type: 'END_CHANGE' });
      if (state.connectionType) {
        dispatch({
          type: 'CONNECT_NODE',
          payload: { nodeId: node.id, connectionId: 'connection_' + crypto.randomUUID() },
        });
        return;
      }
      if (e.shiftKey || e.ctrlKey || e.metaKey) {
        dispatch({ type: 'TOGGLE_NODE_SELECTION', payload: node.id });
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      dispatch({ type: 'BEGIN_CHANGE' });
      if (!selectionIds.includes(node.id))
        dispatch({ type: 'SELECT_ELEMENT', payload: { id: node.id, type: 'node' } });
      setDraggingNode(node.id);
      draggingRef.current = node.id;
      const point = diagramPoint(e);
      setDragOffset({
        x: point.x - node.x,
        y: point.y - node.y,
      });
    },
    [dispatch, state.connectionType, selectionIds, diagramPoint],
  );

  const handleMouseMove = (e) => {
    if (panRef.current) {
      const pan = panRef.current;
      viewportRef.current.scrollTo(pan.left - (e.clientX - pan.x), pan.top - (e.clientY - pan.y));
      return;
    }
    if (!draggingNode) return;
    const point = diagramPoint(e);
    const x = point.x - dragOffset.x;
    const y = point.y - dragOffset.y;

    dispatch({
      type: 'UPDATE_NODE_POS',
      payload: { id: draggingNode, x: Math.max(0, x), y: Math.max(0, y) },
    });
  };

  const handleMouseUp = () => {
    if (panRef.current) {
      panRef.current = null;
      setPanning(false);
    }
    if (draggingNode) dispatch({ type: 'END_CHANGE' });
    setDraggingNode(null);
    draggingRef.current = null;
  };

  const finishKeyboardMove = useCallback(() => {
    if (!keyboardMoving.current) return;
    keyboardMoving.current = false;
    dispatch({ type: 'END_CHANGE' });
  }, [dispatch]);

  const nodeGroups = useMemo(
    () =>
      paintNodes.map((node) => {
        const isSelected = selectionIds.includes(node.id) || state.connectionFrom === node.id;
        const sequenceBottom =
          state.diagramType === 'SEQUENCE'
            ? Math.max(
                0,
                ...state.connections
                  .filter(
                    (connection) =>
                      ['message', 'return'].includes(connection.type) &&
                      [connection.fromId, connection.toId].includes(node.id),
                  )
                  .map((connection) => {
                    const from = nodesById.get(connection.fromId);
                    const to = nodesById.get(connection.toId);
                    return from && to
                      ? connectionGeometry(
                          from,
                          to,
                          connection.type,
                          connection.step,
                          messageBase,
                          connection.messageKind,
                          connection.routing,
                        ).sequenceY -
                          node.y +
                          20
                      : 0;
                  }),
              )
            : 0;
        return (
          <g
            key={node.id}
            data-node-id={node.id}
            role="button"
            tabIndex={0}
            aria-label={`${nodeDefinitions[node.type]?.label}: ${node.title || 'Без назви'}`}
            aria-describedby="canvas-keyboard-hint"
            aria-pressed={selectionIds.includes(node.id)}
            transform={`translate(${node.x}, ${node.y})`}
            onKeyDown={(event) => {
              if (
                !['Enter', ' '].includes(event.key) ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.isComposing
              )
                return;
              event.preventDefault();
              event.stopPropagation();
              if (event.repeat || handTool || draggingRef.current || panRef.current) return;
              finishKeyboardMove();
              dispatch({ type: 'END_CHANGE' });
              if (state.connectionType)
                dispatch({
                  type: 'CONNECT_NODE',
                  payload: { nodeId: node.id, connectionId: 'connection_' + crypto.randomUUID() },
                });
              else if (event.shiftKey)
                dispatch({ type: 'TOGGLE_NODE_SELECTION', payload: node.id });
              else dispatch({ type: 'SELECT_ELEMENT', payload: { id: node.id, type: 'node' } });
            }}
            onPointerDown={(e) => handleNodeMouseDown(e, node)}
            onClick={(e) => e.stopPropagation()}
            style={{ touchAction: 'none' }}
            className={`editor-focusable-node ${state.connectionType ? 'cursor-crosshair' : 'cursor-move'}`}
          >
            <NodeShape
              node={node}
              selected={isSelected}
              sequence={state.diagramType === 'SEQUENCE'}
              sequenceBottom={sequenceBottom}
              sequenceBase={messageBase}
              endpointStep={
                state.diagramType === 'SEQUENCE' ? endpointStep(node, state.connections) : 1
              }
              destructionAt={
                state.diagramType === 'SEQUENCE'
                  ? lifetimeEndStep(node, state.nodes, state.connections)
                  : undefined
              }
            />
          </g>
        );
      }),
    [
      paintNodes,
      state.diagramType,
      state.nodes,
      state.connections,
      selectionIds,
      state.connectionFrom,
      state.connectionType,
      nodesById,
      messageBase,
      handTool,
      finishKeyboardMove,
      handleNodeMouseDown,
      dispatch,
    ],
  );
  const connectionShapes = useMemo(
    () =>
      state.connections.map((connection) => {
        const from = nodesById.get(connection.fromId),
          to = nodesById.get(connection.toId);
        return from && to ? (
          <ConnectionShape
            key={connection.id}
            connection={connection}
            sequenceBase={messageBase}
            from={from}
            to={to}
            selected={state.selectedElement?.id === connection.id}
            onSelect={selectConnection}
          />
        ) : null;
      }),
    [state.connections, nodesById, messageBase, state.selectedElement?.id, selectConnection],
  );
  return (
    <section
      aria-label="Область редактора"
      className="editor-canvas"
    >
      <div
        role="toolbar"
        aria-label="Масштаб і навігація"
        className="editor-viewport-tools"
      >
        <button
          type="button"
          aria-label="Зменшити масштаб"
          onClick={() => applyView(zoomRef.current - 0.1)}
          disabled={zoom <= MIN_ZOOM || panning || Boolean(draggingNode)}
          className="rounded border border-slate-700 px-3 py-1 disabled:opacity-30"
        >
          −
        </button>
        <button
          type="button"
          aria-label="Повернути масштаб 100%"
          title="Повернути масштаб 100%"
          onClick={() => applyView(1)}
          disabled={panning || Boolean(draggingNode)}
          className="min-w-14 rounded px-2 py-1"
        >
          <span
            role="status"
            aria-label="Поточний масштаб"
          >
            {Math.round(zoom * 100)}%
          </span>
        </button>
        <button
          type="button"
          aria-label="Збільшити масштаб"
          onClick={() => applyView(zoomRef.current + 0.1)}
          disabled={zoom >= MAX_ZOOM || panning || Boolean(draggingNode)}
          className="rounded border border-slate-700 px-3 py-1 disabled:opacity-30"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => {
            const viewport = viewportRef.current;
            const { world: fitWorld, ...view } = centeredFitDiagram(
              bounds,
              world,
              viewport.clientWidth,
              viewport.clientHeight,
            );
            pendingScroll.current = view;
            setWorld(fitWorld);
            applyView(view.zoom, view);
          }}
          disabled={panning || Boolean(draggingNode)}
          className="rounded border border-slate-700 px-2 py-1"
        >
          Умістити
        </button>
        <button
          type="button"
          aria-pressed={handTool}
          onClick={() => setHandTool(!handTool)}
          className={`rounded border px-2 py-1 ${handTool ? 'border-purple-400 text-purple-300' : 'border-slate-700'}`}
        >
          Рука
        </button>
        <span className="editor-viewport-hint">
          {handTool ? 'Перетягніть полотно' : 'Ctrl + коліщатко – масштаб'}
        </span>
      </div>
      <div
        ref={viewportRef}
        aria-label="Прокрутка полотна"
        className={`flex-1 min-h-0 overflow-auto relative overscroll-contain ${panning ? 'cursor-grabbing select-none' : handTool ? 'cursor-grab' : ''}`}
        onPointerDownCapture={(event) => {
          if (event.button !== 1 && !(handTool && event.button === 0)) return;
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.setPointerCapture(event.pointerId);
          panRef.current = {
            x: event.clientX,
            y: event.clientY,
            left: event.currentTarget.scrollLeft,
            top: event.currentTarget.scrollTop,
          };
          suppressClick.current = true;
          setPanning(true);
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onPointerMove={handleMouseMove}
        onPointerUp={handleMouseUp}
        onPointerCancel={handleMouseUp}
        onClickCapture={(event) => {
          if (suppressClick.current || handTool) {
            event.stopPropagation();
            suppressClick.current = false;
          }
        }}
        onClick={() => {
          if (!handTool) dispatch({ type: 'SELECT_ELEMENT', payload: null });
        }}
      >
        <svg
          ref={svgRef}
          tabIndex={0}
          aria-label="Полотно діаграми"
          aria-describedby="canvas-keyboard-hint"
          onBlur={finishKeyboardMove}
          onKeyUp={(event) => {
            if (event.key.startsWith('Arrow')) finishKeyboardMove();
          }}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
              event.preventDefault();
              finishKeyboardMove();
              dispatch({ type: 'SELECT_ALL_NODES' });
              return;
            }
            const move = keyboardMove(event);
            if (!move) {
              if (!['Shift', 'Control', 'Meta', 'Alt'].includes(event.key)) finishKeyboardMove();
              return;
            }
            const focusedNodeId = event.target
              .closest?.('[data-node-id]')
              ?.getAttribute('data-node-id');
            if (event.target !== event.currentTarget && !focusedNodeId) return;
            if (
              handTool ||
              draggingRef.current ||
              panRef.current ||
              state.connectionType ||
              state.selectedElement?.type !== 'node' ||
              (focusedNodeId && focusedNodeId !== state.selectedElement.id)
            )
              return;
            event.preventDefault();
            if (!keyboardMoving.current) {
              keyboardMoving.current = true;
              dispatch({ type: 'BEGIN_CHANGE' });
            }
            dispatch({ type: 'NUDGE_SELECTED_NODE', payload: move });
          }}
          width={world.width * zoom}
          height={world.height * zoom}
          viewBox={`${world.x} ${world.y} ${world.width} ${world.height}`}
          className={handTool ? 'block cursor-grab' : 'block cursor-crosshair'}
          style={{
            backgroundImage: 'radial-gradient(circle, #5e486d65 .8px, transparent .8px)',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
          }}
        >
          {state.nodes.map((node) => {
            const d = associationClassLink(node, state.nodes, state.connections);
            return d ? (
              <path
                key={`association-class-${node.id}`}
                d={d}
                fill="none"
                stroke="#94a3b8"
                strokeDasharray="7 5"
                pointerEvents="none"
              />
            ) : null;
          })}
          {state.diagramType !== 'SEQUENCE' && connectionShapes}
          {nodeGroups}
          {state.diagramType === 'SEQUENCE' && connectionShapes}
        </svg>
        <p
          id="canvas-keyboard-hint"
          className="sr-only"
        >
          Shift або Ctrl з натисканням – множинний вибір. Ctrl+A – вибрати всі фігури на полотні.
          Tab – перехід між елементами. Enter або пробіл – вибір чи завершення зв’язку. Стрілки –
          переміщення вибраного елемента на 1, Shift зі стрілками – на 10 одиниць. Ctrl+Z –
          скасувати.
        </p>
        {state.nodes.length === 0 && (
          <div
            className="editor-canvas-empty"
            aria-hidden="true"
          >
            <span>◇</span>
            <strong>Почніть із першого елемента.</strong>
            <p>
              Перетягніть його з панелі
              <br />
              або натисніть на його назву.
            </p>
          </div>
        )}
      </div>
    </section>
  );
});
