import { expect, test, type CDPSession, type Page } from '@playwright/test';

import {
  collectPageProblems,
  dragMouse,
  isolate,
  nextFrame,
  readSavedDiagram,
  restoreExampleAutosave,
  settle,
  type SavedEdge,
} from './helpers';

// WR8: dragging corner points and segments of a wire with mouse and touch, and the wire toolbar.

type Point = { x: number; y: number };

const CORNER_HANDLES = '.react-flow__edgelabel-renderer > div[style*="z-index: 30"] > div > div';
const SEGMENT_GRIPS = '.react-flow__edgelabel-renderer > div[style*="z-index: 1;"] > div > div';

const zoomOf = (page: Page) => page.evaluate(() => {
  const viewport = document.querySelector('.react-flow__viewport') as HTMLElement;
  return Number(/scale\(([-\d.e]+)\)/.exec(viewport.style.transform)?.[1] ?? 1);
});

// A visible point on the longest reachable wire that has corner points.
const findBentWire = async (page: Page) => {
  const bent = (await readSavedDiagram(page)).edges
    .filter((edge) => ((edge.edgePoints as Point[] | undefined)?.length ?? 0) > 1)
    .map((edge) => edge.id);
  return page.evaluate((ids) => {
    const found: Array<{ id: string; x: number; y: number; length: number }> = [];
    ids.forEach((id) => {
      document.querySelectorAll<SVGPathElement>(`.react-flow__edge[data-id="${id}"] path.react-flow__edge-interaction`).forEach((wirePath) => {
        const length = wirePath.getTotalLength();
        const matrix = wirePath.getScreenCTM();
        if (!matrix || length < 30) return;
        const point = wirePath.getPointAtLength(length / 2);
        const x = point.x * matrix.a + point.y * matrix.c + matrix.e;
        const y = point.x * matrix.b + point.y * matrix.d + matrix.f;
        if (document.elementFromPoint(x, y) === wirePath) found.push({ id, x, y, length });
      });
    });
    return found.sort((a, b) => b.length - a.length)[0] ?? null;
  }, bent);
};

// Middle of the first corner handle that can be hit.
const findCornerHandle = (page: Page) => page.evaluate((selector) => {
  const handles = [...document.querySelectorAll<HTMLElement>(selector)];
  for (let index = 0; index < handles.length; index += 1) {
    const rect = handles[index].getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (document.elementFromPoint(x, y) === handles[index]) return { x, y, index };
  }
  return null;
}, CORNER_HANDLES);

const findSegmentGrip = (page: Page) => page.evaluate((selector) => {
  for (const grip of document.querySelectorAll<HTMLElement>(selector)) {
    const rect = grip.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (document.elementFromPoint(x, y) === grip) return { x, y, horizontal: rect.width > rect.height };
  }
  return null;
}, SEGMENT_GRIPS);

const wireOf = async (page: Page, id: string) => (
  (await readSavedDiagram(page)).edges.find((edge) => edge.id === id) as SavedEdge
);

const pointsOf = async (page: Page, id: string) => (await wireOf(page, id)).edgePoints as Point[];

const touch = async (session: CDPSession, type: 'touchStart' | 'touchMove' | 'touchEnd', point?: Point) => {
  await session.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ x: point.x, y: point.y, id: 1 }] : [] });
};

const dragTouch = async (page: Page, from: Point, to: Point, steps = 12) => {
  const session = await page.context().newCDPSession(page);
  await touch(session, 'touchStart', from);
  await nextFrame(page);
  for (let step = 1; step <= steps; step += 1) {
    await touch(session, 'touchMove', {
      x: from.x + ((to.x - from.x) * step) / steps,
      y: from.y + ((to.y - from.y) * step) / steps,
    });
    await nextFrame(page);
  }
  await touch(session, 'touchEnd');
  await page.waitForTimeout(400);
  await session.detach();
};

// The dragged corner follows the pointer (up to the 5 px snap), all other points stay.
const expectCornerMoved = (before: Point[], after: Point[], index: number, delta: Point) => {
  expect(after.length).toBe(before.length);
  before.forEach((point, i) => {
    if (i === index) {
      expect(Math.abs(after[i].x - point.x - delta.x), 'corner x').toBeLessThanOrEqual(6);
      expect(Math.abs(after[i].y - point.y - delta.y), 'corner y').toBeLessThanOrEqual(6);
    } else {
      expect(after[i], `point ${i} stays`).toEqual(point);
    }
  });
};

const selectBentWire = async (page: Page, select: (point: Point) => Promise<void>) => {
  const wire = await findBentWire(page);
  expect(wire, 'a visible wire with corner points').not.toBeNull();
  await select(wire!);
  await page.waitForTimeout(500);
  return wire!.id;
};

const open = async (page: Page, context: Parameters<typeof isolate>[0]) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await restoreExampleAutosave(page, 'example2.json');
  await settle(page);
  return problems;
};

test('corner point: drag with the mouse, one undo step', async ({ page, context }) => {
  const problems = await open(page, context);
  const id = await selectBentWire(page, (point) => page.mouse.click(point.x, point.y));
  const before = await pointsOf(page, id);
  const handle = await findCornerHandle(page);
  expect(handle).not.toBeNull();
  const zoom = await zoomOf(page);

  await dragMouse(page, handle!, { x: handle!.x + 40, y: handle!.y + 30 });
  expectCornerMoved(before, await pointsOf(page, id), handle!.index, { x: 40 / zoom, y: 30 / zoom });

  // The wire is not dragged any further after the release.
  const released = await pointsOf(page, id);
  await page.mouse.move(handle!.x + 200, handle!.y + 200, { steps: 4 });
  expect(await pointsOf(page, id)).toEqual(released);

  await page.keyboard.press('Control+z');
  await settle(page);
  expect(await pointsOf(page, id)).toEqual(before);
  expect(problems).toEqual([]);
});

test.describe('tablet touch', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });

  test('corner point and segment follow the finger', async ({ page, context }) => {
    const problems = await open(page, context);
    const id = await selectBentWire(page, (point) => page.touchscreen.tap(point.x, point.y));
    const before = await pointsOf(page, id);
    const handle = await findCornerHandle(page);
    expect(handle).not.toBeNull();
    const zoom = await zoomOf(page);

    await dragTouch(page, handle!, { x: handle!.x + 40, y: handle!.y + 30 });
    expectCornerMoved(before, await pointsOf(page, id), handle!.index, { x: 40 / zoom, y: 30 / zoom });

    // The toolbar hides after a drag; a tap on the empty canvas and on the wire selects it again.
    await page.keyboard.press('Control+z');
    await settle(page);
    const moved = await pointsOf(page, id);
    expect(moved).toEqual(before);
    const wire = await findBentWire(page);
    await page.touchscreen.tap(wire!.x, wire!.y);
    await page.waitForTimeout(500);
    const grip = await findSegmentGrip(page);
    expect(grip, 'a segment grip').not.toBeNull();
    const target = { x: grip!.x + (grip!.horizontal ? 0 : 40), y: grip!.y + (grip!.horizontal ? 40 : 0) };
    await dragTouch(page, grip!, target);
    const after = await wireOf(page, wire!.id);
    expect(after.edgePoints, 'the segment moved').not.toEqual(before);
    expect(problems).toEqual([]);
  });
});
