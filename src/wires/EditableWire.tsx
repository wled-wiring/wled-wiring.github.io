import { useCallback, useEffect, useState } from 'react';
import { useReactFlow, type EdgeProps } from '@xyflow/react';

import './EditableWire.css';
import type { EdgeDataType, EditableWire as EditableWireType } from '../types.ts';
import { useUiStore, useWireMarks } from '../utils/uiStore.ts';
import { useMultipleElementsSelected } from '../utils/useMultipleElementsSelected.ts';
import { useWireDrawing, useWireGeometry } from './useWireLayout.ts';
import { createWireGeometry, type WireGeometry } from './wireGeometry.ts';
import { drawWire } from './wireJumps.ts';
import { WireEditor } from './WireEditor.tsx';
import { WirePath } from './WirePath.tsx';
import { WireToolbar } from './WireToolbar.tsx';
import type { WireToolbarAnchor } from './wireToolbarPlacement.ts';

type WireControlsProps = {
  id: string;
  data: EdgeDataType;
  geometry: WireGeometry;
  anchor: WireToolbarAnchor | null;
};

// Controls of a selected wire. Mounted only while the wire is selected, so every new selection starts fresh.
function WireControls({ id, data, geometry, anchor }: WireControlsProps) {
  const multipleSelect = useMultipleElementsSelected();
  const [edited, setEdited] = useState(false);
  const [selectedNetworkEdgeIds, setSelectedNetworkEdgeIds] = useState<string[] | null>(null);
  const hideToolbar = useCallback(() => setEdited(true), []);

  // The marks of a selected network end with the selection.
  const networkSelected = selectedNetworkEdgeIds !== null;
  useEffect(() => {
    if(!networkSelected) return;
    return () => useUiStore.getState().setCheckMarks([], []);
  }, [networkSelected]);

  if(multipleSelect) return null;

  const debugPosition = anchor ?? { x: geometry.segments[0].labelX, y: geometry.segments[0].labelY };

  return (
    <>
      <WireEditor id={id} data={data} geometry={geometry} debugPosition={debugPosition} onEdit={hideToolbar} />
      {!edited && (
        <WireToolbar
          id={id}
          data={data}
          geometry={geometry}
          anchor={anchor}
          selectedNetworkEdgeIds={selectedNetworkEdgeIds}
          setSelectedNetworkEdgeIds={setSelectedNetworkEdgeIds}
        />
      )}
    </>
  );
}

export default function EditableWire ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  markerEnd,
  selected,
  data
}: EdgeProps<EditableWireType>) {
  const edgeData = data as EdgeDataType;
  const {
    checkHighlighted,
    simulationHighlighted,
    componentUpdateHighlighted,
    correspondingInfoNodeSelected,
  } = useWireMarks(id);
  const wideHighlighted = checkHighlighted || simulationHighlighted || componentUpdateHighlighted;
  const reactFlowInstance = useReactFlow();
  const [wireToolbarAnchor, setWireToolbarAnchor] = useState<WireToolbarAnchor | null>(null);

  // Geometry and drawing come from the shared wire layout (WR6); rendering stores nothing in the data.
  const layoutGeometry = useWireGeometry(id);
  const layoutDrawing = useWireDrawing(id);
  const wireGeometry = layoutGeometry ?? createWireGeometry(
    {x: Math.round(sourceX), y: Math.round(sourceY)},
    edgeData.edgePoints ?? [],
    {x: Math.round(targetX), y: Math.round(targetY)},
    Boolean(selected),
  );
  const wireDrawing = (layoutGeometry && layoutDrawing) ? layoutDrawing : drawWire(wireGeometry.segments, edgeData, []);

  const rememberPress = useCallback((clientX: number, clientY: number, segmentIndex: number) => {
    setWireToolbarAnchor({
      ...reactFlowInstance.screenToFlowPosition({x: clientX, y: clientY}),
      segmentIndex,
    });
  }, [reactFlowInstance]);

  return (
    <>
      <WirePath
        id={id}
        drawing={wireDrawing}
        cornerPoints={wireGeometry.cornerPoints}
        color={selected ? `${edgeData.color_selected}` : `${edgeData.color}`}
        width={wideHighlighted ? edgeData.width + 3 : edgeData.width}
        filter={simulationHighlighted
          ? "drop-shadow(0px 0px 4px #1677ff)"
          : checkHighlighted
            ? "drop-shadow(0px 0px 4px #faad14)"
            : componentUpdateHighlighted
              ? "drop-shadow(0px 0px 4px #eb2f96)"
              : (correspondingInfoNodeSelected ? "drop-shadow(0px 0px 2px)" : "")}
        markerEnd={markerEnd}
        onPress={rememberPress}
      />
      {selected && <WireControls id={id} data={edgeData} geometry={wireGeometry} anchor={wireToolbarAnchor} />}
    </>
  );
}
