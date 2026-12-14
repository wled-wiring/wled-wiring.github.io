import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { TFunction } from 'i18next';
import {
  Alert,
  Button,
  Card,
  ConfigProvider,
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  message,
  theme,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditorSelect, EditorInputNumber, EditorCheckbox, EditorSegmented, EditorColorPicker } from './editorUndoScope';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  CodeOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FolderOpenOutlined,
  GlobalOutlined,
  LeftOutlined,
  PlusOutlined,
  RedoOutlined,
  RightOutlined,
  SaveOutlined,
  SelectOutlined,
  UndoOutlined,
  UpOutlined,
  DownOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import i18n from '../i18n';
import '../i18n';
import LocaleSwitcher from '../utils/LocaleSwitcher';
import { WIRE_COLOR_PICKER_PRESETS, customColorPanelRender } from '../utils/wireColors';
import { edgeTypes } from '../wires';
import {
  type EditorMode,
  ENABLE_EDITOR_MODE_SWITCH,
  DEFAULT_EDITOR_MODE,
  EDITOR_MODE_STORAGE_KEY,
} from './editorModeFlags';
import { isEditorTabVisible, isEditorModeAtLeast } from './editorModeVisibility';
import { resolveValidationNavigationTarget, findJsonOffsetForValidationPath } from './validationNavigation';
import { nodeTypes } from '../components';
import type {
  ComponentAsset,
  ComponentDefinition,
  ComponentFieldDefinition,
  ComponentHandleDefinition,
  ComponentInternalConnectionDefinition,
  ComponentPackage,
  ComponentRuntimeDefinition,
  LocalizedText,
} from '../components/catalog/componentSchema';
import type { TextAlignType } from '../types';
import { getAllComponentDefinitions, refreshLocalComponents } from '../components/catalog/componentRegistry';
import { refreshComponentList } from '../components/ComponentList';
import { createReactFlowTemplate, normalizeComponentPackage } from '../components/catalog/normalizeComponent';
import {
  KNOWN_COMPONENT_GROUPS,
  KNOWN_HANDLE_FUNCTIONS,
  validateComponentPackage,
  type ComponentValidationIssue,
} from '../components/catalog/validateComponent';
import { loadLocalPackage, saveLocalPackage, listLocalPackages } from '../components/catalog/localComponentStorage';
import {
  readComponentAutosave,
  writeComponentAutosave,
  clearComponentAutosave,
} from './componentAutosaveStorage';
import { ENABLE_COMPONENT_EDITOR_AUTOSAVE } from '../utils/autosaveFeatureFlags';
import { useUndoRedoController } from '../utils/undoRedo';
import type {
  ComponentSimulationElementType,
  ComponentSimulationElementUse,
  ComponentSimulationPort,
  SimulationParameterPrimitive,
  SimulationParameterRef,
} from '../simulation/simulationTypes';
import { LED_STRIP_RESISTANCE_OPTIONS, LED_STRIP_CURRENT_CURVE_OPTIONS } from '../simulation/ledStripSimulationOptions';
import { ANALOG_LED_CURRENT_CURVE_OPTIONS } from '../simulation/analogLedSimulationOptions';
import { ComponentMessageContext } from '../components/general/componentMessage.ts';

const LOCAL_STORAGE_KEY = 'wled-wiring-component-editor-drafts-v1';
// Margin around the component in the editor preview (see the fitView calls).
const PREVIEW_FIT_PADDING = '8.3334%';

const { TextArea } = Input;

type PreviewFlowControls = {
  fitView: (options?: {padding?: `${number}%`; duration?: number}) => Promise<boolean>;
};

const HANDLE_TYPE_OPTIONS = ['source', 'target'].map((value) => ({value, label: value}));
const HANDLE_ALIGN_OPTIONS = ['start', 'end'].map((value) => ({value, label: value}));
const HANDLE_POSTYPE_OPTIONS = (t: (key: string) => string) => 
  ['centered', 'top', 'bottom', 'left', 'right'].map((value) => ({value, label: t(`componentEditor.fields.postypeOptions.${value}`)}));

const HANDLE_POSITION_OPTIONS = (t: (key: string) => string) => 
  ['left', 'right', 'top', 'bottom'].map((value) => ({value, label: t(`componentEditor.fields.positionOptions.${value}`)}));
const SIMULATION_ELEMENT_TYPES: ComponentSimulationElementType[] = [
  'resistor',
  'shortBridge',
  'voltageSource',
  'currentSource',
  'constantPowerSink',
  'fuse',
  'digitalLed',
  'dcdcConverter',
  'diode',
  'analogLed',
];

const SIMULATION_ELEMENT_DEFINITIONS: Record<
  ComponentSimulationElementType,
  {terminals: string[]; parameters: string[]}
> = {
  resistor: {terminals: ['a', 'b'], parameters: ['resistanceOhm']},
  shortBridge: {terminals: ['a', 'b'], parameters: []},
  voltageSource: {
    terminals: ['positive', 'negative'],
    parameters: ['voltageV', 'currentLimitA', 'voltageDropPctAt150Current'],
  },
  currentSource: {terminals: ['positive', 'negative'], parameters: ['currentA']},
  constantPowerSink: {terminals: ['positive', 'negative'], parameters: ['powerW', 'minVoltageV']},
  fuse: {terminals: ['a', 'b'], parameters: ['resistanceOhm', 'nominalCurrentA']},
  digitalLed: {
    terminals: ['supplyIn', 'supplyOut', 'gndIn', 'gndOut'],
    parameters: [
      'supplyResistanceOhm',
      'gndResistanceOhm',
      'ledType',
      'ledsPerMeter',
      'physLedsPerLogicLed',
      'currentCurve',
    ],
  },
  dcdcConverter: {
    terminals: ['inPositive', 'inNegative', 'outPositive', 'outNegative'],
    parameters: ['outputVoltageV', 'efficiency', 'outputCurrentLimitA', 'voltageDropPctAt150Current'],
  },
  diode: {terminals: ['anode', 'cathode'], parameters: ['forwardVoltageV']},
  analogLed: {
    terminals: ['supplyIn', 'supplyOut', 'R_In', 'R_Out', 'G_In', 'G_Out', 'B_In', 'B_Out', 'W_In', 'W_Out', 'WW_In', 'WW_Out'],
    parameters: ['supplyResistanceOhm', 'segmentsPerMeter', 'ledsInSeriesPerSegmentAndColor'],
  },
};

type DraftEntry = {
  id: string;
  updatedAt: string;
  componentPackage: ComponentPackage;
};

const createEmptyPackage = (): ComponentPackage => ({
  schemaVersion: 1,
  source: {type: 'local'},
  component: {
    id: 'MyComponent',
    version: 1,
    display: {
      name: {default: 'My component'},
      descriptionShort: {default: 'Short component description'},
      description: {default: ''},
      group: 'others',
    },
    geometry: {
      image: {
        url: './my-component.png',
        width: 120,
        height: 80,
      },
      rotation: 0,
      rotatable: true,
      resizableX: false,
      resizableY: false,
      borderWidth: 2,
    },
    handles: [],
  },
});

const resolveLocalizedText = (value: LocalizedText | undefined): LocalizedText | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') return value;

  const result: Record<string, string> = {};
  for (const locale of SUPPORTED_LOCALES) {
    const resolved: string = i18n.getFixedT(locale, 'main')(value);
    if (resolved !== value) result[locale] = resolved;
  }
  result.default = result.en || result.de || result.zh || value;
  return result as LocalizedText;
};

const clonePackageForLocalEdit = (componentPackage: ComponentPackage): ComponentPackage => ({
  ...structuredClone(componentPackage),
  source: {type: 'local', packageId: `local-${componentPackage.component.id}`},
  component: {
    ...componentPackage.component,
    display: {
      ...componentPackage.component.display,
      name: resolveLocalizedText(componentPackage.component.display.name) ?? {default: ''},
      descriptionShort: resolveLocalizedText(componentPackage.component.display.descriptionShort) ?? {default: ''},
      description: resolveLocalizedText(componentPackage.component.display.description),
    },
  },
});

const migrateHandleId = (
  component: ComponentDefinition,
  oldId: string,
  newId: string,
): ComponentDefinition => {
  if (!oldId || !newId || oldId === newId) return component;

  return {
    ...component,
    handles: component.handles.map((handle) => ({
      ...handle,
      voltage: handle.voltage ? {
        ...handle.voltage,
        outDependency: handle.voltage.outDependency === oldId ? newId : handle.voltage.outDependency,
      } : undefined,
      relatedToHandle: handle.relatedToHandle?.map((id) => id === oldId ? newId : id),
      behavior: handle.behavior ? {
        ...handle.behavior,
        controllableBy: handle.behavior.controllableBy === oldId ? newId : handle.behavior.controllableBy,
      } : undefined,
    })),
    internalConnections: component.internalConnections?.map((conn) => ({
      ...conn,
      fromHandle: conn.fromHandle === oldId ? newId : conn.fromHandle,
      toHandle: conn.toHandle === oldId ? newId : conn.toHandle,
    })),
    simulation: component.simulation ? {
      ...component.simulation,
      elements: component.simulation.elements?.map((el) => ({
        ...el,
        terminals: Object.fromEntries(
          Object.entries(el.terminals).map(([key, val]) => [key, val === oldId ? newId : val]),
        ),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      })) as any,
      ports: component.simulation.ports?.map((port) => ({
        ...port,
        handle: port.handle === oldId ? newId : port.handle,
      })),
    } : undefined,
  };
};

const cleanupDeletedHandleRefs = (
  component: ComponentDefinition,
  deletedId: string,
): ComponentDefinition => {
  return {
    ...component,
    handles: component.handles.map((handle) => ({
      ...handle,
      voltage: handle.voltage?.outDependency === deletedId ? undefined : handle.voltage,
      relatedToHandle: handle.relatedToHandle?.filter((id) => id !== deletedId),
      behavior: handle.behavior?.controllableBy === deletedId ? undefined : handle.behavior,
    })),
    internalConnections: component.internalConnections?.filter(
      (conn) => conn.fromHandle !== deletedId && conn.toHandle !== deletedId,
    ),
    simulation: component.simulation ? {
      ...component.simulation,
      elements: component.simulation.elements?.filter(
        (el) => !Object.values(el.terminals).includes(deletedId),
      ),
      ports: component.simulation.ports?.filter(
        (port) => port.handle !== deletedId,
      ),
    } : undefined,
  };
};

const migrateFieldId = (
  component: ComponentDefinition,
  oldId: string,
  newId: string,
): ComponentDefinition => {
  if (!oldId || !newId || oldId === newId) return component;

  const migrateParamRef = (value: SimulationParameterRef): SimulationParameterRef => {
    if (typeof value !== 'object' || value === null) return value;
    if ('field' in value && value.field === oldId) return {...value, field: newId};
    if ('select' in value && value.select === oldId) return {...value, select: newId};
    if ('table' in value) return {...value, by: migrateParamRef(value.by)};
    return value;
  };

  return {
    ...component,
    handles: component.handles.map((handle) => ({
      ...handle,
      behavior: handle.behavior ? {
        ...handle.behavior,
        hideConditions: handle.behavior.hideConditions?.map((condition) => ({
          ...condition,
          fieldId: condition.fieldId === oldId ? newId : condition.fieldId,
        })),
      } : undefined,
    })),
    internalConnections: component.internalConnections?.map((conn) => (
      conn.kind === 'fuse' && conn.nominalCurrentField === oldId
        ? {...conn, nominalCurrentField: newId}
        : conn
    )),
    simulation: component.simulation ? {
      ...component.simulation,
      elements: component.simulation.elements?.map((el) => ({
        ...el,
        parameters: el.parameters ? Object.fromEntries(
          Object.entries(el.parameters).map(([key, val]) => [key, migrateParamRef(val)]),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ) as any : undefined,
      })),
    } : undefined,
  };
};

const parameterRefUsesField = (value: SimulationParameterRef, fieldId: string): boolean => {
  if (typeof value !== 'object' || value === null) return false;
  if ('field' in value && value.field === fieldId) return true;
  if ('select' in value && value.select === fieldId) return true;
  if ('table' in value) return parameterRefUsesField(value.by, fieldId);
  return false;
};

const cleanupDeletedFieldRefs = (
  component: ComponentDefinition,
  deletedId: string,
): ComponentDefinition => {
  return {
    ...component,
    handles: component.handles.map((handle) => ({
      ...handle,
      behavior: handle.behavior ? {
        ...handle.behavior,
        hideConditions: handle.behavior.hideConditions?.filter((condition) => condition.fieldId !== deletedId),
      } : undefined,
    })),
    internalConnections: component.internalConnections?.map((conn) => {
      if (conn.kind !== 'fuse' || conn.nominalCurrentField !== deletedId) return conn;
      const {nominalCurrentField: _deletedField, ...rest} = conn;
      return rest;
    }),
    simulation: component.simulation ? {
      ...component.simulation,
      elements: component.simulation.elements?.map((el) => {
        if (!el.parameters) return el;
        const parameters = Object.fromEntries(
          Object.entries(el.parameters).filter(([, value]) => !parameterRefUsesField(value, deletedId)),
        );
        return {
          ...el,
          parameters: Object.keys(parameters).length > 0
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ? parameters as any
            : undefined,
        };
      }),
    } : undefined,
  };
};

const readDrafts = (): DraftEntry[] => {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeDrafts = (drafts: DraftEntry[]) => {
  window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(drafts));
};

const packageDraftId = (componentPackage: ComponentPackage) => (
  `${componentPackage.source.type}:${'packageId' in componentPackage.source ? componentPackage.source.packageId ?? '' : ''}:${componentPackage.component.id}`
);

const localizedTextToInput = (value: ComponentDefinition['display']['name'] | undefined): string => {
  if (typeof value === 'string') return value;
  return value?.default ?? '';
};

const inputToLocalizedText = (value: string) => ({default: value});

const SUPPORTED_LOCALES = ['de', 'en', 'zh'] as const;

type LocalizedTextEditorProps = {
  value: LocalizedText | undefined;
  onChange: (value: LocalizedText) => void;
  multiline?: boolean;
  placeholder?: string;
  noLocaleToggle?: boolean;
};

const LocalizedTextEditor = ({value, onChange, multiline, placeholder, noLocaleToggle}: LocalizedTextEditorProps) => {
  const {t, i18n} = useTranslation(['main']);
  const [modalOpen, setModalOpen] = useState(false);

  const currentLang = i18n.language?.split('-')[0] || 'en';
  const editorLang = SUPPORTED_LOCALES.includes(currentLang as typeof SUPPORTED_LOCALES[number]) ? currentLang : undefined;

  const parsed: Record<string, string> = useMemo(() => {
    if (typeof value === 'string') return {default: value};
    if (value) {
      const result: Record<string, string> = {};
      for (const key of ['default', ...SUPPORTED_LOCALES] as const) {
        if (value[key]) result[key] = value[key];
      }
      return result.default !== undefined ? result : {...result, default: result.en ?? ''};
    }
    return {default: ''};
  }, [value]);

  const updateLocale = (locale: string, text: string) => {
    const next = {...parsed, [locale]: text};
    next.default = next.default || next.en || next.de || next.zh || text || '';
    const result: Record<string, string> = {};
    for (const [key, val] of Object.entries(next)) {
      if (val) result[key] = val;
    }
    onChange(result as LocalizedText);
  };

  if (noLocaleToggle) {
    return (
      <Input
        value={parsed.default ?? ''}
        placeholder={placeholder}
        onChange={(event) => updateLocale('default', event.target.value)}
      />
    );
  }

  const displayValue = editorLang && parsed[editorLang] ? parsed[editorLang] : (parsed.en || parsed.default || '');

  const renderLocaleField = (locale: string, label: string) => {
    const shared = {
      value: parsed[locale] ?? '',
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateLocale(locale, event.target.value),
    };
    return (
      <Form.Item key={locale} label={label}>
        {multiline ? <TextArea {...shared} autoSize={{minRows: 2, maxRows: 6}} /> : <Input {...shared} />}
      </Form.Item>
    );
  };

  return (
    <>
      {multiline ? (
        <Flex vertical gap={4}>
          <TextArea
            value={displayValue}
            placeholder={placeholder}
            autoSize={{minRows: 3, maxRows: 8}}
            onChange={(event) => updateLocale(editorLang ?? 'en', event.target.value)}
          />
          <Button
            type="text"
            size="small"
            icon={<GlobalOutlined />}
            onClick={() => setModalOpen(true)}
            style={{alignSelf: 'flex-end'}}
          />
        </Flex>
      ) : (
        <Space.Compact>
          <Input
            value={displayValue}
            placeholder={placeholder}
            onChange={(event) => updateLocale(editorLang ?? 'en', event.target.value)}
          />
          <GlobalOutlined
            style={{cursor: 'pointer', color: '#666', padding: '0 11px', display: 'flex', alignItems: 'center', border: '1px solid #d9d9d9', borderLeft: 0, background: '#fafafa'}}
            onClick={() => setModalOpen(true)}
          />
        </Space.Compact>
      )}
      <Modal
        title={t('componentEditor.labels.translations')}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={<Button type="primary" onClick={() => setModalOpen(false)}>{t('componentEditor.labels.done')}</Button>}
      >
        <Form layout="vertical">
          <Typography.Text type="secondary" style={{marginBottom: 16, display: 'block'}}>
            {placeholder}
          </Typography.Text>
          {SUPPORTED_LOCALES.map((locale) => renderLocaleField(locale, locale.toUpperCase()))}
        </Form>
      </Modal>
    </>
  );
};

const safeJsonParse = <Value,>(value: string): {ok: true; value: Value} | {ok: false; message: string} => {
  try {
    return {ok: true, value: JSON.parse(value) as Value};
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : String(error),
    };
  }
};

const formatJson = (value: unknown) => JSON.stringify(value ?? null, null, 2);

const buildComponentFingerprint = (pkg: ComponentPackage): string =>
  JSON.stringify({
    id: pkg.component.id,
    version: pkg.component.version,
    display: pkg.component.display,
    geometry: pkg.component.geometry,
    handles: pkg.component.handles,
    fields: pkg.component.fields,
    internalConnections: pkg.component.internalConnections,
    simulation: pkg.component.simulation,
    runtime: pkg.component.runtime,
    assets: pkg.assets,
  });

