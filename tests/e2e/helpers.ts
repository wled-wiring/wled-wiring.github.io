import fs from 'node:fs';
import path from 'node:path';
import { expect, type BrowserContext, type Page } from '@playwright/test';

export const EXAMPLES_DIR = path.resolve('test_examples');
export const AUTOSAVE_KEY = 'wled-wiring.diagram.autosave';

// Interactions only use this part of the canvas (from its top left corner). The canvas itself is wider or
// narrower depending on the sidebar, which sizes to its content.
const WORK_AREA = { left: 70, top: 20, width: 900, height: 620 };

export type Example = {
  nodes: Array<{ id: string; position: { x: number; y: number }; data: Record<string, unknown> }>;
  edges: Array<{ id: string; source: string; target: string; data: Record<string, unknown> }>;
  viewport?: { x: number; y: number; zoom: number };
  checkSettings?: unknown;
};

export type UpdateAnswer = 'skip' | 'update';

export const exampleFiles = () => fs.readdirSync(EXAMPLES_DIR)
  .filter((file) => /^example\d+\.json$/.test(file))
  .sort((a, b) => Number(a.match(/\d+/)?.[0]) - Number(b.match(/\d+/)?.[0]));

// Copies of a diagram side by side (2 per row), with new ids: a larger diagram for timing measurements.
const tileExample = (example: Example, copies: number): Example => {
  const bounds = diagramBounds(example);
  const ids = new Set([...example.nodes.map((node) => node.id), ...example.edges.map((edge) => edge.id)]);
  const copyValue = (value: unknown, prefix: string, dx: number, dy: number, key?: string): unknown => {
    if (typeof value === 'string') return ids.has(value) ? prefix + value : value;
    if (Array.isArray(value)) return value.map((item) => copyValue(item, prefix, dx, dy, key));
    if (value && typeof value === 'object') {
      const entries = Object.entries(value).map(([entryKey, entry]) => [entryKey, copyValue(entry, prefix, dx, dy, entryKey)]);
      const copied = Object.fromEntries(entries) as Record<string, unknown>;
      const isPoint = key === 'position' || key === 'startXY' || key === 'endXY' || key === 'edgePoints';
      if (isPoint && typeof copied.x === 'number' && typeof copied.y === 'number') {
        return { ...copied, x: copied.x + dx, y: copied.y + dy };
      }
      return copied;
    }
    return value;
  };
  const tiles = Array.from({ length: copies }, (_, index) => ({
    prefix: `c${index}-`,
    dx: (index % 2) * (bounds.width + 200),
    dy: Math.floor(index / 2) * (bounds.height + 200),
  }));
  return {
    ...example,
    nodes: tiles.flatMap(({ prefix, dx, dy }) => example.nodes.map((node) => copyValue(node, prefix, dx, dy) as Example['nodes'][number])),
    edges: tiles.flatMap(({ prefix, dx, dy }) => example.edges.map((edge) => copyValue(edge, prefix, dx, dy) as Example['edges'][number])),
  };
};

// Diagrams built from the stored examples (not in test_examples, not part of the interaction tests).
const GENERATED_EXAMPLES: Record<string, () => Example> = {
  'example1x4.json': () => tileExample(readFileExample('example1.json'), 4),
};

const readFileExample = (file: string): Example => (
  JSON.parse(fs.readFileSync(path.join(EXAMPLES_DIR, file), 'utf8').replace(/^\uFEFF/, '')) as Example
);

// The example as stored in test_examples (or generated from it, see GENERATED_EXAMPLES).
export const readStoredExample = (file: string): Example => (
  GENERATED_EXAMPLES[file]?.() ?? readFileExample(file)
);

// Examples whose stored viewport does not show the whole diagram in the 1440x900 test window. The app fits
// such a diagram on load, and the fitted view depends on the canvas size of the platform, while the
// interaction steps work with screen distances. These examples are therefore used with a viewport defined here
// that shows the whole diagram inside WORK_AREA (with a margin), so the app keeps it on every platform.
// Fitting on load is tested in viewport.spec.ts.
const EXAMPLES_WITH_TEST_VIEWPORT = new Set(['example2.json', 'example6.json', 'example7.json', 'example1x4.json']);
const TEST_VIEWPORT_MARGIN = 40;

