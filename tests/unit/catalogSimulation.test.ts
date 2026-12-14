import { describe, expect, it } from 'vitest';

import { componentCatalog } from '../../src/components/catalog/componentRegistry';

// Every core component with pins needs simulation data. The simulation stops with "Component has no simulation
// model" as soon as a component without data is wired to a supply, GND or PWM net
// (buildSimulationModel.ts, missing-simdata), whatever the function of its pins.

// Components that only connect to nets the simulation does not model (mains L/N/PE, Ethernet, audio).
const NOT_ON_SIMULATED_NETS = new Set(['PLUG_LNPE', 'Router', 'AUDIO_SOURCE']);

// Known gaps, owner decision of 2026-12-11 (Docs/TODO.MD): no simulation data for now. Remove an entry once
// the component gets simulation data; the second test fails if a listed component no longer needs it.
const KNOWN_GAPS = new Set(['AN_RGB_24V_120LPM', 'IRLZ44N']);

const componentsWithPins = componentCatalog.core.filter((component) => component.templateData.handles.length > 0);

describe('simulation data in the core catalog', () => {
  it('covers every component with pins', () => {
    const missing = componentsWithPins
      .filter((component) => component.templateData.simdata === undefined)
      .map((component) => component.componentId)
      .filter((id) => !NOT_ON_SIMULATED_NETS.has(id) && !KNOWN_GAPS.has(id));
    expect(missing).toEqual([]);
  });

  it('excepts only components whose pins all belong to unsimulated nets', () => {
    const unsimulatedFunction = /^(line_|neutral_|pe_|audio_)|^eth$/;
    const wrong = [...NOT_ON_SIMULATED_NETS].filter((id) => {
      const component = componentCatalog.core.find((candidate) => candidate.componentId === id);
      return !component || component.templateData.handles.some((handle) => (
        (handle.functions ?? []).length === 0
        || (handle.functions ?? []).some((fn) => !unsimulatedFunction.test(fn))
      ));
    });
    expect(wrong).toEqual([]);
  });

  it('lists only components that really lack simulation data', () => {
    const stale = [...NOT_ON_SIMULATED_NETS, ...KNOWN_GAPS].filter((id) => {
      const component = componentCatalog.core.find((candidate) => candidate.componentId === id);
      return !component || component.templateData.simdata !== undefined;
    });
    expect(stale).toEqual([]);
  });
});
