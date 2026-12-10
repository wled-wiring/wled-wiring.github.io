import type { EditorMode } from './editorModeFlags';

export const EDITOR_MODE_ORDER: Record<EditorMode, number> = {
  simple: 0,
  advanced: 1,
  full: 2,
  json: 3,
};

type EditorTabKey = 'basics' | 'geometry' | 'handles' | 'fields' | 'connections' | 'simulation' | 'runtime';

const TAB_MODE_REQUIREMENTS: Record<EditorTabKey, EditorMode> = {
  basics: 'simple',
  geometry: 'simple',
  handles: 'simple',
  fields: 'advanced',
  connections: 'full',
  simulation: 'advanced',
  runtime: 'full',
};

export const isEditorModeAtLeast = (mode: EditorMode, requiredMode: EditorMode): boolean =>
  EDITOR_MODE_ORDER[mode] >= EDITOR_MODE_ORDER[requiredMode];

export const isEditorTabVisible = (tabKey: string, mode: EditorMode): boolean => {
  const requiredMode = TAB_MODE_REQUIREMENTS[tabKey as EditorTabKey];
  if (!requiredMode) return true;
  return isEditorModeAtLeast(mode, requiredMode);
};

export const SIMPLE_HANDLE_PROPERTIES = [
  'id',
  'name',
  'description',
  'x',
  'y',
  'width',
  'height',
  'functions',
  'voltage.out',
  'voltage.toleranceMin',
  'voltage.toleranceMax',
  'Imax',
  'border.color',
  'border.type',
  'border.lineWidth',
  'border.radius',
  'behavior.mustBeConnected',
  'behavior.preferredLineDirection',
];

export const ADVANCED_HANDLE_PROPERTIES = [
  ...SIMPLE_HANDLE_PROPERTIES,
  'voltage.outDependency',
  'maxCrossSectionAbsolute',
  'maxCrossSectionWarning',
  'relatedToHandle',
  'behavior.changeColorAutomatically',
  'behavior.preferredLineWidth',
];

export const SIMPLE_GEOMETRY_PROPERTIES = [
  'image.url',
  'image.assetId',
  'image.width',
  'image.height',
];

export const FULL_ONLY_GEOMETRY_PROPERTIES = [
  'geometry.rotation',
  'geometry.rotatable',
  'geometry.borderWidth',
  'physical.lengthStep',
  'geometry.resizableX',
  'geometry.resizableY',
  'geometry.noBackgroundImage',
];
