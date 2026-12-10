import type { ComponentPackage } from './componentSchema';
import { validateComponentPackage } from './validateComponent';

const STORAGE_INDEX_KEY = 'wled-wiring-local-components-v1';
const STORAGE_PREFIX = 'wled-wiring-component-local-';

export const LOCAL_COMPONENTS_CHANGED_EVENT = 'wled-wiring-local-components-changed';

export const notifyLocalComponentsChanged = () => {
  window.dispatchEvent(new Event(LOCAL_COMPONENTS_CHANGED_EVENT));
};

const getIndex = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((id): id is string => typeof id === 'string');
    return [];
  } catch {
    return [];
  }
};

const setIndex = (ids: string[]) => {
  localStorage.setItem(STORAGE_INDEX_KEY, JSON.stringify(ids));
};

const packageKey = (id: string) => `${STORAGE_PREFIX}${id}`;

export const listLocalPackages = (): { id: string; name: string; descriptionShort: string; valid: boolean }[] => {
  const ids = getIndex();
  return ids.map((id) => {
    const pkg = loadLocalPackage(id);
    if (!pkg) {
      return { id, name: '(invalid)', descriptionShort: '', valid: false };
    }
    const name = typeof pkg.component.display.name === 'string'
      ? pkg.component.display.name
      : pkg.component.display.name.default;
    const descriptionShort = typeof pkg.component.display.descriptionShort === 'string'
      ? pkg.component.display.descriptionShort
      : pkg.component.display.descriptionShort.default;
    return { id, name, descriptionShort, valid: true };
  });
};

export const loadLocalPackage = (id: string): ComponentPackage | null => {
  try {
    const raw = localStorage.getItem(packageKey(id));
    if (!raw) return null;
    const pkg = JSON.parse(raw) as ComponentPackage;
    const validation = validateComponentPackage(pkg);
    if (!validation.valid) return null;
    return pkg;
  } catch {
    return null;
  }
};

export const saveLocalPackage = (pkg: ComponentPackage): string | null => {
  const validation = validateComponentPackage(pkg);
  if (!validation.valid) return null;

  const id = pkg.source.type === 'local' && pkg.source.packageId
    ? pkg.source.packageId
    : crypto.randomUUID();

  const packageToStore: ComponentPackage = {
    ...pkg,
    source: { type: 'local', packageId: id },
    schemaVersion: 1,
  };

  const index = getIndex();
  if (!index.includes(id)) {
    index.push(id);
    setIndex(index);
  }

  try {
    localStorage.setItem(packageKey(id), JSON.stringify(packageToStore));
  } catch {
    return null;
  }

  notifyLocalComponentsChanged();
  return id;
};

export const deleteLocalPackage = (id: string): boolean => {
  try {
    localStorage.removeItem(packageKey(id));
    const index = getIndex().filter((i) => i !== id);
    setIndex(index);
    notifyLocalComponentsChanged();
    return true;
  } catch {
    return false;
  }
};

export const getAllLocalPackages = (): ComponentPackage[] => {
  const ids = getIndex();
  const packages: ComponentPackage[] = [];
  for (const id of ids) {
    const pkg = loadLocalPackage(id);
    if (pkg) packages.push(pkg);
  }
  return packages;
};

export const createEmptyLocalPackage = (): ComponentPackage => {
  const id = crypto.randomUUID();
  return {
    schemaVersion: 1,
    source: { type: 'local', packageId: id },
    component: {
      id: '',
      version: 1,
      display: {
        name: { default: '', de: '', en: '', zh: '' },
        descriptionShort: { default: '', de: '', en: '', zh: '' },
        group: 'others',
      },
      geometry: {
        image: { width: 100, height: 100 },
        rotatable: true,
      },
      handles: [],
    },
  };
};
