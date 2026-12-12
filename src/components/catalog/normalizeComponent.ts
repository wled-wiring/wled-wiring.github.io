import { Position } from '@xyflow/react';
import i18n from '../../i18n';
import { LEGACY_NODE_DISPLAY_KEYS } from '../../utils/diagramModel';
import type {
  CompInputFieldDataType,
  CompSelectFieldDataType,
  ComponentDataType,
  GeneralComponent,
  HandleDataType,
} from '../../types';
import type {
  ComponentFieldDefinition,
  ComponentHandleDefinition,
  ComponentPackage,
  LocalizedText,
  NormalizedComponentDefinition,
} from './componentSchema';

const localizedToRuntimeText = (text: LocalizedText | undefined): string => {
  if (typeof text === 'string') return text;
  return text?.default ?? '';
};

const registerCustomComponentTranslation = (
  componentId: string,
  field: string,
  value: LocalizedText | undefined,
): string => {
  const key = `customComp.${componentId}.${field}`;

  if (typeof value === 'object' && value) {
    for (const locale of ['de', 'en', 'zh'] as const) {
      if (value[locale]) {
        i18n.addResource(locale, 'main', key, value[locale]!);
      }
    }
    if (!value.en && value.default) {
      i18n.addResource('en', 'main', key, value.default);
    }
  }

  return key;
};

const positionToReactFlow = (position: ComponentHandleDefinition['position']): Position => {
  switch (position) {
    case 'right':
      return Position.Right;
    case 'top':
      return Position.Top;
    case 'bottom':
      return Position.Bottom;
    case 'left':
    default:
      return Position.Left;
  }
};

const normalizeHandle = (handle: ComponentHandleDefinition): HandleDataType => {
  const runtimeHandle: HandleDataType = {
    hid: handle.id,
    type: handle.type,
    x: handle.x,
    y: handle.y,
    xalign: handle.xalign,
    yalign: handle.yalign,
    width: handle.width,
    height: handle.height,
    borderType: handle.border?.type ?? 'solid',
    borderColor: handle.border?.color ?? 'black',
    borderRadius: handle.border?.radius ?? '0',
    borderLineWidth: handle.border?.lineWidth ?? 1,
    postype: handle.postype,
    position: positionToReactFlow(handle.position),
    name: localizedToRuntimeText(handle.name),
    repeated: handle.behavior?.repeated === undefined ? undefined : handle.behavior.repeated ? 'yes' : 'no',
    repeatAtFirst: handle.behavior?.repeatAtFirst === undefined ? undefined : handle.behavior.repeatAtFirst ? 'yes' : 'no',
    changeColorAutomatically: handle.behavior?.changeColorAutomatically,
    tolVmax: handle.voltage?.toleranceMax,
    tolVmin: handle.voltage?.toleranceMin,
    Vout: handle.voltage?.out,
    VoutDependency: handle.voltage?.outDependency,
    Imax: handle.Imax,
    maxCrossSectionAbsolute: handle.maxCrossSectionAbsolute,
    maxCrossSectionWarning: handle.maxCrossSectionWarning,
    relatedToHandle: handle.relatedToHandle,
    controllableBy: handle.behavior?.controllableBy,
    internallyProtected: handle.internallyProtected ?? handle.behavior?.internallyProtected,
    functions: handle.functions,
    prefferedLineWidth: handle.behavior?.preferredLineWidth,
    hideConditions: handle.behavior?.hideConditions?.map((condition) => ({
      selectHID: condition.fieldId,
      values: condition.values,
    })),
    prefferedLineDirection: handle.behavior?.preferredLineDirection,
    mustBeConnected: handle.behavior?.mustBeConnected,
  };

  if (handle.description !== undefined) {
    runtimeHandle.description = localizedToRuntimeText(handle.description);
  }

  return runtimeHandle;
};

const normalizeNumberField = (
  field: Extract<ComponentFieldDefinition, {type: 'number'}>,
): CompInputFieldDataType => ({
  technicalID: field.id,
  type: 'number_input',
  name: localizedToRuntimeText(field.name),
  value: field.value,
  min: field.min,
  max: field.max,
  step: field.step,
  unit: field.unit ?? field.ui?.unit ?? '',
  fieldWidth: field.ui?.fieldWidth ?? 40,
  color: field.ui?.color ?? 'black',
});