const downloadPackage = (componentPackage: ComponentPackage) => {
  const blob = new Blob([`${JSON.stringify(componentPackage, null, 2)}\n`], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${componentPackage.component.id || 'component'}.component.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  clearComponentAutosave();
};

const translateValidationIssueMessage = (message: string, t: TFunction<'main'>): string => {
  const exactMessageKeys: Record<string, string> = {
    'Only component schemaVersion 1 is supported.': 'componentEditor.validation.issueMessages.schemaVersion',
    'Component id is required.': 'componentEditor.validation.issueMessages.componentIdRequired',
    'Component version must be a positive integer.': 'componentEditor.validation.issueMessages.componentVersionPositive',
    'Display name is required.': 'componentEditor.validation.issueMessages.displayNameRequired',
    'Short description is required.': 'componentEditor.validation.issueMessages.descriptionShortRequired',
    'Image needs either url or assetId.': 'componentEditor.validation.issueMessages.imageUrlOrAssetRequired',
    'Image width and height must be positive.': 'componentEditor.validation.issueMessages.imageSizePositive',
    'Handle name is required.': 'componentEditor.validation.issueMessages.handleNameRequired',
    'Handle width and height must be positive.': 'componentEditor.validation.issueMessages.handleSizePositive',
    'Imax must be a non-negative number.': 'componentEditor.validation.issueMessages.imaxNonNegative',
    'maxCrossSectionAbsolute must be a non-negative number.': 'componentEditor.validation.issueMessages.maxCrossSectionAbsoluteNonNegative',
    'maxCrossSectionWarning must be a non-negative number.': 'componentEditor.validation.issueMessages.maxCrossSectionWarningNonNegative',
    'maxCrossSectionWarning must be smaller than maxCrossSectionAbsolute.': 'componentEditor.validation.issueMessages.maxCrossSectionWarningSmaller',
    'Field name is required.': 'componentEditor.validation.issueMessages.fieldNameRequired',
    'Number field min must be smaller than or equal to max.': 'componentEditor.validation.issueMessages.numberFieldMinMax',
    'Selected value must exist in options.': 'componentEditor.validation.issueMessages.selectedValueExists',
    'Port terminals must be different.': 'componentEditor.validation.issueMessages.portTerminalsDifferent',
    'Embedded assets are limited to 256 kB.': 'componentEditor.validation.issueMessages.assetSizeLimit',
  };

  const exactKey = exactMessageKeys[message];
  if (exactKey) return t(exactKey);

  const duplicateIdMatch = message.match(/^Duplicate (.+) id "(.+)"\.$/);
  if (duplicateIdMatch) {
    return t('componentEditor.validation.issueMessages.duplicateId', {
      label: duplicateIdMatch[1],
      id: duplicateIdMatch[2],
    });
  }

  const idRequiredMatch = message.match(/^(.+) id is required\.$/);
  if (idRequiredMatch) {
    return t('componentEditor.validation.issueMessages.idRequired', {label: idRequiredMatch[1]});
  }

  const unknownComponentGroupMatch = message.match(/^Unknown component group "(.+)"\.$/);
  if (unknownComponentGroupMatch) {
    return t('componentEditor.validation.issueMessages.unknownComponentGroup', {value: unknownComponentGroupMatch[1]});
  }

  const referencedAssetMatch = message.match(/^Referenced asset "(.+)" not found in assets\.$/);
  if (referencedAssetMatch) {
    return t('componentEditor.validation.issueMessages.referencedAssetMissing', {id: referencedAssetMatch[1]});
  }

  const unknownHandleFunctionMatch = message.match(/^Unknown handle function "(.+)"\.$/);
  if (unknownHandleFunctionMatch) {
    return t('componentEditor.validation.issueMessages.unknownHandleFunction', {value: unknownHandleFunctionMatch[1]});
  }

  const unknownHandleMatch = message.match(/^Unknown handle "(.+)"\.$/);
  if (unknownHandleMatch) {
    return t('componentEditor.validation.issueMessages.unknownHandle', {id: unknownHandleMatch[1]});
  }

  const unknownFieldMatch = message.match(/^Unknown field "(.+)"\.$/);
  if (unknownFieldMatch) {
    return t('componentEditor.validation.issueMessages.unknownField', {id: unknownFieldMatch[1]});
  }

  const unknownSelectFieldMatch = message.match(/^Unknown select field "(.+)"\.$/);
  if (unknownSelectFieldMatch) {
    return t('componentEditor.validation.issueMessages.unknownSelectField', {id: unknownSelectFieldMatch[1]});
  }

  const unknownSimulationPortTypeMatch = message.match(/^Unknown simulation port type "(.+)"\.$/);
  if (unknownSimulationPortTypeMatch) {
    return t('componentEditor.validation.issueMessages.unknownSimulationPortType', {value: unknownSimulationPortTypeMatch[1]});
  }

  const unknownSimulationElementTypeMatch = message.match(/^Unknown simulation element type "(.+)"\.$/);
  if (unknownSimulationElementTypeMatch) {
    return t('componentEditor.validation.issueMessages.unknownSimulationElementType', {value: unknownSimulationElementTypeMatch[1]});
  }

  return message;
};

type ValidationColumnOptions = {
  t: TFunction<'main'>;
  onNavigateUi: (issue: ComponentValidationIssue) => void;
  onNavigateJson: (issue: ComponentValidationIssue) => void;
  canNavigateUi: (issue: ComponentValidationIssue) => boolean;
};

const createValidationColumns = ({
  t,
  onNavigateUi,
  onNavigateJson,
  canNavigateUi,
}: ValidationColumnOptions): ColumnsType<ComponentValidationIssue & {key: string}> => [
  {
    title: t('componentEditor.validation.severity'),
    dataIndex: 'severity',
    key: 'severity',
    width: 96,
    render: (severity: ComponentValidationIssue['severity']) => (
      <Tag color={severity === 'error' ? 'red' : 'orange'}>
        {t(`componentEditor.validation.severityLevels.${severity}`)}
      </Tag>
    ),
  },
  {
    title: t('componentEditor.validation.path'),
    dataIndex: 'path',
    key: 'path',
    width: 260,
  },
  {
    title: t('componentEditor.validation.message'),
    dataIndex: 'message',
    key: 'message',
    render: (message: string) => translateValidationIssueMessage(message, t),
  },
  {
    title: t('componentEditor.validation.actions'),
    key: 'actions',
    width: 80,
    render: (_: unknown, record: ComponentValidationIssue) => (
      <Space size={4}>
        <Tooltip title={t('componentEditor.validation.navigateUi')}>
          <Button
            type="text"
            size="small"
            icon={<SelectOutlined />}
            disabled={!canNavigateUi(record)}
            aria-label={t('componentEditor.validation.navigateUi')}
            onClick={() => onNavigateUi(record)}
          />
        </Tooltip>
        <Tooltip title={t('componentEditor.validation.navigateJson')}>
          <Button
            type="text"
            size="small"
            icon={<CodeOutlined />}
            aria-label={t('componentEditor.validation.navigateJson')}
            onClick={() => onNavigateJson(record)}
          />
        </Tooltip>
      </Space>
    ),
  },
];

const useJsonSection = <Value,>(
  value: Value,
  onApply: (value: Value) => void,
  errorPrefix: string,
) => {
  const [text, setText] = useState(formatJson(value));
  const [error, setError] = useState<string | undefined>();

  const reset = useCallback((nextValue: Value) => {
    setText(formatJson(nextValue));
    setError(undefined);
  }, []);

  useEffect(() => {
    setText(formatJson(value));
    setError(undefined);
  }, [value]);

  const apply = useCallback(() => {
    const parsed = safeJsonParse<Value>(text);
    if (!parsed.ok) {
      setError(`${errorPrefix}: ${parsed.message}`);
      return false;
    }
    setError(undefined);
    onApply(parsed.value);
    return true;
  }, [text, errorPrefix, onApply]);

  return {text, setText, error, apply, reset};
};

type JsonSectionProps = {
  title: string;
  description: string;
  buttonText?: string;
  text: string;
  error?: string;
  onChange: (value: string) => void;
  onApply: () => void;
  textAreaRef?: React.Ref<HTMLTextAreaElement>;
};

const JsonSection = ({title, description, buttonText, text, error, onChange, onApply, textAreaRef}: JsonSectionProps) => (
  <Flex vertical gap={8}>
    <Typography.Text strong>{title}</Typography.Text>
    <Typography.Text type="secondary">{description}</Typography.Text>
    {error && <Alert type="error" title={error} showIcon />}
    <textarea
      ref={textAreaRef}
      value={text}
      onChange={(event) => onChange(event.target.value)}
      rows={16}
      spellCheck={false}
      className="ant-input"
      style={{fontFamily: 'Consolas, monospace', resize: 'vertical'}}
    />
    <Tooltip title={description}>
      <Button onClick={onApply}>{buttonText ?? title}</Button>
    </Tooltip>
  </Flex>
);

type StructuredSectionProps = {
  ui: React.ReactNode;
  json?: React.ReactNode;
  editorMode: EditorMode;
};

const StructuredSection = ({ui}: StructuredSectionProps) => {
  return <>{ui}</>;
};

const handleOptions = (handles: ComponentHandleDefinition[]) => (
  handles.map((handle) => ({value: handle.id, label: handle.id || '(empty)'}))
);

const updateArrayItem = <Value,>(
  values: Value[],
  index: number,
  updater: (value: Value) => Value,
): Value[] => values.map((value, itemIndex) => (itemIndex === index ? updater(value) : value));

const removeArrayItem = <Value,>(values: Value[], index: number): Value[] => (
  values.filter((_, itemIndex) => itemIndex !== index)
);

const toPrimitive = (value: string, type: 'number' | 'string' | 'boolean'): SimulationParameterPrimitive => {
  if (type === 'number') return Number(value) || 0;
  if (type === 'boolean') return value === 'true';
  return value;
};

const getParameterKind = (value: SimulationParameterRef): string => {
  if (typeof value !== 'object' || value === null) return typeof value;
  if ('const' in value) return 'const';
  if ('field' in value) return 'field';
  if ('select' in value) return 'select';
  if ('ledSimulationOption' in value) return 'ledSimulationOption';
  if ('table' in value) return 'table';
  if ('analogLedSimulationValue' in value) return 'analogLedSimulationValue';
  return 'json';
};

type ParameterRefEditorProps = {
  value: SimulationParameterRef;
  fields: ComponentFieldDefinition[];
  onChange: (value: SimulationParameterRef) => void;
};

const ParameterJsonTextArea = ({value, onChange}: ParameterRefEditorProps) => {
  const [text, setText] = useState(formatJson(value));

  useEffect(() => {
    setText(formatJson(value));
  }, [value]);

  return (
    <TextArea
      value={text}
      autoSize={{minRows: 2, maxRows: 6}}
      style={{fontFamily: 'Consolas, monospace', width: 320}}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        const parsed = safeJsonParse<SimulationParameterRef>(text);
        if (parsed.ok) onChange(parsed.value);
      }}
    />
  );
};

const ParameterRefEditor = ({value, fields, onChange}: ParameterRefEditorProps) => {
  const {t} = useTranslation(['main']);
  const kind = getParameterKind(value);
  const fieldOptions = fields.map((field) => ({value: field.id, label: field.id}));
  const selectFieldOptions = fields
    .filter((field) => field.type === 'select')
    .map((field) => ({value: field.id, label: field.id}));
  const primitiveType: 'number' | 'string' | 'boolean' = typeof value === 'boolean'
    ? 'boolean'
    : typeof value === 'string'
      ? 'string'
      : 'number';
  const primitiveValue = typeof value === 'object' && value !== null && 'const' in value ? value.const : value;

  return (
    <Flex gap={8} wrap="wrap" align="start">
      <EditorSelect
        value={kind}
        style={{width: 148}}
        options={[
          {value: 'number', label: 'number'},
          {value: 'string', label: 'string'},
          {value: 'boolean', label: 'boolean'},
          {value: 'const', label: 'const'},
          {value: 'field', label: 'field'},
          {value: 'select', label: 'select'},
          {value: 'ledSimulationOption', label: 'LED option'},
          {value: 'table', label: 'table'},
          {value: 'analogLedSimulationValue', label: 'Analog LED'},
          {value: 'json', label: 'JSON'},
        ]}
        onChange={(nextKind) => {
          if (nextKind === 'number') onChange(0);
          else if (nextKind === 'string') onChange('');
          else if (nextKind === 'boolean') onChange(false);
          else if (nextKind === 'const') onChange({const: 0});
          else if (nextKind === 'field') onChange({field: fields[0]?.id ?? ''});
          else if (nextKind === 'select') onChange({select: selectFieldOptions[0]?.value ?? ''});
          else if (nextKind === 'ledSimulationOption') onChange({ledSimulationOption: 'supplyResistance'});
          else if (nextKind === 'table') onChange({table: {}, by: {select: selectFieldOptions[0]?.value ?? ''}, default: 0});
          else if (nextKind === 'analogLedSimulationValue') onChange({analogLedSimulationValue: 'supplyResistance'});
          else onChange({const: 0});
        }}
      />
      {(kind === 'number' || kind === 'string' || kind === 'boolean') && (
        <>
          <EditorSelect
            value={primitiveType}
            style={{width: 104}}
            options={[
              {value: 'number', label: 'number'},
              {value: 'string', label: 'string'},
              {value: 'boolean', label: 'boolean'},
            ]}
            onChange={(nextType) => onChange(toPrimitive(String(value), nextType))}
          />
          {primitiveType === 'boolean' ? (
            <EditorCheckbox checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
          ) : (
            <Input
              value={String(value)}
              onChange={(event) => onChange(toPrimitive(event.target.value, primitiveType))}
              style={{width: 180}}
            />
          )}
        </>
      )}
      {kind === 'const' && typeof value === 'object' && value !== null && 'const' in value && (
        <Input
          value={String(primitiveValue)}
          onChange={(event) => {
            const constType = typeof primitiveValue === 'boolean'
              ? 'boolean'
              : typeof primitiveValue === 'string'
                ? 'string'
                : 'number';
            onChange({const: toPrimitive(event.target.value, constType)});
          }}
          style={{width: 180}}
        />
      )}
      {kind === 'field' && typeof value === 'object' && value !== null && 'field' in value && (
        <EditorSelect
          value={value.field}
          options={fieldOptions}
          style={{width: 220}}
          onChange={(field) => onChange({...value, field})}
        />
      )}
      {kind === 'select' && typeof value === 'object' && value !== null && 'select' in value && (
        <EditorSelect
          value={value.select}
          options={selectFieldOptions}
          style={{width: 220}}
          onChange={(select) => onChange({...value, select})}
        />
      )}
      {kind === 'ledSimulationOption' && typeof value === 'object' && value !== null && 'ledSimulationOption' in value && (
        <EditorSelect
          value={value.ledSimulationOption}
          options={[
            {value: 'supplyResistance', label: 'supplyResistance'},
            {value: 'gndResistance', label: 'gndResistance'},
            {value: 'currentCurve', label: 'currentCurve'},
          ]}
          style={{width: 220}}
          onChange={(ledSimulationOption) => onChange({ledSimulationOption})}
        />
      )}
      {kind === 'table' && typeof value === 'object' && value !== null && 'table' in value && (
        <Flex vertical gap={4}>
          <Flex gap={8} align="center">
            <Typography.Text type="secondary" style={{fontSize: 11}}>{t('componentEditor.labels.tableLookup')}</Typography.Text>
          </Flex>
          <Flex gap={8} align="center" wrap="wrap">
            <Typography.Text style={{fontSize: 11, width: 80}}>{t('componentEditor.fields.tableBy')}</Typography.Text>
            <ParameterRefEditor value={value.by} fields={fields} onChange={(by) => onChange({...value, by})} />
          </Flex>
          <Flex gap={8} align="center">
            <Typography.Text style={{fontSize: 11, width: 80}}>{t('componentEditor.fields.tableDefault')}</Typography.Text>
            <EditorInputNumber
              size="small"
              value={value.default ?? 0}
              onChange={(v) => onChange({...value, default: v ?? 0})}
              style={{width: 120}}
            />
          </Flex>
          {Object.entries(value.table).map(([key, val], index) => (
            <Flex key={index} gap={4} align="center">
              <Input
                size="small"
                value={key}
                placeholder={t('componentEditor.fields.tableKey')}
                style={{width: 80}}
                onChange={(e) => {
                  const next = {...value.table};
                  delete next[key];
                  next[e.target.value] = val;
                  onChange({...value, table: next});
                }}
              />
              <Typography.Text style={{fontSize: 11}}>=</Typography.Text>
              <EditorInputNumber
                size="small"
                value={val}
                style={{width: 100}}
                onChange={(v) => onChange({...value, table: {...value.table, [key]: v ?? 0}})}
              />
              <Button
                size="small"
                type="text"
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                  const next = {...value.table};
                  delete next[key];
                  onChange({...value, table: next});
                }}
                style={{height: 20, padding: 0, fontSize: 10}}
              />
            </Flex>
          ))}
          <Button
            size="small"
            icon={<PlusOutlined />}
            onClick={() => onChange({...value, table: {...value.table, '': 0}})}
            style={{alignSelf: 'flex-start'}}
          >
            {t('componentEditor.actions.addTableRow')}
          </Button>
        </Flex>
      )}
      {kind === 'analogLedSimulationValue' && typeof value === 'object' && value !== null && 'analogLedSimulationValue' in value && (
        <EditorSelect
          value={value.analogLedSimulationValue}
          options={[
            {value: 'supplyResistance', label: 'supplyResistance'},
            {value: 'segmentsPerMeter', label: 'segmentsPerMeter'},
            {value: 'ledsInSeriesPerSegmentAndColor', label: 'ledsInSeriesPerSegmentAndColor'},
            {value: 'redResistance', label: 'redResistance'},
            {value: 'greenResistance', label: 'greenResistance'},
            {value: 'blueResistance', label: 'blueResistance'},
            {value: 'warmWhiteResistance', label: 'warmWhiteResistance'},
            {value: 'whiteResistance', label: 'whiteResistance'},
            {value: 'redSeriesResistance', label: 'redSeriesResistance'},
            {value: 'greenSeriesResistance', label: 'greenSeriesResistance'},
            {value: 'blueSeriesResistance', label: 'blueSeriesResistance'},
            {value: 'warmWhiteSeriesResistance', label: 'warmWhiteSeriesResistance'},
            {value: 'whiteSeriesResistance', label: 'whiteSeriesResistance'},
            {value: 'redCurrentCurve', label: 'redCurrentCurve'},
            {value: 'greenCurrentCurve', label: 'greenCurrentCurve'},
            {value: 'blueCurrentCurve', label: 'blueCurrentCurve'},
            {value: 'warmWhiteCurrentCurve', label: 'warmWhiteCurrentCurve'},
            {value: 'whiteCurrentCurve', label: 'whiteCurrentCurve'},
          ]}
          style={{width: 220}}
          onChange={(analogLedSimulationValue) => onChange({analogLedSimulationValue})}
        />
      )}
      {kind === 'json' && (
        <ParameterJsonTextArea value={value} fields={fields} onChange={onChange} />
      )}
    </Flex>
  );
};

type HandlesEditorProps = {
  handles: ComponentHandleDefinition[];
  fields: ComponentFieldDefinition[];
  selectedHandleId?: string;
  onSelectedHandleIdChange: (handleId: string | undefined) => void;
  onChange: (handles: ComponentHandleDefinition[]) => void;
  editorMode: EditorMode;
};

