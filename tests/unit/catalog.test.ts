import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  CORE_COMPONENT_ORDER,
  componentCatalog,
  componentRegistryIssues,
  getComponentTemplate,
} from '../../src/components/catalog/componentRegistry';

describe('core component catalog', () => {
  it('loads every core component file', () => {
    expect(componentCatalog.core.length).toBeGreaterThanOrEqual(CORE_COMPONENT_ORDER.length);
  });

  it('has unique component ids', () => {
    const ids = componentCatalog.core.map((component) => component.componentId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('lists every core component in CORE_COMPONENT_ORDER', () => {
    const ordered = new Set<string>(CORE_COMPONENT_ORDER);
    const missing = componentCatalog.core
      .map((component) => component.componentId)
      .filter((id) => !ordered.has(id));
    expect(missing).toEqual([]);
  });

  it('validates without errors', () => {
    const errors = componentRegistryIssues
      .filter((issue) => issue.sourceType === 'core' && issue.severity === 'error')
      .map((issue) => `${issue.componentId}: ${issue.message}`);
    expect(errors).toEqual([]);
  });

  it('creates a diagram template for every core component', () => {
    const withoutTemplate = componentCatalog.core
      .map((component) => component.componentId)
      .filter((id) => !getComponentTemplate(id));
    expect(withoutTemplate).toEqual([]);
  });
});

describe('core component images', () => {
  // Every image a core component refers to (component image and option images, e.g. resistor bands,
  // fuses) must exist in public/, otherwise the canvas shows a broken image and no other test notices.
  const publicPath = (url: string) => path.join('public', url.replace(/^\.\//, ''));

  it('exist in public/', () => {
    const missing: string[] = [];
    for (const { componentId } of componentCatalog.core) {
      const data = getComponentTemplate(componentId)!.data;
      const urls = [
        data.image?.url,
        ...(data.selectFields ?? []).flatMap((field) => field.options.map((option) => option.img?.url)),
      ].filter((url): url is string => !!url && !url.startsWith('data:'));
      for (const url of urls) {
        if (!fs.existsSync(publicPath(url))) missing.push(`${componentId}: ${url}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('WAGO lever connectors', () => {
  // WAGO 221 lever connectors are rated 32 A per terminal (TODO 56: WAGO_3X terminal 3 had 16 A).
  it.each(['WAGO_2X', 'WAGO_3X', 'WAGO_5X'])('%s has the same Imax on every terminal', (componentId) => {
    const template = getComponentTemplate(componentId);
    expect(template, componentId).toBeDefined();
    const imax = template!.data.handles.map((handle) => handle.Imax);
    expect(imax.length).toBeGreaterThan(1);
    expect(new Set(imax)).toEqual(new Set([32]));
  });
});
