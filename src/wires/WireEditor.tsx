import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { EdgeLabelRenderer, useReactFlow, useViewportStore, type Edge, type Node } from '@xyflow/react';

import type { ComponentDataType, EdgeDataType, XYPoint } from '../types.ts';
import { insertCornerPoint, setCornerPoint } from '../diagram/cornerPoints.ts';
import { applyDrag, updateWire } from '../diagram/diagramActions.ts';
import { useDiagramStore } from '../diagram/diagramStore.ts';
import { startPointerDrag } from '../utils/pointerDrag.ts';
import { applySolderJointSegmentMove } from '../utils/solderJointSegmentMove.ts';
import { useUndoRedo } from '../utils/undoRedo.tsx';
import { getSegmentOrientation, moveWireSegment, type SegmentOrientation } from '../utils/wireSegmentMove.ts';
import { snapWireSegmentAxisValue } from '../utils/wireSegmentSnap.ts';
import { snapDraggedCorner } from './cornerSnap.ts';
import type { WireGeometry, WireSegment } from './wireGeometry.ts';

const SEGMENT_DRAG_THRESHOLD = 4;
const PIN_STUB_LENGTH = 12;
const SEGMENT_DRAG_HANDLE_GAP_PX = 16;
const SEGMENT_DRAG_CENTER_GAP_PX = 20;
const SEGMENT_DRAG_MIN_PART_LENGTH_PX = 8;
const SEGMENT_DRAG_DEBUG_STORAGE_KEY = 'wledWireSegmentDragDebug';
const SEGMENT_TOUCH_DRAG_RESTART_SUPPRESS_MS = 450;

type SegmentDrag = {
  segmentIndex: number;
  orientation: SegmentOrientation;
  startClientX: number;
  startClientY: number;
  initialPoints: XYPoint[];
  initialNodes: Node[];
  initialEdges: Edge[];
  preserveStartPinStub: boolean;
  preserveEndPinStub: boolean;
  hasMoved: boolean;
  usedSolderJointMove: boolean;
};

type WireEditorProps = {
  id: string;
  data: EdgeDataType;
  geometry: WireGeometry;
  /** Where the debug overlay is shown. */
  debugPosition: XYPoint;
  /** A handle was used; the toolbar is hidden until the wire is selected again. */
  onEdit: () => void;
};

const segmentEnds = (segment: WireSegment): [XYPoint, XYPoint] => [
  { x: segment.segmentSourceX, y: segment.segmentSourceY },
  { x: segment.segmentTargetX, y: segment.segmentTargetY },
];

const storedWire = (id: string) => (
  useDiagramStore.getState().edges.find((edge) => edge.id === id) as Edge<EdgeDataType> | undefined
);

const isSolderJoint = (nodes: Node[], nodeId: string | undefined) => (
  (nodes.find((node) => node.id === nodeId)?.data as ComponentDataType | undefined)?.technicalID === 'SolderJoint'
);

/**
 * The drag handles of the selected wire: segments, segment midpoints (new corner point) and corner points.
 * Only the single selected wire renders it, and it listens to the pointer only during a drag (WR8).
 */
