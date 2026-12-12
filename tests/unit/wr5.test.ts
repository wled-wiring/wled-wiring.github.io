import fs from 'node:fs';
import path from 'node:path';
import type { Edge, Node } from '@xyflow/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { parseImportedFlowObject } from '../../src/utils/diagramModel';
import { useUiStore } from '../../src/utils/uiStore';
import { collapseMergeableSolderJointsAfterWireDelete } from '../../src/utils/wireMerge';
import type { EdgeDataType } from '../../src/types';

// WR5 (review I-11): display state lives in uiStore, never in the diagram data.

// Written out here on purpose (not taken from the implementation): the keys earlier versions stored.
const NODE_DISPLAY_KEYS = [
  'checkHighlighted',
  'simulationHighlighted',
  'simulationHighlightedHandleIds',
  'correspondingWireSelected',
  'selectedHid',
];
const EDGE_DISPLAY_KEYS = [
  'checkHighlighted',
  'simulationHighlighted',
  'componentUpdateHighlighted',
  'correspondingInfoNodeSelected',
];

type Model = { nodes: Node[]; edges: Edge[] };

const readModel = (file: string) => JSON.parse(fs.readFileSync(file, 'utf8')) as Model;

const modelFiles = ['test_examples', 'simulation_test']
  .flatMap((dir) => fs.readdirSync(dir).filter((file) => file.endsWith('.json')).map((file) => path.join(dir, file)))
  .filter((file) => {
    try {
      const model = readModel(file);
      return Array.isArray(model.nodes) && Array.isArray(model.edges);
    } catch {
      return false;
    }
  });

const displayKeysIn = (model: Model) => [
  ...model.nodes.flatMap((node) => NODE_DISPLAY_KEYS.filter((key) => key in (node.data ?? {}))),
  ...model.edges.flatMap((edge) => EDGE_DISPLAY_KEYS.filter((key) => key in (edge.data ?? {}))),
  ...model.edges.flatMap((edge) => (
    ((edge.data as Partial<EdgeDataType> | undefined)?.edgePoints ?? [])
      .filter((point) => 'active' in point)
      .map(() => 'edgePoints[].active')
  )),
];

// The same model with the display keys removed by hand.
const strippedByHand = (model: Model): Model => {
  const copy = structuredClone(model);
  copy.nodes.forEach((node) => NODE_DISPLAY_KEYS.forEach((key) => { delete (node.data as Record<string, unknown>)[key]; }));
  copy.edges.forEach((edge) => {
    const data = edge.data as Record<string, unknown> | undefined;
    if (!data) return;
    EDGE_DISPLAY_KEYS.forEach((key) => { delete data[key]; });
    if (Array.isArray(data.edgePoints)) {
      data.edgePoints = (data.edgePoints as Array<{ x: number; y: number }>).map(({ x, y }) => ({ x, y }));
    }
  });
  return copy;
};

describe('loading old files (WR5)', () => {
  it('finds old files with display keys (otherwise this test proves nothing)', () => {
    expect(modelFiles.some((file) => displayKeysIn(readModel(file)).length > 0)).toBe(true);
  });

  it.each(modelFiles)('%s: loading removes every display key and changes nothing else', (file) => {
    const model = readModel(file);
    const flow = parseImportedFlowObject(model);
    expect(displayKeysIn(flow)).toEqual([]);
    const expected = strippedByHand(model);
    expect(flow.nodes).toEqual(expected.nodes);
    expect(flow.edges).toEqual(expected.edges);
  });

  it('keeps elements without display keys as they are', () => {
    const node = { id: 'n', position: { x: 0, y: 0 }, data: { technicalID: 'X' } } as Node;
    const edge = { id: 'e', source: 'a', target: 'b', data: { edgePoints: [{ x: 1, y: 2 }] } } as Edge;
    const flow = parseImportedFlowObject({ nodes: [node], edges: [edge] });
    expect(flow.nodes[0]).toBe(node);
    expect(flow.edges[0]).toBe(edge);
  });
});

describe('uiStore (WR5)', () => {
  beforeEach(() => useUiStore.getState().reset());

  it('keeps the set object when the marks do not change', () => {
    const store = useUiStore.getState();
    store.setCheckMarks(['n1'], ['e1', 'e2']);
    const { checkNodeIds, checkEdgeIds } = useUiStore.getState();
    store.setCheckMarks(['n1'], ['e2', 'e1']);
    expect(useUiStore.getState().checkNodeIds).toBe(checkNodeIds);
    expect(useUiStore.getState().checkEdgeIds).toBe(checkEdgeIds);
    store.setCheckMarks([], ['e1']);
    expect([...useUiStore.getState().checkEdgeIds]).toEqual(['e1']);
    expect(useUiStore.getState().checkNodeIds.size).toBe(0);
  });

  it('keeps pin marks per node', () => {
    useUiStore.getState().setSimulationMarks(['n1'], new Map([['n1', ['h1', 'h2']], ['n2', []]]), ['e1']);
    const state = useUiStore.getState();
    expect([...(state.simulationHandleIds.get('n1') ?? [])]).toEqual(['h1', 'h2']);
    expect(state.simulationHandleIds.has('n2')).toBe(false);
    expect(state.simulationEdgeIds.has('e1')).toBe(true);
  });

  it('moves the marks of a merged wire to the remaining wire', () => {
    const store = useUiStore.getState();
    store.setCheckMarks([], ['b']);
    store.setSimulationMarks([], new Map(), ['x']);
    store.setComponentUpdateEdgeIds(['b', 'c']);
    store.applyWireMerges([{ keptId: 'a', removedId: 'b' }, { keptId: 'a', removedId: 'c' }]);
    const state = useUiStore.getState();
    expect([...state.checkEdgeIds]).toEqual(['a']);
    expect([...state.simulationEdgeIds]).toEqual(['x']);
    expect([...state.componentUpdateEdgeIds]).toEqual(['a']);
  });

  it('forgets everything when another diagram is loaded', () => {
    const store = useUiStore.getState();
    store.setCheckMarks(['n'], ['e']);
    store.setConnectionStart({ nodeId: 'n', handleId: 'h' });
    store.setActiveWirePoint({ edgeId: 'e', index: 0 });
    store.reset();
    const state = useUiStore.getState();
    expect(state.checkNodeIds.size + state.checkEdgeIds.size).toBe(0);
    expect(state.connectionStart).toBeNull();
    expect(state.activeWirePoint).toBeNull();
  });
});

