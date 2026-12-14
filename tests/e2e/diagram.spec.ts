import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

import {
  collectPageProblems,
  dragMouse,
  exampleFiles,
  findDraggableComponent,
  findEmptyCanvasPoint,
  findFreePins,
  findWirePoint,
  hasUnsavedChangesWarning,
  isolate,
  openExample,
  readDomGeometry,
  readSavedDiagram,
  restoreExampleAutosave,
  settle,
  type DomGeometry,
  type SavedDiagram,
  type UpdateAnswer,
} from './helpers';

// Regression test for the diagram editor: every example from test_examples/ runs through the same
// interactions. After each step the saved diagram and the wire paths are compared with a stored reference
// (tests/e2e/golden). Refresh the reference only for intended changes: `npm run e2e:update`.

const GOLDEN_DIR = path.resolve('tests/e2e/golden');
// Geometry is compared with a small tolerance (rounding of DOM measurements); everything else exactly.
// Geometry = the DOM measurements (top-level nodes, handles, wire paths) and the coordinates in the saved
// diagram (position, edgePoints, startXY, endXY).
const GEOMETRY_TOLERANCE = 0.25;
const DOM_GEOMETRY_KEYS = new Set(['nodes', 'handles', 'edges']);
const SAVED_GEOMETRY_KEYS = new Set(['position', 'edgePoints', 'startXY', 'endXY']);
const isGeometryPath = (pathParts: string[]) => (
  DOM_GEOMETRY_KEYS.has(pathParts[0]) || pathParts.some((part) => SAVED_GEOMETRY_KEYS.has(part))
);
// Components whose size depends on text measurement (fonts differ between systems): only x/y are compared.
const TEXT_SIZED = new Set(['InfoNode', 'WireInfoNode']);
// Steps whose pin geometry is stored (it only changes on load and rotation).
const STEPS_WITH_HANDLES = new Set(['01-loaded', '04-rotated']);
// Examples that also run with "Update all" in the template update dialog.
const UPDATE_RUNS = new Set(['example1.json', 'example4.json', 'example7.json']);

type Step = {
  diagram: SavedDiagram;
  edges: DomGeometry['edges'];
  handles?: DomGeometry['handles'];
  nodes: Record<string, { x: number; y: number; w?: number; h?: number }>;
};
type StoredStep = Step | { sameAs: string };

const numberPattern = /-?\d+(\.\d+)?(e-?\d+)?/g;

const nearValue = (a: unknown, b: unknown, geometry: boolean): boolean => {
  if (a === b) return true;
  if (!geometry) return false;
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= GEOMETRY_TOLERANCE;
  if (typeof a === 'string' && typeof b === 'string') {
    const na = (a.match(numberPattern) ?? []).map(Number);
    const nb = (b.match(numberPattern) ?? []).map(Number);
    return a.replace(numberPattern, '#') === b.replace(numberPattern, '#')
      && na.length === nb.length
      && na.every((value, index) => Math.abs(value - nb[index]) <= GEOMETRY_TOLERANCE);
  }
  return false;
};

// Lists every difference; `pathParts` is the key path from the step root (decides about the tolerance).
const differences = (expected: unknown, actual: unknown, pathParts: string[] = []): string[] => {
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object') {
    const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
    return [...keys].flatMap((key) => differences(
      (expected as Record<string, unknown>)[key],
      (actual as Record<string, unknown>)[key],
      [...pathParts, key],
    ));
  }
  if (nearValue(expected, actual, isGeometryPath(pathParts))) return [];
  return [`${pathParts.join('.')}: expected ${JSON.stringify(expected)?.slice(0, 200)}, got ${JSON.stringify(actual)?.slice(0, 200)}`];
};

// New nodes and wires get random ids. They are renamed (nodes by position, wires by drawing order) so the
// reference stays stable.
const renameNewElements = (step: Step, knownIds: Set<string>): Step => {
  const freshNodes = step.diagram.nodes
    .filter((node) => !knownIds.has(node.id))
    .sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y);
  const freshEdges = step.diagram.edges
    .filter((edge) => !knownIds.has(`edge:${edge.id}`))
    .sort((a, b) => Number(a.zIndex) - Number(b.zIndex));
  if (freshNodes.length === 0 && freshEdges.length === 0) return step;
  const rename = new Map([
    ...freshNodes.map((node, index): [string, string] => [node.id, `new-${index}`]),
    ...freshEdges.map((edge, index): [string, string] => [edge.id, `new-wire-${index}`]),
  ]);
  const json = JSON.stringify(step).replace(/"([^"]*)"/g, (whole, inner: string) => {
    if (rename.has(inner)) return `"${rename.get(inner)}"`;
    const [nodeId, handleId] = inner.split('|');
    return handleId !== undefined && rename.has(nodeId) ? `"${rename.get(nodeId)}|${handleId}"` : whole;
  });
  return JSON.parse(json) as Step;
};

