import { memo } from 'react';
import { BaseEdge, useReactFlow } from '@xyflow/react';

import type { XYPoint } from '../types.ts';
import { useSimulationResultStore } from '../simulation/simulationResultStore.ts';
import type { WireDrawing } from './wireJumps.ts';

const WIRE_JUMP_HALO_COLOR = '#fff';

type WirePathProps = {
  id: string;
  drawing: WireDrawing;
  cornerPoints: XYPoint[];
  color: string;
  width: number;
  /** CSS filter of the current mark, empty if the wire is not marked. */
  filter: string;
  markerEnd?: string;
  /** A segment was pressed (mouse or finger); used to place the toolbar. */
  onPress: (clientX: number, clientY: number, segmentIndex: number) => void;
};

/** The drawn wire: jump halos, segments, corners and the invisible area that can be clicked. */
export const WirePath = memo(function WirePath({
  id,
  drawing,
  cornerPoints,
  color,
  width,
  filter,
  markerEnd,
  onPress,
}: WirePathProps) {
  const reactFlowInstance = useReactFlow();
  const setSimulationWireHover = useSimulationResultStore((state) => state.setWireHover);

  return (
    <>
      {drawing.haloPaths.map((halo, index) => (
        <BaseEdge
          key={`edge${id}_jumphalo${index}`}
          path={halo.path}
          interactionWidth={0}
          style={{
            stroke: WIRE_JUMP_HALO_COLOR,
            strokeWidth: halo.width,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            pointerEvents: 'none',
          }}
        />
      ))}
      {drawing.segmentPaths.map((edgePath, index) => (
        <g key={`edge${id}_segment${index}`}>
          <BaseEdge
            path={edgePath}
            markerEnd={markerEnd}
            interactionWidth={0}
            style={{
              stroke: color,
              strokeWidth: width,
              strokeLinecap: 'round',
              strokeLinejoin: 'round',
              filter,
            }}
          />
          <path
            d={edgePath}
            fill="none"
            stroke="transparent"
            strokeWidth={10}
            strokeLinecap="round"
            className="react-flow__edge-interaction"
            onMouseMove={(event) => {
              const flowPosition = reactFlowInstance.screenToFlowPosition({ x: event.clientX, y: event.clientY });
              setSimulationWireHover({ edgeId: id, x: flowPosition.x, y: flowPosition.y });
            }}
            onMouseLeave={() => setSimulationWireHover(null)}
            onMouseDown={(event) => {
              if (event.button !== 0) return;
              setSimulationWireHover(null);
              onPress(event.clientX, event.clientY, index);
            }}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              if (!touch) return;
              onPress(touch.clientX, touch.clientY, index);
            }}
          />
        </g>
      ))}
      {cornerPoints.map(({ x, y }, index) => (
        <circle
          key={`edge${id}_corner${index}`}
          cx={x}
          cy={y}
          r={width / 2}
          fill={color}
          stroke={color}
          strokeWidth={0}
          pointerEvents="none"
          style={{ filter }}
        />
      ))}
    </>
  );
});
