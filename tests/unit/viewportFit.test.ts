import { describe, expect, it } from 'vitest';
import { isRectVisibleInViewport } from '../../src/utils/viewportFitRequestStore';

describe('isRectVisibleInViewport', () => {
  const bounds = { x: 100, y: 50, width: 400, height: 200 };

  it('accepts a diagram that lies completely inside the canvas', () => {
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 1 }, 1000, 600)).toBe(true);
    expect(isRectVisibleInViewport(bounds, { x: -100, y: -50, zoom: 1 }, 400, 200)).toBe(true);
  });

  it('rejects a diagram that is cut off on any side', () => {
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 1 }, 390, 600)).toBe(false);
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 1 }, 1000, 200)).toBe(false);
    expect(isRectVisibleInViewport(bounds, { x: -101, y: -50, zoom: 1 }, 1000, 600)).toBe(false);
    expect(isRectVisibleInViewport(bounds, { x: 0, y: -51, zoom: 1 }, 1000, 600)).toBe(false);
  });

  it('takes the zoom into account', () => {
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 2 }, 1000, 600)).toBe(true);
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 2.1 }, 1000, 600)).toBe(false);
  });

  it('treats an unmeasured canvas as not visible', () => {
    expect(isRectVisibleInViewport(bounds, { x: 0, y: 0, zoom: 1 }, 0, 0)).toBe(false);
  });
});
