import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

import {
  AUTOSAVE_KEY,
  collectPageProblems,
  dragMouse,
  findDraggableComponent,
  findEmptyCanvasPoint,
  findFreePins,
  findWirePoint,
  hasUnsavedChangesWarning,
  isolate,
  openExample,
  settle,
} from './helpers';

// Safety net for WR7 (diagram actions, immutable data): actions the main regression (diagram.spec.ts) does not
// cover. Each one must (1) give the result stored in tests/e2e/golden/actions.<name>.json, (2) be undone and
// redone completely (whole node and wire data) and (3) set and clear the unsaved state.
// Refresh the references only for intended changes: `npm run e2e:update -- -g actions`.

const GOLDEN_DIR = path.resolve('tests/e2e/golden');
const GEOMETRY_TOLERANCE = 0.25;

type RawNode = { id: string; position: { x: number; y: number }; data: Record<string, unknown> };
type RawEdge = {
  id: string; source: string; target: string; sourceHandle?: string | null; targetHandle?: string | null;
  data: Record<string, unknown>;
};
type Diagram = { nodes: RawNode[]; edges: RawEdge[] };

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

// The whole saved diagram without view state (selection, measurements), ordered by id.
const readDiagram = async (page: Page): Promise<Diagram> => {
  await settle(page);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const raw = await page.evaluate((key) => localStorage.getItem(key), AUTOSAVE_KEY);
  const diagram = (JSON.parse(raw ?? '{}') as { diagram: Diagram }).diagram;
  return {
    nodes: diagram.nodes.map(({ id, position, data }) => ({ id, position, data })).sort(byId),
    edges: diagram.edges.map(({ id, source, target, sourceHandle, targetHandle, data }) => (
      { id, source, target, sourceHandle, targetHandle, data }
    )).sort(byId),
  };
};

const pinId = (entry: unknown) => (entry as { hid: string }).hid;

const stableId = (id: string) => (/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(id) ? 'new' : id);

// What an action can change, small enough to review. New elements get names by position.
const summarize = (diagram: Diagram, before: Diagram) => {
  const known = new Set([...before.nodes.map((node) => node.id), ...before.edges.map((edge) => `edge:${edge.id}`)]);
  const rename = new Map<string, string>();
  diagram.nodes.filter((node) => !known.has(node.id))
    .sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y)
    .forEach((node, index) => rename.set(node.id, `new-${index}`));
  const nodeName = (id: string) => rename.get(id) ?? id;
  const freshEdgeKey = (edge: RawEdge) => `${nodeName(edge.source)}|${edge.sourceHandle}>${nodeName(edge.target)}|${edge.targetHandle}`;
  diagram.edges.filter((edge) => !known.has(`edge:${edge.id}`))
    .sort((a, b) => freshEdgeKey(a).localeCompare(freshEdgeKey(b)))
    .forEach((edge, index) => rename.set(`edge:${edge.id}`, `new-wire-${index}`));

  // Only the elements that differ from the diagram before the action.
  const changed = <T extends { id: string }>(now: T[], then: T[]) => {
    const old = new Map(then.map((element) => [element.id, JSON.stringify(element)]));
    return now.filter((element) => old.get(element.id) !== JSON.stringify(element));
  };
  const removed = (now: Array<{ id: string }>, then: Array<{ id: string }>) => {
    const ids = new Set(now.map((element) => element.id));
    return then.filter((element) => !ids.has(element.id)).map((element) => element.id);
  };
  return {
    // Ids of elements an earlier step created are random; only their number is compared.
    removedNodes: removed(diagram.nodes, before.nodes).map(stableId),
    removedWires: removed(diagram.edges, before.edges).map(stableId),
    nodes: Object.fromEntries(changed(diagram.nodes, before.nodes).map((node) => [nodeName(node.id), {
      technicalID: node.data.technicalID,
      position: node.position,
      rotation: node.data.rotation,
      nodeLength: node.data.nodeLength,
      physLengths: node.data.physLengths,
      repeatedPins: (node.data.repeatedHandleArray as unknown[] | undefined)?.map(pinId),
      pinColors: (node.data.handles as Array<{ borderColor?: string }>).length === 1
        ? (node.data.handles as Array<{ borderColor?: string }>)[0].borderColor
        : undefined,
    }]).sort(([a], [b]) => String(a).localeCompare(String(b)))),
    wires: Object.fromEntries(changed(diagram.edges, before.edges).map((edge) => [
      rename.get(`edge:${edge.id}`) ?? edge.id,
      {
        from: `${nodeName(edge.source)}|${edge.sourceHandle}`,
        to: `${nodeName(edge.target)}|${edge.targetHandle}`,
        edgePoints: (edge.data.edgePoints as Array<{ x: number; y: number }> | undefined)?.map(({ x, y }) => ({ x, y })),
        color: edge.data.color,
        width: edge.data.width,
        physLength: edge.data.physLength,
        physCrosssection: edge.data.physCrosssection,
      },
    ]).sort(([a], [b]) => String(a).localeCompare(String(b)))),
  };
};

