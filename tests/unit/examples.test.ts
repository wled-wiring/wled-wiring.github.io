import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { runDiagramCheck } from '../../src/check/runDiagramCheck';
import { applyComponentTemplateUpdatesToNodes } from '../../src/utils/componentTemplateUpdates';

// The bundled examples are reference diagrams: the diagram check reports nothing for them (owner decision
// 2026-12-11), except the findings listed here. This holds as loaded and after "apply all" component updates.
const EXAMPLES_DIR = path.resolve('test_examples');
const examples = fs.readdirSync(EXAMPLES_DIR).filter((file) => /^example\d+\.json$/.test(file)).sort();

const EXPECTED_FINDINGS: Record<string, string[]> = {};

describe('test examples', () => {
  it.each(examples)('%s passes the diagram check', (file) => {
    const issues = runDiagramCheck(fs.readFileSync(path.join(EXAMPLES_DIR, file), 'utf8'));
    expect(issues.map((issue) => issue.id).sort()).toEqual([...(EXPECTED_FINDINGS[file] ?? [])].sort());
  });

  it.each(examples)('%s passes the diagram check after applying all component updates', (file) => {
    const model = JSON.parse(fs.readFileSync(path.join(EXAMPLES_DIR, file), 'utf8'));
    const updated = applyComponentTemplateUpdatesToNodes(model.nodes);
    const issues = runDiagramCheck(JSON.stringify({ ...model, nodes: updated.nodes }));
    expect(issues.map((issue) => issue.id).sort()).toEqual([...(EXPECTED_FINDINGS[file] ?? [])].sort());
  });
});
