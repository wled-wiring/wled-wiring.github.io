import fs from 'node:fs';
import path from 'node:path';
import type { Edge } from '@xyflow/react';
import { describe, expect, it } from 'vitest';

import { createElementId, nextWireZIndex } from '../../src/utils/elementIds';
import { isShareStoreId, isStoreExamplePath } from '../../src/utils/shareStore';
import { runSimulation } from '../../src/simulation/runSimulation';
import { applyComponentTemplateUpdatesToNodes } from '../../src/utils/componentTemplateUpdates';
import type { ComponentDataType, EdgeDataType } from '../../src/types';
import type { Node } from '@xyflow/react';

describe('element ids (I-14)', () => {
  it('creates distinct ids', () => {
    const ids = new Set(Array.from({ length: 1000 }, createElementId));
    expect(ids.size).toBe(1000);
  });

  it('puts a new wire above all existing wires', () => {
    expect(nextWireZIndex([])).toBe(1);
    expect(nextWireZIndex([{ zIndex: 4 }, { zIndex: 9 }, {}] as Edge[])).toBe(10);
  });
});

describe('model links (I-23)', () => {
  it('accepts share ids and bundled examples only', () => {
    expect(isShareStoreId('20260101120000abcdeFGHIJ')).toBe(true);
    expect(isStoreExamplePath('examples/example1')).toBe(true);
    expect(isStoreExamplePath('examples/example10')).toBe(true);
    expect(isStoreExamplePath('../../../x/abcdefgh')).toBe(false);
    expect(isStoreExamplePath('examples/other123')).toBe(false);
  });
});

const translations = ['en', 'de', 'zh'].map((language) => ({
  language,
  json: JSON.parse(fs.readFileSync(path.resolve('src/translations', `${language}.json`), 'utf8')),
}));

const lookup = (json: Record<string, unknown>, key: string) => key.split('.').reduce<unknown>(
  (value, part) => (value && typeof value === 'object' ? (value as Record<string, unknown>)[part] : undefined),
  json,
);

describe('simulation issue texts (S-04)', () => {
  it('has every key used by the simulation in all languages', () => {
    const sources = ['buildSimulationModel.ts', 'runSimulation.ts', 'simulationAmpacityChecks.ts', 'ledStripSimulationOptions.ts', 'analogLedSimulationOptions.ts']
      .map((file) => fs.readFileSync(path.resolve('src/simulation', file), 'utf8'))
      .join('\n');
    const keys = new Set([
      ...[...sources.matchAll(/\b(?:text|simulationIssueText)\("([A-Za-z]+\.[A-Za-z]+)"/g)].map((match) => match[1]),
      ...[...sources.matchAll(/key: "sidebar\.simulation\.issues\.([A-Za-z]+\.[A-Za-z]+)"/g)].map((match) => match[1]),
      // wireResistance.<reason>: every reason of the wire resistance calculation
      ...[...fs.readFileSync(path.resolve('src/simulation/wireResistance.ts'), 'utf8').matchAll(/reason: "([a-z_]+)"/g)]
        .map((match) => `wireResistance.${match[1]}`),
    ]);
    expect(keys.size).toBeGreaterThan(40);
    const missing = translations.flatMap(({ language, json }) => [...keys]
      .filter((key) => typeof lookup(json, `main.sidebar.simulation.issues.${key}`) !== 'string'
        && typeof lookup(json, `sidebar.simulation.issues.${key}`) !== 'string')
      .map((key) => `${language}: ${key}`));
    expect(missing).toEqual([]);
  });

  it('reports two separate GND nets with a translation key and the count', () => {
    const example = JSON.parse(fs.readFileSync(path.resolve('test_examples/example2.json'), 'utf8')) as {
      nodes: Node<ComponentDataType>[]; edges: Edge<EdgeDataType>[];
    };
    const nodes = applyComponentTemplateUpdatesToNodes(example.nodes).nodes as Node<ComponentDataType>[];
    const copy = (suffix: string) => ({
      nodes: nodes.map((node) => ({ ...node, id: `${node.id}${suffix}` })),
      edges: example.edges.map((edge) => ({ ...edge, id: `${edge.id}${suffix}`, source: `${edge.source}${suffix}`, target: `${edge.target}${suffix}` })),
    });
    const a = copy('-a');
    const b = copy('-b');
    const result = runSimulation([...a.nodes, ...b.nodes], [...a.edges, ...b.edges], { ledColorMode: 'RGB_WHITE', brightnessPercent: 100 });
    const islands = result.issues.find((issue) => issue.id === 'simulation-gnd-reference:multiple-islands');
    expect(islands?.titleMessage?.key).toBe('sidebar.simulation.issues.gndMultipleIslands.title');
    expect(islands?.descriptionMessage?.options).toEqual({ count: 2 });
    expect(islands?.description).toBe('Simulation needs one common GND reference, but 2 separate GND nets were found.');
  });

  it('counts the custom-component warning for the simulation status (S-06)', () => {
    const example = JSON.parse(fs.readFileSync(path.resolve('test_examples/example2.json'), 'utf8')) as {
      nodes: Node<ComponentDataType>[]; edges: Edge<EdgeDataType>[];
    };
    const nodes = applyComponentTemplateUpdatesToNodes(example.nodes).nodes as Node<ComponentDataType>[];
    const settings = { ledColorMode: 'SEPARATE_AND_RGB_WHITE' as const, brightnessPercent: 100 };
    const plain = runSimulation(nodes, example.edges, settings);
    expect(plain.ok && plain.result.status).toBe('ok');
    const withLocal = nodes.map((node, index) => (index === 0
      ? { ...node, data: { ...node.data, componentRef: { ...(node.data.componentRef ?? {}), source: 'local' } } as ComponentDataType }
      : node));
    const result = runSimulation(withLocal, example.edges, settings);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.result.checkIssues.some((issue) => issue.id === 'simulation:custom-component-used')).toBe(true);
    expect(result.result.status).toBe('warning');
  });
});
