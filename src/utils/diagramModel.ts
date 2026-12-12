import type { Edge, Node } from '@xyflow/react';

import {
  normalizeDiagramCheckSettings,
  type DiagramCheckSettings,
} from '../check/checkSettingsStore';

export type ImportedFlow = {
  nodes: Node[];
  edges: Edge[];
  viewport: {
    x: number;
    y: number;
    zoom: number;
  };
  checkSettings: DiagramCheckSettings;
};

export const isObject = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null
);

const readNumber = (value: unknown, fallback: number) => (
  typeof value === 'number' && Number.isFinite(value) ? value : fallback
);

// Display state stored in the data by earlier versions (since WR5 it lives in uiStore). Loading removes it,
// so old files, autosaves and shared links neither show stale marks nor save them again.
export const LEGACY_NODE_DISPLAY_KEYS = [
  'checkHighlighted',
  'simulationHighlighted',
  'simulationHighlightedHandleIds',
  'correspondingWireSelected',
  'selectedHid',
] as const;

export const LEGACY_EDGE_DISPLAY_KEYS = [
  'checkHighlighted',
  'simulationHighlighted',
  'componentUpdateHighlighted',
  'correspondingInfoNodeSelected',
] as const;

const withoutKeys = (data: Record<string, unknown>, keys: readonly string[]) => {
  if (!keys.some((key) => key in data)) return data;
  const next = { ...data };
  keys.forEach((key) => { delete next[key]; });
  return next;
};

const withoutLegacyNodeDisplayState = (node: Node): Node => {
  if (!isObject(node.data)) return node;
  const data = withoutKeys(node.data, LEGACY_NODE_DISPLAY_KEYS);
  return data === node.data ? node : { ...node, data };
};

// Corner points carried `active` (the point being dragged).
const withoutActiveFlag = (point: unknown) => (
  isObject(point) && 'active' in point ? { x: point.x, y: point.y } : point
);

const withoutLegacyEdgeDisplayState = (edge: Edge): Edge => {
  if (!isObject(edge.data)) return edge;
  let data = withoutKeys(edge.data, LEGACY_EDGE_DISPLAY_KEYS);
  const points = data.edgePoints;
  if (Array.isArray(points) && points.some((point) => isObject(point) && 'active' in point)) {
    data = { ...data, edgePoints: points.map(withoutActiveFlag) };
  }
  return data === edge.data ? edge : { ...edge, data };
};

export const parseImportedFlowObject = (parsed: unknown): ImportedFlow => {
  if (!isObject(parsed) || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
    throw new Error('Invalid WLED wiring model file');
  }

  const viewport = isObject(parsed.viewport) ? parsed.viewport : {};

  return {
    nodes: (parsed.nodes as Node[]).map(withoutLegacyNodeDisplayState),
    edges: (parsed.edges as Edge[]).map(withoutLegacyEdgeDisplayState),
    viewport: {
      x: readNumber(viewport.x, 0),
      y: readNumber(viewport.y, 0),
      zoom: readNumber(viewport.zoom, 1),
    },
    checkSettings: normalizeDiagramCheckSettings(
      isObject(parsed.checkSettings) ? parsed.checkSettings : undefined,
    ),
  };
};

export const parseImportedFlow = (jsonData: string): ImportedFlow => (
  parseImportedFlowObject(JSON.parse(jsonData) as unknown)
);
