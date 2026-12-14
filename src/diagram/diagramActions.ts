import { addEdge, type Connection, type Edge, type Node, type XYPosition } from '@xyflow/react';

import type { ComponentDataType, EdgeDataType } from '../types';
import { nextWireZIndex } from '../utils/elementIds';
import { rerouteAllWiresWithPathfinder, rotateComponentWires } from '../utils/rotateWireRouting';
import { useUiStore } from '../utils/uiStore';
import {
  collapseMergeableSolderJoints,
  collapseMergeableSolderJointsAfterWireDelete,
  getSolderJointEndpointIds,
} from '../utils/wireMerge';
import { withoutCollinearCornerPoints } from '../wires/wireGeometry';
import { useDiagramStore } from './diagramStore';
import { joinSectionsAfterWireDelete, splitStripsAtPins } from './physLengths';
import { createBranchWire, splitWireAtPoint, type WireEnd, type WireHit } from './wireSplit';

// Every change of the diagram (WR7, review I-13): components call these actions, nothing else writes nodes or
// wires (changes made by React Flow itself, like dragging and selecting, arrive through the store directly).
// Each action reads the current diagram from the store, so it can follow another action in the same tick, and
// leaves unchanged elements as the same objects. Undo snapshots are taken by the caller.

type Diagram = { nodes: Node[]; edges: Edge[] };

const current = (): Diagram => useDiagramStore.getState();

const commit = (diagram: Partial<Diagram>) => useDiagramStore.setState(diagram);

// Returns the given list if the update changed no element.
// Returns the given list if every element stayed the same object.
const mapChanged = <T>(elements: T[], update: (element: T) => T): T[] => {
  const result = elements.map(update);
  return result.some((element, index) => element !== elements[index]) ? result : elements;
};

const updateById = <T extends { id: string }>(elements: T[], id: string, update: (element: T) => T): T[] => (
  mapChanged(elements, (element) => (element.id === id ? update(element) : element))
);

const mergeData = <T extends Node | Edge>(element: T, patch: object): T => (
  { ...element, data: { ...element.data, ...patch } }
);

const isWireInfoOf = (node: Node, wireIds: ReadonlySet<string>) => (
  node.data.technicalID === 'WireInfoNode' && wireIds.has(String(node.data.wireInfoForNodeId))
);

// Applies the result of joining wires at solder joints that are no longer needed.
const commitCollapsed = (result: ReturnType<typeof collapseMergeableSolderJoints>) => {
  useUiStore.getState().applyWireMerges(result.wireMerges);
  commit({ nodes: result.nodes, edges: result.edges });
};

/* ---------------------------------------------------------------- whole diagram */

/** A loaded diagram or an undo/redo snapshot. */
export const replaceDiagram = (nodes: Node[], edges: Edge[]) => commit({ nodes, edges });

/* ---------------------------------------------------------------- components */

export const addComponent = (node: Node) => commit({ nodes: current().nodes.concat(node) });

/** Positions while components or a wire segment are dragged. */
export const applyDrag = (nodes: Node[] | undefined, edges?: Edge[]) => {
  if (nodes || edges) commit({ ...(nodes && { nodes }), ...(edges && { edges }) });
};

export const updateComponent = (id: string, patch: Partial<ComponentDataType>) => (
  commit({ nodes: updateById(current().nodes, id, (node) => mergeData(node, patch)) })
);

/** Replaces the whole component data (catalog update). */
export const replaceComponentData = (id: string, data: ComponentDataType) => (
  commit({ nodes: updateById(current().nodes, id, (node) => ({ ...node, data })) })
);

/** Data and, if given, size of a component whose size follows its content (info boxes). */
export const resizeComponent = (
  id: string,
  patch: Partial<ComponentDataType>,
  size?: { width: number; height: number },
) => commit({
  nodes: updateById(current().nodes, id, (node) => {
    const currentData = node.data as ComponentDataType;
    const data = { ...currentData, ...patch };
    if (!size) return { ...node, data };

    if (currentData.image) data.image = { ...currentData.image, ...patch.image, ...size };
    return { ...node, data, ...size, measured: { ...node.measured, ...size } };
  }),
});

export const rotateComponent = (id: string, rotation: number, pathFindingEnabled: boolean) => {
  const { nodes, edges } = current();
  commit({
    nodes: updateById(nodes, id, (node) => mergeData(node, { rotation })),
    // The routing takes the nodes before the rotation: it needs the old pin positions.
    edges: rotateComponentWires({
      nodes,
      edges,
      nodeId: id,
      newRotation: rotation,
      pathFindingEnabled,
    }),
  });
};

