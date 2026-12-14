import type { NodeTypes } from '@xyflow/react';

import { GeneralComponent } from './GeneralComponent';
//import { ComponentList } from './ComponentList';

export const nodeTypes = {
  'general-component-type': GeneralComponent,
  // Add any of your custom nodes here!
} satisfies NodeTypes;