const HandlesEditor = ({handles, fields, selectedHandleId, onSelectedHandleIdChange, onChange, editorMode}: HandlesEditorProps) => {
  const {t} = useTranslation(['main']);
  const fieldOptions = fields.map((field) => ({value: field.id, label: field.id}));
  const selectedIndex = handles.findIndex((handle) => handle.id === selectedHandleId);
  const activeIndex = selectedIndex >= 0 ? selectedIndex : handles.length > 0 ? 0 : -1;
  const activeHandle = activeIndex >= 0 ? handles[activeIndex] : undefined;

  useEffect(() => {
    if (handles.length === 0) {
      if (selectedHandleId !== undefined) onSelectedHandleIdChange(undefined);
      return;
    }
    if (selectedIndex < 0) {
      onSelectedHandleIdChange(handles[0].id);
    }
  }, [handles, onSelectedHandleIdChange, selectedHandleId, selectedIndex]);

  const createHandle = (): ComponentHandleDefinition => ({
    id: `handle_${handles.length + 1}`,
    name: {default: `Handle ${handles.length + 1}`},
    type: 'source',
    x: 0,
    y: 0,
    xalign: 'start',
    yalign: 'start',
    width: 6,
    height: 6,
    postype: 'centered',
    position: 'left',
    border: {type: 'solid', color: '#000000', lineWidth: 1, radius: '30%'},
  });

  const updateActiveHandle = (updater: (handle: ComponentHandleDefinition) => ComponentHandleDefinition) => {
    if (activeIndex < 0) return;
    const nextHandles = updateArrayItem(handles, activeIndex, updater);
    onChange(nextHandles);
  };

  const nudge = (dx: number, dy: number, event?: React.MouseEvent) => {
    const step = event?.shiftKey ? 10 : 1;
    updateActiveHandle((item) => ({...item, x: item.x + dx * step, y: item.y + dy * step}));
  };

  const deleteActiveHandle = () => {
    if (activeIndex < 0) return;
    const nextHandles = removeArrayItem(handles, activeIndex);
    onChange(nextHandles);
    onSelectedHandleIdChange(nextHandles[Math.min(activeIndex, nextHandles.length - 1)]?.id);
  };

  const handleOptionsWithIndex = handles.map((handle, index) => ({
    value: handle.id,
    label: `${index + 1}. ${handle.id || t('componentEditor.labels.unnamed')}`,
  }));

  if (!activeHandle) {
    return (
      <Flex vertical gap={8}>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newHandle = createHandle();
            onChange(handles.concat(newHandle));
            onSelectedHandleIdChange(newHandle.id);
          }}
        >
          {t('componentEditor.actions.addHandle')}
        </Button>
        <Alert type="info" title={t('componentEditor.messages.noHandles')} showIcon />
      </Flex>
    );
  }

  return (
    <Flex vertical gap={8}>
      <Flex gap={8} wrap="wrap" align="center">
        <EditorSelect
          showSearch
          optionFilterProp="label"
          value={activeHandle.id}
          options={handleOptionsWithIndex}
          style={{minWidth: 260, flex: '1 1 260px'}}
          onChange={onSelectedHandleIdChange}
        />
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newHandle = createHandle();
            onChange(handles.concat(newHandle));
            onSelectedHandleIdChange(newHandle.id);
          }}
        >
          {t('componentEditor.actions.addHandle')}
        </Button>
        <Button icon={<DeleteOutlined />} onClick={deleteActiveHandle}>
          {t('componentEditor.actions.deleteHandle')}
        </Button>
      </Flex>
        <Card
          key={activeIndex}
          size="small"
          title={activeHandle.id || t('componentEditor.labels.unnamed')}
          data-validation-path={`component.handles[${activeIndex}]`}
          data-validation-entity="handle"
          data-validation-index={activeIndex}
        >
          <Form layout="vertical">
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.handleId')} style={{flex: '1 1 200px'}}>
                <Input
                  value={activeHandle.id}
                  onChange={(event) => {
                    const nextId = event.target.value;
                    updateActiveHandle((item) => ({...item, id: nextId}));
                    onSelectedHandleIdChange(nextId);
                  }}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.name')} style={{flex: '1 1 180px'}}>
                <Input
                  value={localizedTextToInput(activeHandle.name)}
                  onChange={(event) => updateActiveHandle((item) => ({
                    ...item,
                    name: inputToLocalizedText(event.target.value),
                  }))}
                />
              </Form.Item>
              {isEditorModeAtLeast(editorMode, 'full') && (
                <Form.Item label={t('componentEditor.fields.handleType')} style={{width: 120}}>
                  <EditorSelect
                    value={activeHandle.type}
                    options={HANDLE_TYPE_OPTIONS}
                    onChange={(type) => updateActiveHandle((item) => ({...item, type}))}
                  />
                </Form.Item>
              )}
            </Flex>
            <Form.Item label={t('componentEditor.fields.description')} style={{marginTop: 4}}>
              <LocalizedTextEditor
                multiline
                value={activeHandle.description}
                onChange={(description) => updateActiveHandle((item) => ({
                  ...item,
                  description,
                }))}
              />
            </Form.Item>
            <Typography.Text strong>{t('componentEditor.labels.positionAndSize')}</Typography.Text>
            {/* Position: X, Y + Nudge Buttons */}
            <div style={{marginTop: 8, marginBottom: 4}}>
              <div style={{display: 'flex', gap: 8, marginBottom: 2}}>
                <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.handleX')}</Typography.Text>
                <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.handleY')}</Typography.Text>
              </div>
              <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
                <EditorInputNumber
                  value={activeHandle.x}
                  onChange={(value) => updateActiveHandle((item) => ({...item, x: value ?? 0}))}
                  style={{width: 120}}
                />
                <EditorInputNumber
                  value={activeHandle.y}
                  onChange={(value) => updateActiveHandle((item) => ({...item, y: value ?? 0}))}
                  style={{width: 120}}
                />
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2}}>
                  <Tooltip title={t('componentEditor.tooltips.nudgeHint')}>
                    <Button size="small" icon={<UpOutlined />} onClick={(e) => nudge(0, -1, e)} style={{width: 28, height: 22, padding: 0}} />
                  </Tooltip>
                  <div style={{display: 'flex', gap: 2}}>
                    <Tooltip title={t('componentEditor.tooltips.nudgeHint')}>
                      <Button size="small" icon={<LeftOutlined />} onClick={(e) => nudge(-1, 0, e)} style={{width: 28, height: 22, padding: 0}} />
                    </Tooltip>
                    <div style={{width: 28, height: 22}} />
                    <Tooltip title={t('componentEditor.tooltips.nudgeHint')}>
                      <Button size="small" icon={<RightOutlined />} onClick={(e) => nudge(1, 0, e)} style={{width: 28, height: 22, padding: 0}} />
                    </Tooltip>
                  </div>
                  <Tooltip title={t('componentEditor.tooltips.nudgeHint')}>
                    <Button size="small" icon={<DownOutlined />} onClick={(e) => nudge(0, 1, e)} style={{width: 28, height: 22, padding: 0}} />
                  </Tooltip>
                </div>
              </div>
            </div>
            {/* Size & Alignment: Width, Height, xalign, yalign */}
            <div>
              <div style={{display: 'flex', gap: 8, marginBottom: 2}}>
                <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.handleWidth')}</Typography.Text>
                <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.handleHeight')}</Typography.Text>
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.xalign')}</Typography.Text>
                )}
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>{t('componentEditor.fields.yalign')}</Typography.Text>
                )}
              </div>
              <Flex gap={8}>
                <EditorInputNumber
                  value={activeHandle.width}
                  onChange={(value) => updateActiveHandle((item) => ({...item, width: value ?? 0}))}
                  style={{width: 120}}
                />
                <EditorInputNumber
                  value={activeHandle.height}
                  onChange={(value) => updateActiveHandle((item) => ({...item, height: value ?? 0}))}
                  style={{width: 120}}
                />
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <EditorSelect
                    value={activeHandle.xalign}
                    options={HANDLE_ALIGN_OPTIONS}
                    onChange={(xalign) => updateActiveHandle((item) => ({...item, xalign}))}
                    style={{width: 120}}
                  />
                )}
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <EditorSelect
                    value={activeHandle.yalign}
                    options={HANDLE_ALIGN_OPTIONS}
                    onChange={(yalign) => updateActiveHandle((item) => ({...item, yalign}))}
                    style={{width: 120}}
                  />
                )}
              </Flex>
            </div>
            {/* Wire start point + Side */}
            <div style={{marginTop: 4}}>
              <div style={{display: 'flex', gap: 8, marginBottom: 2}}>
                <Tooltip title={t('componentEditor.tooltips.postype')}>
                  <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>
                    {t('componentEditor.fields.postype')}
                  </Typography.Text>
                </Tooltip>
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <Typography.Text type="secondary" style={{width: 120, fontSize: 11}}>
                    {t('componentEditor.fields.position')}
                  </Typography.Text>
                )}
              </div>
              <Flex gap={8}>
                <EditorSelect
                  value={activeHandle.postype}
                  options={HANDLE_POSTYPE_OPTIONS(t)}
                  onChange={(postype) => updateActiveHandle((item) => ({...item, postype}))}
                  style={{width: 120}}
                />
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <EditorSelect
                    value={activeHandle.position}
                    options={HANDLE_POSITION_OPTIONS(t)}
                    onChange={(position) => updateActiveHandle((item) => ({...item, position}))}
                    style={{width: 120}}
                  />
                )}
              </Flex>
            </div>
            <Typography.Text strong style={{display: 'block', marginTop: 8, marginBottom: 4}}>
              {t('componentEditor.fields.functions')}
            </Typography.Text>
            <EditorSelect
              mode="multiple"
              value={activeHandle.functions ?? []}
              options={KNOWN_HANDLE_FUNCTIONS.map((value) => ({value, label: t(`componentEditor.handleFunctions.${value}`)}))}
              onChange={(functions) => updateActiveHandle((item) => ({
                ...item,
                functions: functions.length > 0 ? functions : undefined,
              }))}
              style={{width: '100%'}}
            />
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.handleBorder')}
            </Typography.Text>
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.borderColor')} style={{width: 128}}>
                <EditorColorPicker
                  value={activeHandle.border?.color ?? '#000000'}
                  presets={WIRE_COLOR_PICKER_PRESETS}
                  panelRender={customColorPanelRender}
                  size="small"
                  onChange={(_, color) => updateActiveHandle((item) => ({
                    ...item,
                    border: {...(item.border ?? {type: 'solid', lineWidth: 1, radius: '30%'}), color},
                  }))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.borderType')} style={{width: 128}}>
                <EditorSelect
                  value={activeHandle.border?.type ?? 'solid'}
                  options={['solid', 'dashed', 'dotted', 'double', 'none', 'transparent'].map((value) => ({
                    value,
                    label: t(`componentEditor.fields.borderTypes.${value}`),
                  }))}
                  onChange={(type) => updateActiveHandle((item) => ({
                    ...item,
                    border: {...(item.border ?? {color: '#000000', lineWidth: 1, radius: '30%'}), type},
                  }))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.borderLineWidth')} style={{width: 128}}>
                <EditorInputNumber
                  min={0}
                  value={activeHandle.border?.lineWidth}
                  onChange={(lineWidth) => updateActiveHandle((item) => ({
                    ...item,
                    border: {...(item.border ?? {type: 'solid', color: '#000000', radius: '30%'}), lineWidth: lineWidth ?? 0},
                  }))}
                  style={{width: '100%'}}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.borderRadius')} style={{width: 128}}>
                <Input
                  value={activeHandle.border?.radius ?? ''}
                  onChange={(event) => updateActiveHandle((item) => ({
                    ...item,
                    border: {...(item.border ?? {type: 'solid', color: '#000000', lineWidth: 1}), radius: event.target.value},
                  }))}
                />
              </Form.Item>
            </Flex>
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.electricalLimits')}
            </Typography.Text>
            <div>
              <div style={{display: 'flex', gap: 8, marginBottom: 2}}>
                <Tooltip title={t('componentEditor.tooltips.vout')}>
                  <Typography.Text type="secondary" style={{width: 140, fontSize: 11}}>
                    {t('componentEditor.fields.vout')}
                  </Typography.Text>
                </Tooltip>
                {isEditorModeAtLeast(editorMode, 'advanced') && (
                  <Tooltip title={t('componentEditor.tooltips.voutDependency')}>
                    <Typography.Text type="secondary" style={{width: 180, fontSize: 11}}>
                      {t('componentEditor.fields.voutDependency')}
                    </Typography.Text>
                  </Tooltip>
                )}
              </div>
              <Flex gap={8}>
                <EditorInputNumber
                  value={activeHandle.voltage?.out}
                  onChange={(out) => updateActiveHandle((item) => ({
                    ...item,
                    voltage: {
                      ...(item.voltage ?? {}),
                      out: out ?? undefined,
                      outDependency: out ? undefined : item.voltage?.outDependency,
                    },
                  }))}
                  suffix="V"
                  disabled={!!activeHandle.voltage?.outDependency}
                  style={{width: 140}}
                />
                {isEditorModeAtLeast(editorMode, 'advanced') && (
                  <EditorSelect
                    allowClear
                    value={activeHandle.voltage?.outDependency}
                    options={handleOptions(handles).filter((option) => option.value !== activeHandle.id)}
                    onChange={(outDependency) => updateActiveHandle((item) => ({
                      ...item,
                      voltage: {
                        ...(item.voltage ?? {}),
                        outDependency,
                        out: outDependency ? undefined : item.voltage?.out,
                      },
                    }))}
                    disabled={activeHandle.voltage?.out !== undefined}
                    style={{width: 180}}
                  />
                )}
              </Flex>
            </div>
            <Flex gap={8} wrap="wrap" style={{marginTop: 8}}>
              <Form.Item label={t('componentEditor.tooltips.toleranceMin')} style={{width: 180}}>
                <EditorInputNumber
                  value={activeHandle.voltage?.toleranceMin}
                  onChange={(toleranceMin) => updateActiveHandle((item) => ({
                    ...item,
                    voltage: {...(item.voltage ?? {}), toleranceMin: toleranceMin ?? undefined},
                  }))}
                  suffix="V"
                  style={{width: '100%'}}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.tooltips.toleranceMax')} style={{width: 180}}>
                <EditorInputNumber
                  value={activeHandle.voltage?.toleranceMax}
                  onChange={(toleranceMax) => updateActiveHandle((item) => ({
                    ...item,
                    voltage: {...(item.voltage ?? {}), toleranceMax: toleranceMax ?? undefined},
                  }))}
                  suffix="V"
                  style={{width: '100%'}}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.tooltips.imax')} style={{width: 180}}>
                <EditorInputNumber
                  min={0}
                  suffix="A"
                  value={activeHandle.Imax}
                  onChange={(Imax) => updateActiveHandle((item) => ({
                    ...item,
                    Imax: Imax ?? undefined,
                  }))}
                  style={{width: '100%'}}
                />
              </Form.Item>
              {isEditorModeAtLeast(editorMode, 'advanced') && (
                <div>
                  <Tooltip title={t('componentEditor.tooltips.crossSectionGroup')}>
                    <Typography.Text strong style={{display: 'block', fontSize: 12, marginBottom: 4}}>
                      {t('componentEditor.tooltips.crossSectionGroup')}
                    </Typography.Text>
                  </Tooltip>
                  <Flex gap={8}>
                    <Form.Item label={t('componentEditor.tooltips.crossSectionWarning')} style={{width: 180, marginBottom: 0}}>
                      <EditorInputNumber
                        min={0}
                        suffix="mm²"
                        value={activeHandle.maxCrossSectionWarning}
                        onChange={(maxCrossSectionWarning) => updateActiveHandle((item) => ({
                          ...item,
                          maxCrossSectionWarning: maxCrossSectionWarning ?? undefined,
                        }))}
                        style={{width: '100%'}}
                      />
                    </Form.Item>
                    <Form.Item label={t('componentEditor.tooltips.crossSectionAbsolute')} style={{width: 180, marginBottom: 0}}>
                      <EditorInputNumber
                        min={0}
                        suffix="mm²"
                        value={activeHandle.maxCrossSectionAbsolute}
                        onChange={(maxCrossSectionAbsolute) => updateActiveHandle((item) => ({
                          ...item,
                          maxCrossSectionAbsolute: maxCrossSectionAbsolute ?? undefined,
                        }))}
                        style={{width: '100%'}}
                      />
                    </Form.Item>
                  </Flex>
                </div>
              )}
            </Flex>
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.handleBehavior')}
            </Typography.Text>
            <Space wrap>
              <Tooltip title={t('componentEditor.tooltips.mustBeConnected')}>
                <EditorCheckbox
                  checked={Boolean(activeHandle.behavior?.mustBeConnected)}
                  onChange={(event) => updateActiveHandle((item) => ({
                    ...item,
                    behavior: {...(item.behavior ?? {}), mustBeConnected: event.target.checked},
                  }))}
                >
                  {t('componentEditor.tooltips.mustBeConnected')}
                </EditorCheckbox>
              </Tooltip>
              {isEditorModeAtLeast(editorMode, 'advanced') && (
                <Tooltip title={t('componentEditor.tooltips.changeColorAutomatically')}>
                  <EditorCheckbox
                    checked={Boolean(activeHandle.behavior?.changeColorAutomatically)}
                    onChange={(event) => updateActiveHandle((item) => ({
                      ...item,
                      behavior: {...(item.behavior ?? {}), changeColorAutomatically: event.target.checked},
                    }))}
                  >
                    {t('componentEditor.tooltips.changeColorAutomatically')}
                  </EditorCheckbox>
                </Tooltip>
              )}
              {isEditorModeAtLeast(editorMode, 'full') && (
                <Tooltip title={t('componentEditor.tooltips.internallyProtected')}>
                  <EditorCheckbox
                    checked={Boolean(activeHandle.internallyProtected ?? activeHandle.behavior?.internallyProtected)}
                    onChange={(event) => updateActiveHandle((item) => ({
                      ...item,
                      internallyProtected: event.target.checked,
                    }))}
                  >
                    {t('componentEditor.tooltips.internallyProtected')}
                  </EditorCheckbox>
                </Tooltip>
              )}
            </Space>
            {isEditorModeAtLeast(editorMode, 'full') && (
              <>
                <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
                  {t('componentEditor.labels.resizableGroup')}
                </Typography.Text>
                <Space wrap>
                  <Tooltip title={t('componentEditor.tooltips.repeated')}>
                    <EditorCheckbox
                      checked={Boolean(activeHandle.behavior?.repeated)}
                      onChange={(event) => updateActiveHandle((item) => ({
                        ...item,
                        behavior: {...(item.behavior ?? {}), repeated: event.target.checked},
                      }))}
                    >
                      {t('componentEditor.tooltips.repeated')}
                    </EditorCheckbox>
                  </Tooltip>
                  <Tooltip title={t('componentEditor.tooltips.repeatAtFirst')}>
                    <EditorCheckbox
                      checked={Boolean(activeHandle.behavior?.repeatAtFirst)}
                      onChange={(event) => updateActiveHandle((item) => ({
                        ...item,
                        behavior: {...(item.behavior ?? {}), repeatAtFirst: event.target.checked},
                      }))}
                    >
                      {t('componentEditor.tooltips.repeatAtFirst')}
                    </EditorCheckbox>
                  </Tooltip>
                </Space>
              </>
            )}
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.lineRouting')}
            </Typography.Text>
            <Flex gap={8} wrap="wrap" style={{marginTop: 8}}>
              {/* Line width + Connection output direction */}
              <div>
                <div style={{display: 'flex', gap: 8, marginBottom: 2}}>
                  {isEditorModeAtLeast(editorMode, 'advanced') && (
                    <Typography.Text type="secondary" style={{width: 180, fontSize: 11}}>
                      {t('componentEditor.tooltips.preferredLineWidth')}
                    </Typography.Text>
                  )}
                  <Typography.Text type="secondary" style={{width: 180, fontSize: 11}}>
                    {t('componentEditor.tooltips.preferredLineDirection')}
                  </Typography.Text>
                </div>
                <Flex gap={8} align="center">
                  {isEditorModeAtLeast(editorMode, 'advanced') && (
                    <EditorInputNumber
                      value={activeHandle.behavior?.preferredLineWidth}
                      onChange={(preferredLineWidth) => updateActiveHandle((item) => ({
                        ...item,
                        behavior: {...(item.behavior ?? {}), preferredLineWidth: preferredLineWidth ?? undefined},
                      }))}
                      style={{width: 180}}
                    />
                  )}
                  <EditorSelect
                    allowClear
                    value={activeHandle.behavior?.preferredLineDirection}
                    options={['up', 'down', 'left', 'right'].map((value) => ({value, label: t(`componentEditor.tooltips.preferredLineDirections.${value}`)}))}
                    onChange={(preferredLineDirection) => updateActiveHandle((item) => ({
                      ...item,
                      behavior: {...(item.behavior ?? {}), preferredLineDirection},
                    }))}
                    style={{width: 180}}
                  />
                </Flex>
              </div>
            </Flex>
            {isEditorModeAtLeast(editorMode, 'advanced') && (
              <>
                <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
                  {t('componentEditor.labels.pinRelations')}
                </Typography.Text>
                {isEditorModeAtLeast(editorMode, 'full') && (
                  <div style={{marginBottom: 8}}>
                    <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                      {t('componentEditor.tooltips.controllableBy')}
                    </Typography.Text>
                    <EditorSelect
                      allowClear
                      value={activeHandle.behavior?.controllableBy}
                      options={handleOptions(handles)}
                      onChange={(controllableBy) => updateActiveHandle((item) => ({
                        ...item,
                        behavior: {...(item.behavior ?? {}), controllableBy},
                      }))}
                      style={{width: '100%'}}
                    />
                  </div>
                )}
                <div>
                  <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                    {t('componentEditor.fields.relatedToHandle')}
                  </Typography.Text>
                  <EditorSelect
                    allowClear
                    mode="multiple"
                    optionFilterProp="label"
                    value={activeHandle.relatedToHandle ?? []}
                    options={handleOptions(handles).filter((option) => option.value !== activeHandle.id)}
                    onChange={(relatedToHandle) => updateActiveHandle((item) => ({
                      ...item,
                      relatedToHandle: relatedToHandle.length > 0 ? relatedToHandle : undefined,
                    }))}
                    style={{width: '100%'}}
                  />
                </div>
              </>
            )}
            {isEditorModeAtLeast(editorMode, 'full') && (
              <>
                <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
                  {t('componentEditor.fields.hideConditions')}
                </Typography.Text>
                <Flex vertical gap={8}>
                  {(activeHandle.behavior?.hideConditions ?? []).map((condition, conditionIndex) => {
                    const selectedField = fields.find((f) => f.id === condition.fieldId);
                    const valueOptions = selectedField?.type === 'select'
                      ? selectedField.options.map((opt) => ({value: opt.value, label: `${opt.value}: ${localizedTextToInput(opt.label)}`}))
                      : [];
                    return (
                      <Flex key={conditionIndex} gap={8} align="center" wrap="wrap">
                        <EditorSelect
                          value={condition.fieldId || undefined}
                          options={fieldOptions}
                          placeholder={t('componentEditor.fields.hideConditionField')}
                          style={{width: 160}}
                          onChange={(fieldId) => updateActiveHandle((item) => ({
                            ...item,
                            behavior: {
                              ...(item.behavior ?? {}),
                              hideConditions: (item.behavior?.hideConditions ?? []).map((c, i) =>
                                i === conditionIndex ? {fieldId, values: []} : c,
                              ),
                            },
                          }))}
                        />
                        <EditorSelect
                          mode="multiple"
                          value={condition.values}
                          options={valueOptions}
                          placeholder={t('componentEditor.fields.hideConditionValues')}
                          style={{flex: '1 1 200px'}}
                          onChange={(values) => updateActiveHandle((item) => ({
                            ...item,
                            behavior: {
                              ...(item.behavior ?? {}),
                              hideConditions: (item.behavior?.hideConditions ?? []).map((c, i) =>
                                i === conditionIndex ? {...c, values} : c,
                              ),
                            },
                          }))}
                        />
                        <Button
                          size="small"
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => updateActiveHandle((item) => ({
                            ...item,
                            behavior: {
                              ...(item.behavior ?? {}),
                              hideConditions: (item.behavior?.hideConditions ?? []).filter((_, i) => i !== conditionIndex),
                            },
                          }))}
                        />
                      </Flex>
                    );
                  })}
                  <Button
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={() => updateActiveHandle((item) => ({
                      ...item,
                      behavior: {
                        ...(item.behavior ?? {}),
                        hideConditions: [...(item.behavior?.hideConditions ?? []), {fieldId: '', values: []}],
                      },
                    }))}
                    style={{alignSelf: 'flex-start'}}
                  >
                    {t('componentEditor.actions.addHideCondition')}
                  </Button>
                  <Typography.Text type="secondary" style={{fontSize: 11}}>
                    {t('componentEditor.labels.hideConditionHint')}
                  </Typography.Text>
                </Flex>
              </>
            )}
          </Form>
        </Card>
    </Flex>
  );
};

type SelectOptionTableProps = {
  options: Extract<ComponentFieldDefinition, {type: 'select'}>['options'];
  selectedValue: number;
  onOptionsChange: (options: Extract<ComponentFieldDefinition, {type: 'select'}>['options']) => void;
  onSelectedValueChange: (selectedValue: number) => void;
  assets?: ComponentAsset[];
};

const SelectOptionTable = ({options, selectedValue, onOptionsChange, onSelectedValueChange, assets}: SelectOptionTableProps) => {
  const {t} = useTranslation(['main']);

  const updateOption = (index: number, patch: Partial<typeof options[number]>) => {
    onOptionsChange(updateArrayItem(options, index, (current) => ({...current, ...patch})));
  };

  const removeOption = (index: number) => {
    onOptionsChange(removeArrayItem(options, index));
  };

  const addOption = () => {
    onOptionsChange(options.concat({
      value: options.length,
      label: {default: `Option ${options.length}`},
    }));
  };

  const moveOption = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= options.length) return;
    const next = [...options];
    [next[index], next[target]] = [next[target], next[index]];
    onOptionsChange(next);
  };

  const duplicateValues = useMemo(() => {
    const counts = new Map<number, number>();
    options.forEach((opt) => counts.set(opt.value, (counts.get(opt.value) ?? 0) + 1));
    return new Set([...counts.entries()].filter(([, c]) => c > 1).map(([v]) => v));
  }, [options]);

  const columns: ColumnsType<typeof options[number]> = [
    {
      title: '',
      width: 36,
      render: (_, __, index) => (
        <Flex vertical gap={0}>
          <Button
            size="small"
            type="text"
            icon={<ArrowUpOutlined />}
            disabled={index === 0}
            onClick={() => moveOption(index, -1)}
            style={{height: 16, padding: 0, fontSize: 10}}
          />
          <Button
            size="small"
            type="text"
            icon={<ArrowDownOutlined />}
            disabled={index === options.length - 1}
            onClick={() => moveOption(index, 1)}
            style={{height: 16, padding: 0, fontSize: 10}}
          />
        </Flex>
      ),
    },
    {
      title: t('componentEditor.fields.optionValue'),
      dataIndex: 'value',
      width: 80,
      sorter: (a, b) => a.value - b.value,
      render: (_, record, index) => (
        <EditorInputNumber
          value={record.value}
          size="small"
          style={{width: '100%'}}
          status={duplicateValues.has(record.value) ? 'error' : undefined}
          onChange={(v) => updateOption(index, {value: v ?? 0})}
        />
      ),
    },
    {
      title: t('componentEditor.fields.optionLabel'),
      dataIndex: 'label',
      width: 180,
      render: (_, record, index) => (
        <Input
          value={localizedTextToInput(record.label)}
          size="small"
          onChange={(e) => updateOption(index, {label: inputToLocalizedText(e.target.value)})}
        />
      ),
    },
    {
      title: t('componentEditor.fields.optionX'),
      dataIndex: 'x',
      width: 72,
      render: (_, record, index) => (
        <EditorInputNumber
          value={record.x}
          size="small"
          placeholder="x"
          style={{width: '100%'}}
          onChange={(v) => updateOption(index, {x: v ?? undefined})}
        />
      ),
    },
    {
      title: t('componentEditor.fields.optionY'),
      dataIndex: 'y',
      width: 72,
      render: (_, record, index) => (
        <EditorInputNumber
          value={record.y}
          size="small"
          placeholder="y"
          style={{width: '100%'}}
          onChange={(v) => updateOption(index, {y: v ?? undefined})}
        />
      ),
    },
    {
      title: t('componentEditor.fields.optionImage'),
      dataIndex: ['image', 'url'],
      width: 320,
      render: (_, record, index) => {
        const hasAssetId = !!record.image?.assetId && record.image.assetId !== '__pending__';
        const resolvedUrl = hasAssetId
          ? assets?.find((a) => a.id === record.image!.assetId)?.dataUrl
          : record.image?.url;
        const useAsset = !!record.image?.assetId;
        return (
          <Flex gap={4} align="center">
            {resolvedUrl && (
              <Tooltip title={hasAssetId ? record.image!.assetId : record.image!.url}>
                <img
                  src={resolvedUrl}
                  alt=""
                  style={{width: 20, height: 20, objectFit: 'contain', borderRadius: 2, flexShrink: 0}}
                />
              </Tooltip>
            )}
            {useAsset ? (
              <EditorSelect
                size="small"
                allowClear
                value={hasAssetId ? record.image!.assetId : undefined}
                style={{flex: 1}}
                popupMatchSelectWidth={false}
                options={(assets ?? []).map((a) => ({
                  value: a.id,
                  label: a.fileName ?? a.id,
                }))}
                onChange={(assetId: string | undefined) => {
                  if (!assetId) {
                    updateOption(index, {image: undefined});
                  } else {
                    const asset = assets?.find((a) => a.id === assetId);
                    updateOption(index, {
                      image: {
                        assetId,
                        width: record.image?.width ?? asset?.width ?? 32,
                        height: record.image?.height ?? asset?.height ?? 32,
                      },
                    });
                  }
                }}
              />
            ) : (
              <Input
                size="small"
                value={record.image?.url ?? ''}
                placeholder={t('componentEditor.fields.optionImage')}
                style={{flex: 1}}
                onChange={(e) => updateOption(index, {
                  image: e.target.value
                    ? {...(record.image ?? {}), url: e.target.value, width: record.image?.width ?? 32, height: record.image?.height ?? 32}
                    : undefined,
                })}
              />
            )}
            <Tooltip title={useAsset ? 'Switch to URL' : 'Switch to asset'}>
              <Button
                size="small"
                type="text"
                onClick={() => {
                  if (useAsset) {
                    updateOption(index, {image: undefined});
                  } else {
                    updateOption(index, {image: {assetId: '__pending__', width: record.image?.width ?? 32, height: record.image?.height ?? 32}});
                  }
                }}
                style={{padding: 0, fontSize: 10, height: 20, flexShrink: 0}}
              >
                {useAsset ? 'URL' : 'Asset'}
              </Button>
            </Tooltip>
          </Flex>
        );
      },
    },
    {
      title: '',
      width: 36,
      render: (_, __, index) => (
        <Button
          size="small"
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => removeOption(index)}
        />
      ),
    },
  ];

  return (
    <Flex vertical gap={8}>
      <Form.Item label={t('componentEditor.fields.selectedValue')} style={{marginBottom: 0}}>
        <EditorSelect
          value={selectedValue}
          options={options.map((option) => ({value: option.value, label: `${option.value}: ${localizedTextToInput(option.label)}`}))}
          onChange={onSelectedValueChange}
          style={{maxWidth: 220}}
        />
      </Form.Item>
      <Button
        size="small"
        icon={<PlusOutlined />}
        onClick={addOption}
        style={{alignSelf: 'flex-start'}}
      >
        {t('componentEditor.actions.addOption')}
      </Button>
      <Table
        dataSource={options}
        columns={columns}
        rowKey={(record) => String(record.value)}
        pagination={false}
        size="small"
        scroll={{y: options.length > 6 ? 320 : undefined}}
        locale={{emptyText: t('componentEditor.messages.noOptions')}}
        rowClassName={(record) => record.value === selectedValue ? 'select-option-table-selected-row' : ''}
        style={{marginTop: 4}}
      />
    </Flex>
  );
};

