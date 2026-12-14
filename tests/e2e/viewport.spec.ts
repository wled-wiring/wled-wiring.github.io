import { expect, test, type Page } from '@playwright/test';

import {
  collectPageProblems,
  expectAllNodesVisible,
  isolate,
  readDomGeometry,
  readStoredExample,
  restoreExampleAutosave,
  settle,
} from './helpers';

// I-15 (owner decision 2026-12-11): a loaded diagram keeps its stored viewport only when the whole diagram is
// visible in it; otherwise the view is fitted. The first component dropped onto an empty canvas is fitted too.

type Viewport = Awaited<ReturnType<typeof readDomGeometry>>['viewport'];

// The fit runs once React Flow has measured the loaded nodes; the fit button gives the same view.
const POSITION_TOLERANCE_PX = 0.5;

const expectFittedView = async (page: Page, shown: Viewport, when: string) => {
  await page.locator('.react-flow__controls-fitview').click();
  await settle(page);
  const fitted = (await readDomGeometry(page)).viewport;
  expect(Math.abs(shown.x - fitted.x), `viewport x ${when}`).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
  expect(Math.abs(shown.y - fitted.y), `viewport y ${when}`).toBeLessThanOrEqual(POSITION_TOLERANCE_PX);
  expect(shown.zoom, `zoom ${when}`).toBeCloseTo(fitted.zoom, 2);
};

test('a diagram saved on a large screen is fitted on a phone', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await restoreExampleAutosave(page, 'example1.json');
  const stored = readStoredExample('example1.json').viewport;
  const shown = (await readDomGeometry(page)).viewport;
  expect(shown.zoom, 'zoomed out').toBeLessThan(stored?.zoom ?? 1);
  // Same view as the fit button gives (React Flow's minimum zoom may still cut a large diagram on a phone).
  await expectFittedView(page, shown, 'on a phone');
  expect(problems).toEqual([]);
});

test('a diagram that does not fit the desktop canvas at its stored viewport is fitted', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await restoreExampleAutosave(page, 'example2.json', 'skip', true);
  const stored = readStoredExample('example2.json').viewport;
  const shown = (await readDomGeometry(page)).viewport;
  expect(shown, 'viewport changed').not.toEqual(stored);
  await expectFittedView(page, shown, 'on the desktop');
  await expectAllNodesVisible(page, 'on the desktop');
  expect(problems).toEqual([]);
});

const openComponentsPanel = async (page: Page) => {
  // The components panel is open at start; open it only if it is not.
  const panel = page.locator('#sidebarDiv .ant-collapse-item').filter({
    has: page.locator('.ant-collapse-header', { hasText: /^Components$/ }),
  });
  await panel.waitFor({ state: 'visible', timeout: 30_000 });
  if (!(await panel.evaluate((element) => element.classList.contains('ant-collapse-item-active')))) {
    await panel.locator('.ant-collapse-header').click();
  }
};

test('the first component added with the button is fitted', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/');
  await openComponentsPanel(page);
  const before = (await readDomGeometry(page)).viewport;
  await page.locator('#sidebarDiv .anticon-info-circle').first().hover();
  await page.getByRole('button', { name: 'Add to diagramm' }).click();
  await settle(page);
  const geometry = await readDomGeometry(page);
  expect(Object.keys(geometry.nodes), 'one component on the canvas').toHaveLength(1);
  expect(geometry.viewport, 'view changed').not.toEqual(before);
  await expectFittedView(page, geometry.viewport, 'after adding the first component');
  await expectAllNodesVisible(page, 'after adding the first component');
  expect(problems).toEqual([]);
});

test('the first component dropped onto an empty canvas is fitted', async ({ page, context }) => {
  await isolate(context);
  const problems = collectPageProblems(page);
  await page.goto('/');
  await openComponentsPanel(page);
  const source = page.getByTestId('flownode').first();
  await source.waitFor({ state: 'visible', timeout: 10_000 });
  const before = (await readDomGeometry(page)).viewport;
  // Near the top left corner, so the component would be partly outside without fitting.
  await source.dragTo(page.locator('.react-flow__pane'), { targetPosition: { x: 20, y: 20 } });
  await settle(page);
  const geometry = await readDomGeometry(page);
  expect(Object.keys(geometry.nodes), 'one component on the canvas').toHaveLength(1);
  expect(geometry.viewport, 'view changed').not.toEqual(before);
  await expectFittedView(page, geometry.viewport, 'after the first drop');
  await expectAllNodesVisible(page, 'after the first drop');
  expect(problems).toEqual([]);
});
