import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

import {
  AUTOSAVE_KEY,
  collectPageProblems,
  findEmptyCanvasPoint,
  findWirePoint,
  isolate,
  openExample,
  settle,
} from './helpers';

// Regression test for the display marks (WR5): diagram check, simulation, wire network, component update,
// wire info box and its wire. After each step the mark styles of every node and wire are compared with a
// stored reference (tests/e2e/golden/marks.*.json). While marks are shown, the model file written by "Save model"
// must not contain a display mark (checked where opening the export panel keeps the marks: wire info box, wire
// network, component update; check and simulation marks end with their panel). tests/unit/wr5.test.ts guards
// the sources against writing the keys again.
// Refresh the reference only for intended changes: `npm run e2e:update -- -g marks`.

const GOLDEN_DIR = path.resolve('tests/e2e/golden');

// Data keys that only describe the display. None of them may reach the saved diagram.
const DISPLAY_KEYS = [
  'checkHighlighted',
  'simulationHighlighted',
  'simulationHighlightedHandleIds',
  'componentUpdateHighlighted',
  'correspondingWireSelected',
  'correspondingInfoNodeSelected',
  'selectedHid',
];

type Marks = Record<string, string[]>;

// Mark styles (inline box-shadow, filter, text-shadow, stroke-width) per node and wire. Elements without
// any of them are left out. Nodes that are not in the example get a stable name from their type.
const readMarks = (page: Page, knownIds: string[]) => page.evaluate((known) => {
  const knownSet = new Set(known);
  const properties = ['box-shadow', 'filter', 'text-shadow', 'stroke-width'];
  const stylesOf = (root: Element) => {
    const found = new Set<string>();
    [root, ...root.querySelectorAll('[style]')].forEach((element) => {
      const style = (element as HTMLElement).style;
      if (!style) return;
      properties.forEach((property) => {
        const value = style.getPropertyValue(property);
        if (value && value !== 'none') found.add(`${property}: ${value}`);
      });
    });
    return [...found].sort();
  };
  const marks: Record<string, string[]> = {};
  let fresh = 0;
  document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]').forEach((node) => {
    const id = node.dataset.id as string;
    const styles = stylesOf(node);
    if (styles.length === 0) return;
    marks[knownSet.has(id) ? `node:${id}` : `new-node:${fresh++}`] = styles;
  });
  document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]').forEach((edge) => {
    const id = edge.dataset.id as string;
    // Every wire has its stroke width; only the widened ones (marked) are of interest.
    const styles = stylesOf(edge);
    if (styles.every((style) => style.startsWith('stroke-width'))) {
      const widths = new Set(styles);
      if (widths.size <= 1) return;
    }
    marks[knownSet.has(id) ? `edge:${id}` : `new-edge:${fresh++}`] = styles;
  });
  return marks;
}, knownIds);

// Display keys in the model file of "Save model" (download; the file picker API is removed in the test).
const exportedDisplayKeys = async (page: Page) => {
  // The panel is open after loading; open it again if another panel replaced it (accordion).
  const exportPanel = page.locator('.ant-collapse-item', { has: page.locator('.ant-collapse-header', { hasText: 'Save / export / examples' }) }).first();
  if (!(await exportPanel.evaluate((element) => element.classList.contains('ant-collapse-item-active')))) {
    await exportPanel.locator('.ant-collapse-header').click();
    await page.waitForTimeout(400);
  }
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Save model$/ }).click(),
  ]);
  const raw = fs.readFileSync(await download.path(), 'utf8');
  expect(raw, 'saved model file').toContain('"nodes"');
  return DISPLAY_KEYS.filter((key) => raw.includes(`"${key}"`))
    .concat(/"active"\s*:/.test(raw) ? ['edgePoints[].active'] : []);
};

const withoutSavePicker = (page: Page) => page.addInitScript(() => {
  delete (window as unknown as { showSaveFilePicker?: unknown }).showSaveFilePicker;
});