const differences = (expected: unknown, actual: unknown, keys: string[] = []): string[] => {
  if (expected === actual) return [];
  if (typeof expected === 'number' && typeof actual === 'number' && Math.abs(expected - actual) <= GEOMETRY_TOLERANCE
    && keys.some((key) => key === 'position' || key === 'edgePoints')) return [];
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object') {
    return [...new Set([...Object.keys(expected), ...Object.keys(actual)])].flatMap((key) => differences(
      (expected as Record<string, unknown>)[key],
      (actual as Record<string, unknown>)[key],
      [...keys, key],
    ));
  }
  return [`${keys.join('.')}: expected ${JSON.stringify(expected)?.slice(0, 200)}, got ${JSON.stringify(actual)?.slice(0, 200)}`];
};

// Opens the example and saves it, so that the diagram counts as unchanged.
const openSaved = async (page: Page, context: BrowserContext, file: string) => {
  await isolate(context);
  await page.addInitScript(() => {
    delete (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker;
  });
  const problems = collectPageProblems(page);
  await openExample(page, file);
  await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Save model$/ }).click(),
  ]);
  await settle(page);
  expect(await hasUnsavedChangesWarning(page), 'saved after "Save model"').toBe(false);
  return problems;
};

const clickEmptyCanvas = async (page: Page) => {
  const empty = await findEmptyCanvasPoint(page);
  expect(empty, 'an empty point on the canvas').not.toBeNull();
  if (empty) await page.mouse.click(empty.x, empty.y);
  await page.waitForTimeout(300);
};

// Runs `act` as one user action and checks result, undo, redo and unsaved state.
const checkAction = async (
  page: Page,
  name: string,
  act: () => Promise<void>,
  options: { undoSteps?: number } = {},
) => {
  const before = await readDiagram(page);
  await act();
  await clickEmptyCanvas(page);
  const after = await readDiagram(page);
  expect(after, `${name}: the action changes the diagram`).not.toEqual(before);
  expect(await hasUnsavedChangesWarning(page), `${name}: unsaved after the action`).toBe(true);

  const undoSteps = options.undoSteps ?? 1;
  for (let step = 0; step < undoSteps; step += 1) await page.keyboard.press('Control+z');
  const undone = await readDiagram(page);
  expect(differences(before, undone), `${name}: undo restores the diagram`).toEqual([]);
  expect(await hasUnsavedChangesWarning(page), `${name}: saved again after undo`).toBe(false);

  for (let step = 0; step < undoSteps; step += 1) await page.keyboard.press('Control+y');
  const redone = await readDiagram(page);
  expect(differences(after, redone), `${name}: redo restores the result`).toEqual([]);

  const summary = summarize(after, before);
  const goldenFile = path.join(GOLDEN_DIR, `actions.${name}.json`);
  const mode = test.info().config.updateSnapshots;
  if (mode === 'all' || mode === 'changed' || !fs.existsSync(goldenFile)) {
    fs.writeFileSync(goldenFile, `${JSON.stringify(summary, null, 1)}\n`);
    expect(mode === 'all' || mode === 'changed', `reference ${goldenFile} was missing and has been written`).toBe(true);
  } else {
    const golden = JSON.parse(fs.readFileSync(goldenFile, 'utf8')) as unknown;
    expect(differences(golden, JSON.parse(JSON.stringify(summary))), `${name}: result`).toEqual([]);
  }
  return { before, after };
};

