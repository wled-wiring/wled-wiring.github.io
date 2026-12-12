import type { ReactFlowInstance } from '@xyflow/react';

import { useDiagramCheckSettingsStore } from '../check/checkSettingsStore';
import { getCurrentURL } from './utils_functions';
import { withComputedWireEndpoints } from '../wires/wireGeometry';

export function createDiagramExportObject(reactFlow: ReactFlowInstance) {
  const checkSettings = useDiagramCheckSettingsStore.getState().settings;

  const flow = reactFlow.toObject();

  // Display marks live in uiStore, not in the data (WR5): the flow is saved as it is. Wire endpoints are derived
  // from the components (WR6); they are written computed so the files stay readable for earlier versions.
  return {
    ...flow,
    edges: withComputedWireEndpoints(flow.nodes, flow.edges),
    application: {
      version: 1,
      name: 'WLED Wiring Model',
      url: getCurrentURL(),
    },
    checkSettings,
  };
}

export function createDiagramExportJson(reactFlow: ReactFlowInstance) {
  return JSON.stringify(createDiagramExportObject(reactFlow));
}
