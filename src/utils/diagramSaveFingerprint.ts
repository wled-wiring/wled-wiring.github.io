import type { Edge, Node } from '@xyflow/react';

import type { DiagramCheckSettings } from '../check/checkSettingsStore';
import type { ComponentDataType, EdgeDataType } from '../types';

const stableValue = (value: unknown): unknown => {
  if(Array.isArray(value)) {
    return value.map(stableValue);
  }

  if(value && typeof value === 'object') {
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

const normalizeNodeForSaveStatus = (node: Node<ComponentDataType>) => ({
  id: node.id,
  type: node.type,
  position: node.position,
  data: node.data,
});

const normalizeEdgeForSaveStatus = (edge: Edge<EdgeDataType>) => ({
  id: edge.id,
  type: edge.type,
  source: edge.source,
  sourceHandle: edge.sourceHandle,
  target: edge.target,
  targetHandle: edge.targetHandle,
  // startXY/endXY are derived from the components (WR6), so they do not count as a change.
  data: withoutWireEndpoints(edge.data),
});

export const createDiagramSaveFingerprint = (
  nodes: Node<ComponentDataType>[],
  edges: Edge<EdgeDataType>[],
  checkSettings: DiagramCheckSettings,
) => stableStringify({
  nodes: nodes
    .map(normalizeNodeForSaveStatus)
    .sort((a, b) => a.id.localeCompare(b.id)),
  edges: edges
    .map(normalizeEdgeForSaveStatus)
    .sort((a, b) => a.id.localeCompare(b.id)),
  checkSettings,
});
