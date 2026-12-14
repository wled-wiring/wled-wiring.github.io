import { expect, test } from '@playwright/test';

import {
  collectPageProblems,
  findWirePoint,
  isolate,
  openExample,
  readExample,
  readSavedDiagram,
  restoreExampleAutosave,
} from './helpers';

// Behaviour that React Flow 13 changed and the app sets back explicitly (WR4).

test('opening a file over a diagram keeps the order stored in the file', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  const file = 'example1.json';
  const example = readExample(file);
  // The open diagram lacks the third component and its wires; opening the file adds them back. React Flow 13
  // appends added elements at the end, which would put them on top of everything else.
  const removed = example.nodes[2].id;
  await openExample(page, file, 'skip', (original) => ({
    ...original,
    nodes: original.nodes.filter((node) => node.id !== removed),
    edges: original.edges.filter((edge) => edge.source !== removed && edge.target !== removed),
  }));
  const saved = await readSavedDiagram(page);
  expect(saved.nodes.map((node) => node.id), 'component order').toEqual(example.nodes.map((node) => node.id));
  expect(saved.edges.map((edge) => edge.id), 'wire order').toEqual(example.edges.map((edge) => edge.id));
  const domOrder = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')]
    .map((node) => node.dataset.id));
  expect(domOrder, 'component order on the canvas').toEqual(example.nodes.map((node) => node.id));
  expect(problems).toEqual([]);
});

test('the canvas stays light in a dark system colour scheme', async ({ page, context }) => {
  await isolate(context);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const canvas = page.locator('.react-flow').first();
  await expect(canvas).toHaveClass(/\blight\b/);
  await expect(canvas).not.toHaveClass(/\bdark\b/);
});

test('the component editor preview stays light in a dark system colour scheme', async ({ page, context }) => {
  await isolate(context);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/?componentEditor=1&mode=new');
  const preview = page.locator('.react-flow').first();
  await expect(preview).toHaveClass(/\blight\b/, { timeout: 30_000 });
  await expect(preview).not.toHaveClass(/\bdark\b/);
});

test('a selected wire keeps its stacking order', async ({ page, context }) => {
  await isolate(context);
  await restoreExampleAutosave(page, 'example2.json');
  const wire = await findWirePoint(page);
  expect(wire, 'a visible wire').not.toBeNull();
  if (!wire) return;
  const layerZIndex = () => page.evaluate((id) => {
    const edge = document.querySelector(`.react-flow__edge[data-id="${CSS.escape(id)}"]`);
    return edge?.closest('svg')?.style.zIndex ?? null;
  }, wire.id);
  const before = await layerZIndex();
  await page.mouse.click(wire.x, wire.y);
  await expect(page.locator(`.react-flow__edge.selected[data-id="${wire.id}"]`)).toHaveCount(1);
  expect(await layerZIndex(), 'z-index of the wire layer').toBe(before);
});

test('the multi-select mode shows a crosshair cursor on the canvas', async ({ page, context }) => {
  await isolate(context);
  await page.goto('/');
  await page.locator('.react-flow__controls button[aria-pressed]').click();
  await expect(page.locator('.react-flow--multiselect')).toHaveCount(1);
  const cursors = await page.evaluate(() => {
    const pane = document.querySelector('.react-flow__pane') as HTMLElement;
    return [getComputedStyle(pane).cursor, getComputedStyle(pane, '::before').cursor];
  });
  expect(cursors).toEqual(['crosshair', 'crosshair']);
});