const diagramBounds = (example: Example) => {
  const xs: number[] = [];
  const ys: number[] = [];
  example.nodes.forEach((node) => {
    const raw = node as { measured?: { width?: number; height?: number }; width?: number; height?: number };
    const image = node.data.image as { width?: number; height?: number } | undefined;
    const width = raw.measured?.width ?? raw.width ?? image?.width ?? 0;
    const height = raw.measured?.height ?? raw.height ?? image?.height ?? 0;
    xs.push(node.position.x, node.position.x + width);
    ys.push(node.position.y, node.position.y + height);
  });
  example.edges.forEach((edge) => {
    ((edge.data.edgePoints as Array<{ x: number; y: number }> | undefined) ?? []).forEach((point) => {
      xs.push(point.x);
      ys.push(point.y);
    });
  });
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { x: left, y: top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
};

const testViewport = (example: Example) => {
  const bounds = diagramBounds(example);
  const width = WORK_AREA.width - 2 * TEST_VIEWPORT_MARGIN;
  const height = WORK_AREA.height - 2 * TEST_VIEWPORT_MARGIN;
  const zoom = Math.min(1, width / bounds.width, height / bounds.height);
  return {
    x: WORK_AREA.left + TEST_VIEWPORT_MARGIN + (width - bounds.width * zoom) / 2 - bounds.x * zoom,
    y: WORK_AREA.top + TEST_VIEWPORT_MARGIN + (height - bounds.height * zoom) / 2 - bounds.y * zoom,
    zoom,
  };
};

// The example as the interaction tests use it (see EXAMPLES_WITH_TEST_VIEWPORT).
export const readExample = (file: string): Example => {
  const example = readStoredExample(file);
  return EXAMPLES_WITH_TEST_VIEWPORT.has(file) ? { ...example, viewport: testViewport(example) } : example;
};

// The file to open for an example: the stored file, or a copy with the test viewport handed over from memory.
const exampleFileForChooser = (file: string) => (
  EXAMPLES_WITH_TEST_VIEWPORT.has(file)
    ? { name: file, mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(readExample(file), null, 2)) }
    : path.join(EXAMPLES_DIR, file)
);

// Blocks every request that does not go to the local preview server (visitor counter, share store, fonts).
export const isolate = async (context: BrowserContext) => {
  await context.route((url) => !/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url.href), (route) => route.abort());
};

