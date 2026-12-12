import { useCallback, useSyncExternalStore } from 'react';
import { useReactFlowStoreApi, type Edge, type Node } from '@xyflow/react';

import { computeWireGeometry, type WireGeometry } from './wireGeometry.ts';
import { computeWireDrawings, type WireDrawing, type WireDrawingState } from './wireJumps.ts';

// Geometry and drawing of all wires, computed once per change of the nodes or edges and shared by all wires
// (WR6). A wire reads its own entry; entries that did not change keep their object, so only the wires that
// change are drawn again.

export type WireLayout = {
  nodes: readonly Node[];
  edges: readonly Edge[];
  geometries: ReadonlyMap<string, WireGeometry>;
  drawings: ReadonlyMap<string, WireDrawing>;
  drawingState: WireDrawingState;
};

// One slot: the app has one diagram canvas with wires (the component editor renders its flow without edges).
// A second canvas with wires would need one layout per edge store.
let lastLayout: WireLayout | undefined;

export const getWireLayout = (nodes: readonly Node[], edges: readonly Edge[]): WireLayout => {
  if(lastLayout && lastLayout.nodes === nodes && lastLayout.edges === edges) return lastLayout;
  const geometries = computeWireGeometry(nodes, edges);
  const drawingState = computeWireDrawings(edges, geometries, lastLayout?.drawingState);
  lastLayout = {nodes, edges, geometries, drawings: drawingState.drawings, drawingState};
  return lastLayout;
};

const useLayoutEntry = <T,>(pick: (layout: WireLayout) => T): T => {
  const {nodesStore, edgesStore} = useReactFlowStoreApi();
  const subscribe = useCallback((onChange: () => void) => {
    const unsubscribeNodes = nodesStore.subscribe(onChange);
    const unsubscribeEdges = edgesStore.subscribe(onChange);
    return () => {
      unsubscribeNodes();
      unsubscribeEdges();
    };
  }, [edgesStore, nodesStore]);
  const getSnapshot = () => pick(getWireLayout(nodesStore.getState().nodes, edgesStore.getState().edges));
  return useSyncExternalStore(subscribe, getSnapshot);
};

export const useWireGeometry = (id: string) => useLayoutEntry((layout) => layout.geometries.get(id));

export const useWireDrawing = (id: string) => useLayoutEntry((layout) => layout.drawings.get(id));
