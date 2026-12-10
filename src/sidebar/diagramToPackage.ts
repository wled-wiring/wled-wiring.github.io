import type { Node } from '@xyflow/react';

import type { ComponentDataType, HandleDataType, CompInputFieldDataType, CompSelectFieldDataType } from '../types';
import type { ComponentPackage, ComponentHandleDefinition, ComponentFieldDefinition, LocalizedText } from '../components/catalog/componentSchema';
import i18n from '../i18n';

const reactFlowPositionToSchemaPosition = (position: string): 'left' | 'right' | 'top' | 'bottom' => {
  if (position === 'left' || position === 'right' || position === 'top' || position === 'bottom') return position;
  return 'left';
};

const SUPPORTED_LOCALES = ['de', 'en', 'zh'] as const;

const resolveTranslationKey = (key: string): LocalizedText | undefined => {
  if (!key || !key.includes('.')) return undefined;

  const result: Record<string, string> = {};
  let hasTranslation = false;

  for (const locale of SUPPORTED_LOCALES) {
    const translated = i18n.getFixedT(locale, 'main')(key);
    if (translated !== key) {
      result[locale] = translated;
      hasTranslation = true;
    }
  }

  const defaultTranslated = i18n.t(key, { ns: 'main' });
  if (defaultTranslated !== key) {
    result.default = defaultTranslated;
    hasTranslation = true;
  } else if (result.en) {
    result.default = result.en;
  } else if (result.de) {
    result.default = result.de;
  }

  return hasTranslation ? result as LocalizedText : undefined;
};

const resolveDisplayText = (value: string | undefined, fallback: string): LocalizedText => {
  if (!value) return { default: fallback };

  const resolved = resolveTranslationKey(value);
  if (resolved) return resolved;

  return { default: value };
};

const convertInputField = (field: CompInputFieldDataType): ComponentFieldDefinition => ({
  id: field.technicalID,
  type: 'number',
  name: { default: field.name },
  value: field.value ?? 0,
  min: field.min,
  max: field.max,
  step: field.step,
  unit: field.unit || undefined,
  ui: {
    color: field.color || undefined,
    fieldWidth: field.fieldWidth || undefined,
  },
});

const convertSelectField = (field: CompSelectFieldDataType): ComponentFieldDefinition => ({
  id: field.technicalID,
  type: 'select',
  name: { default: field.name },
  selectedValue: field.selectedValue,
  options: field.options.map((option) => ({
    value: option.value,
    label: { default: option.label },
    x: option.x,
    y: option.y,
    image: option.img ? {
      url: option.img.url,
      width: option.img.width,
      height: option.img.height,
    } : undefined,
  })),
  unit: field.unit || undefined,
  ui: {
    displayName: field.displayName,
    hide: field.hide,
    showNameIfSelected: field.showNameIfSelected,
    customImage: field.customImage,
    color: field.color || undefined,
    fieldWidth: field.fieldWidth || undefined,
  },
});

const convertHandle = (handle: HandleDataType): ComponentHandleDefinition => ({
  id: handle.hid,
  name: handle.name ? { default: handle.name } : { default: handle.hid },
  description: handle.description ? { default: handle.description } : undefined,
  type: handle.type,
  x: handle.x,
  y: handle.y,
  xalign: handle.xalign,
  yalign: handle.yalign,
  width: handle.width,
  height: handle.height,
  postype: handle.postype,
  position: reactFlowPositionToSchemaPosition(handle.position),
  border: {
    type: handle.borderType,
    color: handle.borderColor,
    lineWidth: handle.borderLineWidth,
    radius: handle.borderRadius,
  },
  functions: handle.functions,
  voltage: {
    out: handle.Vout,
    outDependency: handle.VoutDependency,
    toleranceMin: handle.tolVmin,
    toleranceMax: handle.tolVmax,
  },
  Imax: handle.Imax,
  maxCrossSectionAbsolute: handle.maxCrossSectionAbsolute,
  maxCrossSectionWarning: handle.maxCrossSectionWarning,
  relatedToHandle: handle.relatedToHandle,
  behavior: {
    repeated: handle.repeated === 'yes' ? true : undefined,
    repeatAtFirst: handle.repeatAtFirst === 'yes' ? true : undefined,
    mustBeConnected: handle.mustBeConnected,
    changeColorAutomatically: handle.changeColorAutomatically,
    controllableBy: handle.controllableBy,
    internallyProtected: handle.internallyProtected,
    preferredLineWidth: handle.prefferedLineWidth,
    preferredLineDirection: handle.prefferedLineDirection,
    hideConditions: handle.hideConditions?.map((condition) => ({
      fieldId: condition.selectHID,
      values: condition.values,
    })),
  },
});

const convertFields = (data: ComponentDataType): ComponentFieldDefinition[] | undefined => {
  const fields: ComponentFieldDefinition[] = [];

  if (data.inputFields) {
    fields.push(...data.inputFields.map(convertInputField));
  }

  if (data.selectFields) {
    fields.push(...data.selectFields.map(convertSelectField));
  }

  return fields.length > 0 ? fields : undefined;
};