describe('merging wires at a solder joint (WR5)', () => {
  // Example 1: the solder joint 0.0670… joins the red wires 6, 7 and 8. Deleting 8 merges 6 and 7.
  const model = parseImportedFlowObject(readModel('test_examples/example1.json'));
  const deleted = model.edges.filter((edge) => edge.id === '8');

  it('reports which wire remains and stores no display state', () => {
    const result = collapseMergeableSolderJointsAfterWireDelete({
      nodes: model.nodes,
      edgesBeforeDelete: model.edges,
      deletedEdges: deleted,
    });
    expect(result.collapsedSolderJointIds).toEqual(['0.06707227461614462']);
    expect(result.wireMerges).toHaveLength(1);
    const [{ keptId, removedId }] = result.wireMerges;
    expect(new Set([keptId, removedId])).toEqual(new Set(['6', '7']));
    expect(result.edges.some((edge) => edge.id === keptId)).toBe(true);
    expect(result.edges.some((edge) => edge.id === removedId)).toBe(false);
    expect(displayKeysIn(result)).toEqual([]);
  });
});

// Guards the sources: only the loader (removes the keys from old files) may name a display key. Any other
// occurrence would write it into the diagram data again. The component editor field for
// `correspondingWireSelected` was removed with TODO 92.
describe('sources (WR5)', () => {
  const allowed: Record<string, string[]> = {
    'src/utils/diagramModel.ts': [...NODE_DISPLAY_KEYS, ...EDGE_DISPLAY_KEYS],
  };
  const sourceFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full.split(path.sep).join('/')] : [];
  });
  // Display marks are read from uiStore under the same names; only data access counts.
  // Covered: x.data.key / compData.key / edgeData?.key, 'key' / "key" (also data['key']), `key: value`, and the
  // shorthand after a spread `{...data, key}` (destructuring from the uiStore hooks is fine).
  const dataAccess = (key: string) => new RegExp(
    `([dD]ata\\??\\.${key}\\b|['"]${key}['"]|\\b${key}\\s*:(?!\\s*(boolean|string|number))|\\.\\.\\.[\\w.?()]+\\s*,\\s*${key}\\s*[,}])`,
  );

  it('name display keys only in the loader', () => {
    const found = sourceFiles('src')
      .filter((file) => file !== 'src/utils/uiStore.ts')
      .flatMap((file) => {
        const text = fs.readFileSync(file, 'utf8');
        return [...new Set([...NODE_DISPLAY_KEYS, ...EDGE_DISPLAY_KEYS])]
          .filter((key) => !(allowed[file] ?? []).includes(key) && dataAccess(key).test(text))
          .map((key) => `${file}: ${key}`);
      });
    expect(found).toEqual([]);
  });

  it('create corner points without `active`', () => {
    const found = sourceFiles('src').filter((file) => /\bactive\s*:\s*-1\b/.test(fs.readFileSync(file, 'utf8')));
    expect(found).toEqual([]);
  });
});

// TODO 92: older own component packages may still carry the removed editor field in `runtime`.
describe('component packages with legacy display keys (TODO 92)', () => {
  it('leave them out of the template, so loading reports no component update', async () => {
    const { normalizeComponentPackage } = await import('../../src/components/catalog/normalizeComponent');
    const { getComponentUpdateChanges } = await import('../../src/utils/componentTemplateUpdates');
    const elko = (await import('../../src/components/catalog/core/Elko.component')).default;
    const legacyPackage = structuredClone(elko);
    legacyPackage.component.runtime = {
      ...legacyPackage.component.runtime,
      correspondingWireSelected: true,
      checkHighlighted: true,
    } as typeof legacyPackage.component.runtime;
    const template = normalizeComponentPackage(legacyPackage).templateData as unknown as Record<string, unknown>;
    expect(Object.keys(template).filter((key) => NODE_DISPLAY_KEYS.includes(key))).toEqual([]);
    const current = normalizeComponentPackage(elko).templateData as unknown as Record<string, unknown>;
    expect(getComponentUpdateChanges(current as never, template as never, 'missing')).toEqual([]);
  });
});
