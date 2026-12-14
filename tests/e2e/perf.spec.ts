import { test } from '@playwright/test';

import { findDraggableComponent, findEmptyCanvasPoint, isolate, nextFrame, openExample } from './helpers';

// Timing report, no pass/fail limit (values depend on the machine). Run: `npm run build && npm run perf`.
// Reports JavaScript time per mouse step while dragging a component, per selection click and per zoom step.

// example1x4.json: four copies of example 1 (generated in helpers.ts), to see how dragging scales with the wire count.
const EXAMPLES = ['example1.json', 'example1x4.json', 'example7.json'];

for (const file of EXAMPLES) {
  test(`timing: ${file}`, async ({ page, context }, testInfo) => {
    await isolate(context);
    await openExample(page, file);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    const scriptSeconds = async () => {
      const { metrics } = await cdp.send('Performance.getMetrics');
      return metrics.find((metric) => metric.name === 'ScriptDuration')?.value ?? 0;
    };

    const component = await findDraggableComponent(page);
    const empty = await findEmptyCanvasPoint(page);
    if (!component || !empty) throw new Error('no component to drag or no empty canvas point');

    const steps = 30;
    let before = await scriptSeconds();
    await page.mouse.move(component.x, component.y);
    await page.mouse.down();
    for (let step = 1; step <= steps; step += 1) {
      await page.mouse.move(component.x + step * 2, component.y + step * 1.5);
      await nextFrame(page);
    }
    await page.mouse.up();
    const dragMs = ((await scriptSeconds()) - before) * 1000 / steps;

    await page.waitForTimeout(400);
    before = await scriptSeconds();
    for (let round = 0; round < 6; round += 1) {
      await page.mouse.click(component.x + 60, component.y + 45);
      await nextFrame(page);
      await page.mouse.click(empty.x, empty.y);
      await nextFrame(page);
    }
    const clickMs = ((await scriptSeconds()) - before) * 1000 / 12;

    before = await scriptSeconds();
    await page.mouse.move(700, 450);
    for (let step = 0; step < 20; step += 1) {
      await page.mouse.wheel(0, step % 2 ? 120 : -120);
      await nextFrame(page);
    }
    const zoomMs = ((await scriptSeconds()) - before) * 1000 / 20;

    const line = `${file}: drag ${dragMs.toFixed(1)} ms/step, click ${clickMs.toFixed(1)} ms, zoom ${zoomMs.toFixed(1)} ms/step (JavaScript time)`;
    testInfo.annotations.push({ type: 'timing', description: line });
    console.log(line);
  });
}