// Screen point in the middle of the longest visible segment of one wire.
const pointOnWire = (page: Page, id: string) => page.evaluate((edgeId) => {
  const found: Array<{ x: number; y: number; length: number }> = [];
  document.querySelectorAll<SVGPathElement>(`.react-flow__edge[data-id="${edgeId}"] path.react-flow__edge-interaction`).forEach((wirePath) => {
    const length = wirePath.getTotalLength();
    const matrix = wirePath.getScreenCTM();
    if (!matrix) return;
    for (const part of [0.5, 0.3, 0.7]) {
      const point = wirePath.getPointAtLength(length * part);
      const x = point.x * matrix.a + point.y * matrix.c + matrix.e;
      const y = point.x * matrix.b + point.y * matrix.d + matrix.f;
      if (document.elementFromPoint(x, y) === wirePath) {
        found.push({ x, y, length });
        break;
      }
    }
  });
  return found.sort((a, b) => b.length - a.length)[0] ?? null;
}, id);

const usedPins = (diagram: Diagram) => diagram.edges.flatMap((edge) => [
  `${edge.source}|${edge.sourceHandle}`,
  `${edge.target}|${edge.targetHandle}`,
]);

const stripOf = (diagram: Diagram) => {
  const strip = diagram.nodes.find((node) => Number(node.data.nodeLength ?? 1) > 1 && node.data.resizableX);
  expect(strip, 'a resizable strip').toBeTruthy();
  return strip as RawNode;
};

// Middle of a pin on screen, also outside the work area of findFreePins (long strips reach below it).
const pinPoint = (page: Page, key: string) => page.evaluate((pinKey) => {
  const [nodeId, handleId] = pinKey.split('|');
  const handle = document.querySelector<HTMLElement>(`.react-flow__handle[data-nodeid="${nodeId}"][data-handleid="${handleId}"]`);
  if (!handle) return null;
  const rect = handle.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  return document.elementFromPoint(x, y) === handle ? { x, y } : null;
}, key);

const lengthsOf = (node: RawNode | undefined) => (node?.data.physLengths as Array<{ startIndex: number; length?: number }>);

// A point on a component that selects it (not a pin or control).
const gripOf = (page: Page, id: string) => page.evaluate((nodeId) => {
  const node = document.querySelector<HTMLElement>(`.react-flow__node[data-id="${nodeId}"]`);
  if (!node) return null;
  const rect = node.getBoundingClientRect();
  for (const fy of [0.5, 0.3, 0.7]) {
    for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) {
      const x = rect.left + rect.width * fx;
      const y = rect.top + rect.height * fy;
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit.closest('.react-flow__node') !== node) continue;
      if (hit.closest('.react-flow__handle, .nodrag, input, textarea, button')) continue;
      return { x, y };
    }
  }
  return null;
}, id);

const selectComponent = async (page: Page, id: string) => {
  const grip = await gripOf(page, id);
  expect(grip, `a free point on component ${id}`).not.toBeNull();
  if (grip) await page.mouse.click(grip.x, grip.y);
  await page.waitForTimeout(400);
};

const toolbarButton = (page: Page, icon: string) => page.locator(`.component-node-toolbar button:has(.anticon-${icon})`);

