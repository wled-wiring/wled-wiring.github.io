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
const MIDDLE_HANDLES = '.react-flow__edgelabel-renderer > div[style*="z-index: 20"] > div > div';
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

// Middle of the first corner (or midpoint) handle that can be hit.
const findCornerHandle = (page: Page, handleSelector = CORNER_HANDLES) => page.evaluate((selector) => {
  const handles = [...document.querySelectorAll<HTMLElement>(selector)];
  for (let index = 0; index < handles.length; index += 1) {
    const rect = handles[index].getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (document.elementFromPoint(x, y) === handles[index]) return { x, y, index };
  }
  return null;
}, handleSelector);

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

// A point of a component that selects it (not a pin or control).
const selectComponent = async (page: Page, id: string) => {
  const point = await page.evaluate((nodeId) => {
    const node = document.querySelector<HTMLElement>(`.react-flow__node[data-id="${nodeId}"]`)!;
    const rect = node.getBoundingClientRect();
    for (const fy of [0.5, 0.3, 0.7]) {
      for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) {
        const x = rect.left + rect.width * fx;
        const y = rect.top + rect.height * fy;
        const hit = document.elementFromPoint(x, y);
        if (hit?.closest('.react-flow__node') !== node || hit.closest('.react-flow__handle, .nodrag, input, button')) continue;
        return { x, y };
      }
    }
    return null;
  }, id);
  expect(point, `a free point on component ${id}`).not.toBeNull();
  await page.mouse.click(point!.x, point!.y);
  await page.waitForTimeout(400);
};

const stripOf = async (page: Page) => (
  (await readSavedDiagram(page)).nodes.find((node) => Number(node.nodeLength ?? 1) > 1)!
);

test('strip: the drag handle changes the length', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await restoreExampleAutosave(page, 'example1.json');
  const strip = await stripOf(page);
  await selectComponent(page, strip.id);
  const handle = page.locator(`.react-flow__node[data-id="${strip.id}"] [role="slider"]`);
  const box = await handle.boundingBox();
  expect(box, 'the resize handle').not.toBeNull();
  const from = { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
  const rotation = Number(strip.rotation ?? 0);
  // Outwards along the strip.
  const step = { 0: { x: 90, y: 0 }, 90: { x: 0, y: 90 }, 180: { x: -90, y: 0 }, 270: { x: 0, y: -90 } }[rotation as 0 | 90 | 180 | 270];
  await dragMouse(page, from, { x: from.x + step.x, y: from.y + step.y });
  const longer = (await readSavedDiagram(page)).nodes.find((node) => node.id === strip.id)!;
  expect(Number(longer.nodeLength)).toBeGreaterThan(Number(strip.nodeLength));

  await page.keyboard.press('Control+z');
  await settle(page);
  expect((await readSavedDiagram(page)).nodes.find((node) => node.id === strip.id)!.nodeLength).toBe(strip.nodeLength);
  expect(problems).toEqual([]);
});

test('pin menu: the messages of a connection are shown once', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await restoreExampleAutosave(page, 'example1.json');
  const strip = await stripOf(page);
  await selectComponent(page, strip.id);
  // "Start connection" is the first button with an icon of the app's own.
  await page.locator('.component-node-toolbar button:has(span.anticon:not([class*="anticon-"]))').first().click();
  await page.locator('.ant-popover:visible .ant-select').click();
  await page.locator('.ant-select-dropdown:visible .ant-select-item-option').first().click();
  await expect(page.locator('.ant-message-notice')).toHaveCount(1);
  await expect(page.locator('.ant-message-notice')).toContainText('Source pin/connector is selected');
  expect(problems).toEqual([]);
});

test('wire toolbar: same size on screen at every zoom', async ({ page, context }) => {
  const problems = await open(page, context);
  const id = await selectBentWire(page, (point) => page.mouse.click(point.x, point.y));
  const toolbar = page.locator(`.react-flow__edge-toolbar[data-id="${id}"]`);
  const before = await toolbar.boundingBox();
  const zoomBefore = await zoomOf(page);
  await page.locator('.react-flow__controls-zoomin, .react-flow__pane').first().hover();
  await page.mouse.move(before!.x, before!.y + 100);
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(500);
  expect(await zoomOf(page), 'zoomed').toBeGreaterThan(zoomBefore * 1.2);
  const after = await toolbar.boundingBox();
  expect(after!.width).toBeCloseTo(before!.width, 0);
  expect(after!.height).toBeCloseTo(before!.height, 0);
  expect(problems).toEqual([]);
});

test('corner point: a fast pointer does not lose it', async ({ page, context }) => {
  const problems = await open(page, context);
  const id = await selectBentWire(page, (point) => page.mouse.click(point.x, point.y));
  const before = await pointsOf(page, id);
  const handle = (await findCornerHandle(page))!;
  const zoom = await zoomOf(page);
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  // Two jumps further than the 500 px area that caught the pointer before.
  await page.mouse.move(handle.x + 500, handle.y + 420);
  await page.mouse.move(handle.x - 90, handle.y - 70);
  await page.mouse.up();
  await page.waitForTimeout(300);
  expectCornerMoved(before, await pointsOf(page, id), handle.index, { x: -90 / zoom, y: -70 / zoom });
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

    await page.keyboard.press('Control+z');
    await settle(page);
    expect(await pointsOf(page, id)).toEqual(before);

    // Selecting the wire again brings the handles back.
    await page.touchscreen.tap(20, 600);
    await page.waitForTimeout(400);
    const select = async () => {
      await selectBentWire(page, (point) => page.touchscreen.tap(point.x, point.y));
    };
    await select();
    const grip = await findSegmentGrip(page);
    expect(grip, 'a segment grip').not.toBeNull();
    const target = { x: grip!.x + (grip!.horizontal ? 0 : 40), y: grip!.y + (grip!.horizontal ? 40 : 0) };
    await dragTouch(page, grip!, target);
    expect(await pointsOf(page, id), 'the segment moved').not.toEqual(before);
    await page.keyboard.press('Control+z');
    await settle(page);

    // A midpoint follows the finger as a new corner point in the same touch.
    await page.touchscreen.tap(20, 600);
    await page.waitForTimeout(400);
    await select();
    const middle = await findCornerHandle(page, MIDDLE_HANDLES);
    expect(middle, 'a midpoint handle').not.toBeNull();
    await dragTouch(page, middle!, { x: middle!.x + 40, y: middle!.y + 30 });
    const added = await pointsOf(page, id);
    expect(added.length).toBe(before.length + 1);
    const corner = (await page.locator(CORNER_HANDLES).nth(middle!.index).boundingBox())!;
    expect(Math.abs(corner.x + corner.width / 2 - middle!.x - 40), 'new corner x').toBeLessThanOrEqual(8);
    expect(Math.abs(corner.y + corner.height / 2 - middle!.y - 30), 'new corner y').toBeLessThanOrEqual(8);
    expect(problems).toEqual([]);
  });
});
