import { describe, expect, it } from 'vitest';

import { snapDraggedCorner } from '../../src/wires/cornerSnap.ts';
import { createWireGeometry } from '../../src/wires/wireGeometry.ts';
import { placeWireToolbar } from '../../src/wires/wireToolbarPlacement.ts';

describe('snapDraggedCorner', () => {
  const previous = { x: 0, y: 0 };
  const next = { x: 100, y: 80 };

  it('takes over x or y of a neighbour within 5 px', () => {
    expect(snapDraggedCorner({ x: 3, y: 50 }, previous, next)).toEqual({ x: 0, y: 50 });
    expect(snapDraggedCorner({ x: 60, y: 76 }, previous, next)).toEqual({ x: 60, y: 80 });
  });

  it('jumps onto the straight line between the neighbours', () => {
    const snapped = snapDraggedCorner({ x: 52, y: 40 }, previous, next);
    expect(snapped.y / snapped.x).toBeCloseTo(0.8);
  });

  it('keeps a free position', () => {
    expect(snapDraggedCorner({ x: 70, y: 20 }, previous, next)).toEqual({ x: 70, y: 20 });
  });
});

describe('placeWireToolbar', () => {
  const flowRect = { left: 0, right: 800, top: 0, bottom: 600 };
  const toScreen = (point: { x: number; y: number }) => point;
  const place = (y: number, anchorX: number) => {
    const geometry = createWireGeometry({ x: 0, y }, [], { x: 800, y }, true);
    return placeWireToolbar({
      anchor: { x: anchorX, y, segmentIndex: 0 },
      segments: geometry.segments,
      cornerPoints: geometry.cornerPoints,
      flowRect,
      toScreen,
    });
  };

  it('puts it below a horizontal segment, centred on the pressed point', () => {
    expect(place(100, 200)).toEqual({ x: 105, y: 112 });
  });

  it('puts it above the segment at the lower edge and keeps it inside the canvas', () => {
    expect(place(590, 10)).toEqual({ x: 12, y: 544 });
  });
});