test('actions: a wire on a middle pin divides the strip', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example3.json');
  const strip = stripOf(await readDiagram(page));
  const { after } = await checkAction(page, 'strip-divide', async () => {
    const pins = await findFreePins(page, usedPins(await readDiagram(page)));
    const middle = await pinPoint(page, `${strip.id}|DATA_middle_1`);
    const other = pins.find((pin) => pin.node !== strip.id);
    expect(middle && other, 'a free middle pin and a free pin elsewhere').toBeTruthy();
    if (middle && other) await dragMouse(page, other, middle);
  });
  expect(lengthsOf(after.nodes.find((node) => node.id === strip.id)).length).toBe(lengthsOf(strip).length + 1);
  expect(problems).toEqual([]);
});

test('actions: deleting the middle wires merges the strip lengths', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example3.json');
  const start = await readDiagram(page);
  const strip = stripOf(start);
  const middleWires = start.edges.filter((edge) => (
    (edge.source === strip.id && /middle/.test(edge.sourceHandle ?? ''))
    || (edge.target === strip.id && /middle/.test(edge.targetHandle ?? ''))
  ));
  expect(middleWires.length).toBeGreaterThan(0);
  const { after } = await checkAction(page, 'strip-merge', async () => {
    for (const wire of middleWires) {
      if (!(await readDiagram(page)).edges.some((edge) => edge.id === wire.id)) continue;
      const point = await pointOnWire(page, wire.id);
      expect(point, `a visible point on wire ${wire.id}`).not.toBeNull();
      if (!point) return;
      await page.mouse.click(point.x, point.y);
      await page.waitForTimeout(400);
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(300);
    }
  }, { undoSteps: middleWires.length });
  expect(lengthsOf(after.nodes.find((node) => node.id === strip.id)).length).toBe(1);
  expect(problems).toEqual([]);
});

test('actions: deleting the branch at a solder joint merges the wire again', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example2.json');
  const start = await readDiagram(page);
  const pins = await findFreePins(page, usedPins(start));
  const target = await findWirePoint(page);
  expect(pins[0] && target, 'a free pin and a wire').toBeTruthy();
  if (!pins[0] || !target) return;
  await dragMouse(page, pins[0], target);
  await clickEmptyCanvas(page);
  const joined = await readDiagram(page);
  const branch = joined.edges.find((edge) => (
    !start.edges.some((old) => old.id === edge.id) && `${edge.source}|${edge.sourceHandle}` === pins[0].key
  ));
  expect(branch, 'the new branch wire').toBeTruthy();
  if (!branch) return;
  // The saved state is now "with the branch".
  await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Save model$/ }).click(),
  ]);
  const { after } = await checkAction(page, 'joint-merge', async () => {
    const point = await pointOnWire(page, branch.id);
    expect(point, 'a visible point on the branch').not.toBeNull();
    if (!point) return;
    await page.mouse.click(point.x, point.y);
    await page.waitForTimeout(400);
    await page.keyboard.press('Backspace');
  });
  expect(after.nodes.length).toBe(start.nodes.length);
  expect(after.edges.length).toBe(start.edges.length);
  expect(problems).toEqual([]);
});

test('actions: enlarge and shorten a strip', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example1.json');
  const strip = stripOf(await readDiagram(page));
  const enlarged = await checkAction(page, 'strip-enlarge', async () => {
    await selectComponent(page, strip.id);
    await toolbarButton(page, 'arrows-alt').click();
  });
  expect(enlarged.after.nodes.find((node) => node.id === strip.id)?.data.nodeLength).toBe(Number(strip.data.nodeLength) + 1);
  await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Save model$/ }).click(),
  ]);
  const shortened = await checkAction(page, 'strip-shorten', async () => {
    await selectComponent(page, strip.id);
    await toolbarButton(page, 'shrink').click();
  });
  expect(shortened.after.nodes.find((node) => node.id === strip.id)?.data.nodeLength).toBe(Number(strip.data.nodeLength));
  expect(problems).toEqual([]);
});

test('actions: enter the length of a strip section', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example3.json');
  const strip = stripOf(await readDiagram(page));
  const { after } = await checkAction(page, 'strip-length', async () => {
    await selectComponent(page, strip.id);
    const input = page.locator(`.react-flow__node[data-id="${strip.id}"] .ant-input-number-input`).first();
    await input.click();
    await input.fill('7');
    await page.waitForTimeout(300);
  });
  expect(lengthsOf(after.nodes.find((node) => node.id === strip.id))[0].length).toBe(7);
  expect(problems).toEqual([]);
});