const capture = async (page: Page, name: string, knownIds: Set<string>): Promise<Step> => {
  await settle(page);
  const diagram = await readSavedDiagram(page);
  const dom = await readDomGeometry(page);
  const textSized = new Set(diagram.nodes.filter((node) => TEXT_SIZED.has(node.technicalID)).map((node) => node.id));
  const nodes = Object.fromEntries(Object.entries(dom.nodes).map(([id, rect]) => [
    id,
    textSized.has(id) ? { x: rect.x, y: rect.y } : rect,
  ]));
  return renameNewElements({
    diagram,
    edges: dom.edges,
    handles: STEPS_WITH_HANDLES.has(name) ? dom.handles : undefined,
    nodes,
  }, knownIds);
};

// Invariant independent of the reference: both ends of every wire lie on their pins.
const wireEndsOnPins = async (page: Page) => {
  const diagram = await readSavedDiagram(page);
  const dom = await readDomGeometry(page);
  const problems: string[] = [];
  const check = (wireId: string, end: string, point: unknown, key: string) => {
    const rect = dom.handles[key];
    if (!rect) {
      problems.push(`wire ${wireId} ${end}: pin ${key} not found`);
      return;
    }
    if (!point) {
      problems.push(`wire ${wireId} ${end}: no end point`);
      return;
    }
    const { x, y } = point as { x: number; y: number };
    const margin = 2;
    if (x < rect.x - margin || x > rect.x + rect.w + margin || y < rect.y - margin || y > rect.y + rect.h + margin) {
      problems.push(`wire ${wireId} ${end} ${JSON.stringify(point)} not on ${key}`);
    }
  };
  diagram.edges.forEach((edge) => {
    check(edge.id, 'start', edge.startXY, `${edge.source}|${String(edge.sourceHandle)}`);
    check(edge.id, 'end', edge.endXY, `${edge.target}|${String(edge.targetHandle)}`);
  });
  return problems;
};

const usedPins = (diagram: SavedDiagram) => diagram.edges.flatMap((edge) => [
  `${edge.source}|${String(edge.sourceHandle)}`,
  `${edge.target}|${String(edge.targetHandle)}`,
]);

const runs: Array<{ file: string; answer: UpdateAnswer }> = exampleFiles().flatMap((file) => [
  { file, answer: 'skip' as const },
  ...(UPDATE_RUNS.has(file) ? [{ file, answer: 'update' as const }] : []),
]);

