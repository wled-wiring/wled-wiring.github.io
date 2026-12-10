import type { ReactFlowInstance } from '@xyflow/react';

import { useDiagramCheckSettingsStore } from '../check/checkSettingsStore';
import { getCurrentURL } from './utils_functions';
import { setComponentUpdateHighlight } from './componentTemplateUpdates';

export function createDiagramExportObject(reactFlow: ReactFlowInstance) {
  const checkSettings = useDiagramCheckSettingsStore.getState().settings;

  const flow = reactFlow.toObject();

  return {
    ...flow,
    // The update highlight is transient and never saved.
    edges: setComponentUpdateHighlight(flow.edges, new Set()),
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