// Screen point in the middle of the first visible wire that ends at a solder joint.
const wireAtSolderJoint = async (page: Page) => {
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const raw = await page.evaluate((key) => localStorage.getItem(key), AUTOSAVE_KEY) ?? '{}';
  const diagram = (JSON.parse(raw) as { diagram: { nodes: Array<{ id: string; data: { technicalID?: string } }>; edges: Array<{ id: string; source: string; target: string }> } }).diagram;
  const joints = new Set(diagram.nodes.filter((node) => node.data.technicalID === 'SolderJoint').map((node) => node.id));
  const ids = diagram.edges.filter((edge) => joints.has(edge.source) || joints.has(edge.target)).map((edge) => edge.id);
  return page.evaluate((edgeIds) => {
    for (const id of edgeIds) {
      const wirePath = document.querySelector<SVGPathElement>(`.react-flow__edge[data-id="${id}"] path.react-flow__edge-interaction`);
      if (!wirePath) continue;
      const length = wirePath.getTotalLength();
      if (length < 40) continue;
      const point = wirePath.getPointAtLength(length / 2);
      const matrix = wirePath.getScreenCTM();
      if (!matrix) continue;
      const x = point.x * matrix.a + point.y * matrix.c + matrix.e;
      const y = point.x * matrix.b + point.y * matrix.d + matrix.f;
      if (document.elementFromPoint(x, y) === wirePath) return { id, x, y };
    }
    return null;
  }, ids);
};

const clickEmptyCanvas = async (page: Page) => {
  const empty = await findEmptyCanvasPoint(page);
  expect(empty, 'an empty point on the canvas').not.toBeNull();
  if (empty) await page.mouse.click(empty.x, empty.y);
  await page.waitForTimeout(300);
};

const openPanel = async (page: Page, title: string) => {
  await page.locator('.ant-collapse-header', { hasText: title }).first().click();
  await page.waitForTimeout(400);
};

const compareWithGolden = (name: string, steps: Record<string, Marks>, update: boolean) => {
  const goldenFile = path.join(GOLDEN_DIR, `marks.${name}.json`);
  if (update || !fs.existsSync(goldenFile)) {
    fs.mkdirSync(GOLDEN_DIR, { recursive: true });
    fs.writeFileSync(goldenFile, `${JSON.stringify({ steps }, null, 1)}\n`);
    expect(update, `reference ${goldenFile} was missing and has been written; check it and run again`).toBe(true);
    return;
  }
  const golden = JSON.parse(fs.readFileSync(goldenFile, 'utf8')) as { steps: Record<string, Marks> };
  expect(Object.keys(steps), 'steps').toEqual(Object.keys(golden.steps));
  for (const step of Object.keys(steps)) {
    expect(steps[step], `step ${step}`).toEqual(golden.steps[step]);
  }
};