type FieldsEditorProps = {
  fields: ComponentFieldDefinition[];
  selectedFieldIndex: number | undefined;
  onSelectedFieldIndexChange: (index: number | undefined) => void;
  onChange: (fields: ComponentFieldDefinition[]) => void;
  editorMode: EditorMode;
  runtime?: ComponentRuntimeDefinition;
  onRuntimeChange?: (runtime: ComponentRuntimeDefinition | undefined) => void;
  assets?: ComponentAsset[];
};

const FieldsEditor = ({fields, selectedFieldIndex, onSelectedFieldIndexChange, onChange, editorMode, runtime, onRuntimeChange, assets}: FieldsEditorProps) => {
  const {t} = useTranslation(['main']);
  const activeIndex = selectedFieldIndex !== undefined && selectedFieldIndex >= 0 && selectedFieldIndex < fields.length
    ? selectedFieldIndex
    : fields.length > 0 ? 0 : -1;
  const activeField = activeIndex >= 0 ? fields[activeIndex] : undefined;

  useEffect(() => {
    if (fields.length === 0) {
      if (selectedFieldIndex !== undefined) onSelectedFieldIndexChange(undefined);
      return;
    }
    if (selectedFieldIndex === undefined || selectedFieldIndex < 0 || selectedFieldIndex >= fields.length) {
      onSelectedFieldIndexChange(0);
    }
  }, [fields.length, onSelectedFieldIndexChange, selectedFieldIndex]);

  const createNumberField = (): ComponentFieldDefinition => ({
    id: `field_${fields.length + 1}`,
    type: 'number',
    name: {default: `Field ${fields.length + 1}`},
    value: 0,
    min: 0,
    max: 100,
    step: 1,
  });

  const updateActiveField = (updater: (field: ComponentFieldDefinition) => ComponentFieldDefinition) => {
    if (activeIndex < 0) return;
    onChange(updateArrayItem(fields, activeIndex, updater));
  };

  const deleteActiveField = () => {
    if (activeIndex < 0) return;
    const nextFields = removeArrayItem(fields, activeIndex);
    onChange(nextFields);
    onSelectedFieldIndexChange(nextFields.length > 0 ? Math.min(activeIndex, nextFields.length - 1) : undefined);
  };

  const fieldOptionsWithIndex = fields.map((field, index) => ({
    value: index,
    label: `${index + 1}. ${field.id || t('componentEditor.labels.unnamed')}`,
  }));

  if (!activeField) {
    return (
      <Flex vertical gap={8}>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newField = createNumberField();
            onChange(fields.concat(newField));
            onSelectedFieldIndexChange(fields.length);
          }}
        >
          {t('componentEditor.actions.addField')}
        </Button>
        <Alert type="info" title={t('componentEditor.messages.noFields')} showIcon />
      </Flex>
    );
  }

  return (
    <Flex vertical gap={8}>
      <Flex gap={8} wrap="wrap" align="center">
        <EditorSelect
          showSearch
          optionFilterProp="label"
          value={activeIndex}
          options={fieldOptionsWithIndex}
          style={{minWidth: 260, flex: '1 1 260px'}}
          onChange={onSelectedFieldIndexChange}
        />
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newField = createNumberField();
            onChange(fields.concat(newField));
            onSelectedFieldIndexChange(fields.length);
          }}
        >
          {t('componentEditor.actions.addField')}
        </Button>
        <Button icon={<DeleteOutlined />} onClick={deleteActiveField}>
          {t('componentEditor.actions.deleteField')}
        </Button>
      </Flex>
        <Card
          key={activeIndex}
          size="small"
          title={activeField.id || t('componentEditor.labels.unnamed')}
          data-validation-path={`component.fields[${activeIndex}]`}
          data-validation-entity="field"
          data-validation-index={activeIndex}
        >
          <Form layout="vertical">
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.fieldIdentity')}
            </Typography.Text>
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.fieldId')} style={{flex: '1 1 200px'}}>
                <Input
                  value={activeField.id}
                  onChange={(event) => updateActiveField((item) => ({...item, id: event.target.value}))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.name')} style={{flex: '1 1 180px'}}>
                <Input
                  value={localizedTextToInput(activeField.name)}
                  onChange={(event) => updateActiveField((item) => ({
                    ...item,
                    name: inputToLocalizedText(event.target.value),
                  }))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.fieldType')} style={{width: 132}}>
                <EditorSelect
                  value={activeField.type}
                  options={['number', 'select'].map((value) => ({value, label: t(`componentEditor.fields.fieldTypes.${value}`)}))}
                  onChange={(type) => updateActiveField((item) => (
                    type === 'number'
                      ? {
                          id: item.id,
                          type: 'number',
                          name: item.name,
                          value: 'value' in item ? item.value : 0,
                          min: 0,
                          max: 100,
                          step: 1,
                          unit: item.unit,
                          ui: item.ui,
                        }
                      : {
                          id: item.id,
                          type: 'select',
                          name: item.name,
                          selectedValue: 0,
                          options: [{value: 0, label: {default: 'Option 0'}}],
                          unit: item.unit,
                          ui: item.ui,
                        }
                  ))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.unit')} style={{width: 120}}>
                <Input
                  value={activeField.unit}
                  onChange={(event) => updateActiveField((item) => ({
                    ...item,
                    unit: event.target.value || undefined,
                  }))}
                />
              </Form.Item>
            </Flex>
            {activeField.type === 'number' ? (
              <>
                <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
                  {t('componentEditor.labels.numericRange')}
                </Typography.Text>
                <Flex gap={8} wrap="wrap">
                {(['value', 'min', 'max', 'step'] as const).map((key) => (
                  <Form.Item key={key} label={t(`componentEditor.fields.field${key.charAt(0).toUpperCase() + key.slice(1)}`)} style={{width: 120}}>
                    <EditorInputNumber
                      value={activeField[key]}
                      onChange={(value) => updateActiveField((item) => (
                        item.type === 'number' ? {...item, [key]: value ?? 0} : item
                      ))}
                      style={{width: '100%'}}
                    />
                  </Form.Item>
                ))}
              </Flex>
              </>
            ) : (
              <SelectOptionTable
                options={activeField.options}
                selectedValue={activeField.selectedValue}
                assets={assets}
                onOptionsChange={(options) => updateActiveField((item) => (
                  item.type === 'select' ? {...item, options} : item
                ))}
                onSelectedValueChange={(selectedValue) => updateActiveField((item) => (
                  item.type === 'select' ? {...item, selectedValue} : item
                ))}
              />
            )}
            {isEditorModeAtLeast(editorMode, 'advanced') && (
              <>
                <Divider style={{margin: '8px 0'}} />
                <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
                  {t('componentEditor.labels.uiOptions')}
                </Typography.Text>
                <Space wrap>
                  {(['displayName', 'hide', 'showNameIfSelected', 'customImage'] as const).map((key) => (
                    <Tooltip key={key} title={t(`componentEditor.tooltips.${key}`)}>
                      <EditorCheckbox
                        checked={Boolean(activeField.ui?.[key])}
                        onChange={(event) => updateActiveField((item) => ({
                          ...item,
                          ui: {...(item.ui ?? {}), [key]: event.target.checked},
                        }))}
                      >
                        {t(`componentEditor.fieldUi.${key}`)}
                      </EditorCheckbox>
                    </Tooltip>
                  ))}
                </Space>
                <Flex gap={8} wrap="wrap" style={{marginTop: 8}}>
                  <Form.Item label={t('componentEditor.fields.fieldWidth')} style={{width: 120}}>
                    <EditorInputNumber
                      min={0}
                      value={activeField.ui?.fieldWidth}
                      onChange={(value) => updateActiveField((item) => ({
                        ...item,
                        ui: {...(item.ui ?? {}), fieldWidth: value ?? undefined},
                      }))}
                      style={{width: '100%'}}
                    />
                  </Form.Item>
                  <Form.Item label={t('componentEditor.fields.color')} style={{width: 128}}>
                    <EditorColorPicker
                      value={activeField.ui?.color ?? '#000000'}
                      presets={WIRE_COLOR_PICKER_PRESETS}
                      panelRender={customColorPanelRender}
                      size="small"
                      onChange={(_, color) => updateActiveField((item) => ({
                        ...item,
                        ui: {...(item.ui ?? {}), color},
                      }))}
                    />
                  </Form.Item>
                </Flex>
              </>
            )}
          </Form>
        </Card>

        {/* Input Fields Box from runtime */}
        {runtime && onRuntimeChange && (
          <>
            <Divider style={{margin: '8px 0'}} />
            <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
              {t('componentEditor.labels.inputFieldsBox')}
            </Typography.Text>
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.handleX')} style={{width: 100}}>
                <EditorInputNumber
                  value={runtime.inputFieldsBox?.x}
                  onChange={(v) => onRuntimeChange({
                    ...runtime,
                    inputFieldsBox: mergeInputFieldsBox(runtime, {x: v ?? undefined}),
                  })}
                  style={{width: '100%'}}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.handleY')} style={{width: 100}}>
                <EditorInputNumber
                  value={runtime.inputFieldsBox?.y}
                  onChange={(v) => onRuntimeChange({
                    ...runtime,
                    inputFieldsBox: mergeInputFieldsBox(runtime, {y: v ?? undefined}),
                  })}
                  style={{width: '100%'}}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.inputFieldsBoxBorderType')} style={{width: 120}}>
                <EditorSelect
                  allowClear
                  value={runtime.inputFieldsBox?.borderType}
                  options={[{value: 'solid', label: 'Solid'}, {value: 'dashed', label: 'Dashed'}, {value: 'dotted', label: 'Dotted'}, {value: 'transparent', label: 'Transparent'}]}
                  onChange={(v) => onRuntimeChange({
                    ...runtime,
                    inputFieldsBox: mergeInputFieldsBox(runtime, {borderType: v}),
                  })}
                  style={{width: '100%'}}
                />
              </Form.Item>
              <div>
                <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                  {t('componentEditor.fields.inputFieldsBoxBorderColor')}
                </Typography.Text>
                <EditorColorPicker
                  value={runtime.inputFieldsBox?.borderColor ?? '#000000'}
                  presets={WIRE_COLOR_PICKER_PRESETS}
                  panelRender={customColorPanelRender}
                  size="small"
                  onChange={(_, color) => onRuntimeChange({
                    ...runtime,
                    inputFieldsBox: mergeInputFieldsBox(runtime, {
                      borderColor: color,
                      borderType: runtime.inputFieldsBox?.borderType ?? 'solid',
                    }),
                  })}
                />
              </div>
              <div>
                <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                  {t('componentEditor.fields.inputFieldsBoxBackgroundColor')}
                </Typography.Text>
                <EditorColorPicker
                  value={runtime.inputFieldsBox?.backgroundColor ?? '#ffffff'}
                  presets={WIRE_COLOR_PICKER_PRESETS}
                  panelRender={customColorPanelRender}
                  size="small"
                  onChange={(_, color) => onRuntimeChange({
                    ...runtime,
                    inputFieldsBox: mergeInputFieldsBox(runtime, {backgroundColor: color}),
                  })}
                />
              </div>
            </Flex>
          </>
        )}
    </Flex>
  );
};

const TEXT_ALIGN_OPTIONS: {value: TextAlignType; label: TextAlignType}[] = [
  {value: 'left', label: 'left'},
  {value: 'center', label: 'center'},
  {value: 'right', label: 'right'},
];

type RuntimeEditorProps = {
  runtime: ComponentRuntimeDefinition | undefined;
  onChange: (runtime: ComponentRuntimeDefinition | undefined) => void;
};

type RuntimeInputFieldsBox = NonNullable<ComponentRuntimeDefinition['inputFieldsBox']>;
type RuntimeLedSimulationOptionValues = NonNullable<ComponentRuntimeDefinition['ledSimulationOptionValues']>;
type RuntimeAnalogLedSimulationValues = NonNullable<ComponentRuntimeDefinition['analogLedSimulationValues']>;

const mergeInputFieldsBox = (
  runtime: ComponentRuntimeDefinition,
  patch: Partial<RuntimeInputFieldsBox>,
): RuntimeInputFieldsBox => ({
  ...(runtime.inputFieldsBox ?? {} as RuntimeInputFieldsBox),
  ...patch,
});

const mergeLedSimulationOptionValues = (
  runtime: ComponentRuntimeDefinition,
  key: string,
  value: string,
): RuntimeLedSimulationOptionValues => ({
  ...({} as RuntimeLedSimulationOptionValues),
  ...(runtime.ledSimulationOptionValues ?? {}),
  [key]: value,
});

const mergeAnalogLedSimulationValues = (
  runtime: ComponentRuntimeDefinition,
  key: string,
  value: RuntimeAnalogLedSimulationValues[string],
): RuntimeAnalogLedSimulationValues => ({
  ...(runtime.analogLedSimulationValues ?? {}),
  [key]: value,
});

const RuntimeEditor = ({runtime, onChange}: RuntimeEditorProps) => {
  const {t} = useTranslation(['main']);
  const data = runtime ?? {};

  const update = (partial: Partial<ComponentRuntimeDefinition>) => {
    const next = {...data, ...partial};
    if (Object.keys(next).length === 0) {
      onChange(undefined);
    } else {
      onChange(next);
    }
  };

  return (
    <Form layout="vertical">
      {/* Display section */}
      <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
        {t('componentEditor.labels.runtimeDisplay')}
      </Typography.Text>
      <Space wrap>
        {(['applyNodeResizer', 'putToBackground', 'onlyBorder', 'noBackgroundImageURL'] as const).map((key) => (
          <EditorCheckbox
            key={key}
            checked={Boolean(data[key])}
            onChange={(event) => update({[key]: event.target.checked || undefined})}
          >
            {t(`componentEditor.fields.${key}`)}
          </EditorCheckbox>
        ))}
      </Space>

      {/* InfoText section (nur Textbox) */}
      <Divider style={{margin: '12px 0'}} />
      <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
        {t('componentEditor.labels.runtimeInfoText')}
      </Typography.Text>
      <Flex gap={8} wrap="wrap">
        <Form.Item label={t('componentEditor.fields.infoTextSize')} style={{width: 140}}>
          <EditorInputNumber
            min={0}
            value={data.infoTextSize}
            onChange={(infoTextSize) => update({infoTextSize: infoTextSize ?? undefined})}
            style={{width: '100%'}}
          />
        </Form.Item>
        <Form.Item label={t('componentEditor.fields.infoTextAlign')} style={{width: 140}}>
          <EditorSelect
            allowClear
            value={data.infoTextAlign}
            options={TEXT_ALIGN_OPTIONS}
            onChange={(infoTextAlign) => update({infoTextAlign})}
            style={{width: '100%'}}
          />
        </Form.Item>
        <Form.Item label={t('componentEditor.fields.infoTextFontFamily')} style={{flex: '1 1 180px'}}>
          <Input
            value={data.infoTextFontFamily ?? ''}
            onChange={(event) => update({infoTextFontFamily: event.target.value || undefined})}
          />
        </Form.Item>
      </Flex>
      <Form.Item label={t('componentEditor.fields.infoText')}>
        <Input
          value={data.infoText ?? ''}
          onChange={(event) => update({infoText: event.target.value || undefined})}
        />
      </Form.Item>
      <Space wrap>
        <EditorCheckbox
          checked={Boolean(data.infoTextBold)}
          onChange={(event) => update({infoTextBold: event.target.checked || undefined})}
        >
          {t('componentEditor.fields.infoTextBold')}
        </EditorCheckbox>
        <EditorCheckbox
          checked={Boolean(data.changableTextColor)}
          onChange={(event) => update({changableTextColor: event.target.checked || undefined})}
        >
          {t('componentEditor.fields.changableTextColor')}
        </EditorCheckbox>
      </Space>
      {data.changableTextColor && (
        <Form.Item label={t('componentEditor.fields.textColor')} style={{width: 140, marginTop: 8}}>
          <EditorColorPicker
            value={data.textColor ?? '#000000'}
            presets={WIRE_COLOR_PICKER_PRESETS}
            panelRender={customColorPanelRender}
            size="small"
            onChange={(_, textColor) => update({textColor})}
          />
        </Form.Item>
      )}

      {/* LineBox section (nur Zeilenbox) */}
      <Divider style={{margin: '12px 0'}} />
      <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
        {t('componentEditor.labels.runtimeLineBox')}
      </Typography.Text>
      <Space wrap>
        <EditorCheckbox
          checked={Boolean(data.changableColor)}
          onChange={(event) => update({changableColor: event.target.checked || undefined})}
        >
          {t('componentEditor.fields.changableColor')}
        </EditorCheckbox>
      </Space>
      {data.changableColor && (
        <Form.Item label={t('componentEditor.fields.color')} style={{width: 140, marginTop: 8}}>
          <EditorColorPicker
            value={data.color ?? '#000000'}
            presets={WIRE_COLOR_PICKER_PRESETS}
            panelRender={customColorPanelRender}
            size="small"
            onChange={(_, color) => update({color})}
          />
        </Form.Item>
      )}

      {/* Connection section */}
      <Divider style={{margin: '12px 0'}} />
      <Typography.Text strong style={{display: 'block', marginBottom: 8}}>
        {t('componentEditor.labels.runtimeConnection')}
      </Typography.Text>
      <Flex gap={8} wrap="wrap">
        <Form.Item label={t('componentEditor.fields.wireInfoForNodeId')} style={{flex: '1 1 180px'}}>
          <Input
            value={data.wireInfoForNodeId ?? ''}
            onChange={(event) => update({wireInfoForNodeId: event.target.value || undefined})}
          />
        </Form.Item>
      </Flex>
    </Form>
  );
};

type ConnectionsEditorProps = {
  connections: ComponentInternalConnectionDefinition[];
  handles: ComponentHandleDefinition[];
  fields: ComponentFieldDefinition[];
  selectedConnectionIndex: number | undefined;
  onSelectedConnectionIndexChange: (index: number | undefined) => void;
  onChange: (connections: ComponentInternalConnectionDefinition[]) => void;
};

const ConnectionsEditor = ({
  connections,
  handles,
  fields,
  selectedConnectionIndex,
  onSelectedConnectionIndexChange,
  onChange,
}: ConnectionsEditorProps) => {
  const {t} = useTranslation(['main']);
  const handleSelectOptions = handleOptions(handles);
  const fieldOptions = fields.map((field) => ({value: field.id, label: field.id}));
  const activeIndex = selectedConnectionIndex !== undefined
    && selectedConnectionIndex >= 0
    && selectedConnectionIndex < connections.length
    ? selectedConnectionIndex
    : connections.length > 0 ? 0 : -1;
  const activeConnection = activeIndex >= 0 ? connections[activeIndex] : undefined;

  useEffect(() => {
    if (connections.length === 0) {
      if (selectedConnectionIndex !== undefined) onSelectedConnectionIndexChange(undefined);
      return;
    }
    if (
      selectedConnectionIndex === undefined
      || selectedConnectionIndex < 0
      || selectedConnectionIndex >= connections.length
    ) {
      onSelectedConnectionIndexChange(0);
    }
  }, [connections.length, onSelectedConnectionIndexChange, selectedConnectionIndex]);

  const createConnection = (): ComponentInternalConnectionDefinition => ({
    kind: 'short',
    fromHandle: handles[0]?.id ?? '',
    toHandle: handles[1]?.id ?? handles[0]?.id ?? '',
  });

  const updateActiveConnection = (
    updater: (connection: ComponentInternalConnectionDefinition) => ComponentInternalConnectionDefinition,
  ) => {
    if (activeIndex < 0) return;
    onChange(updateArrayItem(connections, activeIndex, updater));
  };

  const deleteActiveConnection = () => {
    if (activeIndex < 0) return;
    const nextConnections = removeArrayItem(connections, activeIndex);
    onChange(nextConnections);
    onSelectedConnectionIndexChange(
      nextConnections.length > 0 ? Math.min(activeIndex, nextConnections.length - 1) : undefined,
    );
  };

  const connectionOptionsWithIndex = connections.map((connection, index) => ({
    value: index,
    label: `${index + 1}. ${connection.kind}: ${connection.fromHandle} -> ${connection.toHandle}`,
  }));

  if (!activeConnection) {
    return (
      <Flex vertical gap={8}>
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newConnection = createConnection();
            onChange(connections.concat(newConnection));
            onSelectedConnectionIndexChange(connections.length);
          }}
        >
          {t('componentEditor.actions.addConnection')}
        </Button>
        <Alert type="info" title={t('componentEditor.messages.noConnections')} showIcon />
      </Flex>
    );
  }

  return (
    <Flex vertical gap={8}>
      <Flex gap={8} wrap="wrap" align="center">
        <EditorSelect
          showSearch
          optionFilterProp="label"
          value={activeIndex}
          options={connectionOptionsWithIndex}
          style={{minWidth: 300, flex: '1 1 300px'}}
          onChange={onSelectedConnectionIndexChange}
        />
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newConnection = createConnection();
            onChange(connections.concat(newConnection));
            onSelectedConnectionIndexChange(connections.length);
          }}
        >
          {t('componentEditor.actions.addConnection')}
        </Button>
        <Button icon={<DeleteOutlined />} onClick={deleteActiveConnection}>
          {t('componentEditor.actions.deleteConnection')}
        </Button>
      </Flex>
        <Card
          key={`${activeConnection.kind}-${activeConnection.fromHandle}-${activeConnection.toHandle}-${activeIndex}`}
          size="small"
          title={`${activeConnection.kind}: ${activeConnection.fromHandle} -> ${activeConnection.toHandle}`}
          data-validation-path={`component.internalConnections[${activeIndex}]`}
          data-validation-entity="connection"
          data-validation-index={activeIndex}
        >
          <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
            {t('componentEditor.labels.connectionLabel')}
          </Typography.Text>
          <Flex gap={8} wrap="wrap" align="start">
            <div style={{width: 140}}>
              <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                {t('componentEditor.fields.connectionKind')}
              </Typography.Text>
              <EditorSelect
                value={activeConnection.kind}
                options={['short', 'fuse'].map((value) => ({value, label: t(`componentEditor.fields.connectionKinds.${value}`)}))}
                onChange={(kind) => updateActiveConnection((item) => (
                  kind === 'fuse'
                    ? {
                        kind: 'fuse',
                        fromHandle: item.fromHandle,
                        toHandle: item.toHandle,
                        fuseId: item.kind === 'fuse' ? item.fuseId : `fuse_${activeIndex + 1}`,
                      }
                    : {kind: 'short', fromHandle: item.fromHandle, toHandle: item.toHandle}
                ))}
                style={{width: '100%'}}
              />
            </div>
            <div style={{width: 180}}>
              <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                {t('componentEditor.fields.fromHandle')}
              </Typography.Text>
              <EditorSelect
                value={activeConnection.fromHandle}
                options={handleSelectOptions}
                onChange={(fromHandle) => updateActiveConnection((item) => ({...item, fromHandle}))}
                style={{width: '100%'}}
              />
            </div>
            <div style={{width: 180}}>
              <Typography.Text type="secondary" style={{fontSize: 11, display: 'block', marginBottom: 4}}>
                {t('componentEditor.fields.toHandle')}
              </Typography.Text>
              <EditorSelect
                value={activeConnection.toHandle}
                options={handleSelectOptions}
                onChange={(toHandle) => updateActiveConnection((item) => ({...item, toHandle}))}
                style={{width: '100%'}}
              />
            </div>
            {activeConnection.kind === 'fuse' && (
              <>
                <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12, width: '100%'}}>
                  {t('componentEditor.labels.fuseProperties')}
                </Typography.Text>
                <div style={{width: '100%'}}>
                  <EditorSegmented
                    value={activeConnection.nominalCurrentField !== undefined ? 'field' : 'value'}
                    options={[
                      {value: 'value', label: t('componentEditor.fields.nominalCurrentValue')},
                      {value: 'field', label: t('componentEditor.fields.nominalCurrentFromField')},
                    ]}
                    onChange={(mode) => updateActiveConnection((item) => {
                      if (item.kind !== 'fuse') return item;
                      if (mode === 'field') {
                        return {...item, nominalCurrent: undefined, nominalCurrentField: item.nominalCurrentField ?? fieldOptions[0]?.value ?? ''};
                      }
                      return {...item, nominalCurrent: item.nominalCurrent ?? 0, nominalCurrentField: undefined};
                    })}
                    style={{marginBottom: 8}}
                  />
                  {activeConnection.nominalCurrentField === undefined ? (
                    <Form.Item label={t('componentEditor.fields.nominalCurrent')} style={{width: 160, marginBottom: 0}}>
                      <EditorInputNumber
                        min={0}
                        value={activeConnection.nominalCurrent}
                        onChange={(nominalCurrent) => updateActiveConnection((item) => (
                          item.kind === 'fuse' ? {...item, nominalCurrent: nominalCurrent ?? undefined} : item
                        ))}
                        suffix="A"
                        style={{width: '100%'}}
                      />
                    </Form.Item>
                  ) : (
                    <Form.Item label={t('componentEditor.fields.nominalCurrentField')} style={{width: 200, marginBottom: 0}}>
                      <EditorSelect
                        value={activeConnection.nominalCurrentField}
                        options={fieldOptions}
                        onChange={(nominalCurrentField) => updateActiveConnection((item) => (
                          item.kind === 'fuse' ? {...item, nominalCurrentField} : item
                        ))}
                      />
                    </Form.Item>
                  )}
                </div>
              </>
            )}
          </Flex>
        </Card>
    </Flex>
  );
};