for (const { file, answer } of runs) {
  test(`diagram interactions: ${file} (${answer === 'skip' ? 'components not updated' : 'components updated'})`, async ({ page, context }, testInfo) => {
    await isolate(context);
    const pageProblems = collectPageProblems(page);

    await openExample(page, file, answer);
    const loaded = await readSavedDiagram(page);
    const knownIds = new Set([...loaded.nodes.map((node) => node.id), ...loaded.edges.map((edge) => `edge:${edge.id}`)]);
    const steps: Record<string, Step> = {};
    const invariantProblems: string[] = [];
    const record = async (name: string) => {
      steps[name] = await capture(page, name, knownIds);
      invariantProblems.push(...(await wireEndsOnPins(page)).map((problem) => `${name}: ${problem}`));
      return steps[name];
    };
    const clearSelection = async () => {
      const empty = await findEmptyCanvasPoint(page);
      expect(empty, 'an empty point on the canvas').not.toBeNull();
      if (empty) await page.mouse.click(empty.x, empty.y);
      await page.waitForTimeout(200);
    };
    const nodeOf = (step: Step, id: string) => step.diagram.nodes.find((node) => node.id === id);

    const start = await record('01-loaded');

    // Drag a component: it must move.
    const component = await findDraggableComponent(page);
    expect(component, 'a component with a free grip point').not.toBeNull();
    if (!component) return;
    await dragMouse(page, component, { x: component.x + 60, y: component.y + 45 }, 30);
    const dragged = await record('02-dragged');
    expect(nodeOf(dragged, component.id)?.position, 'component moved').not.toEqual(nodeOf(start, component.id)?.position);

    await page.keyboard.press('Control+z');
    const undoneDrag = await record('03-undo-drag');
    expect(differences(start.diagram, undoneDrag.diagram, ['diagram']), 'undo restores the drag').toEqual([]);

    // Rotate it via the toolbar: the rotation must change.
    await page.mouse.click(component.x, component.y);
    await page.waitForTimeout(300);
    await page.locator('.component-node-toolbar button:has(.anticon-rotate-right)').click();
    await clearSelection();
    const rotated = await record('04-rotated');
    expect(nodeOf(rotated, component.id)?.rotation, 'component rotated').not.toEqual(nodeOf(start, component.id)?.rotation);

    await page.keyboard.press('Control+z');
    const undoneRotation = await record('05-undo-rotate');
    expect(differences(start.diagram, undoneRotation.diagram, ['diagram']), 'undo restores the rotation').toEqual([]);

    // Select a wire and delete it with the keyboard.
    const wire = await findWirePoint(page);
    expect(wire, 'a visible wire').not.toBeNull();
    if (!wire) return;
    await page.mouse.click(wire.x, wire.y);
    await page.waitForTimeout(400);
    await record('06-wire-selected');
    await page.keyboard.press('Backspace');
    const deleted = await record('07-wire-deleted');
    expect(deleted.diagram.edges.length, 'one wire less').toBe(start.diagram.edges.length - 1);
    await page.keyboard.press('Control+z');
    const undoneDelete = await record('08-undo-delete');
    expect(differences(start.diagram, undoneDelete.diagram, ['diagram']), 'undo restores the wire').toEqual([]);

    // Connect two free pins of different components by dragging.
    await clearSelection();
    let pins = await findFreePins(page, usedPins(await readSavedDiagram(page)));
    const first = pins[0];
    const second = [...pins].reverse().find((pin) => first && pin.node !== first.node);
    expect(first && second, 'two free pins on different components').toBeTruthy();
    if (!first || !second) return;
    await dragMouse(page, first, second);
    const connected = await record('09-connected-pins');
    expect(connected.diagram.edges.length, 'one wire more').toBe(start.diagram.edges.length + 1);

    // Drag from a free pin onto the middle of a wire: a solder joint splits the wire.
    pins = await findFreePins(page, usedPins(await readSavedDiagram(page)));
    const target = await findWirePoint(page);
    expect(pins[0] && target, 'a free pin and a wire').toBeTruthy();
    if (!pins[0] || !target) return;
    await dragMouse(page, pins[0], target);
    const joined = await record('10-connected-to-wire');
    expect(joined.diagram.nodes.length, 'a solder joint was added').toBe(start.diagram.nodes.length + 1);
    expect(joined.diagram.edges.length, 'wire split and new wire').toBe(connected.diagram.edges.length + 2);
    await page.keyboard.press('Control+z');
    const undoneJoin = await record('11-undo-connect-to-wire');
    expect(differences(connected.diagram, undoneJoin.diagram, ['diagram']), 'undo removes joint and wires').toEqual([]);

    expect(pageProblems, 'page and console errors').toEqual([]);
    expect(invariantProblems, 'wire ends on their pins').toEqual([]);

    // Steps that equal their predecessor are stored as a reference to it.
    const names = Object.keys(steps);
    const stored: Record<string, StoredStep> = {};
    names.forEach((name, index) => {
      const previous = names[index - 1];
      stored[name] = previous && JSON.stringify(steps[name]) === JSON.stringify(steps[previous])
        ? { sameAs: previous }
        : steps[name];
    });

    const goldenFile = path.join(GOLDEN_DIR, answer === 'skip' ? file : file.replace('.json', '.updated.json'));
    const update = testInfo.config.updateSnapshots === 'all' || testInfo.config.updateSnapshots === 'changed';
    if (update || !fs.existsSync(goldenFile)) {
      fs.mkdirSync(GOLDEN_DIR, { recursive: true });
      fs.writeFileSync(goldenFile, `${JSON.stringify({ steps: stored }, null, 1)}\n`);
      expect(update, `reference ${goldenFile} was missing and has been written; check it and run again`).toBe(true);
      return;
    }
    const golden = JSON.parse(fs.readFileSync(goldenFile, 'utf8')) as { steps: Record<string, StoredStep> };
    const resolve = (name: string): Step => {
      const entry = golden.steps[name];
      return 'sameAs' in entry ? resolve(entry.sameAs) : entry;
    };
    expect(names, 'steps').toEqual(Object.keys(golden.steps));
    for (const name of names) {
      expect(differences(resolve(name), steps[name]), `step ${name}`).toEqual([]);
    }
  });
}

// Unsaved-changes tracking around restoring an autosave (leave-page warning), as before WR1:
// - answering the update dialog changes the diagram (update or skip marker), so it counts as unsaved;
// - restoring an up-to-date autosave (no dialog) is unchanged, and its first edit counts as unsaved.
for (const answer of ['skip', 'update'] as const) {
  test(`unsaved changes after restoring an autosave (${answer === 'skip' ? 'components not updated' : 'components updated'})`, async ({ page, context }) => {
    await isolate(context);
    await restoreExampleAutosave(page, 'example2.json', answer);
    const afterRestore = await hasUnsavedChangesWarning(page);
    // Reload: the autosave is now the app's own (up to date, no dialog).
    await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    await page.reload();
    await page.getByRole('button', { name: 'Continue autosave' }).click({ timeout: 30_000 });
    await page.waitForTimeout(2500);
    const dialogAfterReload = await page.locator('.ant-modal-confirm:visible').count();
    await settle(page);
    const afterReload = await hasUnsavedChangesWarning(page);
    const component = await findDraggableComponent(page);
    expect(component, 'a component to drag').not.toBeNull();
    if (!component) return;
    await dragMouse(page, component, { x: component.x + 60, y: component.y + 45 }, 10);
    await settle(page);
    const afterEdit = await hasUnsavedChangesWarning(page);
    expect(afterRestore, 'dialog answer counts as a change').toBe(true);
    expect(dialogAfterReload, 'no update dialog for an up-to-date autosave').toBe(0);
    expect(afterReload, 'no warning right after restoring an up-to-date autosave').toBe(false);
    expect(afterEdit, 'warning after the first edit').toBe(true);
  });
}