test('marks of check, network and wire info', async ({ page, context }, testInfo) => {
  await isolate(context);
  const pageProblems = collectPageProblems(page);
  await withoutSavePicker(page);
  await openExample(page, 'example7.json', 'skip');
  const knownIds = await page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')].map((node) => node.dataset.id as string),
    ...[...document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]')].map((edge) => edge.dataset.id as string),
  ]);
  const steps: Record<string, Marks> = {};
  const savedKeys: string[] = [];
  const checkExport = async (name: string) => {
    savedKeys.push(...(await exportedDisplayKeys(page)).map((key) => `${name}: ${key}`));
  };
  const record = async (name: string) => {
    await settle(page);
    steps[name] = await readMarks(page, knownIds);
  };

  await record('01-loaded');

  // Wire info box: selecting the wire marks the box, selecting the box marks the wire.
  const wire = await findWirePoint(page);
  expect(wire, 'a visible wire').not.toBeNull();
  if (!wire) return;
  await page.mouse.click(wire.x, wire.y);
  await page.waitForTimeout(400);
  await page.locator('button:has(.anticon-info-circle)').first().click();
  await clickEmptyCanvas(page);
  await page.mouse.click(wire.x, wire.y);
  await page.waitForTimeout(400);
  await record('02-wire-selected-marks-info-box');
  await checkExport('02-wire-selected-marks-info-box');
  const infoBox = await page.evaluate((known) => {
    const node = [...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')]
      .find((candidate) => !known.includes(candidate.dataset.id as string));
    if (!node) return null;
    // A point that hits the box itself (it may overlap a component).
    const rect = node.getBoundingClientRect();
    for (let fy = 0.1; fy < 1; fy += 0.1) {
      for (let fx = 0.1; fx < 1; fx += 0.1) {
        const x = rect.left + rect.width * fx;
        const y = rect.top + rect.height * fy;
        if (document.elementFromPoint(x, y)?.closest('.react-flow__node') === node) return { x, y };
      }
    }
    return null;
  }, knownIds);
  expect(infoBox, 'the new wire info box').not.toBeNull();
  if (!infoBox) return;
  await page.mouse.click(infoBox.x, infoBox.y);
  await page.waitForTimeout(400);
  await record('03-info-box-selected-marks-wire');
  await checkExport('03-info-box-selected-marks-wire');
  // Wire styles beyond the loaded state (some wires are drawn wider from the start).
  const wireMarks = (marks: Marks) => Object.keys(marks)
    .filter((key) => key.includes('edge:') && JSON.stringify(marks[key]) !== JSON.stringify(steps['01-loaded'][key]));
  expect(wireMarks(steps['03-info-box-selected-marks-wire']), 'wire marked by the info box').not.toEqual([]);
  // TODO 91: selecting one other component ends the wire mark of the info box.
  const otherComponent = await page.evaluate((known) => {
    for (const node of document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')) {
      if (!known.includes(node.dataset.id as string)) continue;
      const rect = node.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) continue;
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) continue;
      if (document.elementFromPoint(x, y)?.closest('.react-flow__node') === node) return { id: node.dataset.id as string, x, y };
    }
    return null;
  }, knownIds);
  expect(otherComponent, 'a visible component').not.toBeNull();
  if (!otherComponent) return;
  await page.mouse.click(otherComponent.x, otherComponent.y);
  await page.waitForTimeout(400);
  // Exactly this one component is selected (a click that deselects everything would not test TODO 91).
  await expect(page.locator('.react-flow__node.selected')).toHaveCount(1);
  await expect(page.locator('.react-flow__node.selected')).toHaveAttribute('data-id', otherComponent.id);
  await expect(page.locator('.react-flow__edge.selected')).toHaveCount(0);
  await settle(page);
  expect(wireMarks(await readMarks(page, knownIds)), 'wire marks after selecting another component').toEqual([]);
  await clickEmptyCanvas(page);
  await record('04-nothing-selected');

  // Wire network: the toolbar button marks every wire of the net (a wire at a solder joint).
  const networkWire = await wireAtSolderJoint(page);
  expect(networkWire, 'a visible wire at a solder joint').not.toBeNull();
  if (!networkWire) return;
  await page.mouse.click(networkWire.x, networkWire.y);
  await page.waitForTimeout(400);
  await page.locator('button:has(.anticon-share-alt)').first().click();
  await page.waitForTimeout(300);
  await record('05-network-selected');
  await checkExport('05-network-selected');
  await page.locator('button:has(.anticon-share-alt)').first().click();
  await page.waitForTimeout(300);
  await record('06-network-cleared');
  await clickEmptyCanvas(page);

  // Diagram check: delete a wire so the check finds something, open the first finding.
  await page.mouse.click(wire.x, wire.y);
  await page.waitForTimeout(400);
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(300);
  await clickEmptyCanvas(page);
  await openPanel(page, 'Check wiring diagramm');
  await page.getByRole('button', { name: /Check diagram now/ }).click();
  await page.waitForTimeout(500);
  const findings = page.locator('.ant-collapse .ant-collapse .ant-collapse-header');
  expect(await findings.count(), 'check findings').toBeGreaterThan(0);
  await findings.first().click();
  await page.waitForTimeout(400);
  await record('07-check-finding-open');
  await findings.first().click();
  await page.waitForTimeout(400);
  await record('08-check-finding-closed');

  // Undo the deletion: the wire comes back without any mark.
  await clickEmptyCanvas(page);
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(400);
  await record('09-undo-delete');

  expect(pageProblems, 'page and console errors').toEqual([]);
  compareWithGolden('example7', steps, testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed');
  expect(savedKeys, 'display marks in the saved diagram').toEqual([]);
});