// Reports page errors, console errors and failed local requests (e.g. a missing component image).
// Requests blocked by isolate() fail on purpose: their console message ("Failed to load resource") is
// ignored, local failures are caught through the responses instead.
export const collectPageProblems = (page: Page) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${String(error)}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/Failed to load resource|net::ERR_FAILED/.test(message.text())) return;
    problems.push(`console: ${message.text().slice(0, 300)}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(response.url())) {
      problems.push(`HTTP ${response.status()}: ${response.url()}`);
    }
  });
  page.on('requestfailed', (request) => {
    if (/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(request.url())) {
      problems.push(`request failed: ${request.url()} (${request.failure()?.errorText ?? ''})`);
    }
  });
  return problems;
};

// The template update dialog appears after loading when the catalog has newer component data. All test
// examples are older than the catalog, so the first dialog is waited for; later ones are optional.
const answerUpdateDialogs = async (page: Page, answer: UpdateAnswer) => {
  const modal = page.locator('.ant-modal-confirm:visible');
  for (let round = 0; round < 5; round += 1) {
    try {
      await modal.first().waitFor({ timeout: round === 0 ? 15_000 : 1500 });
    } catch {
      return;
    }
    await page.waitForTimeout(400);
    if (await modal.count() === 0) continue;
    const button = answer === 'update'
      ? modal.first().locator('.ant-btn-primary')
      : modal.first().locator('.ant-btn:not(.ant-btn-primary)');
    await button.click({ timeout: 3000 }).catch(() => undefined);
    await page.waitForTimeout(400);
  }
};

export const settle = async (page: Page) => {
  await page.evaluate(() => Promise.all([...document.images].map((image) => (
    image.complete ? null : new Promise((resolve) => { image.onload = resolve; image.onerror = resolve; })
  ))));
  await page.waitForTimeout(500);
};

export const hideToasts = (page: Page) => page.evaluate(() => {
  document.querySelectorAll('.ant-notification, .ant-message').forEach((element) => {
    (element as HTMLElement).style.display = 'none';
  });
});

// Opens the app with an example. The first load goes through the autosave restore. The second load goes
// through "Open model..."; it applies the viewport stored in the file, so the screen geometry no longer
// depends on how React Flow fitted the first view (fonts, window details).
// Opens the app with the example as autosave and continues it (first half of openExample).
// storedViewport: use the example exactly as stored (without the test viewport of readExample).
export const restoreExampleAutosave = async (page: Page, file: string, answer: UpdateAnswer = 'skip', storedViewport = false) => {
  const example = storedViewport ? readStoredExample(file) : readExample(file);
  const seed = {
    version: 1,
    savedAt: '2026-01-01T00:00:00.000Z',
    diagram: {
      nodes: example.nodes,
      edges: example.edges,
      viewport: example.viewport ?? { x: 0, y: 0, zoom: 1 },
      checkSettings: example.checkSettings ?? {},
    },
  };
  await page.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('e2e-seeded')) {
      localStorage.setItem(key, JSON.stringify(value));
      sessionStorage.setItem('e2e-seeded', '1');
    }
  }, [AUTOSAVE_KEY, seed] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue autosave' }).click({ timeout: 30_000 });
  await answerUpdateDialogs(page, answer);
  await settle(page);
  await hideToasts(page);
};

// True when the app would warn about unsaved changes on leaving the page.
export const hasUnsavedChangesWarning = (page: Page) => page.evaluate(() => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
});

// The autosave holds the example (or a variant of it from changeAutosave); then the example file is opened over it.
export const openExample = async (
  page: Page,
  file: string,
  answer: UpdateAnswer = 'skip',
  changeAutosave: (example: Example) => Example = (example) => example,
) => {
  const example = readExample(file);
  const autosaved = changeAutosave(example);
  const seed = {
    version: 1,
    savedAt: '2026-01-01T00:00:00.000Z',
    diagram: {
      nodes: autosaved.nodes,
      edges: autosaved.edges,
      viewport: example.viewport ?? { x: 0, y: 0, zoom: 1 },
      checkSettings: example.checkSettings ?? {},
    },
  };
  await page.addInitScript(([key, value]) => {
    // The file picker API cannot be driven headless; the app falls back to <input type="file">.
    delete (window as unknown as { showOpenFilePicker?: unknown }).showOpenFilePicker;
    if (!sessionStorage.getItem('e2e-seeded')) {
      localStorage.setItem(key, JSON.stringify(value));
      sessionStorage.setItem('e2e-seeded', '1');
    }
  }, [AUTOSAVE_KEY, seed] as const);
  await page.goto('/');
  await page.getByRole('button', { name: 'Continue autosave' }).click({ timeout: 30_000 });
  await answerUpdateDialogs(page, 'skip');
  await settle(page);
  await expectInitialViewport(page, file, example, 'after autosave restore');

  await openModelFile(page, file, answer);
  await expectInitialViewport(page, file, example, 'after opening the file');
};

// Opens an example file through "Open model..." in the sidebar (file input; see openExample).
export const openModelFile = async (page: Page, file: string, answer: UpdateAnswer = 'skip') => {
  const openButton = page.getByRole('button', { name: 'Open model...' });
  if (!(await openButton.isVisible())) {
    // The import/export panel is the first sidebar panel.
    await page.locator('#sidebarDiv .ant-collapse-header').first().click();
    await openButton.waitFor({ state: 'visible', timeout: 10_000 });
  }
  const chooserPromise = page.waitForEvent('filechooser');
  await openButton.click();
  const chooser = await chooserPromise;
  await chooser.setFiles(exampleFileForChooser(file));
  await answerUpdateDialogs(page, answer);
  await settle(page);
  await hideToasts(page);
};

// The loaded diagram keeps the viewport stored with it (it shows the whole diagram, see readExample).
const expectInitialViewport = async (page: Page, _file: string, example: Example, when: string) => {
  if (!example.viewport) return;
  const shown = (await readDomGeometry(page)).viewport;
  expect(shown.x, `viewport x ${when}`).toBeCloseTo(example.viewport.x, 1);
  expect(shown.y, `viewport y ${when}`).toBeCloseTo(example.viewport.y, 1);
  expect(shown.zoom, `zoom ${when}`).toBeCloseTo(example.viewport.zoom, 2);
};

// Every component lies inside the canvas (1 px for rounding).
export const expectAllNodesVisible = async (page: Page, when: string) => {
  const outside = await page.evaluate(() => {
    const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')]
      .filter((node) => {
        const rect = node.getBoundingClientRect();
        return rect.left < root.left - 1 || rect.top < root.top - 1
          || rect.right > root.right + 1 || rect.bottom > root.bottom + 1;
      })
      .map((node) => node.dataset.id);
  });
  expect(outside, `components outside the canvas ${when}`).toEqual([]);
};

export type SavedNode = {
  id: string; technicalID: string; position: { x: number; y: number };
  rotation: unknown; nodeLength: unknown; physLengths: unknown; image: unknown;
};
export type SavedEdge = {
  id: string; source: string; target: string; sourceHandle: unknown; targetHandle: unknown; zIndex: unknown;
  edgePoints: unknown; startXY: unknown; endXY: unknown; color: unknown; width: unknown;
  physCrosssection: unknown; physCrosssectionUnit: unknown; physLength: unknown;
};
export type SavedDiagram = { nodes: SavedNode[]; edges: SavedEdge[] };

// The diagram as the app saves it (autosave is written on pagehide).
export const readSavedDiagram = async (page: Page): Promise<SavedDiagram> => {
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const raw = await page.evaluate((key) => localStorage.getItem(key), AUTOSAVE_KEY);
  const diagram = JSON.parse(raw ?? '{}').diagram as Example;
  return {
    nodes: diagram.nodes.map((node): SavedNode => ({
      id: node.id,
      technicalID: String(node.data.technicalID),
      position: node.position,
      rotation: node.data.rotation,
      nodeLength: node.data.nodeLength,
      physLengths: node.data.physLengths,
      image: (node.data.image as { url?: unknown } | undefined)?.url,
    })),
    edges: diagram.edges.map((edge): SavedEdge => {
      const raw = edge as Record<string, unknown>;
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: raw.sourceHandle,
        targetHandle: raw.targetHandle,
        zIndex: raw.zIndex,
        edgePoints: (edge.data.edgePoints as Array<{ x: number; y: number }> | undefined)?.map((point) => ({ x: point.x, y: point.y })),
        startXY: edge.data.startXY,
        endXY: edge.data.endXY,
        color: edge.data.color,
        width: edge.data.width,
        physCrosssection: edge.data.physCrosssection,
        physCrosssectionUnit: edge.data.physCrosssectionUnit,
        physLength: edge.data.physLength,
      };
    }),
  };
};

// Node, handle and wire geometry in flow coordinates, read from the DOM.
export const readDomGeometry = async (page: Page) => page.evaluate(() => {
  const viewportElement = document.querySelector('.react-flow__viewport') as HTMLElement;
  const match = /translate\(([-\d.e]+)px,\s*([-\d.e]+)px\)\s*scale\(([-\d.e]+)\)/.exec(viewportElement.style.transform);
  const [tx, ty, scale] = match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [0, 0, 1];
  const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
  const round = (value: number) => Math.round(value * 100) / 100;
  const toFlow = (rect: DOMRect) => ({
    x: round((rect.left - root.left - tx) / scale),
    y: round((rect.top - root.top - ty) / scale),
    w: round(rect.width / scale),
    h: round(rect.height / scale),
  });
  const handles: Record<string, ReturnType<typeof toFlow>> = {};
  document.querySelectorAll<HTMLElement>('.react-flow__handle[data-nodeid]').forEach((handle) => {
    handles[`${handle.dataset.nodeid}|${handle.dataset.handleid}`] = toFlow(handle.getBoundingClientRect());
  });
  const nodes: Record<string, ReturnType<typeof toFlow>> = {};
  document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]').forEach((node) => {
    nodes[node.dataset.id as string] = toFlow(node.getBoundingClientRect());
  });
  const edges: Record<string, string> = {};
  document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]').forEach((edge) => {
    edges[edge.dataset.id as string] = [...edge.querySelectorAll('path.react-flow__edge-path')]
      .map((wirePath) => wirePath.getAttribute('d') ?? '')
      .join(' | ');
  });
  return { handles, nodes, edges, viewport: { x: tx, y: ty, zoom: scale } };
});

export type DomGeometry = Awaited<ReturnType<typeof readDomGeometry>>;

type Area = typeof WORK_AREA;

// Screen position of the middle of the longest visible wire segment, preferring old (numeric) wire ids.
export const findWirePoint = (page: Page) => page.evaluate((area: Area) => {
  const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
  const inArea = (x: number, y: number) => (
    x > root.left + area.left && x < root.left + area.left + area.width &&
    y > root.top + area.top && y < root.top + area.top + area.height
  );
  const found: Array<{ id: string; x: number; y: number; length: number }> = [];
  document.querySelectorAll<SVGGElement>('.react-flow__edge[data-id]').forEach((edge) => {
    edge.querySelectorAll<SVGPathElement>('path.react-flow__edge-interaction').forEach((wirePath) => {
      const length = wirePath.getTotalLength();
      if (length < 60) return;
      const point = wirePath.getPointAtLength(length / 2);
      const matrix = wirePath.getScreenCTM();
      if (!matrix) return;
      const x = point.x * matrix.a + point.y * matrix.c + matrix.e;
      const y = point.x * matrix.b + point.y * matrix.d + matrix.f;
      if (!inArea(x, y)) return;
      if (document.elementFromPoint(x, y) === wirePath) found.push({ id: edge.dataset.id as string, x, y, length });
    });
  });
  const order = (id: string) => (Number.isFinite(Number(id)) ? Number(id) : Number.MAX_SAFE_INTEGER);
  found.sort((a, b) => order(a.id) - order(b.id) || b.length - a.length);
  return found[0] ?? null;
}, WORK_AREA);

// Visible handles without a wire, sorted by key.
export const findFreePins = async (page: Page, usedKeys: string[]) => page.evaluate(({ used, area }) => {
  const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
  const inArea = (x: number, y: number) => (
    x > root.left + area.left && x < root.left + area.left + area.width &&
    y > root.top + area.top && y < root.top + area.top + area.height
  );
  const usedSet = new Set(used);
  const pins: Array<{ key: string; node: string; x: number; y: number }> = [];
  document.querySelectorAll<HTMLElement>('.react-flow__handle[data-nodeid]').forEach((handle) => {
    const key = `${handle.dataset.nodeid}|${handle.dataset.handleid}`;
    if (usedSet.has(key)) return;
    const rect = handle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    if (!inArea(x, y)) return;
    if (document.elementFromPoint(x, y) !== handle) return;
    pins.push({ key, node: handle.dataset.nodeid as string, x, y });
  });
  pins.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return pins;
}, { used: usedKeys, area: WORK_AREA });

// A component (not a solder joint, more than three pins; the lowest id wins) and a point on it that grabs the
// component itself, not a pin or a control inside it.
export const findDraggableComponent = (page: Page) => page.evaluate((area: Area) => {
  const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
  const inArea = (x: number, y: number) => (
    x > root.left + area.left && x < root.left + area.left + area.width &&
    y > root.top + area.top && y < root.top + area.top + area.height
  );
  const candidates = [...document.querySelectorAll<HTMLElement>('.react-flow__node[data-id]')]
    .filter((node) => !node.querySelector('.node-type_solderjoint') && node.querySelectorAll('.react-flow__handle').length > 3)
    .sort((a, b) => ((a.dataset.id as string) < (b.dataset.id as string) ? -1 : 1));
  for (const node of candidates) {
    const rect = node.getBoundingClientRect();
    for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.5, 0.3], [0.5, 0.7], [0.3, 0.3], [0.7, 0.7], [0.2, 0.5], [0.8, 0.5]]) {
      const x = rect.left + rect.width * fx;
      const y = rect.top + rect.height * fy;
      if (!inArea(x, y) || !inArea(x + 60, y + 45)) continue;
      const hit = document.elementFromPoint(x, y);
      if (!hit || hit.closest('.react-flow__node') !== node) continue;
      if (hit.closest('.react-flow__handle, .nodrag, input, textarea, button')) continue;
      return { id: node.dataset.id as string, x, y };
    }
  }
  return null;
}, WORK_AREA);

// A point on the empty canvas (pane), used to clear the selection.
export const findEmptyCanvasPoint = (page: Page) => page.evaluate(() => {
  const root = (document.querySelector('.react-flow') as HTMLElement).getBoundingClientRect();
  for (let y = root.top + 300; y < root.bottom - 120; y += 20) {
    for (let x = root.left + 20; x < root.left + 400; x += 20) {
      const hit = document.elementFromPoint(x, y);
      if (hit?.classList.contains('react-flow__pane')) return { x, y };
    }
  }
  return null;
});

export const nextFrame = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

export const dragMouse = async (page: Page, from: { x: number; y: number }, to: { x: number; y: number }, steps = 12) => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let step = 1; step <= steps; step += 1) {
    await page.mouse.move(from.x + ((to.x - from.x) * step) / steps, from.y + ((to.y - from.y) * step) / steps);
    await nextFrame(page);
  }
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(300);
};