type SimulationEditorProps = {
  simulation: ComponentPackage['component']['simulation'] | undefined;
  handles: ComponentHandleDefinition[];
  fields: ComponentFieldDefinition[];
  selectedElementIndex: number | undefined;
  onSelectedElementIndexChange: (index: number | undefined) => void;
  selectedPortIndex: number | undefined;
  onSelectedPortIndexChange: (index: number | undefined) => void;
  openSchemaEditors?: number;
  onChange: (simulation: ComponentPackage['component']['simulation'] | undefined) => void;
  runtime?: ComponentRuntimeDefinition;
  onRuntimeChange?: (runtime: ComponentRuntimeDefinition | undefined) => void;
};

const defaultParameterValue = (parameter: string): SimulationParameterRef => (
  parameter.toLowerCase().includes('resistance') ? 0.001 : 0
);

const createSimulationElement = (
  type: ComponentSimulationElementType,
  index: number,
  handles: ComponentHandleDefinition[],
): ComponentSimulationElementUse => {
  const definition = SIMULATION_ELEMENT_DEFINITIONS[type];
  const terminals = Object.fromEntries(
    definition.terminals.map((terminal, terminalIndex) => [terminal, handles[terminalIndex]?.id ?? handles[0]?.id ?? '']),
  );
  const parameters = Object.fromEntries(
    definition.parameters.map((parameter) => [parameter, defaultParameterValue(parameter)]),
  );
  return {
    id: `${type}_${index + 1}`,
    type,
    terminals,
    ...(definition.parameters.length > 0 ? {parameters} : {}),
  } as ComponentSimulationElementUse;
};

const SimulationEditor = ({
  simulation,
  handles,
  fields,
  selectedElementIndex,
  onSelectedElementIndexChange,
  selectedPortIndex,
  onSelectedPortIndexChange,
  openSchemaEditors,
  onChange,
  runtime,
  onRuntimeChange,
}: SimulationEditorProps) => {
  const {t} = useTranslation(['main']);
  const [showSchemaEditors, setShowSchemaEditors] = useState(false);

  useEffect(() => {
    if (openSchemaEditors) setShowSchemaEditors(true);
  }, [openSchemaEditors]);
  const elements = simulation?.elements ?? [];
  const ports = useMemo(() => simulation?.ports ?? [], [simulation?.ports]);
  const handleSelectOptions = useMemo(() => {
    const baseOptions = handleOptions(handles);
    if (ports.length === 0) return baseOptions;
    const portTerminalOptions = ports.flatMap((port) => [
      {value: port.positiveTerminal, label: `USB terminal ${port.positiveTerminal} (${port.id})`},
      {value: port.negativeTerminal, label: `USB terminal ${port.negativeTerminal} (${port.id})`},
    ]);
    return [...baseOptions, ...portTerminalOptions];
  }, [handles, ports]);
  const activeIndex = selectedElementIndex !== undefined && selectedElementIndex >= 0 && selectedElementIndex < elements.length
    ? selectedElementIndex
    : elements.length > 0 ? 0 : -1;
  const activeElement = activeIndex >= 0 ? elements[activeIndex] : undefined;

  useEffect(() => {
    if (elements.length === 0) {
      if (selectedElementIndex !== undefined) onSelectedElementIndexChange(undefined);
      return;
    }
    if (selectedElementIndex === undefined || selectedElementIndex < 0 || selectedElementIndex >= elements.length) {
      onSelectedElementIndexChange(0);
    }
  }, [elements.length, onSelectedElementIndexChange, selectedElementIndex]);

  useEffect(() => {
    if (ports.length === 0) {
      if (selectedPortIndex !== undefined) onSelectedPortIndexChange(undefined);
      return;
    }
    if (selectedPortIndex === undefined || selectedPortIndex < 0 || selectedPortIndex >= ports.length) {
      onSelectedPortIndexChange(0);
    }
  }, [ports.length, onSelectedPortIndexChange, selectedPortIndex]);

  const setElements = (nextElements: ComponentSimulationElementUse[]) => {
    if (nextElements.length === 0 && ports.length === 0) {
      onChange(undefined);
    } else {
      onChange({...(simulation ?? {version: 1}), elements: nextElements});
    }
  };

  const setPorts = (nextPorts: ComponentSimulationPort[]) => {
    if (nextPorts.length === 0 && elements.length === 0) {
      onChange(undefined);
    } else {
      onChange({...(simulation ?? {version: 1}), ports: nextPorts});
    }
  };

  const updateActiveElement = (updater: (element: ComponentSimulationElementUse) => ComponentSimulationElementUse) => {
    if (activeIndex < 0) return;
    setElements(updateArrayItem(elements, activeIndex, updater));
  };

  const deleteActiveElement = () => {
    if (activeIndex < 0) return;
    const nextElements = removeArrayItem(elements, activeIndex);
    setElements(nextElements);
    onSelectedElementIndexChange(nextElements.length > 0 ? Math.min(activeIndex, nextElements.length - 1) : undefined);
  };

  const elementOptionsWithIndex = elements.map((element, index) => ({
    value: index,
    label: `${index + 1}. ${element.id || t('componentEditor.labels.unnamed')}`,
  }));

  const updateActivePort = (updater: (port: ComponentSimulationPort) => ComponentSimulationPort) => {
    if (selectedPortIndex === undefined || selectedPortIndex < 0 || selectedPortIndex >= ports.length) return;
    setPorts(updateArrayItem(ports, selectedPortIndex, updater));
  };

  const deleteActivePort = () => {
    if (selectedPortIndex === undefined) return;
    const nextPorts = removeArrayItem(ports, selectedPortIndex);
    setPorts(nextPorts);
    onSelectedPortIndexChange(nextPorts.length > 0 ? Math.min(selectedPortIndex, nextPorts.length - 1) : undefined);
  };

  const portOptionsWithIndex = ports.map((port, index) => ({
    value: index,
    label: `${index + 1}. ${port.id || t('componentEditor.labels.unnamed')}`,
  }));

  const activePort = selectedPortIndex !== undefined && selectedPortIndex >= 0 && selectedPortIndex < ports.length
    ? ports[selectedPortIndex]
    : undefined;

  return (
    <Flex vertical gap={8}>
      <Flex gap={8} wrap="wrap" align="center">
        {elements.length > 0 ? (
          <EditorSelect
            showSearch
            optionFilterProp="label"
            value={activeIndex}
            options={elementOptionsWithIndex}
            style={{minWidth: 260, flex: '1 1 260px'}}
            onChange={onSelectedElementIndexChange}
          />
        ) : (
          <Typography.Text type="secondary" style={{flex: 1}}>
            {t('componentEditor.messages.noSimulationElements')}
          </Typography.Text>
        )}
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newElement = createSimulationElement('resistor', elements.length, handles);
            setElements(elements.concat(newElement));
            onSelectedElementIndexChange(elements.length);
          }}
        >
          {t('componentEditor.actions.addSimulationElement')}
        </Button>
        {elements.length > 0 && (
          <Button icon={<DeleteOutlined />} onClick={deleteActiveElement}>
            {t('componentEditor.actions.deleteSimulationElement')}
          </Button>
        )}
      </Flex>
      {activeElement && (() => {
        const definition = SIMULATION_ELEMENT_DEFINITIONS[activeElement.type];
        const parameters = activeElement.parameters ?? {};

        return (
          <Card
            key={`sim-element-${activeIndex}`}
            size="small"
            title={activeElement.id || t('componentEditor.labels.unnamed')}
            data-validation-path={`component.simulation.elements[${activeIndex}]`}
            data-validation-entity="simulation-element"
            data-validation-index={activeIndex}
          >
          <Form layout="vertical">
            <Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
              {t('componentEditor.labels.handleIdentity')}
            </Typography.Text>
            <Flex gap={8} wrap="wrap">
                <Form.Item label={t('componentEditor.fields.elementId')} style={{flex: '1 1 180px'}}>
                  <Input
                    value={activeElement.id}
                    onChange={(event) => updateActiveElement((item) => ({
                      ...item,
                      id: event.target.value,
                    }))}
                  />
                </Form.Item>
                <Form.Item label={t('componentEditor.fields.elementType')} style={{width: 220}}>
                  <EditorSelect
                    value={activeElement.type}
                    options={SIMULATION_ELEMENT_TYPES.map((value) => ({value, label: t(`componentEditor.simulationElementTypes.${value}`)}))}
                    onChange={(type) => updateActiveElement((item) => ({
                      ...createSimulationElement(type, activeIndex, handles),
                      id: item.id,
                    }))}
                  />
                </Form.Item>
              </Flex>
              <Typography.Text strong>{t('componentEditor.labels.terminals')}</Typography.Text>
              <Flex gap={8} wrap="wrap" style={{marginTop: 8}}>
                {definition.terminals.map((terminal) => (
                  <Form.Item key={terminal} label={t(`componentEditor.simulationTerminals.${terminal}`, terminal)} style={{width: 200}}>
                    <EditorSelect
                      allowClear
                      value={(activeElement.terminals as Record<string, string>)[terminal] || undefined}
                      options={handleSelectOptions}
                      onChange={(handleId) => updateActiveElement((item) => ({
                        ...item,
                        terminals: {...item.terminals, [terminal]: handleId ?? ''},
                      } as ComponentSimulationElementUse))}
                    />
                  </Form.Item>
                ))}
              </Flex>
              {definition.parameters.length > 0 && (
                <>
                  <Typography.Text strong>{t('componentEditor.labels.parameters')}</Typography.Text>
                  <Flex vertical gap={8} style={{marginTop: 8}}>
                    {definition.parameters.map((parameter) => (
                      <Flex key={parameter} gap={8} align="center" wrap="wrap">
                        <Typography.Text style={{width: 220}}>{t(`componentEditor.simulationParameters.${parameter}`, parameter)}</Typography.Text>
                        <ParameterRefEditor
                          value={(parameters as Record<string, SimulationParameterRef>)[parameter] ?? defaultParameterValue(parameter)}
                          fields={fields}
                          onChange={(value) => updateActiveElement((item) => ({
                            ...item,
                            parameters: {...(item.parameters ?? {}), [parameter]: value},
                          } as ComponentSimulationElementUse))}
                        />
                      </Flex>
                    ))}
                  </Flex>
                </>
              )}
            </Form>
          </Card>
        );
      })()}
      <Divider style={{margin: '4px 0'}} />
      <Typography.Text strong>{t('componentEditor.labels.simulationPorts')}</Typography.Text>
      <Flex gap={8} wrap="wrap" align="center">
        {ports.length > 0 ? (
          <EditorSelect
            showSearch
            optionFilterProp="label"
            value={selectedPortIndex}
            options={portOptionsWithIndex}
            style={{minWidth: 260, flex: '1 1 260px'}}
            onChange={onSelectedPortIndexChange}
          />
        ) : (
          <Typography.Text type="secondary" style={{flex: 1}}>
            {t('componentEditor.messages.noSimulationPorts')}
          </Typography.Text>
        )}
        <Button
          icon={<PlusOutlined />}
          onClick={() => {
            const newPort: ComponentSimulationPort = {
              id: `port_${ports.length + 1}`,
              type: 'usbPowerPair',
              handle: handles[0]?.id ?? '',
              positiveTerminal: '',
              negativeTerminal: '',
            };
            setPorts([...ports, newPort]);
            onSelectedPortIndexChange(ports.length);
          }}
        >
          {t('componentEditor.actions.addSimulationPort')}
        </Button>
        {ports.length > 0 && (
          <Button icon={<DeleteOutlined />} onClick={deleteActivePort}>
            {t('componentEditor.actions.deleteSimulationPort')}
          </Button>
        )}
      </Flex>
      {activePort && (
        <Card
          key={`sim-port-${selectedPortIndex}`}
          size="small"
          title={`${t('componentEditor.labels.simulationPorts')}: ${activePort.id || t('componentEditor.labels.unnamed')}`}
          data-validation-path={`component.simulation.ports[${selectedPortIndex}]`}
          data-validation-entity="simulation-port"
          data-validation-index={selectedPortIndex}
        >
          <Form layout="vertical">
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.portId')} style={{flex: '1 1 180px'}}>
                <Input
                  value={activePort.id}
                  onChange={(event) => updateActivePort((item) => ({...item, id: event.target.value}))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.portType')} style={{width: 200}}>
                <EditorSelect
                  value={activePort.type}
                  options={[{value: 'usbPowerPair', label: t('componentEditor.portTypes.usbPowerPair')}]}
                  onChange={(type) => updateActivePort((item) => ({...item, type} as ComponentSimulationPort))}
                />
              </Form.Item>
            </Flex>
            <Flex gap={8} wrap="wrap">
              <Form.Item label={t('componentEditor.fields.portHandleId')} style={{width: 200}}>
                <EditorSelect
                  value={activePort.handle}
                  options={handleOptions(handles)}
                  onChange={(handle) => updateActivePort((item) => ({...item, handle}))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.portPositiveTerminal')} style={{flex: '1 1 180px'}}>
                <Input
                  value={activePort.positiveTerminal}
                  onChange={(event) => updateActivePort((item) => ({...item, positiveTerminal: event.target.value}))}
                />
              </Form.Item>
              <Form.Item label={t('componentEditor.fields.portNegativeTerminal')} style={{flex: '1 1 180px'}}>
                <Input
                  value={activePort.negativeTerminal}
                  onChange={(event) => updateActivePort((item) => ({...item, negativeTerminal: event.target.value}))}
                />
              </Form.Item>
            </Flex>
          </Form>
        </Card>
      )}

      {/* Simulation Options from runtime */}
      {runtime && onRuntimeChange && (
        <>
          <Divider style={{margin: '4px 0'}} />
          <Typography.Text strong>{t('componentEditor.labels.simulationOptions')}</Typography.Text>

          {/* Digital LED Simulation Options */}
          <Typography.Text strong style={{display: 'block', marginTop: 16, marginBottom: 8}}>
            {t('componentEditor.labels.ledSimulationOptions')}
          </Typography.Text>
          {runtime.ledSimulationOptions ? (
            <div>
              {Object.entries(runtime.ledSimulationOptions).map(([key, selection]) => (
                <Flex key={key} gap={8} align="center" style={{marginBottom: 4}}>
                  <Typography.Text style={{minWidth: 120}}>{key}</Typography.Text>
                  <EditorSelect
                    size="small"
                    value={(runtime.ledSimulationOptionValues as Record<string, string> | undefined)?.[key] ?? selection.recommended}
                    options={selection.options.map((opt) => ({value: opt, label: opt}))}
                    onChange={(v) => onRuntimeChange({
                      ...runtime,
                      ledSimulationOptionValues: mergeLedSimulationOptionValues(runtime, key, v),
                    })}
                    style={{flex: 1}}
                  />
                </Flex>
              ))}
            </div>
          ) : (
            <Typography.Text type="secondary">{t('componentEditor.messages.noLedSimulationOptions')}</Typography.Text>
          )}

          {/* Analog LED Simulation Options */}
          <Typography.Text strong style={{display: 'block', marginTop: 16, marginBottom: 8}}>
            {t('componentEditor.labels.analogLedSimulationOptions')}
          </Typography.Text>
          {runtime.analogLedSimulationInputs ? (
            <div>
              {Object.entries(runtime.analogLedSimulationInputs).map(([key, input]) => {
                const currentValue = runtime.analogLedSimulationValues?.[key];

                if(input.kind === 'currentCurve') {
                  return (
                    <Flex key={key} gap={8} align="center" style={{marginBottom: 4}}>
                      <Typography.Text style={{minWidth: 140}}>{key}</Typography.Text>
                      <EditorSelect
                        size="small"
                        value={String(currentValue ?? input.recommended ?? '')}
                        options={input.options.map((opt) => ({value: opt, label: opt}))}
                        onChange={(v) => onRuntimeChange({
                          ...runtime,
                          analogLedSimulationValues: mergeAnalogLedSimulationValues(runtime, key, v),
                        })}
                        style={{flex: 1}}
                      />
                    </Flex>
                  );
                }

                if(input.kind === 'resistanceOhm') {
                  return (
                    <Flex key={key} gap={8} align="center" style={{marginBottom: 4}}>
                      <Typography.Text style={{minWidth: 140}}>{key}</Typography.Text>
                      <EditorInputNumber
                        size="small"
                        value={typeof currentValue === 'number' ? currentValue : input.range.recommendedValueOhm}
                        min={input.range.minValueOhm}
                        max={input.range.maxValueOhm}
                        onChange={(v) => v !== null && onRuntimeChange({
                          ...runtime,
                          analogLedSimulationValues: mergeAnalogLedSimulationValues(runtime, key, Number(v)),
                        })}
                        style={{flex: 1}}
                      />
                      <Typography.Text type="secondary" style={{fontSize: 11}}>
                        {input.range.minValueOhm}-{input.range.maxValueOhm} Ohm
                      </Typography.Text>
                    </Flex>
                  );
                }

                if(input.kind === 'resistanceOhmPerMeter') {
                  return (
                    <Flex key={key} gap={8} align="center" style={{marginBottom: 4}}>
                      <Typography.Text style={{minWidth: 140}}>{key}</Typography.Text>
                      <EditorInputNumber
                        size="small"
                        value={typeof currentValue === 'number' ? currentValue : input.range.recommendedValueOhmPerMeter}
                        min={input.range.minValueOhmPerMeter}
                        max={input.range.maxValueOhmPerMeter}
                        step={0.01}
                        onChange={(v) => v !== null && onRuntimeChange({
                          ...runtime,
                          analogLedSimulationValues: mergeAnalogLedSimulationValues(runtime, key, Number(v)),
                        })}
                        style={{flex: 1}}
                      />
                      <Typography.Text type="secondary" style={{fontSize: 11}}>
                        {input.range.minValueOhmPerMeter}-{input.range.maxValueOhmPerMeter} Ohm/m
                      </Typography.Text>
                    </Flex>
                  );
                }

                if(input.kind === 'integer') {
                  return (
                    <Flex key={key} gap={8} align="center" style={{marginBottom: 4}}>
                      <Typography.Text style={{minWidth: 140}}>{key}</Typography.Text>
                      <EditorInputNumber
                        size="small"
                        value={typeof currentValue === 'number' ? currentValue : input.recommended}
                        min={input.min}
                        max={input.max}
                        step={1}
                        onChange={(v) => v !== null && onRuntimeChange({
                          ...runtime,
                          analogLedSimulationValues: mergeAnalogLedSimulationValues(runtime, key, Math.round(Number(v))),
                        })}
                        style={{flex: 1}}
                      />
                      <Typography.Text type="secondary" style={{fontSize: 11}}>
                        {input.min}-{input.max}
                      </Typography.Text>
                    </Flex>
                  );
                }

                return null;
              })}
            </div>
          ) : (
            <Typography.Text type="secondary">{t('componentEditor.messages.noAnalogLedSimulationOptions')}</Typography.Text>
          )}

          {/* Schema editors toggle */}
          {onRuntimeChange && (
            <>
              <Divider style={{margin: '12px 0'}} />
              <Button
                size="small"
                type="link"
                onClick={() => setShowSchemaEditors(!showSchemaEditors)}
                style={{padding: 0, marginBottom: 8}}
              >
                {t('componentEditor.messages.editSchemas')}
              </Button>

              {showSchemaEditors && (
                <>
                  {/* LED Simulation Options Schema Editor */}
                  <Typography.Text strong style={{display: 'block', marginBottom: 4}}>
                    {t('componentEditor.labels.ledSimulationOptions')}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{display: 'block', marginBottom: 8, fontSize: 12}}>
                    {t('componentEditor.messages.ledSimSchemaHint')}
                  </Typography.Text>
                  {runtime.ledSimulationOptions ? (
                    <Flex vertical gap={8}>
                      {Object.entries(runtime.ledSimulationOptions).map(([key, selection]) => (
                        <Card key={key} size="small" title={key}>
                          <Flex vertical gap={4}>
                            <EditorSelect
                              size="small"
                              mode="multiple"
                              allowClear
                              value={selection.options}
                              options={Object.keys(
                                key === 'currentCurve' ? LED_STRIP_CURRENT_CURVE_OPTIONS : LED_STRIP_RESISTANCE_OPTIONS
                              ).map((o) => ({value: o, label: o}))}
                              onChange={(options) => onRuntimeChange({
                                ...runtime,
                                ledSimulationOptions: {
                                  ...runtime.ledSimulationOptions!,
                                  [key]: { ...selection, options },
                                },
                              })}
                            />
                            <Flex gap={8} align="center">
                              <Typography.Text style={{fontSize: 11}}>Recommended:</Typography.Text>
                              <EditorSelect
                                size="small"
                                allowClear
                                value={selection.recommended}
                                options={Object.keys(
                                  key === 'currentCurve' ? LED_STRIP_CURRENT_CURVE_OPTIONS : LED_STRIP_RESISTANCE_OPTIONS
                                ).map((o) => ({value: o, label: o}))}
                                onChange={(recommended) => onRuntimeChange({
                                  ...runtime,
                                  ledSimulationOptions: {
                                    ...runtime.ledSimulationOptions!,
                                    [key]: { ...selection, recommended: recommended || undefined },
                                  },
                                })}
                                style={{flex: 1}}
                              />
                            </Flex>
                          </Flex>
                        </Card>
                      ))}
                    </Flex>
                  ) : (
                    <Button
                      size="small"
                      onClick={() => onRuntimeChange({
                        ...runtime,
                        ledSimulationOptions: {
                          supplyResistance: { options: [], recommended: undefined },
                          gndResistance: { options: [], recommended: undefined },
                          currentCurve: { options: [], recommended: undefined },
                        },
                      })}
                    >
                      {t('componentEditor.actions.addHandle')}
                    </Button>
                  )}

                  {/* Analog LED Simulation Inputs Schema Editor */}
                  <Typography.Text strong style={{display: 'block', marginTop: 16, marginBottom: 4}}>
                    {t('componentEditor.labels.analogLedSimulationOptions')}
                  </Typography.Text>
                  <Typography.Text type="secondary" style={{display: 'block', marginBottom: 8, fontSize: 12}}>
                    {t('componentEditor.messages.analogSimSchemaHint')}
                  </Typography.Text>
                  {runtime.analogLedSimulationInputs ? (
                    <Flex vertical gap={8}>
                      {Object.entries(runtime.analogLedSimulationInputs).map(([key, input]) => (
                        <Card
                          key={key}
                          size="small"
                          title={
                            <Flex gap={8} align="center">
                              <Input
                                size="small"
                                value={key}
                                style={{width: 160}}
                                onChange={(e) => {
                                  const newKey = e.target.value;
                                  if (!newKey || newKey === key) return;
                                  const entries = Object.entries(runtime.analogLedSimulationInputs!);
                                  const newEntries = entries.map(([k, v]) => [k === key ? newKey : k, v] as const);
                                  const newInputs = Object.fromEntries(newEntries);
                                  const valEntries = Object.entries(runtime.analogLedSimulationValues ?? {});
                                  const newVals = Object.fromEntries(valEntries.map(([k, v]) => [k === key ? newKey : k, v]));
                                  onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: newInputs,
                                    analogLedSimulationValues: newVals as Record<string, number | string>,
                                  });
                                }}
                              />
                              <EditorSelect
                                size="small"
                                value={input.kind}
                                options={[
                                  {value: 'resistanceOhm', label: 'resistanceOhm'},
                                  {value: 'resistanceOhmPerMeter', label: 'resistanceOhmPerMeter'},
                                  {value: 'currentCurve', label: 'currentCurve'},
                                  {value: 'integer', label: 'integer'},
                                ]}
                                onChange={(kind) => {
                                  const defaultInput = kind === 'currentCurve'
                                    ? { kind: 'currentCurve' as const, options: [], recommended: undefined }
                                    : kind === 'integer'
                                    ? { kind: 'integer' as const, min: 0, max: 100, recommended: 0 }
                                    : kind === 'resistanceOhmPerMeter'
                                    ? { kind: 'resistanceOhmPerMeter' as const, range: { minValueOhmPerMeter: 0, maxValueOhmPerMeter: 10000, recommendedValueOhmPerMeter: 100 } }
                                    : { kind: 'resistanceOhm' as const, range: { minValueOhm: 0, maxValueOhm: 100000, recommendedValueOhm: 100 } };
                                  onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {
                                      ...runtime.analogLedSimulationInputs!,
                                      [key]: defaultInput,
                                    },
                                  });
                                }}
                                style={{width: 180}}
                              />
                              <Button
                                size="small"
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => {
                                  const {[key]: _, ...rest} = runtime.analogLedSimulationInputs!;
                                  const {[key]: _v, ...restVals} = (runtime.analogLedSimulationValues ?? {}) as Record<string, number | string>;
                                  onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: Object.keys(rest).length > 0 ? rest : undefined,
                                    analogLedSimulationValues: Object.keys(restVals).length > 0 ? restVals : undefined,
                                  });
                                }}
                              />
                            </Flex>
                          }
                        >
                          <Flex vertical gap={4}>
                            {input.kind === 'currentCurve' && (
                              <>
                                <EditorSelect
                                  size="small"
                                  mode="multiple"
                                  allowClear
                                  value={input.options}
                                  options={Object.keys(ANALOG_LED_CURRENT_CURVE_OPTIONS).map((o) => ({value: o, label: o}))}
                                  onChange={(options) => onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {
                                      ...runtime.analogLedSimulationInputs!,
                                      [key]: { ...input, options },
                                    },
                                  })}
                                />
                                <Flex gap={8} align="center">
                                  <Typography.Text style={{fontSize: 11}}>Recommended:</Typography.Text>
                                  <EditorSelect
                                    size="small"
                                    allowClear
                                    value={input.recommended}
                                    options={Object.keys(ANALOG_LED_CURRENT_CURVE_OPTIONS).map((o) => ({value: o, label: o}))}
                                    onChange={(recommended) => onRuntimeChange({
                                      ...runtime,
                                      analogLedSimulationInputs: {
                                        ...runtime.analogLedSimulationInputs!,
                                        [key]: { ...input, recommended: recommended || undefined },
                                      },
                                    })}
                                    style={{flex: 1}}
                                  />
                                </Flex>
                              </>
                            )}
                            {input.kind === 'resistanceOhm' && (
                              <Flex gap={8} wrap="wrap">
                                <Form.Item label="Min (Ohm)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.minValueOhm} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, minValueOhm: Number(v)}}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Max (Ohm)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.maxValueOhm} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, maxValueOhm: Number(v)}}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Recommended (Ohm)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.recommendedValueOhm} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, recommendedValueOhm: Number(v)}}},
                                  })} />
                                </Form.Item>
                              </Flex>
                            )}
                            {input.kind === 'resistanceOhmPerMeter' && (
                              <Flex gap={8} wrap="wrap">
                                <Form.Item label="Min (Ohm/m)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.minValueOhmPerMeter} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, minValueOhmPerMeter: Number(v)}}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Max (Ohm/m)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.maxValueOhmPerMeter} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, maxValueOhmPerMeter: Number(v)}}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Recommended (Ohm/m)" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.range.recommendedValueOhmPerMeter} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, range: {...input.range, recommendedValueOhmPerMeter: Number(v)}}},
                                  })} />
                                </Form.Item>
                              </Flex>
                            )}
                            {input.kind === 'integer' && (
                              <Flex gap={8} wrap="wrap">
                                <Form.Item label="Min" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.min} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, min: Number(v)}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Max" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.max} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, max: Number(v)}},
                                  })} />
                                </Form.Item>
                                <Form.Item label="Recommended" style={{marginBottom: 0}}>
                                  <EditorInputNumber size="small" value={input.recommended} onChange={(v) => v !== null && onRuntimeChange({
                                    ...runtime,
                                    analogLedSimulationInputs: {...runtime.analogLedSimulationInputs!, [key]: {...input, recommended: Number(v)}},
                                  })} />
                                </Form.Item>
                              </Flex>
                            )}
                          </Flex>
                        </Card>
                      ))}
                      <Button
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={() => {
                          const newKey = `input_${Object.keys(runtime.analogLedSimulationInputs!).length + 1}`;
                          onRuntimeChange({
                            ...runtime,
                            analogLedSimulationInputs: {
                              ...runtime.analogLedSimulationInputs!,
                              [newKey]: { kind: 'resistanceOhm', range: { minValueOhm: 0, maxValueOhm: 100000, recommendedValueOhm: 100 } },
                            },
                          });
                        }}
                        style={{alignSelf: 'flex-start'}}
                      >
                        {t('componentEditor.actions.addHandle')}
                      </Button>
                    </Flex>
                  ) : (
                    <Button
                      size="small"
                      onClick={() => onRuntimeChange({
                        ...runtime,
                        analogLedSimulationInputs: {},
                      })}
                    >
                      {t('componentEditor.actions.addHandle')}
                    </Button>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </Flex>
  );
};

