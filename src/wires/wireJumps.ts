import type { Edge } from '@xyflow/react';

import type { EdgeDataType, intersectionPoint } from '../types.ts';
import { canonicalizeColorForCompare } from '../utils/utils_functions.ts';
import type { WireGeometry, WireSegment } from './wireGeometry.ts';

// Wire jumps (bridges where two wires cross), computed once for all wires (WR6, I-02). A crossing is drawn on
// the wire that is rendered above the other one. Same drawing as the earlier per-wire calculation.

const WIRE_JUMP_MIN_RADIUS = 3;
const WIRE_JUMP_MAX_RADIUS = 18;
const WIRE_JUMP_BASE_RADIUS = 1.5;
const WIRE_JUMP_CLEARANCE = 1;
const WIRE_JUMP_MIN_SIN_ANGLE = 0.35;
const WIRE_JUMP_SPLINE_SIN_ANGLE = 0.58;
const WIRE_JUMP_SPLINE_MAX_LENGTH_FACTOR = 1.6;
const WIRE_JUMP_SPLINE_HEIGHT_FACTOR = 0.85;
const WIRE_JUMP_HALO_WIDTH_EXTRA = 3;
const WIRE_JUMP_MERGE_GAP = 2;
const WIRE_JUMP_MERGED_HEIGHT_EXTRA = 1.5;

export type WireHaloPath = { path: string; width: number };