/** New data of a component, after deleting the wires on pins that disappear with it. */
export const updateComponentAndDisconnect = (
  id: string,
  patch: Partial<ComponentDataType>,
  removedHandleIds: ReadonlySet<string>,
  positionDelta: XYPosition = { x: 0, y: 0 },
) => {
  const wireIds = current().edges.filter((edge) => (
    (edge.source === id && edge.sourceHandle != null && removedHandleIds.has(edge.sourceHandle)) ||
    (edge.target === id && edge.targetHandle != null && removedHandleIds.has(edge.targetHandle))
  )).map((edge) => edge.id);
  if (wireIds.length > 0) deleteElements({ edgeIds: wireIds });

  commit({
    nodes: updateById(current().nodes, id, (node) => ({
      ...mergeData(node, patch),
      position: { x: node.position.x + positionDelta.x, y: node.position.y + positionDelta.y },
    })),
  });
};

/** Removes the selection of the given elements. */
export const deselect = (nodeIds: ReadonlySet<string>, edgeIds: ReadonlySet<string>) => {
  const { nodes, edges } = current();
  const unselect = <T extends { id: string; selected?: boolean }>(elements: T[], ids: ReadonlySet<string>) => (
    elements.some((element) => element.selected && ids.has(element.id))
      ? elements.map((element) => (element.selected && ids.has(element.id) ? { ...element, selected: false } : element))
      : elements
  );
  commit({ nodes: unselect(nodes, nodeIds), edges: unselect(edges, edgeIds) });
};

/* ---------------------------------------------------------------- connecting */

const splitStrips = (nodes: Node[], pins: readonly WireEnd[]) => commit({ nodes: splitStripsAtPins(nodes, pins) });

const pinsOf = (edge: Edge): WireEnd[] => [
  { nodeId: edge.source, handleId: edge.sourceHandle ?? '' },
  { nodeId: edge.target, handleId: edge.targetHandle ?? '' },
];

/** A wire from the pin menu: appended as given. */
export const addWire = (edge: Edge) => {
  const { nodes, edges } = current();
  commit({ edges: edges.concat(edge) });
  splitStrips(nodes, pinsOf(edge));
};

/**
 * A wire drawn from pin to pin. A target pin that takes over the wire color (solder joint) gets it, and solder
 * joints with only two matching wires are removed.
 */
export const connectPins = (connection: Connection, id: string, data: EdgeDataType) => {
  const { nodes, edges } = current();
  const nextEdges = addEdge({
    ...connection, type: 'editable-wire-type', selected: false, zIndex: nextWireZIndex(edges), id, data,
  }, edges);

  const nextNodes = updateById(nodes, connection.target, (node) => {
    const handles = (node.data as ComponentDataType | undefined)?.handles;
    if (!handles?.[0]?.changeColorAutomatically) return node;
    return mergeData(node, {
      handles: handles.map((handle, index) => (index === 0 ? { ...handle, borderColor: data.color } : handle)),
    });
  });

  commit({ edges: nextEdges });
  splitStrips(nextNodes, [
    { nodeId: connection.source, handleId: connection.sourceHandle ?? '' },
    { nodeId: connection.target, handleId: connection.targetHandle ?? '' },
  ]);

  const candidateSolderJointIds = [connection.source, connection.target].filter((nodeId) => (
    nodes.find((node) => node.id === nodeId)?.data.technicalID === 'SolderJoint'
  ));
  if (candidateSolderJointIds.length === 0) return;

  const result = collapseMergeableSolderJoints({ ...current(), candidateSolderJointIds });
  if (result.collapsedSolderJointIds.length > 0) commitCollapsed(result);
};

/** A wire drawn from a pin onto a wire: the wire is divided at a new solder joint. */
export const connectPinToWire = ({ wireId, hit, joint, from, branch, ids }: {
  wireId: string;
  hit: WireHit;
  joint: Node;
  from: WireEnd;
  branch: Pick<EdgeDataType, 'startXY' | 'endXY' | 'edgePoints'> & { startXY: XYPosition; endXY: XYPosition };
  ids: { continuation: string; branch: string };
}) => {
  const { nodes, edges } = current();
  const hitWire = edges.find((edge) => edge.id === wireId);
  if (!hitWire) return;

  const jointHandleId = (joint.data as ComponentDataType).handles[0].hid;
  const continuationZIndex = nextWireZIndex(edges);
  const { first, continuation } = splitWireAtPoint(
    hitWire,
    hit,
    { nodeId: joint.id, handleId: jointHandleId },
    ids.continuation,
    continuationZIndex,
  );
  const branchWire = createBranchWire(first, {
    id: ids.branch,
    zIndex: continuationZIndex + 1,
    from,
    startXY: branch.startXY,
    endXY: branch.endXY,
    edgePoints: branch.edgePoints ?? [],
  });

  commit({ edges: [...edges.map((edge) => (edge.id === first.id ? first : edge)), continuation, branchWire] });
  splitStrips(nodes.concat(joint), [from]);
};

/* ---------------------------------------------------------------- deleting */

/**
 * Deletes components and wires together with everything that depends on them: the wires of deleted components,
 * the info boxes of deleted wires, solder joints that are no longer needed. Strip sections that lost their wire
 * are joined with the section before.
 */