export function WireEditor({ id, data, geometry, debugPosition, onEdit }: WireEditorProps) {
  const reactFlowInstance = useReactFlow();
  const zoom = useViewportStore((state) => state.transform[2]);
  const { takeSnapshot } = useUndoRedo();
  const stopDragRef = useRef<(() => void) | null>(null);
  const suppressSegmentTouchDragUntilRef = useRef(0);
  const [debugMessage, setDebugMessage] = useState('');
  const debugEnabled = window.localStorage.getItem(SEGMENT_DRAG_DEBUG_STORAGE_KEY) === '1';

  const debugSegmentDrag = useCallback((message: string, details?: unknown) => {
    if (!debugEnabled) return;
    setDebugMessage(`${new Date().toLocaleTimeString()} ${message}`);
    console.debug('[wire-segment-drag]', message, details ?? '');
  }, [debugEnabled]);

  useEffect(() => () => stopDragRef.current?.(), []);

  const { segments, cornerPoints, start, end } = geometry;
  const handleWidth = Math.min(data.width + 2, 3);

  // The neighbours of a corner point do not move while it is dragged.
  const dragCorner = (event: ReactPointerEvent, index: number, previous: XYPoint, next: XYPoint) => {
    stopDragRef.current = startPointerDrag({
      pointerId: event.pointerId,
      target: event.currentTarget,
      onMove: (clientX, clientY) => {
        onEdit();
        const position = reactFlowInstance.screenToFlowPosition({ x: clientX, y: clientY });
        const points = storedWire(id)?.data?.edgePoints;
        if (!points) return;
        updateWire(id, { edgePoints: setCornerPoint(points, index, snapDraggedCorner(position, previous, next)) });
      },
    });
  };

  const moveSegment = (drag: SegmentDrag, clientX: number, clientY: number) => {
    const moveDistance = Math.hypot(clientX - drag.startClientX, clientY - drag.startClientY);
    if (!drag.hasMoved && moveDistance < SEGMENT_DRAG_THRESHOLD) {
      debugSegmentDrag('move below threshold', { moveDistance, threshold: SEGMENT_DRAG_THRESHOLD });
      return;
    }

    if (!drag.hasMoved) takeSnapshot('move wire segment');
    drag.hasMoved = true;
    onEdit();

    const position = reactFlowInstance.screenToFlowPosition({ x: clientX, y: clientY });
    const snapResult = snapWireSegmentAxisValue({
      points: drag.initialPoints,
      segmentIndex: drag.segmentIndex,
      orientation: drag.orientation,
      axisValue: drag.orientation === 'horizontal' ? position.y : position.x,
      zoom: reactFlowInstance.getZoom(),
    });
    const axisValue = snapResult.axisValue;
    const solderJointMoveResult = applySolderJointSegmentMove({
      nodes: drag.initialNodes,
      edges: drag.initialEdges,
      movedEdgeId: id,
      movedPoints: drag.initialPoints,
      segmentIndex: drag.segmentIndex,
      orientation: drag.orientation,
      axisValue,
      pinStubLength: PIN_STUB_LENGTH,
    });
    if (solderJointMoveResult.handled) {
      drag.usedSolderJointMove = true;
      applyDrag(solderJointMoveResult.nodes, solderJointMoveResult.edges);
      debugSegmentDrag('solder joint moved with segment', { segmentIndex: drag.segmentIndex, axisValue });
      return;
    }

    if (drag.usedSolderJointMove) applyDrag(drag.initialNodes);

    const result = moveWireSegment({
      points: drag.initialPoints,
      segmentIndex: drag.segmentIndex,
      axisValue,
      pinStubLength: PIN_STUB_LENGTH,
      preserveStartPinStub: drag.preserveStartPinStub,
      preserveEndPinStub: drag.preserveEndPinStub,
    });
    if (!result) {
      debugSegmentDrag('move ignored: geometry returned no result', { segmentIndex: drag.segmentIndex, axisValue });
      return;
    }

    const latestEdges = drag.usedSolderJointMove ? drag.initialEdges : useDiagramStore.getState().edges;
    const currentEdge = latestEdges.find((edge) => edge.id === id);
    const currentData = currentEdge?.data as EdgeDataType | undefined;
    if (!currentEdge || !currentData) {
      debugSegmentDrag('move ignored: current edge missing', { edgeId: id });
      return;
    }

    const updatedEdge = {
      ...currentEdge,
      data: {
        ...currentData,
        edgePoints: result.edgePoints,
        startXY: result.points[0],
        endXY: result.points[result.points.length - 1],
      },
    };
    applyDrag(undefined, latestEdges.map((edge) => (edge.id === id ? updatedEdge : edge)));
    debugSegmentDrag('segment moved', { segmentIndex: drag.segmentIndex, axisValue });
  };

  const startSegmentDrag = (event: ReactPointerEvent, index: number) => {
    const isTouch = event.pointerType !== 'mouse';
    if (isTouch && window.performance.now() < suppressSegmentTouchDragUntilRef.current) {
      debugSegmentDrag('touch segment drag suppressed after release', { index });
      return;
    }
    const orientation = getSegmentOrientation(...segmentEnds(segments[index]));
    if (!orientation) return;
    // The diagram actions never modify elements, so the lists are the state at the start of the drag.
    const { nodes: initialNodes, edges: initialEdges } = useDiagramStore.getState();
    const edge = initialEdges.find((candidate) => candidate.id === id);
    const points = (edge?.data as EdgeDataType | undefined)?.edgePoints ?? [];
    if (!edge?.data) return;

    const drag: SegmentDrag = {
      segmentIndex: index,
      orientation,
      startClientX: event.clientX,
      startClientY: event.clientY,
      initialPoints: [
        { x: start.x, y: start.y },
        ...points.map((point) => ({ x: point.x, y: point.y })),
        { x: end.x, y: end.y },
      ],
      initialNodes,
      initialEdges,
      preserveStartPinStub: !isSolderJoint(initialNodes, edge.source),
      preserveEndPinStub: !isSolderJoint(initialNodes, edge.target),
      hasMoved: false,
      usedSolderJointMove: false,
    };
    debugSegmentDrag('segment drag start', { index, orientation });
    stopDragRef.current = startPointerDrag({
      pointerId: event.pointerId,
      target: event.currentTarget,
      onMove: (clientX, clientY) => moveSegment(drag, clientX, clientY),
      onEnd: () => {
        if (isTouch) {
          suppressSegmentTouchDragUntilRef.current = window.performance.now() + SEGMENT_TOUCH_DRAG_RESTART_SUPPRESS_MS;
        }
        debugSegmentDrag('segment drag end');
      },
    });
  };

  const isMainButton = (event: ReactPointerEvent) => {
    if (event.button !== 0) return false;
    // No text selection and no emulated mouse events while dragging.
    event.preventDefault();
    event.stopPropagation();
    return true;
  };

  return (
    <>
      {debugEnabled && <EdgeLabelRenderer>
        <div
          className="nopan nodrag"
          style={{
            pointerEvents: 'none',
            transform: `translate(${debugPosition.x + 5}px,${debugPosition.y + 42}px)`,
            position: 'absolute',
            zIndex: 200,
            background: 'rgba(255, 255, 255, 0.94)',
            border: '1px solid #faad14',
            color: '#262626',
            fontFamily: 'monospace',
            fontSize: 11 / Math.min(zoom, 1.4),
            lineHeight: 1.4,
            maxWidth: 360,
            padding: '4px 6px',
            whiteSpace: 'pre-wrap',
          }}
        >
          {debugMessage || `Debug active: ${SEGMENT_DRAG_DEBUG_STORAGE_KEY}=1`}
        </div>
      </EdgeLabelRenderer>}

      {segments.map((segment, index) => {
        const orientation = getSegmentOrientation(...segmentEnds(segment));
        if (!orientation) return null;

        const segmentLengthPx = Math.hypot(
          segment.segmentTargetX - segment.segmentSourceX,
          segment.segmentTargetY - segment.segmentSourceY,
        ) * zoom;
        const handleGapPx = Math.min(SEGMENT_DRAG_HANDLE_GAP_PX, segmentLengthPx / 4);
        const centerGapPx = Math.min(SEGMENT_DRAG_CENTER_GAP_PX, segmentLengthPx / 4);
        const partLength = (segmentLengthPx - handleGapPx * 2 - centerGapPx) / 2;
        if (partLength < SEGMENT_DRAG_MIN_PART_LENGTH_PX) return null;

        const offset = centerGapPx / 2 + partLength / 2;
        const horizontal = orientation === 'horizontal';

        return (
          <EdgeLabelRenderer key={`segmentdrag${id}_labelrenderer${index}`}>
            <div
              className="nopan nodrag"
              style={{
                pointerEvents: 'all',
                transform: `translate(-50%, -50%) translate(${segment.labelX}px,${segment.labelY}px)`,
                position: 'absolute',
                zIndex: 1,
              }}
            >
              <div
                style={{
                  width: horizontal ? `${segmentLengthPx}px` : '18px',
                  height: horizontal ? '18px' : `${segmentLengthPx}px`,
                  cursor: horizontal ? 'ns-resize' : 'ew-resize',
                  touchAction: 'none',
                  position: 'relative',
                  zIndex: 1,
                  pointerEvents: 'none',
                }}
              >
                {[-offset, offset].map((partOffset) => (
                  <div
                    key={`segmentdrag${id}_${index}_${partOffset}`}
                    style={{
                      position: 'absolute',
                      left: horizontal ? `calc(50% + ${partOffset}px - ${partLength / 2}px)` : '0px',
                      top: horizontal ? '0px' : `calc(50% + ${partOffset}px - ${partLength / 2}px)`,
                      width: horizontal ? `${partLength}px` : '18px',
                      height: horizontal ? '18px' : `${partLength}px`,
                      pointerEvents: 'all',
                      touchAction: 'none',
                    }}
                    onPointerDown={(event) => {
                      if (isMainButton(event)) startSegmentDrag(event, index);
                    }}
                  />
                ))}
              </div>
            </div>
          </EdgeLabelRenderer>
        );
      })}

      {/* A pressed midpoint becomes a corner point and is dragged. */}
      {segments.map((segment, index) => (
        <EdgeLabelRenderer key={`middle${id}_labelrenderer${index}`}>
          <div
            className="nopan"
            style={{
              pointerEvents: 'all',
              transform: `translate(-50%, -50%) translate(${segment.labelX}px,${segment.labelY}px)`,
              position: 'absolute',
              zIndex: 20,
            }}
          >
            <div style={handleBoxStyle(handleWidth, 2)}>
              <div
                style={{
                  position: 'absolute',
                  backgroundColor: 'white',
                  padding: `${handleWidth}px`,
                  borderRadius: '50%',
                  borderColor: data.color_selected,
                  borderWidth: `${Math.min(data.width, 3)}px`,
                  borderStyle: 'solid',
                  cursor: 'pointer',
                  touchAction: 'none',
                }}
                onPointerDown={(event) => {
                  if (!isMainButton(event)) return;
                  onEdit();
                  takeSnapshot('add wire point');
                  const edge = storedWire(id);
                  if (!edge?.data) return;
                  const [previous, next] = segmentEnds(segment);
                  updateWire(id, {
                    edgePoints: insertCornerPoint(edge.data.edgePoints, index, { x: segment.labelX, y: segment.labelY }),
                  });
                  dragCorner(event, index, previous, next);
                }}
              />
            </div>
          </div>
        </EdgeLabelRenderer>
      ))}

      {cornerPoints.map(({ x, y }, index) => (
        <EdgeLabelRenderer key={`edge${id}_labelrenderer${index}`}>
          <div
            className="nopan"
            style={{
              pointerEvents: 'all',
              transform: `translate(-50%, -50%) translate(${x}px,${y}px)`,
              position: 'absolute',
              zIndex: 30,
            }}
          >
            <div style={handleBoxStyle(handleWidth, 3)}>
              <div
                style={{
                  backgroundColor: data.color_selected,
                  padding: `${handleWidth}px`,
                  cursor: 'pointer',
                  borderRadius: '50%',
                  borderColor: data.color_selected,
                  borderWidth: `${Math.min(data.width, 3)}px`,
                  borderStyle: 'solid',
                  touchAction: 'none',
                }}
                onPointerDown={(event) => {
                  if (!isMainButton(event)) return;
                  takeSnapshot('move wire point');
                  dragCorner(
                    event,
                    index,
                    segmentEnds(segments[index])[0],
                    segmentEnds(segments[index + 1])[1],
                  );
                }}
              />
            </div>
          </div>
        </EdgeLabelRenderer>
      ))}
    </>
  );
}

const handleBoxStyle = (size: number, zIndex: number) => ({
  width: `${size}px`,
  height: `${size}px`,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative' as const,
  zIndex,
});
