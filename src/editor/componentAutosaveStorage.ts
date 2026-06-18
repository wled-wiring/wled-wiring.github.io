import type { ComponentPackage } from '../components/catalog/componentSchema';
import { ENABLE_COMPONENT_EDITOR_AUTOSAVE } from '../utils/autosaveFeatureFlags';

const COMPONENT_AUTOSAVE_KEY = 'wled-wiring.component-editor.autosave';
const AUTOSAVE_VERSION = 1;

export type ComponentEditorAutosaveSnapshot = {
  version: 1;
  savedAt: string;
  lastManualSaveAt?: string;
  componentPackage: ComponentPackage;
};

export const readComponentAutosave = (): ComponentEditorAutosaveSnapshot | null => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return null;

  try {
    const raw = window.localStorage.getItem(COMPONENT_AUTOSAVE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      (parsed as ComponentEditorAutosaveSnapshot).version !== AUTOSAVE_VERSION ||
      typeof (parsed as ComponentEditorAutosaveSnapshot).componentPackage !== 'object'
    ) {
      throw new Error('Invalid component editor autosave snapshot');
    }

    const snapshot = parsed as ComponentEditorAutosaveSnapshot;
    return {
      version: AUTOSAVE_VERSION,
      savedAt: typeof snapshot.savedAt === 'string' ? snapshot.savedAt : new Date().toISOString(),
      lastManualSaveAt: typeof snapshot.lastManualSaveAt === 'string' ? snapshot.lastManualSaveAt : undefined,
      componentPackage: snapshot.componentPackage,
    };
  } catch {
    clearComponentAutosave();
    return null;
  }
};

export const writeComponentAutosave = (
  componentPackage: ComponentPackage,
  options?: { lastManualSaveAt?: string },
) => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

  try {
    const previous = readComponentAutosave();
    const snapshot: ComponentEditorAutosaveSnapshot = {
      version: AUTOSAVE_VERSION,
      savedAt: new Date().toISOString(),
      lastManualSaveAt: options?.lastManualSaveAt ?? previous?.lastManualSaveAt,
      componentPackage,
    };
    window.localStorage.setItem(COMPONENT_AUTOSAVE_KEY, JSON.stringify(snapshot));
  } catch {
    // localStorage full or blocked — nothing useful to do.
  }
};

export const clearComponentAutosave = () => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

  try {
    window.localStorage.removeItem(COMPONENT_AUTOSAVE_KEY);
  } catch {
    // Nothing useful to do if local storage is blocked.
  }
};

export const isComponentAutosaveAvailable = (): boolean =>
  readComponentAutosave() !== null;

export const markComponentAutosaveManuallySaved = (componentPackage: ComponentPackage) => {
  writeComponentAutosave(componentPackage, {
    lastManualSaveAt: new Date().toISOString(),
  });
};
