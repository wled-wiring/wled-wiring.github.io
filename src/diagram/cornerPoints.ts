import type { edgePoint } from '../types';

// Corner points of a wire. Both functions return a new list and leave the given one untouched.

export const insertCornerPoint = (
  points: readonly edgePoint[] | undefined,
  index: number,
  point: edgePoint,
): edgePoint[] => {
  const result = [...(points ?? [])];
  result.splice(index, 0, {x: point.x, y: point.y});
  return result;
};

export const setCornerPoint = (
  points: readonly edgePoint[] | undefined,
  index: number,
  point: edgePoint,
): edgePoint[] => {
  const result = [...(points ?? [])];
  result[index] = {x: point.x, y: point.y};
  return result;
};