// What a wire draws: one path per segment (with its jumps) and the halos under jumps over a wire of the same
// colour.
export type WireDrawing = {
  segmentPaths: string[];
  haloPaths: WireHaloPath[];
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const finiteNumberOr = (value: unknown, fallback: number) => (
  typeof value === 'number' && Number.isFinite(value) ? value : fallback
);

export const calculateWireJumpRadius = (
  upperWireWidth: unknown,
  lowerWireWidth: unknown,
  sinAngle: number,
) => {
  const upperWidth = finiteNumberOr(upperWireWidth, 1);
  const lowerWidth = finiteNumberOr(lowerWireWidth, 1);
  const angleFactor = 1 / Math.max(sinAngle, WIRE_JUMP_MIN_SIN_ANGLE);
  const rawRadius = WIRE_JUMP_BASE_RADIUS
    + WIRE_JUMP_CLEARANCE
    + lowerWidth * 0.55 * angleFactor
    + upperWidth * 0.55;

  return clamp(rawRadius, WIRE_JUMP_MIN_RADIUS, WIRE_JUMP_MAX_RADIUS);
};

const calculateSegmentSinAngle = (
  upperSegment: {x0: number; y0: number; x1: number; y1: number},
  lowerSegment: {x0: number; y0: number; x1: number; y1: number},
) => {
  const upperDx = upperSegment.x1 - upperSegment.x0;
  const upperDy = upperSegment.y1 - upperSegment.y0;
  const lowerDx = lowerSegment.x1 - lowerSegment.x0;
  const lowerDy = lowerSegment.y1 - lowerSegment.y0;
  const upperLength = Math.sqrt(upperDx ** 2 + upperDy ** 2);
  const lowerLength = Math.sqrt(lowerDx ** 2 + lowerDy ** 2);
  return upperLength > 0 && lowerLength > 0
    ? Math.abs(upperDx * lowerDy - upperDy * lowerDx) / (upperLength * lowerLength)
    : 1;
};

const getEdgeRenderLayer = (edge: Edge, edgeIndex: number) => (
  typeof edge.zIndex === 'number' && Number.isFinite(edge.zIndex)
    ? edge.zIndex
    : edgeIndex
);

// True when the edge at `edgeIndex` is drawn above the one at `otherIndex` (indices into the edge list).
const isRenderedAbove = (edges: readonly Edge[], edgeIndex: number, otherIndex: number) => {
  const edgeLayer = getEdgeRenderLayer(edges[edgeIndex], edgeIndex);
  const otherLayer = getEdgeRenderLayer(edges[otherIndex], otherIndex);
  if(edgeLayer !== otherLayer) return edgeLayer > otherLayer;
  return edgeIndex > otherIndex;
};

const boundsOverlap = (a: WireGeometry['bounds'], b: WireGeometry['bounds']) => (
  a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY
);

// Crossings of the upper wire's segments with the lower wire's segments, in segment order.
const findCrossings = (
  upperSegments: WireSegment[],
  upperData: EdgeDataType,
  lowerId: string,
  lowerSegments: WireSegment[],
  lowerData: EdgeDataType,
) => {
  const crossings = [] as intersectionPoint[];
  for (let k = 0; k < upperSegments.length; k++) {
    for (let m = 0; m < lowerSegments.length; m++) {
      const x0=upperSegments[k].segmentSourceX;
      const x1=upperSegments[k].segmentTargetX;
      const y0=upperSegments[k].segmentSourceY;
      const y1=upperSegments[k].segmentTargetY;

      const x2=lowerSegments[m].segmentSourceX;
      const x3=lowerSegments[m].segmentTargetX;
      const y2=lowerSegments[m].segmentSourceY;
      const y3=lowerSegments[m].segmentTargetY;
      const p0=(y3-y2)*(x3-x0)-(x3-x2)*(y3-y0);
      const p1=(y3-y2)*(x3-x1)-(x3-x2)*(y3-y1);
      const p2=(y1-y0)*(x1-x2)-(x1-x0)*(y1-y2);
      const p3=(y1-y0)*(x1-x3)-(x1-x0)*(y1-y3);
      if(!(p0*p1<0 && p2*p3<0)) continue;

      const denom = (x0-x1)*(y2-y3)-(y0-y1)*(x2-x3);
      if(denom === 0) continue;

      const px=Math.round(((x0*y1-y0*x1)*(x2-x3)-(x2*y3-y2*x3)*(x0-x1))/denom*100)/100;
      const py=Math.round(((x0*y1-y0*x1)*(y2-y3)-(x2*y3-y2*x3)*(y0-y1))/denom*100)/100;
      // squared distances to the crossing, to shorten the path
      const a1=(x0-px)*(x0-px)+(y0-py)*(y0-py);
      const a2=(x1-px)*(x1-px)+(y1-py)*(y1-py);
      const upperSegmentLength = Math.sqrt((x1-x0) ** 2 + (y1-y0) ** 2);
      const ux = upperSegmentLength > 0 ? (x1-x0) / upperSegmentLength : 1;
      const uy = upperSegmentLength > 0 ? (y1-y0) / upperSegmentLength : 0;
      const sinAngle = calculateSegmentSinAngle(
        {x0, y0, x1, y1},
        {x0: x2, y0: y2, x1: x3, y1: y3},
      );
      const jumpRadius = calculateWireJumpRadius(upperData.width, lowerData.width, sinAngle);
      const useSplineBridge = sinAngle < WIRE_JUMP_SPLINE_SIN_ANGLE;
      const bridgeHalfLength = useSplineBridge
        ? jumpRadius * clamp(1 / Math.max(sinAngle, WIRE_JUMP_MIN_SIN_ANGLE), 1.15, WIRE_JUMP_SPLINE_MAX_LENGTH_FACTOR)
        : jumpRadius;
      const min_a=bridgeHalfLength*bridgeHalfLength;
      if(!(a1>min_a && a2>min_a)) continue;

      const xs1 = px - ux * bridgeHalfLength;
      const ys1 = py - uy * bridgeHalfLength;
      const xs2 = px + ux * bridgeHalfLength;
      const ys2 = py + uy * bridgeHalfLength;
      const normalX = -uy;
      const normalY = ux;
      const bridgeHeight = useSplineBridge
        ? clamp(jumpRadius * WIRE_JUMP_SPLINE_HEIGHT_FACTOR, 3, 12)
        : jumpRadius;
      const bridgePath = useSplineBridge
        ? `Q ${px + normalX * bridgeHeight} ${py + normalY * bridgeHeight} ${xs2} ${ys2}`
        : `A ${jumpRadius} ${jumpRadius} 0 0 0 ${xs2} ${ys2}`;
      const distanceFromSegmentStart = Math.sqrt(a1);

      crossings.push({
        x: px,
        y: py,
        segmentIndex: k,
        partnerId: lowerId,
        partnerSegmentIndex: m,
        xs1,
        xs2,
        ys1,
        ys2,
        radius: jumpRadius,
        bridgePath,
        bridgeStartDistance: distanceFromSegmentStart - bridgeHalfLength,
        bridgeEndDistance: distanceFromSegmentStart + bridgeHalfLength,
        bridgeHeight,
        shouldDrawHalo: canonicalizeColorForCompare(upperData.color) === canonicalizeColorForCompare(lowerData.color),
        distanceFromSegmentStart,
      });
    }
  }
  return crossings;
};

// Paths of one wire from its segments and the crossings it jumps over.
export const drawWire = (
  segments: WireSegment[],
  data: EdgeDataType,
  intersections: intersectionPoint[],
): WireDrawing => {
  const haloPaths = [] as WireHaloPath[];
  const segmentPaths = segments.map((segment, i) => {
    const {segmentSourceX, segmentSourceY, segmentTargetX, segmentTargetY} = segment;
    let edgePath = `M${segmentSourceX} ${segmentSourceY}`;
    const thisIntersect = intersections.filter((value) => value.segmentIndex === i);
    thisIntersect.sort((a, b) => a.distanceFromSegmentStart - b.distanceFromSegmentStart);

    const segmentLength = Math.sqrt((segmentTargetX - segmentSourceX) ** 2 + (segmentTargetY - segmentSourceY) ** 2);
    const ux = segmentLength > 0 ? (segmentTargetX - segmentSourceX) / segmentLength : 1;
    const uy = segmentLength > 0 ? (segmentTargetY - segmentSourceY) / segmentLength : 0;
    const normalX = -uy;
    const normalY = ux;
    const mergeGap = Math.max(WIRE_JUMP_MERGE_GAP, finiteNumberOr(data.width, 1) * 0.5);
    let intersectionGroup = [] as intersectionPoint[];

    const appendIntersectionGroup = (group: intersectionPoint[]) => {
      if(group.length===0) return;

      if(group.length===1) {
        const intersection = group[0];
        const bridgeSegmentPath = `M${intersection.xs1} ${intersection.ys1} ${intersection.bridgePath}`;
        edgePath = edgePath + ` L${intersection.xs1} ${intersection.ys1} ${intersection.bridgePath}`;
        if(intersection.shouldDrawHalo) {
          haloPaths.push({
            path: bridgeSegmentPath,
            width: finiteNumberOr(data.width, 1) + WIRE_JUMP_HALO_WIDTH_EXTRA,
          });
        }
        return;
      }

      const startDistance = clamp(
        Math.min(...group.map((intersection) => intersection.bridgeStartDistance)),
        0,
        segmentLength,
      );
      const endDistance = clamp(
        Math.max(...group.map((intersection) => intersection.bridgeEndDistance)),
        0,
        segmentLength,
      );
      const startX = segmentSourceX + ux * startDistance;
      const startY = segmentSourceY + uy * startDistance;
      const endX = segmentSourceX + ux * endDistance;
      const endY = segmentSourceY + uy * endDistance;
      const centerDistance = (startDistance + endDistance) / 2;
      const centerX = segmentSourceX + ux * centerDistance;
      const centerY = segmentSourceY + uy * centerDistance;
      const bridgeHeight = clamp(
        Math.max(...group.map((intersection) => intersection.bridgeHeight)) +
          Math.min(group.length - 1, 2) * WIRE_JUMP_MERGED_HEIGHT_EXTRA,
        WIRE_JUMP_MIN_RADIUS,
        WIRE_JUMP_MAX_RADIUS,
      );
      const bridgePath = `Q ${centerX + normalX * bridgeHeight} ${centerY + normalY * bridgeHeight} ${endX} ${endY}`;
      const bridgeSegmentPath = `M${startX} ${startY} ${bridgePath}`;
      edgePath = edgePath + ` L${startX} ${startY} ${bridgePath}`;
      if(group.some((intersection) => intersection.shouldDrawHalo)) {
        haloPaths.push({
          path: bridgeSegmentPath,
          width: finiteNumberOr(data.width, 1) + WIRE_JUMP_HALO_WIDTH_EXTRA,
        });
      }
    };

    for(const intersection of thisIntersect) {
      const groupEndDistance = intersectionGroup.length > 0
        ? Math.max(...intersectionGroup.map((groupIntersection) => groupIntersection.bridgeEndDistance))
        : undefined;
      if(groupEndDistance !== undefined && intersection.bridgeStartDistance > groupEndDistance + mergeGap) {
        appendIntersectionGroup(intersectionGroup);
        intersectionGroup = [];
      }
      intersectionGroup.push(intersection);
    }
    appendIntersectionGroup(intersectionGroup);

    return edgePath + ` L${segmentTargetX} ${segmentTargetY}`;
  });
  return {segmentPaths, haloPaths};
};

const sameDrawing = (a: WireDrawing, b: WireDrawing) => (
  a.segmentPaths.length === b.segmentPaths.length
  && a.segmentPaths.every((path, index) => path === b.segmentPaths[index])
  && a.haloPaths.length === b.haloPaths.length
  && a.haloPaths.every((halo, index) => halo.path === b.haloPaths[index].path && halo.width === b.haloPaths[index].width)
);

type WireInput = {geometry: WireGeometry; data: EdgeDataType};

type PairEntry = {
  first: WireInput;
  second: WireInput;
  upperId: string;
  crossings: intersectionPoint[];
};

type WireEntry = {
  geometry: WireGeometry;
  data: EdgeDataType;
  crossingLists: intersectionPoint[][];
  drawing: WireDrawing;
};

// Results of the last calculation, reused while their inputs (geometry and data objects) stay the same.
export type WireDrawingState = {
  drawings: ReadonlyMap<string, WireDrawing>;
  pairs: ReadonlyMap<string, PairEntry>;
  wires: ReadonlyMap<string, WireEntry>;
};

const sameInput = (a: WireInput, b: WireInput) => a.geometry === b.geometry && a.data === b.data;

const sameLists = (a: intersectionPoint[][], b: intersectionPoint[][]) => (
  a.length === b.length && a.every((list, index) => list === b[index])
);

// Drawings of all wires. Each pair of wires is checked once (only when their bounding boxes overlap), and
// only again when one of the two wires changed. A wire is drawn again only when its geometry, its data or its
// crossings changed; otherwise it keeps its drawing object, so React does not render it again.
export const computeWireDrawings = (
  edges: readonly Edge[],
  geometries: ReadonlyMap<string, WireGeometry>,
  previous?: WireDrawingState,
): WireDrawingState => {
  const wires = edges
    .map((edge, index) => ({edge, index, geometry: geometries.get(edge.id), data: edge.data as EdgeDataType | undefined}))
    .filter((wire): wire is {edge: Edge; index: number; geometry: WireGeometry; data: EdgeDataType} => (
      wire.geometry !== undefined && wire.data !== undefined
    ));

  // Crossings per upper wire, grouped by the index of the lower wire: the earlier calculation went through the
  // other wires in list order, and the order decides ties.
  const pairs = new Map<string, PairEntry>();
  const crossingsByUpper = new Map<string, Array<{lowerIndex: number; crossings: intersectionPoint[]}>>();
  for (let a = 0; a < wires.length; a++) {
    for (let b = a + 1; b < wires.length; b++) {
      if(!boundsOverlap(wires[a].geometry.bounds, wires[b].geometry.bounds)) continue;
      const [upper, lower] = isRenderedAbove(edges, wires[a].index, wires[b].index)
        ? [wires[a], wires[b]]
        : [wires[b], wires[a]];
      const key = `${wires[a].edge.id}\u0000${wires[b].edge.id}`;
      const first = {geometry: wires[a].geometry, data: wires[a].data};
      const second = {geometry: wires[b].geometry, data: wires[b].data};
      const before = previous?.pairs.get(key);
      const crossings = before && before.upperId === upper.edge.id
        && sameInput(before.first, first) && sameInput(before.second, second)
        ? before.crossings
        : findCrossings(upper.geometry.segments, upper.data, lower.edge.id, lower.geometry.segments, lower.data);
      // Pairs without a crossing are kept as well, so they are not checked again while both wires stay the same.
      pairs.set(key, {first, second, upperId: upper.edge.id, crossings});
      if(crossings.length === 0) continue;
      const list = crossingsByUpper.get(upper.edge.id) ?? [];
      list.push({lowerIndex: lower.index, crossings});
      crossingsByUpper.set(upper.edge.id, list);
    }
  }

  const drawings = new Map<string, WireDrawing>();
  const wireEntries = new Map<string, WireEntry>();
  wires.forEach(({edge, geometry, data}) => {
    const crossingLists = (crossingsByUpper.get(edge.id) ?? [])
      .sort((x, y) => x.lowerIndex - y.lowerIndex)
      .map((entry) => entry.crossings);
    const before = previous?.wires.get(edge.id);
    let drawing: WireDrawing;
    if(before && before.geometry === geometry && before.data === data && sameLists(before.crossingLists, crossingLists)) {
      drawing = before.drawing;
    } else {
      drawing = drawWire(geometry.segments, data, crossingLists.flat());
      if(before && sameDrawing(before.drawing, drawing)) drawing = before.drawing;
    }
    drawings.set(edge.id, drawing);
    wireEntries.set(edge.id, {geometry, data, crossingLists, drawing});
  });
  return {drawings, pairs, wires: wireEntries};
};
