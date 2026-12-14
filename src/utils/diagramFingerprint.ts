import type { Edge, Node } from "@xyflow/react";

import type { ComponentDataType, EdgeDataType } from "../types";

const stableValue = (value: unknown): unknown => {
  if(Array.isArray(value)) {
    return value.map(stableValue);
  }

  if(value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entryValue]) => entryValue !== undefined)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, entryValue]) => [key, stableValue(entryValue)]),
    );
  }

  return value;
};

const withoutWireEndpoints = (data: EdgeDataType | undefined) => {
  if(!data) return {};
  const {startXY: _startXY, endXY: _endXY, ...rest} = data;
  return rest;
};

const stableStringify = (value: unknown) => JSON.stringify(stableValue(value));

const normalizeNode = (node: Node<ComponentDataType>) => ({
  id: node.id,
  type: node.type,
  position: node.position,
  width: node.width,
  height: node.height,
  measured: node.measured,
  data: node.data,
});

const normalizeEdge = (edge: Edge<EdgeDataType>) => ({
  id: edge.id,
  type: edge.type,
  source: edge.source,
  sourceHandle: edge.sourceHandle,
  target: edge.target,
  targetHandle: edge.targetHandle,
  // startXY/endXY are derived from the components (WR6), so they do not count as a change.
  data: withoutWireEndpoints(edge.data),
});

export const createDiagramFingerprint = (
  nodes: Node<ComponentDataType>[],
  edges: Edge<EdgeDataType>[],
) => stableStringify({
  nodes: nodes
    .map(normalizeNode)
    .sort((a, b) => a.id.localeCompare(b.id)),
  edges: edges
    .map(normalizeEdge)
    .sort((a, b) => a.id.localeCompare(b.id)),
});