const extractRuntimeDefinition = (data: ComponentDataType): ComponentPackage['component']['runtime'] => {
  const runtime: Record<string, unknown> = {};

  if (data.applyNodeResizer !== undefined) runtime.applyNodeResizer = data.applyNodeResizer;
  if (data.putToBackground !== undefined) runtime.putToBackground = data.putToBackground;
  if (data.onlyBorder !== undefined) runtime.onlyBorder = data.onlyBorder;
  if (data.changableColor !== undefined) runtime.changableColor = data.changableColor;
  if (data.color !== undefined) runtime.color = data.color;
  if (data.changableTextColor !== undefined) runtime.changableTextColor = data.changableTextColor;
  if (data.textColor !== undefined) runtime.textColor = data.textColor;
  if (data.infoText !== undefined) runtime.infoText = data.infoText;
  if (data.InfoText !== undefined && data.infoText === undefined) runtime.infoText = data.InfoText;
  if (data.infoTextSize !== undefined) runtime.infoTextSize = data.infoTextSize;
  if (data.infoTextFontFamily !== undefined) runtime.infoTextFontFamily = data.infoTextFontFamily;
  if (data.infoTextBold !== undefined) runtime.infoTextBold = data.infoTextBold;
  if (data.infoTextAlign !== undefined) runtime.infoTextAlign = data.infoTextAlign;
  if (data.wireInfoForNodeId !== undefined) runtime.wireInfoForNodeId = data.wireInfoForNodeId;
  if (data.correspondingWireSelected !== undefined) runtime.correspondingWireSelected = data.correspondingWireSelected;
  if (data.noBackgroundImageURL !== undefined) runtime.noBackgroundImageURL = data.noBackgroundImageURL;
  if (data.ledSimulationOptions !== undefined) runtime.ledSimulationOptions = data.ledSimulationOptions;
  if (data.ledSimulationOptionValues !== undefined) runtime.ledSimulationOptionValues = data.ledSimulationOptionValues;
  if (data.analogLedSimulationInputs !== undefined) runtime.analogLedSimulationInputs = data.analogLedSimulationInputs;
  if (data.analogLedSimulationValues !== undefined) runtime.analogLedSimulationValues = data.analogLedSimulationValues;
  if (data.inputFieldsBox !== undefined) runtime.inputFieldsBox = data.inputFieldsBox;
  if (data.showName !== undefined) runtime.showName = data.showName;

  return Object.keys(runtime).length > 0 ? runtime as ComponentPackage['component']['runtime'] : undefined;
};

export const generateUniqueComponentId = (baseId: string, existingIds: Set<string>): string => {
  if (!existingIds.has(baseId)) return baseId;

  let counter = 1;
  let candidateId = `${baseId}_lokal${counter}`;
  while (existingIds.has(candidateId)) {
    counter++;
    candidateId = `${baseId}_lokal${counter}`;
  }
  return candidateId;
};

export const generateUniquePackageId = (baseId: string, existingIds: Set<string>): string => {
  if (!existingIds.has(baseId)) return baseId;

  let counter = 1;
  let candidateId = `${baseId}_copy`;
  while (existingIds.has(candidateId)) {
    counter++;
    candidateId = `${baseId}_copy_${counter}`;
  }
  return candidateId;
};

export const diagramNodeToComponentPackage = (node: Node<ComponentDataType>): ComponentPackage => {
  const data = node.data;
  const componentId = data.technicalID || 'unknown';
  const isCore = data.componentRef?.source === 'core';

  return {
    schemaVersion: 1,
    source: { type: 'local', packageId: `local-${componentId}` },
    component: {
      id: componentId,
      version: data.technicalVersion || 1,
      display: {
        name: isCore ? resolveDisplayText(data.name, componentId) : (data.name ? { default: data.name } : { default: componentId }),
        descriptionShort: isCore ? resolveDisplayText(data.description, componentId) : (data.description ? { default: data.description } : { default: componentId }),
        description: data.popover?.description ? (isCore ? resolveDisplayText(data.popover.description, '') : { default: data.popover.description }) : undefined,
        group: data.group || 'others',
        showName: data.showName,
      },
      geometry: {
        image: data.image,
        noBackgroundImage: data.noBackgroundImage,
        rotation: data.rotation || 0,
        rotatable: data.rotatable,
        resizableX: data.resizableX,
        resizableY: data.resizableY,
        borderWidth: data.borderWidth || 2,
      },
      physical: data.physLengthStep !== undefined ? { lengthStep: data.physLengthStep } : undefined,
      handles: data.handles?.map(convertHandle) || [],
      fields: convertFields(data),
      internalConnections: data.internalConnections,
      simulation: data.simdata,
      runtime: extractRuntimeDefinition(data),
    },
  };
};