test('marks of wires moved by a component update', async ({ page, context }, testInfo) => {
  await isolate(context);
  const pageProblems = collectPageProblems(page);
  await withoutSavePicker(page);
  await openExample(page, 'example1.json', 'update');
  const knownIds = await page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')].map((node) => node.dataset.id as string),
    ...[...document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]')].map((edge) => edge.dataset.id as string),
  ]);
  const steps: Record<string, Marks> = {};
  const savedKeys: string[] = [];
  const checkExport = async (name: string) => {
    savedKeys.push(...(await exportedDisplayKeys(page)).map((key) => `${name}: ${key}`));
  };
  const record = async (name: string) => {
    await settle(page);
    steps[name] = await readMarks(page, knownIds);
  };

  await record('01-updated');
  await checkExport('01-updated');
  expect(Object.keys(steps['01-updated']).some((key) => key.startsWith('edge:')), 'marked wires').toBe(true);
  // openExample hides the notification; show it again to use its button.
  await page.evaluate(() => document.querySelectorAll<HTMLElement>('.ant-notification').forEach((element) => { element.style.display = ''; }));
  await page.getByRole('button', { name: 'Remove highlight' }).click();
  await record('02-marks-cleared');

  expect(pageProblems, 'page and console errors').toEqual([]);
  compareWithGolden('example1-update', steps, testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed');
  expect(savedKeys, 'display marks in the saved diagram').toEqual([]);
});

test('marks of simulation findings', async ({ page, context }, testInfo) => {
  await isolate(context);
  const pageProblems = collectPageProblems(page);
  await withoutSavePicker(page);
  await openExample(page, 'example5.json', 'skip');
  const knownIds = await page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')].map((node) => node.dataset.id as string),
    ...[...document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]')].map((edge) => edge.dataset.id as string),
  ]);
  const steps: Record<string, Marks> = {};
  const savedKeys: string[] = [];
  const checkExport = async (name: string) => {
    savedKeys.push(...(await exportedDisplayKeys(page)).map((key) => `${name}: ${key}`));
  };
  const record = async (name: string) => {
    await settle(page);
    steps[name] = await readMarks(page, knownIds);
  };

  // The simulation needs a passed diagram check.
  await openPanel(page, 'Check wiring diagramm');
  await page.getByRole('button', { name: /Check diagram now/ }).click();
  await page.waitForTimeout(500);
  await openPanel(page, 'Simulate current flow');
  await page.getByRole('button', { name: /Simulate$/ }).click();
  await expect(page.getByRole('button', { name: /Delete results/ })).toBeEnabled({ timeout: 30_000 });
  await page.waitForTimeout(500);
  const findings = page.locator('.ant-collapse .ant-collapse .ant-collapse-header');
  const count = await findings.count();
  expect(count, 'simulation findings').toBeGreaterThan(0);
  for (let index = 0; index < count; index += 1) {
    await findings.nth(index).click();
    await page.waitForTimeout(300);
    await record(`01-finding-${index}-open`);
    await findings.nth(index).click();
    await page.waitForTimeout(300);
  }
  await record('02-findings-closed');
  await findings.first().click();
  await page.waitForTimeout(300);
  await openPanel(page, 'Simulate current flow');
  await record('03-panel-closed');
  await checkExport('03-panel-closed');

  expect(pageProblems, 'page and console errors').toEqual([]);
  compareWithGolden('example5-simulation', steps, testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed');
  expect(savedKeys, 'display marks in the saved diagram').toEqual([]);
});
