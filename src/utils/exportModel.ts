import type { ReactFlowInstance } from '@xyflow/react';

import { useDiagramCheckSettingsStore } from '../check/checkSettingsStore';
import { getCurrentURL } from './utils_functions';

export function createDiagramExportObject(reactFlow: ReactFlowInstance) {
  const checkSettings = useDiagramCheckSettingsStore.getState().settings;

  const flow = reactFlow.toObject();

  // Display marks live in uiStore, not in the data (WR5): the flow is saved as it is.
  return {
    ...flow,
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
