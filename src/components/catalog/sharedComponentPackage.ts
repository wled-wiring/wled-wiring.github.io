import type { ComponentPackage } from './componentSchema';

export const SHARED_COMPONENT_APPLICATION_NAME = 'WLED Wiring Component';
export const SHARED_COMPONENT_APPLICATION_VERSION = 1;

export type SharedComponentPackagePayload = {
  application: {
    version: number;
    name: typeof SHARED_COMPONENT_APPLICATION_NAME;
    url?: string;
  };
  componentPackage: ComponentPackage;
};

export const isSharedComponentPackagePayload = (
  data: unknown,
): data is SharedComponentPackagePayload => {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  if (!('application' in obj) || !('componentPackage' in obj)) return false;
  const app = obj.application;
  if (typeof app !== 'object' || app === null) return false;
  return (app as Record<string, unknown>).name === SHARED_COMPONENT_APPLICATION_NAME;
};