const readEditorModeFromStorage = (): EditorMode => {
  if (!ENABLE_EDITOR_MODE_SWITCH) return DEFAULT_EDITOR_MODE;
  try {
    const stored = window.localStorage.getItem(EDITOR_MODE_STORAGE_KEY);
    if (stored === 'simple' || stored === 'advanced' || stored === 'full') return stored;
  } catch { /* ignore */ }
  return DEFAULT_EDITOR_MODE;
};

const ComponentEditorContent = () => {
  const {t} = useTranslation(['main']);
  const {token} = theme.useToken();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modal, modalContextHolder] = Modal.useModal();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewFlowRef = useRef<PreviewFlowControls | null>(null);
  const lastSnapshotTimeRef = useRef(0);

  const [editorMode, setEditorMode] = useState<EditorMode>(readEditorModeFromStorage);

  const handleEditorModeChange = useCallback((value: string | number) => {
    const mode = value as EditorMode;
    setEditorMode(mode);
    try {
      window.localStorage.setItem(EDITOR_MODE_STORAGE_KEY, mode);
    } catch { /* ignore */ }
  }, []);

  const [componentPackage, setComponentPackage] = useState<ComponentPackage>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode') || 'new';

    switch (mode) {
      case 'editLocalTemplate': {
        const localPackageId = urlParams.get('localPackageId');
        if (localPackageId) {
          const loaded = loadLocalPackage(localPackageId);
          if (loaded) return loaded;
        }
        return createEmptyPackage();
      }
      case 'copyCoreAsLocal': {
        const coreComponentId = urlParams.get('coreComponentId');
        if (coreComponentId) {
          const def = getAllComponentDefinitions().find(
            (d) => d.componentId === coreComponentId && d.source.type === 'core'
          );
          if (def) return clonePackageForLocalEdit(def.package);
        }
        return createEmptyPackage();
      }
      case 'new':
      default:
        return createEmptyPackage();
    }
  });
  const [drafts, setDrafts] = useState<DraftEntry[]>(readDrafts);
  const [localPkgList, setLocalPkgList] = useState(() => listLocalPackages());
  const [activeEditorTab, setActiveEditorTab] = useState('basics');
  const [previewFitNonce, setPreviewFitNonce] = useState(0);
  const [coreKey, setCoreKey] = useState(0);
  const [draftKey, setDraftKey] = useState(0);
  const [localKey, setLocalKey] = useState(0);
  const [autosaveFingerprint, setAutosaveFingerprint] = useState<string>(
    () => buildComponentFingerprint(componentPackage),
  );
  const [manualSaveFingerprint, setManualSaveFingerprint] = useState<string>(
    () => buildComponentFingerprint(componentPackage),
  );

  // Autosave: refs for latest values (used by event handlers)
  const componentPackageRef = useRef(componentPackage);
  const autosaveFingerprintRef = useRef(autosaveFingerprint);

  const undoRedo = useUndoRedoController<{componentPackage: ComponentPackage}>({
    getSnapshot: useCallback(() => ({componentPackage: structuredClone(componentPackage)}), [componentPackage]),
    // Copies, so only the content tells whether something changed.
    isSameSnapshot: useCallback((a: {componentPackage: ComponentPackage}, b: {componentPackage: ComponentPackage}) => (
      JSON.stringify(a) === JSON.stringify(b)
    ), []),
    restoreSnapshot: useCallback((snapshot: {componentPackage: ComponentPackage}) => {
      const next = snapshot.componentPackage.component;

      setSelectedHandleId((prev) => {
        if (prev && next.handles.some((h) => h.id === prev)) return prev;
        return next.handles[0]?.id;
      });

      setSelectedFieldIndex((prev) => {
        if (prev !== undefined && prev < (next.fields?.length ?? 0)) return prev;
        const prevField = prev !== undefined ? componentPackageRef.current.component.fields?.[prev] : undefined;
        if (prevField) {
          const newIndex = next.fields?.findIndex((f) => f.id === prevField.id) ?? -1;
          if (newIndex >= 0) return newIndex;
        }
        return (next.fields?.length ?? 0) > 0 ? 0 : undefined;
      });

      setSelectedConnectionIndex((prev) => {
        if (prev !== undefined && prev < (next.internalConnections?.length ?? 0)) return prev;
        return (next.internalConnections?.length ?? 0) > 0 ? 0 : undefined;
      });

      setSelectedSimulationElementIndex((prev) => {
        if (prev !== undefined && prev < (next.simulation?.elements?.length ?? 0)) return prev;
        return (next.simulation?.elements?.length ?? 0) > 0 ? 0 : undefined;
      });

      setSelectedSimulationPortIndex((prev) => {
        if (prev !== undefined && prev < (next.simulation?.ports?.length ?? 0)) return prev;
        return (next.simulation?.ports?.length ?? 0) > 0 ? 0 : undefined;
      });

      setComponentPackage(snapshot.componentPackage);
      setPreviewFitNonce((value) => value + 1);
    }, []),
    maxHistory: 100,
  });

  const updateEditorUrl = (mode: 'new' | 'editLocalTemplate' | 'copyCoreAsLocal', params?: Record<string, string>) => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    url.searchParams.delete('localPackageId');
    url.searchParams.delete('coreComponentId');
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
      }
    }
    window.history.replaceState(null, '', url.toString());
  };
  const [selectedHandleId, setSelectedHandleId] = useState<string | undefined>(
    () => componentPackage.component.handles[0]?.id,
  );
  const [selectedFieldIndex, setSelectedFieldIndex] = useState<number | undefined>(
    () => ((componentPackage.component.fields?.length ?? 0) > 0 ? 0 : undefined),
  );
  const [selectedConnectionIndex, setSelectedConnectionIndex] = useState<number | undefined>(
    () => ((componentPackage.component.internalConnections?.length ?? 0) > 0 ? 0 : undefined),
  );
  const [selectedSimulationElementIndex, setSelectedSimulationElementIndex] = useState<number | undefined>(
    () => ((componentPackage.component.simulation?.elements?.length ?? 0) > 0 ? 0 : undefined),
  );
  const [selectedSimulationPortIndex, setSelectedSimulationPortIndex] = useState<number | undefined>(
    () => ((componentPackage.component.simulation?.ports?.length ?? 0) > 0 ? 0 : undefined),
  );
  const globalJsonTextAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const validationHighlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [openSimulationSchemaEditors, setOpenSimulationSchemaEditors] = useState(0);

  useEffect(() => {
    if (!isEditorTabVisible(activeEditorTab, editorMode)) {
      setActiveEditorTab('basics');
    }
  }, [editorMode, activeEditorTab]);

  const coreDefinitions = useMemo(() => getAllComponentDefinitions(), []);
  const validation = useMemo(() => validateComponentPackage(componentPackage), [componentPackage]);

  const previewTemplate = useMemo(() => {
    if (!validation.valid) return undefined;
    try {
      return createReactFlowTemplate(normalizeComponentPackage(componentPackage));
    } catch {
      return undefined;
    }
  }, [componentPackage, validation.valid]);

  const handlesJson = useJsonSection<ComponentHandleDefinition[]>(
    componentPackage.component.handles,
    (handles) => {
      undoRedo.takeSnapshot('edit handles JSON');
      setComponentPackage((current) => ({
        ...current,
        component: {...current.component, handles},
      }));
    },
    t('componentEditor.messages.invalidJson'),
  );

  const fieldsJson = useJsonSection<ComponentFieldDefinition[]>(
    componentPackage.component.fields ?? [],
    (fields) => {
      undoRedo.takeSnapshot('edit fields JSON');
      setComponentPackage((current) => ({
        ...current,
        component: {...current.component, fields: fields.length > 0 ? fields : undefined},
      }));
    },
    t('componentEditor.messages.invalidJson'),
  );

  const connectionsJson = useJsonSection<ComponentInternalConnectionDefinition[]>(
    componentPackage.component.internalConnections ?? [],
    (internalConnections) => {
      undoRedo.takeSnapshot('edit connections JSON');
      setComponentPackage((current) => ({
        ...current,
        component: {
          ...current.component,
          internalConnections: internalConnections.length > 0 ? internalConnections : undefined,
        },
      }));
    },
    t('componentEditor.messages.invalidJson'),
  );

  const simulationJson = useJsonSection<ComponentPackage['component']['simulation'] | null>(
    componentPackage.component.simulation ?? null,
    (simulation) => {
      undoRedo.takeSnapshot('edit simulation JSON');
      setComponentPackage((current) => ({
        ...current,
        component: {...current.component, simulation: simulation ?? undefined},
      }));
    },
    t('componentEditor.messages.invalidJson'),
  );

  const runtimeJson = useJsonSection<ComponentRuntimeDefinition | null>(
    componentPackage.component.runtime ?? null,
    (runtime) => {
      undoRedo.takeSnapshot('edit runtime JSON');
      setComponentPackage((current) => ({
        ...current,
        component: {...current.component, runtime: runtime ?? undefined},
      }));
    },
    t('componentEditor.messages.invalidJson'),
  );

  const globalJson = useJsonSection<ComponentPackage>(
    componentPackage,
    (pkg) => {
      undoRedo.takeSnapshot('edit global JSON');
      setComponentPackage(pkg);
    },
    t('componentEditor.messages.invalidJson'),
  );

  const resetJsonSections = useCallback((nextPackage: ComponentPackage) => {
    handlesJson.reset(nextPackage.component.handles);
    fieldsJson.reset(nextPackage.component.fields ?? []);
    connectionsJson.reset(nextPackage.component.internalConnections ?? []);
    simulationJson.reset(nextPackage.component.simulation ?? null);
    runtimeJson.reset(nextPackage.component.runtime ?? null);
    globalJson.reset(nextPackage);
  }, [handlesJson, fieldsJson, connectionsJson, simulationJson, runtimeJson, globalJson]);

  const replacePackage = useCallback((nextPackage: ComponentPackage) => {
    undoRedo.clearHistory();
    lastSnapshotTimeRef.current = 0;
    setComponentPackage(nextPackage);
    setSelectedHandleId(nextPackage.component.handles[0]?.id);
    setSelectedFieldIndex((nextPackage.component.fields?.length ?? 0) > 0 ? 0 : undefined);
    setSelectedConnectionIndex((nextPackage.component.internalConnections?.length ?? 0) > 0 ? 0 : undefined);
    setSelectedSimulationElementIndex((nextPackage.component.simulation?.elements?.length ?? 0) > 0 ? 0 : undefined);
    setSelectedSimulationPortIndex((nextPackage.component.simulation?.ports?.length ?? 0) > 0 ? 0 : undefined);
    setPreviewFitNonce((value) => value + 1);
    resetJsonSections(nextPackage);
    setAutosaveFingerprint(buildComponentFingerprint(nextPackage));
    setManualSaveFingerprint(buildComponentFingerprint(nextPackage));
  }, [undoRedo, resetJsonSections]);

  const hasUnsavedChanges = buildComponentFingerprint(componentPackage) !== manualSaveFingerprint;

  const confirmDiscardChanges = useCallback((action: () => void, onCancel?: () => void) => {
    if (!hasUnsavedChanges) {
      action();
      return;
    }
    modal.confirm({
      title: t('componentEditor.messages.unsavedChangesTitle'),
      content: t('componentEditor.messages.unsavedChangesConfirm'),
      okText: t('componentEditor.messages.discardChanges'),
      okButtonProps: { danger: true },
      cancelText: t('componentEditor.messages.keepEditing'),
      onOk: action,
      onCancel: onCancel,
    });
  }, [hasUnsavedChanges, modal, t]);

  const updateComponent = (updater: (component: ComponentDefinition) => ComponentDefinition) => {
    const now = Date.now();
    if (now - lastSnapshotTimeRef.current > 500) {
      undoRedo.takeSnapshot('edit component');
    }
    lastSnapshotTimeRef.current = now;
    setComponentPackage((current) => ({
      ...current,
      component: updater(current.component),
    }));
  };

  const saveDraft = () => {
    const componentId = componentPackage.component.id?.trim();
    if (!componentId) {
      messageApi.error(t('componentEditor.messages.saveLocalIdMissing'));
      return;
    }
    const allDefs = getAllComponentDefinitions();
    const coreExists = allDefs.some(
      (d) => d.source.type === 'core' && d.componentId === componentId,
    );
    if (coreExists) {
      messageApi.error(t('componentEditor.messages.saveLocalIdConflictCore'));
      return;
    }
    const currentPkgId = componentPackage.source.type === 'local' && 'packageId' in componentPackage.source
      ? componentPackage.source.packageId
      : undefined;
    const localExists = allDefs.some(
      (d) =>
        d.source.type === 'local' &&
        d.componentId === componentId &&
        (!currentPkgId || ('packageId' in d.source && d.source.packageId !== currentPkgId)),
    );
    if (localExists) {
      messageApi.error(t('componentEditor.messages.saveLocalIdConflictLocal'));
      return;
    }
    const entry: DraftEntry = {
      id: packageDraftId(componentPackage),
      updatedAt: new Date().toISOString(),
      componentPackage,
    };
    const nextDrafts = drafts.filter((draft) => draft.id !== entry.id).concat(entry);
    setDrafts(nextDrafts);
    writeDrafts(nextDrafts);
    clearComponentAutosave();
    setAutosaveFingerprint(buildComponentFingerprint(componentPackage));
    setManualSaveFingerprint(buildComponentFingerprint(componentPackage));
    messageApi.success(t('componentEditor.messages.savedLocal'));
  };

  const importFile = (file: File) => {
    file.text()
      .then((content) => {
        const parsed = safeJsonParse<ComponentPackage>(content);
        if (!parsed.ok) {
          messageApi.error(parsed.message);
          return;
        }
        replacePackage(parsed.value);
        messageApi.success(t('componentEditor.messages.imported'));
      })
      .catch(() => messageApi.error(t('componentEditor.messages.importFailed')));
  };

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        const assetId = `img-${Date.now()}`;
        const mimeType = file.type as ComponentAsset['mimeType'];
        const asset: ComponentAsset = {
          id: assetId,
          kind: 'image',
          mimeType,
          dataUrl,
          fileName: file.name,
        };
        undoRedo.takeSnapshot('upload image');
        setComponentPackage((current) => ({
          ...current,
          assets: [...(current.assets ?? []), asset],
          component: {
            ...current.component,
            geometry: {
              ...current.component.geometry,
              image: {
                assetId,
                width: current.component.geometry.image?.width ?? 120,
                height: current.component.geometry.image?.height ?? 80,
              },
            },
          },
        }));
      } catch {
        messageApi.error(t('componentEditor.messages.imageUploadFailed'));
      }
    };
    input.click();
  };

  const handleRemoveEmbeddedImage = () => {
    const currentAssetId = componentPackage.component.geometry.image?.assetId;
    if (!currentAssetId) return;
    undoRedo.takeSnapshot('remove image');
    setComponentPackage((current) => ({
      ...current,
      assets: (current.assets ?? []).filter((a) => a.id !== currentAssetId),
      component: {
        ...current.component,
        geometry: {
          ...current.component.geometry,
          image: {
            url: '',
            width: current.component.geometry.image?.width ?? 120,
            height: current.component.geometry.image?.height ?? 80,
          },
        },
      },
    }));
  };

  const handleAssetUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        const assetId = `asset-${Date.now()}`;
        const mimeType = file.type as ComponentAsset['mimeType'];
        const asset: ComponentAsset = {
          id: assetId,
          kind: 'image',
          mimeType,
          dataUrl,
          fileName: file.name,
        };
        undoRedo.takeSnapshot('upload asset');
        setComponentPackage((current) => ({
          ...current,
          assets: [...(current.assets ?? []), asset],
        }));
      } catch {
        messageApi.error(t('componentEditor.messages.imageUploadFailed'));
      }
    };
    input.click();
  };

  const handleDeleteAsset = (assetId: string) => {
    undoRedo.takeSnapshot('delete asset');
    setComponentPackage((current) => ({
      ...current,
      assets: (current.assets ?? []).filter((a) => a.id !== assetId),
      component: {
        ...current.component,
        geometry: {
          ...current.component.geometry,
          image: current.component.geometry.image?.assetId === assetId
            ? { url: '', width: current.component.geometry.image.width, height: current.component.geometry.image.height }
            : current.component.geometry.image,
        },
      },
    }));
  };

  const notifyMissingTarget = useCallback(() => {
    messageApi.warning(t('componentEditor.validation.navigationTargetMissing'));
  }, [messageApi, t]);

  const notifyJsonTargetMissing = useCallback(() => {
    messageApi.warning(t('componentEditor.validation.navigationJsonTargetMissing'));
  }, [messageApi, t]);


  const findValidationTargetElement = useCallback(
    (target: import('./validationNavigation').ValidationNavigationTarget): Element | null => {
      const exact = document.querySelector(`[data-validation-path="${target.path}"]`);
      if (exact) return exact;

      const pathSegments = target.path.split('.');
      for (let i = pathSegments.length - 1; i > 0; i--) {
        const parentPath = pathSegments.slice(0, i).join('.');
        const parentEl = document.querySelector(`[data-validation-path="${parentPath}"]`);
        if (parentEl) return parentEl;
      }

      if (target.handleIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="handle"][data-validation-index="${target.handleIndex}"]`,
        );
        if (entityEl) return entityEl;
      }
      if (target.fieldIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="field"][data-validation-index="${target.fieldIndex}"]`,
        );
        if (entityEl) return entityEl;
      }
      if (target.connectionIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="connection"][data-validation-index="${target.connectionIndex}"]`,
        );
        if (entityEl) return entityEl;
      }
      if (target.simulationElementIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="simulation-element"][data-validation-index="${target.simulationElementIndex}"]`,
        );
        if (entityEl) return entityEl;
      }
      if (target.simulationPortIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="simulation-port"][data-validation-index="${target.simulationPortIndex}"]`,
        );
        if (entityEl) return entityEl;
      }
      if (target.assetIndex !== undefined) {
        const entityEl = document.querySelector(
          `[data-validation-entity="asset"][data-validation-index="${target.assetIndex}"]`,
        );
        if (entityEl) return entityEl;
      }

      if (target.tab) {
        const tabPanel = document.querySelector(`.ant-tabs-tabpane-active`);
        if (tabPanel) return tabPanel;
      }
      return null;
    },
    [],
  );

  const scheduleValidationScrollAndHighlight = useCallback(
    (target: import('./validationNavigation').ValidationNavigationTarget) => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const element = findValidationTargetElement(target);
          if (element) {
            if (validationHighlightTimeoutRef.current) {
              clearTimeout(validationHighlightTimeoutRef.current);
            }
            document.querySelectorAll('.validation-highlight').forEach((el) => {
              el.classList.remove('validation-highlight');
            });
            element.classList.add('validation-highlight');
            element.scrollIntoView({ block: 'center', behavior: 'smooth' });
            validationHighlightTimeoutRef.current = setTimeout(() => {
              element.classList.remove('validation-highlight');
            }, 3000);
          }
        });
      });
    },
    [findValidationTargetElement],
  );

  const navigateValidationIssueToJson = useCallback(
    (issue: ComponentValidationIssue) => {
      handleEditorModeChange('json');
      globalJson.reset(componentPackage);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const jsonText = JSON.stringify(componentPackage, null, 2);
          const offset = findJsonOffsetForValidationPath(jsonText, issue.path);
          const textarea = globalJsonTextAreaRef.current;
          if (!textarea) return;
          if (offset) {
            textarea.focus();
            textarea.setSelectionRange(offset.start, offset.end);
            const linesBefore = jsonText.slice(0, offset.start).split('\n').length;
            const lineHeight = 20;
            textarea.scrollTop = Math.max(0, (linesBefore - 3) * lineHeight);
          } else {
            notifyJsonTargetMissing();
            textarea.focus();
            textarea.setSelectionRange(0, 0);
            textarea.scrollTop = 0;
          }
        });
      });
    },
    [componentPackage, globalJson, handleEditorModeChange, notifyJsonTargetMissing],
  );

  const navigateValidationIssueToUi = useCallback(
    (issue: ComponentValidationIssue) => {
      const target = resolveValidationNavigationTarget(issue.path);
      if (target.jsonOnly || !target.tab) {
        navigateValidationIssueToJson(issue);
        return;
      }

      if (editorMode === 'json') handleEditorModeChange(target.minimumMode);
      else if (!isEditorModeAtLeast(editorMode, target.minimumMode)) handleEditorModeChange(target.minimumMode);

      setActiveEditorTab(target.tab);

      if (target.handleIndex !== undefined) {
        const handle = componentPackage.component.handles[target.handleIndex];
        if (handle) setSelectedHandleId(handle.id);
        else notifyMissingTarget();
      }

      if (target.fieldIndex !== undefined) {
        if (target.fieldIndex < (componentPackage.component.fields?.length ?? 0)) {
          setSelectedFieldIndex(target.fieldIndex);
        } else {
          notifyMissingTarget();
        }
      }

      if (target.connectionIndex !== undefined) {
        if (target.connectionIndex < (componentPackage.component.internalConnections?.length ?? 0)) {
          setSelectedConnectionIndex(target.connectionIndex);
        } else {
          notifyMissingTarget();
        }
      }

      if (target.simulationElementIndex !== undefined) {
        if (target.simulationElementIndex < (componentPackage.component.simulation?.elements?.length ?? 0)) {
          setSelectedSimulationElementIndex(target.simulationElementIndex);
        } else {
          notifyMissingTarget();
        }
      }

      if (target.simulationPortIndex !== undefined) {
        if (target.simulationPortIndex < (componentPackage.component.simulation?.ports?.length ?? 0)) {
          setSelectedSimulationPortIndex(target.simulationPortIndex);
        } else {
          notifyMissingTarget();
        }
      }

      if (target.openSimulationSchemaEditors) {
        setOpenSimulationSchemaEditors((n) => n + 1);
      }

      scheduleValidationScrollAndHighlight(target);
    },
    [
      editorMode,
      componentPackage,
      handleEditorModeChange,
      navigateValidationIssueToJson,
      notifyMissingTarget,
      scheduleValidationScrollAndHighlight,
    ],
  );

  const validationRows = validation.issues.map((issue, index) => ({...issue, key: String(index)}));
  const validationColumns = useMemo(
    () =>
      createValidationColumns({
        t,
        onNavigateUi: navigateValidationIssueToUi,
        onNavigateJson: navigateValidationIssueToJson,
        canNavigateUi: (issue) => !resolveValidationNavigationTarget(issue.path).jsonOnly,
      }),
    [t, navigateValidationIssueToUi, navigateValidationIssueToJson],
  );
  const selectedHandleIndex = componentPackage.component.handles.findIndex((handle) => handle.id === selectedHandleId);
  const selectedHandle = selectedHandleIndex >= 0 ? componentPackage.component.handles[selectedHandleIndex] : undefined;
  const handlesTabActive = activeEditorTab === 'handles';

  useEffect(() => {
    if (componentPackage.component.handles.length === 0) {
      if (selectedHandleId !== undefined) setSelectedHandleId(undefined);
      return;
    }
    if (!selectedHandle) {
      setSelectedHandleId(componentPackage.component.handles[0].id);
    }
  }, [componentPackage.component.handles, selectedHandle, selectedHandleId]);

  const previewNodes = previewTemplate
    ? [{
        ...previewTemplate,
        id: 'preview',
        position: {x: 40, y: 40},
        data: {
          ...previewTemplate.data,
          editorSelectedHandleId: handlesTabActive ? selectedHandleId : undefined,
          editorOnHandleSelect: handlesTabActive ? setSelectedHandleId : undefined,
        },
      }]
    : [];

  useEffect(() => {
    if (!previewFlowRef.current || previewNodes.length === 0) return;
    window.requestAnimationFrame(() => {
      // React Flow 13 reads plain numbers as pixels. The former ratio 0.2 left (1 - 1/1.2) / 2 = 8.3333 % on each side (React Flow rounds down; 8.3334 % gives the same pixels as before for all sizes up to 6000 px).
      previewFlowRef.current?.fitView({padding: PREVIEW_FIT_PADDING, duration: 200});
    });
  }, [previewFitNonce, previewNodes.length]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key?.startsWith('wled-wiring-component-local-') || event.key === 'wled-wiring-local-components-v1') {
        setLocalPkgList(listLocalPackages());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  componentPackageRef.current = componentPackage;
  autosaveFingerprintRef.current = autosaveFingerprint;

  // Autosave: throttled write on componentPackage changes
  useEffect(() => {
    if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

    const currentFingerprint = buildComponentFingerprint(componentPackage);
    if (currentFingerprint === autosaveFingerprint) return;

    const timer = setTimeout(() => {
      writeComponentAutosave(componentPackage);
      setAutosaveFingerprint(currentFingerprint);
    }, 1500);

    return () => clearTimeout(timer);
  }, [componentPackage, autosaveFingerprint]);

  // Autosave: immediate write on pagehide and visibilitychange
  useEffect(() => {
    if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

    const writeIfDirty = () => {
      const pkg = componentPackageRef.current;
      const fp = autosaveFingerprintRef.current;
      const currentFingerprint = buildComponentFingerprint(pkg);
      if (currentFingerprint !== fp) {
        writeComponentAutosave(pkg);
      }
    };

    window.addEventListener('pagehide', writeIfDirty);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') writeIfDirty();
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', writeIfDirty);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Autosave: warn on tab close if unsaved changes since last manual save + write autosave
  useEffect(() => {
    const hasUnsavedChanges = buildComponentFingerprint(componentPackage) !== manualSaveFingerprint;
    if (!hasUnsavedChanges) return;

    const handler = (event: BeforeUnloadEvent) => {
      // Write autosave before leaving
      const pkg = componentPackageRef.current;
      const fp = autosaveFingerprintRef.current;
      if (buildComponentFingerprint(pkg) !== fp) {
        writeComponentAutosave(pkg);
      }
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [componentPackage, manualSaveFingerprint]);

  // Autosave: restore modal on mount
  const autosaveRestoreShownRef = useRef(false);
  useEffect(() => {
    if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;
    if (autosaveRestoreShownRef.current) return;
    autosaveRestoreShownRef.current = true;

    const autosave = readComponentAutosave();
    if (!autosave) return;

    const currentFingerprint = buildComponentFingerprint(componentPackage);
    const savedFingerprint = buildComponentFingerprint(autosave.componentPackage);

    if (currentFingerprint === savedFingerprint) {
      clearComponentAutosave();
      return;
    }

    const savedTime = new Date(autosave.savedAt).toLocaleString();

    modal.confirm({
      title: t('componentEditor.autosave.title'),
      content: (
        <div>
          <p>{t('componentEditor.autosave.componentLabel')}: {autosave.componentPackage.component.id}</p>
          <p>{t('componentEditor.autosave.savedAt')}: {savedTime}</p>
        </div>
      ),
      okText: t('componentEditor.autosave.restore'),
      cancelText: t('componentEditor.autosave.discard'),
      onOk: () => {
        replacePackage(autosave.componentPackage);
        setAutosaveFingerprint(savedFingerprint);
      },
      onCancel: () => {
        clearComponentAutosave();
      },
    });
  }, [componentPackage, modal, replacePackage, t]);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.compactAlgorithm,
        token: {fontSize: 14},
      }}
    >
      {messageContextHolder}
      {modalContextHolder}
      <div className="component-editor-shell">
        <header className="component-editor-header" style={{borderBottomColor: token.colorBorder}}>
          <Flex align="center" gap={8} wrap="wrap">
            <Typography.Title level={3} style={{margin: 0}}>
              {t('componentEditor.title')}
            </Typography.Title>
            <Tag color={validation.valid ? 'green' : 'red'}>
              {validation.valid ? t('componentEditor.valid') : t('componentEditor.invalid')}
            </Tag>
            {ENABLE_EDITOR_MODE_SWITCH && (
              <EditorSegmented
                value={editorMode}
                onChange={handleEditorModeChange}
                options={[
                  {value: 'simple', label: t('componentEditor.editorModes.simple')},
                  {value: 'advanced', label: t('componentEditor.editorModes.advanced')},
                  {value: 'full', label: t('componentEditor.editorModes.full')},
                  {value: 'json', label: t('componentEditor.editorModes.json')},
                ]}
              />
            )}
          </Flex>
          <Space wrap>
            <Button icon={<PlusOutlined />} onClick={() => confirmDiscardChanges(() => { replacePackage(createEmptyPackage()); updateEditorUrl('new'); clearComponentAutosave(); })}>
              {t('componentEditor.actions.new')}
            </Button>
            <Tooltip title={t('componentEditor.actions.undo')}>
              <Button icon={<UndoOutlined />} disabled={!undoRedo.canUndo} onClick={undoRedo.undo} />
            </Tooltip>
            <Tooltip title={t('componentEditor.actions.redo')}>
              <Button icon={<RedoOutlined />} disabled={!undoRedo.canRedo} onClick={undoRedo.redo} />
            </Tooltip>
            <EditorSelect
              key={`core-${coreKey}`}
              showSearch
              placeholder={t('componentEditor.actions.openCore')}
              optionFilterProp="label"
              style={{minWidth: 220}}
              options={coreDefinitions.map((definition) => ({
                value: definition.componentId,
                label: definition.componentId,
              }))}
              onSelect={(componentId) => {
                const definition = coreDefinitions.find((item) => item.componentId === componentId);
                if (definition) {
                  confirmDiscardChanges(
                    () => {
                      replacePackage(clonePackageForLocalEdit(definition.package));
                      updateEditorUrl('copyCoreAsLocal', {coreComponentId: componentId});
                      setDraftKey((k) => k + 1);
                      setLocalKey((k) => k + 1);
                    },
                    () => setCoreKey((k) => k + 1),
                  );
                }
              }}
            />
            <EditorSelect
              key={`draft-${draftKey}`}
              placeholder={t('componentEditor.actions.openLocal')}
              style={{minWidth: 220}}
              value={undefined}
              popupRender={() => (
                <div style={{ padding: 4 }}>
                  {drafts.length === 0 && (
                    <div style={{ padding: '8px 12px', color: '#999' }}>
                      {t('componentEditor.messages.noDrafts')}
                    </div>
                  )}
                  {drafts.map((draft) => (
                    <div
                      key={draft.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        cursor: 'pointer',
                        borderRadius: 4,
                      }}
                      className="ant-select-item ant-select-item-option"
                      onClick={() => {
                        confirmDiscardChanges(
                          () => {
                            replacePackage(structuredClone(draft.componentPackage));
                            updateEditorUrl('new');
                            setCoreKey((k) => k + 1);
                            setLocalKey((k) => k + 1);
                          },
                          () => setDraftKey((k) => k + 1),
                        );
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.04)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '')}
                    >
                      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {draft.componentPackage.component.id} ({new Date(draft.updatedAt).toLocaleString()})
                      </span>
                      <Popconfirm
                        title={t('componentEditor.messages.deleteDraftConfirm')}
                        onConfirm={(e) => {
                          e?.stopPropagation();
                          const nextDrafts = drafts.filter((d) => d.id !== draft.id);
                          setDrafts(nextDrafts);
                          writeDrafts(nextDrafts);
                        }}
                        onCancel={(e) => e?.stopPropagation()}
                      >
                        <Button
                          size="small"
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </Popconfirm>
                    </div>
                  ))}
                </div>
              )}
            />
            <EditorSelect
              key={`local-${localKey}`}
              placeholder={t('componentEditor.actions.openLocalComponent')}
              style={{minWidth: 220}}
              allowClear
              options={localPkgList.map((pkg) => ({
                value: pkg.id,
                label: `${pkg.name}${pkg.descriptionShort ? ` (${pkg.descriptionShort})` : ''}`,
              }))}
              onSelect={(pkgId) => {
                const loaded = loadLocalPackage(pkgId);
                if (loaded) {
                  confirmDiscardChanges(
                    () => {
                      replacePackage(loaded);
                      updateEditorUrl('editLocalTemplate', {localPackageId: pkgId});
                      setCoreKey((k) => k + 1);
                      setDraftKey((k) => k + 1);
                    },
                    () => setLocalKey((k) => k + 1),
                  );
                }
              }}
              onClear={() => {}}
            />
            <Button
              icon={<SaveOutlined />}
              onClick={() => {
                const componentId = componentPackage.component.id?.trim();
                if (!componentId) {
                  messageApi.error(t('componentEditor.messages.saveLocalIdMissing'));
                  return;
                }
                const allDefs = getAllComponentDefinitions();
                const coreExists = allDefs.some(
                  (d) => d.source.type === 'core' && d.componentId === componentId,
                );
                if (coreExists) {
                  messageApi.error(t('componentEditor.messages.saveLocalIdConflictCore'));
                  return;
                }
                const currentPkgId = componentPackage.source.type === 'local' && 'packageId' in componentPackage.source
                  ? componentPackage.source.packageId
                  : undefined;
                const localExists = allDefs.some(
                  (d) =>
                    d.source.type === 'local' &&
                    d.componentId === componentId &&
                    (!currentPkgId || ('packageId' in d.source && d.source.packageId !== currentPkgId)),
                );
                if (localExists) {
                  messageApi.error(t('componentEditor.messages.saveLocalIdConflictLocal'));
                  return;
                }
                const id = saveLocalPackage(componentPackage);
                if (id) {
                  const savedPkg = loadLocalPackage(id);
                  if (savedPkg) {
                    setComponentPackage(savedPkg);
                    setAutosaveFingerprint(buildComponentFingerprint(savedPkg));
                    setManualSaveFingerprint(buildComponentFingerprint(savedPkg));
                  }
                  updateEditorUrl('editLocalTemplate', {localPackageId: id});
                  setLocalPkgList(listLocalPackages());
                  refreshLocalComponents();
                  refreshComponentList();
                  clearComponentAutosave();
                  lastSnapshotTimeRef.current = 0;
                  messageApi.success(t('componentEditor.messages.savedLocalComponent'));
                } else {
                  messageApi.error(t('componentEditor.messages.saveLocalComponentFailed'));
                }
              }}
            >
              {t('componentEditor.actions.saveLocalComponent')}
            </Button>
            <Button icon={<SaveOutlined />} onClick={saveDraft}>
              {t('componentEditor.actions.saveLocal')}
            </Button>
            <Button icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
              {t('componentEditor.actions.importJson')}
            </Button>
            <Button icon={<DownloadOutlined />} onClick={() => { downloadPackage(componentPackage); setAutosaveFingerprint(buildComponentFingerprint(componentPackage)); }}>
              {t('componentEditor.actions.exportJson')}
            </Button>
            <Button icon={<FolderOpenOutlined />} href="./">
              {t('componentEditor.actions.backToDesigner')}
            </Button>
            <LocaleSwitcher />
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json,.component.json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) confirmDiscardChanges(() => importFile(file));
              }}
            />
          </Space>
        </header>

        <main className="component-editor-main">
          <section className="component-editor-form">
            {editorMode === 'json' ? (
              <div style={{padding: 16}}>
                <JsonSection
                  title={t('componentEditor.labels.globalJson')}
                  description={t('componentEditor.messages.globalJsonHint')}
                  buttonText={t('componentEditor.sections.applyGlobalJson')}
                  text={globalJson.text}
                  error={globalJson.error}
                  onChange={globalJson.setText}
                  onApply={globalJson.apply}
                  textAreaRef={globalJsonTextAreaRef}
                />
              </div>
            ) : (
              <Tabs
                activeKey={activeEditorTab}
                onChange={setActiveEditorTab}
                items={[
                {
                  key: 'basics',
                  label: t('componentEditor.tabs.basics'),
                  children: (
                    <Form layout="vertical">
                      <Form.Item label={t('componentEditor.fields.id')} data-validation-path="component.id">
                        <Input
                          value={componentPackage.component.id}
                          onChange={(event) => {
                            updateComponent((component) => ({...component, id: event.target.value}));
                          }}
                        />
                      </Form.Item>
                      <Form.Item label={t('componentEditor.fields.version')} data-validation-path="component.version">
                        <EditorInputNumber
                          min={1}
                          precision={0}
                          value={componentPackage.component.version}
                          onChange={(value) => {
                            updateComponent((component) => ({...component, version: value ?? 1}));
                          }}
                          style={{width: '100%'}}
                        />
                      </Form.Item>
                      <Form.Item label={t('componentEditor.fields.name')} data-validation-path="component.display.name">
                        <LocalizedTextEditor
                          value={componentPackage.component.display.name}
                          onChange={(name) => {
                            updateComponent((component) => ({
                              ...component,
                              display: {...component.display, name},
                            }));
                          }}
                        />
                      </Form.Item>
                      <Form.Item label={t('componentEditor.fields.descriptionShort')} data-validation-path="component.display.descriptionShort">
                        <LocalizedTextEditor
                          value={componentPackage.component.display.descriptionShort}
                          onChange={(descriptionShort) => {
                            updateComponent((component) => ({
                              ...component,
                              display: {
                                ...component.display,
                                descriptionShort,
                              },
                            }));
                          }}
                        />
                      </Form.Item>
                      <Form.Item label={t('componentEditor.fields.description')} data-validation-path="component.display.description">
                        <LocalizedTextEditor
                          multiline
                          value={componentPackage.component.display.description}
                          onChange={(description) => {
                            updateComponent((component) => ({
                              ...component,
                              display: {
                                ...component.display,
                                description,
                              },
                            }));
                          }}
                        />
                      </Form.Item>
                      <Form.Item label={t('componentEditor.fields.group')} data-validation-path="component.display.group">
                        <EditorSelect
                          value={componentPackage.component.display.group}
                          options={KNOWN_COMPONENT_GROUPS.map((group) => ({value: group, label: group}))}
                          onChange={(group) => {
                            updateComponent((component) => ({
                              ...component,
                              display: {...component.display, group},
                            }));
                          }}
                        />
                      </Form.Item>
                      <EditorCheckbox
                        checked={componentPackage.component.display.showName}
                        onChange={(event) => {
                          updateComponent((component) => ({
                            ...component,
                            display: {...component.display, showName: event.target.checked},
                          }));
                        }}
                      >
                        {t('componentEditor.fields.showName')}
                      </EditorCheckbox>
                    </Form>
                  ),
                },
                {
                  key: 'geometry',
                  label: t('componentEditor.tabs.geometry'),
                  children: (
                    <Form layout="vertical">
                      <Form.Item label={t('componentEditor.fields.imageUrl')} data-validation-path="component.geometry.image">
                        <Typography.Text type="secondary" style={{display: 'block', marginBottom: 8}}>
                          {t('componentEditor.fields.imageUrlHint')}
                        </Typography.Text>
                        {componentPackage.component.geometry.image?.assetId ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {(() => {
                              const asset = componentPackage.assets?.find(
                                (a) => a.id === componentPackage.component.geometry.image?.assetId,
                              );
                              return asset?.dataUrl ? (
                                <img
                                  src={asset.dataUrl}
                                  alt={asset.fileName ?? 'embedded'}
                                  style={{ maxWidth: 120, maxHeight: 80, objectFit: 'contain', border: '1px solid #d9d9d9', borderRadius: 4 }}
                                />
                              ) : null;
                            })()}
                            <Space>
                              <Tag>{componentPackage.component.geometry.image.assetId}</Tag>
                              <Button size="small" danger onClick={handleRemoveEmbeddedImage}>
                                {t('componentEditor.actions.removeEmbeddedImage')}
                              </Button>
                            </Space>
                          </div>
                        ) : (
                          <Flex gap={6}>
                            <Input
                              value={componentPackage.component.geometry.image?.url ?? ''}
                              onChange={(event) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {
                                    ...component.geometry,
                                    image: {
                                      url: event.target.value,
                                      width: component.geometry.image?.width ?? 120,
                                      height: component.geometry.image?.height ?? 80,
                                    },
                                  },
                                }));
                              }}
                              style={{ flex: 1 }}
                            />
                            <Tooltip title={t('componentEditor.actions.uploadImage')}>
                              <Button icon={<UploadOutlined />} onClick={handleImageUpload} />
                            </Tooltip>
                          </Flex>
                        )}
                      </Form.Item>
                      <Flex gap={8}>
                        <Form.Item label={t('componentEditor.fields.imageWidth')} style={{flex: 1}}>
                          <EditorInputNumber
                            min={1}
                            value={componentPackage.component.geometry.image?.width}
                            onChange={(value) => {
                              const prev = componentPackage.component.geometry.image;
                              updateComponent((component) => ({
                                ...component,
                                geometry: {
                                  ...component.geometry,
                                  image: {
                                    url: prev?.url ?? '',
                                    assetId: prev?.assetId,
                                    width: value ?? 1,
                                    height: prev?.height ?? 80,
                                  },
                                },
                              }));
                            }}
                            style={{width: '100%'}}
                          />
                        </Form.Item>
                        <Form.Item label={t('componentEditor.fields.imageHeight')} style={{flex: 1}}>
                          <EditorInputNumber
                            min={1}
                            value={componentPackage.component.geometry.image?.height}
                            onChange={(value) => {
                              const prev = componentPackage.component.geometry.image;
                              updateComponent((component) => ({
                                ...component,
                                geometry: {
                                  ...component.geometry,
                                  image: {
                                    url: prev?.url ?? '',
                                    assetId: prev?.assetId,
                                    width: prev?.width ?? 120,
                                    height: value ?? 1,
                                  },
                                },
                              }));
                            }}
                            style={{width: '100%'}}
                          />
                        </Form.Item>
                      </Flex>
                      {isEditorModeAtLeast(editorMode, 'full') && (
                        <Flex gap={8}>
                          <Form.Item label={t('componentEditor.fields.rotation')} style={{flex: 1}}>
                            <EditorInputNumber
                              value={componentPackage.component.geometry.rotation}
                              onChange={(value) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {...component.geometry, rotation: value ?? 0},
                                }));
                              }}
                              style={{width: '100%'}}
                            />
                          </Form.Item>
                          <Form.Item label={t('componentEditor.fields.borderWidth')} style={{flex: 1}}>
                            <EditorInputNumber
                              min={0}
                              value={componentPackage.component.geometry.borderWidth}
                              onChange={(value) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {...component.geometry, borderWidth: value ?? 0},
                                }));
                              }}
                              style={{width: '100%'}}
                            />
                          </Form.Item>
                          <Form.Item label={t('componentEditor.fields.lengthStep')} style={{flex: 1}}>
                            <EditorInputNumber
                              min={0}
                              value={componentPackage.component.physical?.lengthStep}
                              onChange={(value) => {
                                updateComponent((component) => ({
                                  ...component,
                                  physical: value === null || value === undefined ? undefined : {lengthStep: value},
                                }));
                              }}
                              style={{width: '100%'}}
                            />
                          </Form.Item>
                        </Flex>
                      )}
                      <Space wrap>
                        {isEditorModeAtLeast(editorMode, 'full') && (
                          <EditorCheckbox
                            checked={componentPackage.component.geometry.rotatable}
                            onChange={(event) => {
                              updateComponent((component) => ({
                                ...component,
                                geometry: {...component.geometry, rotatable: event.target.checked},
                              }));
                            }}
                          >
                            {t('componentEditor.fields.rotatable')}
                          </EditorCheckbox>
                        )}
                        {isEditorModeAtLeast(editorMode, 'full') && (
                          <>
                            <EditorCheckbox
                              checked={componentPackage.component.geometry.resizableX}
                              onChange={(event) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {...component.geometry, resizableX: event.target.checked},
                                }));
                              }}
                            >
                              {t('componentEditor.fields.resizableX')}
                            </EditorCheckbox>
                            <EditorCheckbox
                              checked={componentPackage.component.geometry.resizableY}
                              onChange={(event) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {...component.geometry, resizableY: event.target.checked},
                                }));
                              }}
                            >
                              {t('componentEditor.fields.resizableY')}
                            </EditorCheckbox>
                            <EditorCheckbox
                              checked={componentPackage.component.geometry.noBackgroundImage}
                              onChange={(event) => {
                                updateComponent((component) => ({
                                  ...component,
                                  geometry: {...component.geometry, noBackgroundImage: event.target.checked},
                                }));
                              }}
                            >
                              {t('componentEditor.fields.noBackgroundImage')}
                            </EditorCheckbox>
                          </>
                        )}
                      </Space>
                      <Divider />
                      <Typography.Text strong>{t('componentEditor.messages.assetList')}</Typography.Text>
                      <Typography.Text type="secondary" style={{display: 'block', marginBottom: 8}}>
                        {t('componentEditor.messages.assetListHint')}
                      </Typography.Text>
                      {(componentPackage.assets ?? []).length === 0 ? (
                        <Typography.Text type="secondary">{t('componentEditor.messages.noAssets')}</Typography.Text>
                      ) : (
                        <Flex vertical gap={8}>
                          {(componentPackage.assets ?? []).map((asset, assetIndex) => {
                            const isMainImage = componentPackage.component.geometry.image?.assetId === asset.id;
                            return (
                              <Flex key={asset.id} gap={8} align="center" style={{padding: 4, border: '1px solid #d9d9d9', borderRadius: 4}} data-validation-path={`assets[${assetIndex}]`} data-validation-entity="asset" data-validation-index={assetIndex}>
                                {asset.dataUrl ? (
                                  <img src={asset.dataUrl} alt={asset.fileName ?? asset.id} style={{width: 40, height: 40, objectFit: 'contain', borderRadius: 2}} />
                                ) : (
                                  <div style={{width: 40, height: 40, background: '#f0f0f0', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                    <Typography.Text type="secondary" style={{fontSize: 10}}>IMG</Typography.Text>
                                  </div>
                                )}
                                <Flex vertical flex={1} style={{minWidth: 0}}>
                                  <Typography.Text ellipsis style={{fontSize: 12}}>{asset.fileName ?? asset.id}</Typography.Text>
                                  <Space size={4}>
                                    <Tag style={{fontSize: 10}}>{asset.id}</Tag>
                                    {isMainImage && <Tag color="blue" style={{fontSize: 10}}>{t('componentEditor.messages.assetUsedAsMainImage')}</Tag>}
                                  </Space>
                                </Flex>
                                <Popconfirm
                                  title={t('componentEditor.messages.deleteAssetConfirm')}
                                  onConfirm={() => handleDeleteAsset(asset.id)}
                                >
                                  <Button size="small" danger icon={<DeleteOutlined />} />
                                </Popconfirm>
                              </Flex>
                            );
                          })}
                        </Flex>
                      )}
                      <Button icon={<UploadOutlined />} onClick={handleAssetUpload} style={{alignSelf: 'flex-start', marginTop: 4}}>
                        {t('componentEditor.actions.uploadImage')}
                      </Button>
                    </Form>
                  ),
                },
                {
                  key: 'handles',
                  label: t('componentEditor.tabs.handles'),
                  children: (
                    <StructuredSection editorMode={editorMode}
                      ui={(
                        <HandlesEditor
                          handles={componentPackage.component.handles}
                          fields={componentPackage.component.fields ?? []}
                          selectedHandleId={selectedHandleId}
                          onSelectedHandleIdChange={setSelectedHandleId}
                          editorMode={editorMode}
                          onChange={(handles) => {
                            updateComponent((component) => {
                              const oldIds = new Set(component.handles.map((h) => h.id));
                              const newIds = new Set(handles.map((h) => h.id));
                              const deletedIds = [...oldIds].filter((id) => id && !newIds.has(id));

                              if (deletedIds.length > 0) {
                                let updated: ComponentDefinition = {...component, handles};
                                for (const deletedId of deletedIds) {
                                  updated = cleanupDeletedHandleRefs(updated, deletedId);
                                }
                                return updated;
                              }

                              for (let i = 0; i < Math.min(component.handles.length, handles.length); i++) {
                                if (component.handles[i].id !== handles[i].id) {
                                  const oldId = component.handles[i].id;
                                  const newId = handles[i].id;
                                  if (oldId && newId) {
                                    return migrateHandleId({...component, handles}, oldId, newId);
                                  }
                                }
                              }
                              return {...component, handles};
                            });
                          }}
                        />
                      )}
                    />
                  ),
                },
                {
                  key: 'fields',
                  label: t('componentEditor.tabs.fields'),
                  children: (
                    <StructuredSection editorMode={editorMode}
                      ui={(
                        <FieldsEditor
                          fields={componentPackage.component.fields ?? []}
                          selectedFieldIndex={selectedFieldIndex}
                          onSelectedFieldIndexChange={setSelectedFieldIndex}
                          editorMode={editorMode}
                          onChange={(fields) => {
                            updateComponent((component) => {
                              const oldFields = component.fields ?? [];
                              const oldIds = new Set(oldFields.map((field) => field.id));
                              const newIds = new Set(fields.map((field) => field.id));
                              const deletedIds = [...oldIds].filter((id) => id && !newIds.has(id));

                              if (deletedIds.length > 0) {
                                let updated: ComponentDefinition = {
                                  ...component,
                                  fields: fields.length > 0 ? fields : undefined,
                                };
                                for (const deletedId of deletedIds) {
                                  updated = cleanupDeletedFieldRefs(updated, deletedId);
                                }
                                return updated;
                              }

                              for (let i = 0; i < Math.min(oldFields.length, fields.length); i++) {
                                if (oldFields[i].id !== fields[i].id) {
                                  const oldId = oldFields[i].id;
                                  const newId = fields[i].id;
                                  if (oldId && newId) {
                                    return migrateFieldId(
                                      {...component, fields: fields.length > 0 ? fields : undefined},
                                      oldId,
                                      newId,
                                    );
                                  }
                                }
                              }
                              return {...component, fields: fields.length > 0 ? fields : undefined};
                            });
                          }}
                          runtime={componentPackage.component.runtime}
                          onRuntimeChange={(runtime) => {
                            updateComponent((component) => ({...component, runtime: runtime ?? undefined}));
                          }}
                          assets={componentPackage.assets}
                        />
                      )}
                    />
                  ),
                },
                {
                  key: 'connections',
                  label: t('componentEditor.tabs.connections'),
                  children: (
                    <StructuredSection editorMode={editorMode}
                      ui={(
                        <ConnectionsEditor
                          connections={componentPackage.component.internalConnections ?? []}
                          handles={componentPackage.component.handles}
                          fields={componentPackage.component.fields ?? []}
                          selectedConnectionIndex={selectedConnectionIndex}
                          onSelectedConnectionIndexChange={setSelectedConnectionIndex}
                          onChange={(internalConnections) => {
                            updateComponent((component) => ({
                              ...component,
                              internalConnections: internalConnections.length > 0 ? internalConnections : undefined,
                            }));
                          }}
                        />
                      )}
                    />
                  ),
                },
                {
                  key: 'simulation',
                  label: t('componentEditor.tabs.simulation'),
                  children: (
                    <StructuredSection editorMode={editorMode}
                      ui={(
                        <SimulationEditor
                          simulation={componentPackage.component.simulation}
                          handles={componentPackage.component.handles}
                          fields={componentPackage.component.fields ?? []}
                          selectedElementIndex={selectedSimulationElementIndex}
                          onSelectedElementIndexChange={setSelectedSimulationElementIndex}
                          selectedPortIndex={selectedSimulationPortIndex}
                          onSelectedPortIndexChange={setSelectedSimulationPortIndex}
                          openSchemaEditors={openSimulationSchemaEditors}
                          onChange={(simulation) => {
                            updateComponent((component) => ({...component, simulation}));
                          }}
                          runtime={componentPackage.component.runtime}
                          onRuntimeChange={(runtime) => {
                            updateComponent((component) => ({...component, runtime: runtime ?? undefined}));
                          }}
                        />
                      )}
                    />
                  ),
                },
                {
                  key: 'runtime',
                  label: t('componentEditor.tabs.runtime'),
                  children: (
                    <StructuredSection editorMode={editorMode}
                      ui={(
                        <RuntimeEditor
                          runtime={componentPackage.component.runtime}
                          onChange={(runtime) => {
                            updateComponent((component) => ({...component, runtime: runtime ?? undefined}));
                          }}
                        />
                      )}
                    />
                  ),
                },
              ].filter((tab) => isEditorTabVisible(tab.key, editorMode))}
            />
            )}
          </section>

          <aside className="component-editor-preview">
            <Typography.Title level={4}>{t('componentEditor.preview.title')}</Typography.Title>
            <div className="component-editor-flow" style={{borderColor: token.colorBorder}}>
              <ComponentMessageContext.Provider value={messageApi}>
                <ReactFlow
                  nodes={previewNodes}
                  edges={[]}
                  nodeTypes={nodeTypes}
                  edgeTypes={edgeTypes}
                  fitView
                  forceColorMode="light"
                  onInit={(instance) => {
                    previewFlowRef.current = instance;
                    instance.fitView({padding: PREVIEW_FIT_PADDING});
                  }}
                  nodesDraggable={false}
                  nodesConnectable={false}
                  elementsSelectable={false}
                >
                  <Background variant={BackgroundVariant.Dots} gap={16} />
                  <Controls />
                </ReactFlow>
              </ComponentMessageContext.Provider>
            </div>
            <Divider />
            <Typography.Title level={4}>{t('componentEditor.validation.title')}</Typography.Title>
            {validationRows.length === 0 ? (
              <Alert type="success" title={t('componentEditor.validation.noIssues')} showIcon />
            ) : (
              <Table
                size="small"
                columns={validationColumns}
                dataSource={validationRows}
                pagination={false}
                scroll={{x: 520}}
              />
            )}
          </aside>
        </main>
      </div>
    </ConfigProvider>
  );
};

const EditorApp = () => (
  <ReactFlowProvider>
    <ComponentEditorContent />
  </ReactFlowProvider>
);

export default EditorApp;