export const deleteElements = ({ nodeIds = [], edgeIds = [] }: { nodeIds?: string[]; edgeIds?: string[] }) => {
  const { nodes, edges } = current();
  const removedNodeIds = new Set(nodeIds);
  const removedEdgeIds = new Set(edgeIds);
  const deletedNodes = nodes.filter((node) => removedNodeIds.has(node.id));
  const deletedEdges = edges.filter((edge) => (
    removedEdgeIds.has(edge.id) || removedNodeIds.has(edge.source) || removedNodeIds.has(edge.target)
  ));
  if (deletedNodes.length === 0 && deletedEdges.length === 0) return;

  commitCollapsed(collapseMergeableSolderJointsAfterWireDelete({
    nodes: joinSectionsAfterWireDelete(nodes, edges, deletedEdges),
    edgesBeforeDelete: edges,
    deletedEdges,
    deletedNodes,
  }));
};

/* ---------------------------------------------------------------- wires */

export const updateWire = (id: string, patch: Partial<EdgeDataType>) => (
  commit({ edges: updateById(current().edges, id, (edge) => mergeData(edge, patch)) })
);

/** A wire value that its info boxes show as well. */
export const updateWireAndInfo = (
  id: string,
  patch: Partial<EdgeDataType>,
  infoPatch: Partial<ComponentDataType>,
) => {
  const { nodes, edges } = current();
  const wireIds = new Set([id]);
  commit({
    edges: updateById(edges, id, (edge) => mergeData(edge, patch)),
    nodes: mapChanged(nodes, (node) => (isWireInfoOf(node, wireIds) ? mergeData(node, infoPatch) : node)),
  });
};

// Pins of solder joints used by the given wires (null: all pins of the joint).
const solderJointPins = (nodes: Node[], wires: Edge[]) => {
  const jointIds = new Set(nodes.filter((node) => node.data.technicalID === 'SolderJoint').map((node) => node.id));
  const pins = new Map<string, Set<string> | null>();
  wires.forEach((edge) => {
    [[edge.source, edge.sourceHandle], [edge.target, edge.targetHandle]].forEach(([nodeId, handleId]) => {
      if (!nodeId || !jointIds.has(nodeId)) return;
      const known = pins.get(nodeId);
      if (!handleId) pins.set(nodeId, null);
      else if (known !== null) pins.set(nodeId, (known ?? new Set()).add(handleId));
    });
  });

  return pins;
};

/**
 * Sets values of one or several wires, their info boxes and (with `colorJoints`, for a whole net) the color of
 * their solder joints; solder joints between then matching wires are removed. Returns the wires afterwards.
 */
export const updateWiresAndJoin = (
  wireIds: ReadonlySet<string>,
  patch: Partial<EdgeDataType>,
  infoPatch?: Partial<ComponentDataType>,
  { colorJoints = false }: { colorJoints?: boolean } = {},
): Edge[] => {
  const { nodes, edges } = current();
  const changedEdges: Edge[] = [];
  const nextEdges = edges.map((edge) => {
    if (!wireIds.has(edge.id)) return edge;
    const changed = mergeData(edge, patch);
    changedEdges.push(changed);
    return changed;
  });
  if (changedEdges.length === 0) return edges;

  const color = colorJoints && typeof patch.color === 'string' ? patch.color : undefined;
  const jointPins = color ? solderJointPins(nodes, changedEdges) : new Map<string, Set<string> | null>();
  const nextNodes = mapChanged(nodes, (node) => {
    const next = infoPatch && isWireInfoOf(node, wireIds) ? mergeData(node, infoPatch) : node;
    const pins = jointPins.get(node.id);
    if (color === undefined || pins === undefined) return next;

    return mergeData(next, {
      handles: (next.data as ComponentDataType).handles.map((handle) => (
        pins === null || pins.has(handle.hid) ? { ...handle, borderColor: color } : handle
      )),
    });
  });

  commitCollapsed(collapseMergeableSolderJoints({
    nodes: nextNodes,
    edges: nextEdges,
    candidateSolderJointIds: [...new Set(changedEdges.flatMap((edge) => getSolderJointEndpointIds(nextNodes, edge)))],
  }));

  return current().edges;
};

export const rerouteAllWires = () => {
  const { nodes, edges } = current();
  commit({
    edges: rerouteAllWiresWithPathfinder(
      nodes as Node<ComponentDataType>[],
      edges as Edge<EdgeDataType>[],
    ),
  });
};

/** Removes corner points on a straight line from wires that are not selected. */
export const removeCollinearCornerPoints = () => {
  const { nodes, edges } = current();
  const cleaned = withoutCollinearCornerPoints(nodes, edges);
  if (cleaned !== edges) commit({ edges: cleaned });
};

/** Components changed by a catalog update (changed and unchanged ones, in their order). */
export const replaceComponents = (nodes: Node[]) => commit({ nodes });