test('actions: copy a component', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example3.json');
  const strip = stripOf(await readDiagram(page));
  const { before, after } = await checkAction(page, 'copy', async () => {
    await selectComponent(page, strip.id);
    await toolbarButton(page, 'copy').click();
  });
  expect(after.nodes.length).toBe(before.nodes.length + 1);
  expect(problems).toEqual([]);
});

test('actions: drag a new corner point of a wire', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example2.json');
  const component = await findDraggableComponent(page);
  expect(component).not.toBeNull();
  await checkAction(page, 'corner-point', async () => {
    const wire = await findWirePoint(page);
    expect(wire, 'a visible wire').not.toBeNull();
    if (!wire) return;
    await page.mouse.click(wire.x, wire.y);
    await page.waitForTimeout(400);
    // The round handle in the middle of the first segment adds a corner point.
    const handle = page.locator('.react-flow__edgelabel-renderer > div[style*="z-index: 20"] > div > div').first();
    const box = await handle.boundingBox();
    expect(box, 'a handle to add a corner point').not.toBeNull();
    if (!box) return;
    const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await dragMouse(page, from, { x: from.x + 40, y: from.y + 30 });
  });
  expect(problems).toEqual([]);
});

test('actions: drag a wire segment', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example2.json');
  await checkAction(page, 'segment', async () => {
    const wire = await findWirePoint(page);
    expect(wire, 'a visible wire').not.toBeNull();
    if (!wire) return;
    await page.mouse.click(wire.x, wire.y);
    await page.waitForTimeout(400);
    const grip = await page.evaluate(() => {
      for (const part of document.querySelectorAll<HTMLElement>('.react-flow__edgelabel-renderer > div[style*="z-index: 1;"] > div > div')) {
        const rect = part.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        if (document.elementFromPoint(x, y) === part) return { x, y, horizontal: rect.width > rect.height };
      }
      return null;
    });
    expect(grip, 'a segment grip').not.toBeNull();
    if (!grip) return;
    await dragMouse(page, grip, { x: grip.x + (grip.horizontal ? 0 : 40), y: grip.y + (grip.horizontal ? 40 : 0) });
  });
  expect(problems).toEqual([]);
});

const undoButton = (page: Page) => page.locator('button[title="Undo (Ctrl+Z)"]');

test('actions: typing into a field is one undo step, focus alone none', async ({ page, context }) => {
  const problems = await openSaved(page, context, 'example3.json');
  const strip = stripOf(await readDiagram(page));
  const before = await readDiagram(page);
  await selectComponent(page, strip.id);
  const input = page.locator(`.react-flow__node[data-id="${strip.id}"] .ant-input-number-input`).first();
  await input.click();
  await expect(undoButton(page)).toBeDisabled();

  await input.fill('');
  await input.pressSequentially('12', { delay: 100 });
  await page.waitForTimeout(300);
  expect(lengthsOf((await readDiagram(page)).nodes.find((node) => node.id === strip.id))[0].length).toBe(12);
  await clickEmptyCanvas(page);
  await undoButton(page).click();
  expect(differences(before, await readDiagram(page)), 'one undo restores the diagram').toEqual([]);
  await expect(undoButton(page)).toBeDisabled();

  // Neither focusing a field nor deleting without a selection discards the redo step.
  const redoButton = page.locator('button[title^="Redo"]');
  await expect(redoButton).toBeEnabled();
  await clickEmptyCanvas(page);
  await page.locator('button[title="delete selected"]').click();
  await expect(redoButton).toBeEnabled();
  await expect(undoButton(page)).toBeDisabled();
  await selectComponent(page, strip.id);
  await input.click();
  await expect(redoButton).toBeEnabled();
  expect(problems).toEqual([]);
});