const normalizeSelectField = (
  field: Extract<ComponentFieldDefinition, {type: 'select'}>,
  assets: ComponentPackage['assets'],
): CompSelectFieldDataType => {
  const resolveOptionImage = (option: Extract<ComponentFieldDefinition, {type: 'select'}>['options'][number]) => {
    if (!option.image) return undefined;
    const url = option.image.assetId
      ? assets?.find((a) => a.id === option.image!.assetId)?.dataUrl
      : option.image.url;
    return url ? { url, width: option.image.width ?? 0, height: option.image.height ?? 0 } : undefined;
  };

  const runtimeField: CompSelectFieldDataType = {
    technicalID: field.id,
    name: localizedToRuntimeText(field.name),
    displayName: field.ui?.displayName ?? true,
    selectedValue: field.selectedValue,
    unit: field.unit ?? field.ui?.unit ?? '',
    customImage: field.ui?.customImage ?? false,
    color: field.ui?.color ?? 'black',
    fieldWidth: field.ui?.fieldWidth ?? 40,
    options: field.options.map((option) => ({
      value: option.value,
      label: localizedToRuntimeText(option.label),
      img: resolveOptionImage(option),
      x: option.x,
      y: option.y,
    })),
  };

  if (field.ui?.hide !== undefined) runtimeField.hide = field.ui.hide;
  if (field.ui?.showNameIfSelected !== undefined) {
    runtimeField.showNameIfSelected = field.ui.showNameIfSelected;
  }

  return runtimeField;
};

const createTemplateData = (componentPackage: ComponentPackage): ComponentDataType => {
  const definition = componentPackage.component;
  const display = definition.display;
  const geometry = definition.geometry;
  const inputFields = definition.fields
    ?.filter((field): field is Extract<ComponentFieldDefinition, {type: 'number'}> => field.type === 'number')
    .map(normalizeNumberField);
  const selectFields = definition.fields
    ?.filter((field): field is Extract<ComponentFieldDefinition, {type: 'select'}> => field.type === 'select')
    .map((field) => normalizeSelectField(field, componentPackage.assets));

  const imageUrl = geometry.image?.assetId
    ? componentPackage.assets?.find((a) => a.id === geometry.image?.assetId)?.dataUrl
    : geometry.image?.url;

  const name = typeof display.name === 'object' && display.name
    ? registerCustomComponentTranslation(definition.id, 'name', display.name)
    : localizedToRuntimeText(display.name);

  const description = typeof display.descriptionShort === 'object' && display.descriptionShort
    ? registerCustomComponentTranslation(definition.id, 'descriptionShort', display.descriptionShort)
    : localizedToRuntimeText(display.descriptionShort);

  const popoverDescription = typeof display.description === 'object' && display.description
    ? registerCustomComponentTranslation(definition.id, 'description', display.description)
    : localizedToRuntimeText(display.description);

  return {
    name,
    description,
    technicalID: definition.id,
    technicalVersion: definition.version,
    group: display.group,
    image: imageUrl
      ? {
          url: imageUrl,
          width: geometry.image!.width,
          height: geometry.image!.height,
        }
      : undefined,
    noBackgroundImage: geometry.noBackgroundImage,
    rotation: geometry.rotation ?? 0,
    borderWidth: geometry.borderWidth ?? 0,
    resizableX: geometry.resizableX,
    resizableY: geometry.resizableY,
    rotatable: geometry.rotatable,
    physLengthStep: definition.physical?.lengthStep,
    handles: definition.handles.map(normalizeHandle),
    inputFields: inputFields && inputFields.length > 0 ? inputFields : undefined,
    selectFields: selectFields && selectFields.length > 0 ? selectFields : undefined,
    internalConnections: definition.internalConnections,
    simdata: definition.simulation,
    popover: {
      buyLinks: display.buyLinks,
      description: popoverDescription,
    },
    showName: display.showName,
    componentRef: {
      source: componentPackage.source.type,
      packageId: 'packageId' in componentPackage.source ? componentPackage.source.packageId : undefined,
      componentId: definition.id,
      version: definition.version,
    },
    ...withoutLegacyDisplayKeys(definition.runtime),
  };
};

// Older component packages may still carry display keys in `runtime` (e.g. `correspondingWireSelected` from the
// removed editor field, TODO 92). The loader strips them from diagrams, so the template must not carry them either,
// otherwise every load would report a component update.
function withoutLegacyDisplayKeys<T extends object>(runtime: T | undefined): Partial<T> {
  if (!runtime) return {};
  const next = { ...runtime } as Record<string, unknown>;
  LEGACY_NODE_DISPLAY_KEYS.forEach((key) => { delete next[key]; });
  return next as Partial<T>;
}

export const normalizeComponentPackage = (
  componentPackage: ComponentPackage,
): NormalizedComponentDefinition => {
  const templateData = createTemplateData(componentPackage);

  return {
    package: componentPackage,
    source: componentPackage.source,
    componentId: componentPackage.component.id,
    version: componentPackage.component.version,
    group: componentPackage.component.display.group,
    templateData,
    nodeOrigin: componentPackage.component.geometry.nodeOrigin,
  };
};

export const createReactFlowTemplate = (definition: NormalizedComponentDefinition): GeneralComponent => ({
  id: '',
  type: 'general-component-type',
  position: {x: 0, y: 0},
  origin: definition.nodeOrigin,
  data: structuredClone(definition.templateData),
});
