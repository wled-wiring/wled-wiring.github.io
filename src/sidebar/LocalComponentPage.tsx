import { useCallback, useEffect, useState, useMemo } from 'react';
import { Button, Card, Input, message, Modal, Space, Tooltip, Popover, Table } from 'antd';
import { PlusOutlined, UploadOutlined, ImportOutlined, EditOutlined, DeleteOutlined, InfoCircleOutlined, ShareAltOutlined, CopyOutlined, CloudDownloadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useReactFlow, type Node } from '@xyflow/react';
import { createElementId } from '../utils/elementIds';
import { useViewportFitRequestStore } from '../utils/viewportFitRequestStore';

import { ComponentDataType } from '../types';
import { DragableComponent } from './DragableComponent';
import { listLocalPackages, loadLocalPackage, deleteLocalPackage, saveLocalPackage, LOCAL_COMPONENTS_CHANGED_EVENT } from '../components/catalog/localComponentStorage';
import { refreshLocalComponents, getAllComponentDefinitions } from '../components/catalog/componentRegistry';
import { createReactFlowTemplate, normalizeComponentPackage } from '../components/catalog/normalizeComponent';
import { validateComponentPackage } from '../components/catalog/validateComponent';
import { ENABLE_SIMULATION_CONTROLS } from '../simulation/simulationFeatureFlags';
import { initializeLedSimulationOptionValues } from '../simulation/ledStripSimulationOptions';
import { initializeAnalogLedSimulationValues } from '../simulation/analogLedSimulationOptions';
import { useUndoRedo } from '../utils/undoRedo';
import { addComponent } from '../diagram/diagramActions';
import { getAddToDiagramPlacement } from '../utils/diagramPlacement';
import { refreshComponentList } from '../components/ComponentList';
import SimulationIcon from '../icons/simulation.svg?react';
import { diagramNodeToComponentPackage, generateUniqueComponentId, generateUniquePackageId } from './diagramToPackage';
import { SHARE_STORE_POST_URL, isShareStoreId, getShareStoreRawUrl } from '../utils/shareStore';
import { SHARED_COMPONENT_APPLICATION_NAME, SHARED_COMPONENT_APPLICATION_VERSION, isSharedComponentPackagePayload, type SharedComponentPackagePayload } from '../components/catalog/sharedComponentPackage';
import { getCurrentURL } from '../utils/utils_functions';

export const LocalComponentPage = () => {
  const { t } = useTranslation(['main']);
  const reactFlowInstance = useReactFlow();
  const { takeSnapshot } = useUndoRedo();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [localPackages, setLocalPackages] = useState(() => listLocalPackages());
  const [componentInfoTrigger] = useState<'hover' | 'click'>('click');
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [conflictComponentId, setConflictComponentId] = useState('');
  const [conflictNode, setConflictNode] = useState<Node<ComponentDataType> | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharePackageId, setSharePackageId] = useState<string | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [addSharedModalOpen, setAddSharedModalOpen] = useState(false);
  const [addSharedInput, setAddSharedInput] = useState('');
  const [addSharedLoading, setAddSharedLoading] = useState(false);
  const [pendingSharedPackage, setPendingSharedPackage] = useState<SharedComponentPackagePayload | null>(null);
  const [sharedImportModalOpen, setSharedImportModalOpen] = useState(false);
  const [sharedConflictModalOpen, setSharedConflictModalOpen] = useState(false);
  const [sharedConflictPackage, setSharedConflictPackage] = useState<SharedComponentPackagePayload | null>(null);
  const [sharedConflictId, setSharedConflictId] = useState('');

  const refreshList = useCallback(() => {
    setLocalPackages(listLocalPackages());
    refreshLocalComponents();
    refreshComponentList();
  }, []);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key?.startsWith('wled-wiring-component-local-') || event.key === 'wled-wiring-local-components-v1') {
        refreshList();
      }
    };
    const handleLocalComponentsChanged = () => refreshList();
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(LOCAL_COMPONENTS_CHANGED_EVENT, handleLocalComponentsChanged);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(LOCAL_COMPONENTS_CHANGED_EVENT, handleLocalComponentsChanged);
    };
  }, [refreshList]);

  const handleNewComponent = useCallback(() => {
    window.open('./?componentEditor=1&mode=new', '_blank');
  }, []);

  const handleEditLocal = useCallback((id: string) => {
    window.open(`./?componentEditor=1&mode=editLocalTemplate&localPackageId=${encodeURIComponent(id)}`, '_blank');
  }, []);

  const handleDeleteLocal = useCallback((id: string) => {
    if (deleteLocalPackage(id)) {
      refreshList();
      messageApi.success(t('sidebar.localComponents.deleted'));
    }
  }, [refreshList, messageApi, t]);

  const handleCreateCopy = useCallback(() => {
    if (!conflictNode) return;

    const componentId = conflictComponentId;
    const existingPackages = listLocalPackages();
    const existingIds = new Set(existingPackages.map((pkg) => pkg.id));

    const existingComponentIds = new Set([
      ...getAllComponentDefinitions()
        .filter((d) => d.source.type === 'core')
        .map((d) => d.componentId),
      ...existingPackages
        .map((pkg) => loadLocalPackage(pkg.id))
        .filter((pkg): pkg is NonNullable<typeof pkg> => pkg !== null)
        .map((pkg) => pkg.component.id),
    ]);

    const newComponentId = generateUniqueComponentId(componentId, existingComponentIds);
    const newPackageId = generateUniquePackageId(`local-${newComponentId}`, existingIds);

    const pkg = diagramNodeToComponentPackage(conflictNode);
    pkg.component.id = newComponentId;
    pkg.source = { type: 'local', packageId: newPackageId };

    if (pkg.component.display.name && typeof pkg.component.display.name === 'object') {
      const currentDefault = pkg.component.display.name.default || componentId;
      pkg.component.display.name = {
        ...pkg.component.display.name,
        default: `${currentDefault} (Kopie)`,
      };
    }

    const validation = validateComponentPackage(pkg);
    if (!validation.valid) {
      messageApi.warning(t('sidebar.localComponents.validationFailed'));
      setConflictModalOpen(false);
      setConflictNode(null);
      return;
    }

    const id = saveLocalPackage(pkg);
    if (id) {
      refreshList();
      messageApi.success(t('sidebar.localComponents.copySuccess'));
    } else {
      messageApi.error(t('sidebar.localComponents.saveFailed'));
    }

    setConflictModalOpen(false);
    setConflictNode(null);
  }, [conflictNode, conflictComponentId, refreshList, messageApi, t]);

  const openShareModal = useCallback((packageId: string) => {
    setSharePackageId(packageId);
    setShareLink('');
    setShareModalOpen(true);
  }, []);

  const handleShareConfirm = useCallback(async () => {
    if (!sharePackageId) return;

    setShareLoading(true);
    setShareLink('');
    try {
      const pkg = loadLocalPackage(sharePackageId);
      if (!pkg) {
        messageApi.error(t('sidebar.localComponents.shareFailed'));
        return;
      }

      const exportData = {
        application: {
          version: SHARED_COMPONENT_APPLICATION_VERSION,
          name: SHARED_COMPONENT_APPLICATION_NAME,
          url: getCurrentURL(),
        },
        componentPackage: pkg,
      };

      const response = await fetch(SHARE_STORE_POST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exportData),
      });

      const data = await response.text();
      if (isShareStoreId(data)) {
        setShareLink(`${getCurrentURL()}?component=${data}`);
      } else {
        messageApi.error(t('sidebar.localComponents.shareFailed'));
      }
    } catch {
      messageApi.error(t('sidebar.localComponents.shareFailed'));
    } finally {
      setShareLoading(false);
    }
  }, [sharePackageId, messageApi, t]);

  const handleCopyShareLink = useCallback(() => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink).then(() => {
      messageApi.success(t('sidebar.localComponents.shareCopied'));
    });
  }, [shareLink, messageApi, t]);

  const parseSharedComponentInput = (input: string): string | null => {
    const trimmed = input.trim();
    if (!trimmed) return null;
    try {
      const url = new URL(trimmed);
      const id = url.searchParams.get('component') ?? url.searchParams.get('link');
      return id && isShareStoreId(id) ? id : null;
    } catch {
      return isShareStoreId(trimmed) ? trimmed : null;
    }
  };

  const isLikelyDiagramPayload = (data: unknown): boolean => {
    if (typeof data !== 'object' || data === null) return false;
    const obj = data as Record<string, unknown>;
    return Array.isArray(obj.nodes) && Array.isArray(obj.edges);
  };

  const handleLoadSharedComponentInput = useCallback(async () => {
    const id = parseSharedComponentInput(addSharedInput);
    if (!id) {
      messageApi.error(t('sidebar.localComponents.addSharedInvalidLink'));
      return;
    }
    setAddSharedLoading(true);
    try {
      const response = await fetch(getShareStoreRawUrl(id));
      if (!response.ok) throw new Error('Shared component could not be loaded');
      const data = await response.json();
      if (isSharedComponentPackagePayload(data)) {
        setPendingSharedPackage(data);
        setSharedImportModalOpen(true);
        setAddSharedModalOpen(false);
        setAddSharedInput('');
        return;
      }
      if (isLikelyDiagramPayload(data)) {
        messageApi.info(t('sidebar.localComponents.addSharedIsDiagram'));
        return;
      }
      messageApi.error(t('sidebar.localComponents.addSharedInvalidComponent'));
    } catch {
      messageApi.error(t('sidebar.localComponents.addSharedLoadFailed'));
    } finally {
      setAddSharedLoading(false);
    }
  }, [addSharedInput, messageApi, t]);

  const handleConfirmSharedImport = useCallback(() => {
    if (!pendingSharedPackage) return;
    const pkg = pendingSharedPackage.componentPackage;
    const validation = validateComponentPackage(pkg);
    if (!validation.valid) {
      messageApi.warning(t('sidebar.localComponents.validationFailed'));
      setPendingSharedPackage(null);
      setSharedImportModalOpen(false);
      return;
    }
    const existingPackages = listLocalPackages();
    const existingLocalWithSameId = existingPackages
      .map((entry) => loadLocalPackage(entry.id))
      .some((existing) => existing?.component.id === pkg.component.id);
    if (existingLocalWithSameId) {
      setSharedConflictId(pkg.component.id);
      setSharedConflictPackage(pendingSharedPackage);
      setSharedImportModalOpen(false);
      setSharedConflictModalOpen(true);
      return;
    }
    const savedId = saveLocalPackage(pkg);
    if (savedId) {
      refreshList();
      messageApi.success(t('sidebar.localComponents.importSuccess'));
    } else {
      messageApi.error(t('sidebar.localComponents.saveFailed'));
    }
    setPendingSharedPackage(null);
    setSharedImportModalOpen(false);
  }, [pendingSharedPackage, refreshList, messageApi, t]);

  const handleCreateSharedCopy = useCallback(() => {
    if (!sharedConflictPackage) return;
    const pkg = structuredClone(sharedConflictPackage.componentPackage);
    const existingPackages = listLocalPackages();
    const existingPackageIds = new Set(existingPackages.map((entry) => entry.id));
    const existingComponentIds = new Set([
      ...getAllComponentDefinitions()
        .filter((d) => d.source.type === 'core')
        .map((d) => d.componentId),
      ...existingPackages
        .map((entry) => loadLocalPackage(entry.id)?.component.id)
        .filter((id): id is string => Boolean(id)),
    ]);
    const newComponentId = generateUniqueComponentId(pkg.component.id, existingComponentIds);
    const newPackageId = generateUniquePackageId(`local-${newComponentId}`, existingPackageIds);
    pkg.component.id = newComponentId;
    pkg.source = { type: 'local', packageId: newPackageId };
    if (pkg.component.display.name && typeof pkg.component.display.name === 'object') {
      const currentDefault = pkg.component.display.name.default || sharedConflictId;
      pkg.component.display.name = {
        ...pkg.component.display.name,
        default: `${currentDefault} (Kopie)`,
      };
    }
    const validation = validateComponentPackage(pkg);
    if (!validation.valid) {
      messageApi.warning(t('sidebar.localComponents.validationFailed'));
      setSharedConflictPackage(null);
      setSharedConflictModalOpen(false);
      return;
    }
    const savedId = saveLocalPackage(pkg);
    if (savedId) {
      refreshList();
      messageApi.success(t('sidebar.localComponents.copySuccess'));
    } else {
      messageApi.error(t('sidebar.localComponents.saveFailed'));
    }
    setSharedConflictPackage(null);
    setSharedConflictModalOpen(false);
  }, [sharedConflictPackage, sharedConflictId, refreshList, messageApi, t]);

  const handleImportFile = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json,.component.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const content = await file.text();
        const pkg = JSON.parse(content);
        const id = saveLocalPackage(pkg);
        if (id) {
          refreshList();
          messageApi.success(t('sidebar.localComponents.imported'));
        } else {
          messageApi.error(t('sidebar.localComponents.importFailed'));
        }
      } catch {
        messageApi.error(t('sidebar.localComponents.importFailed'));
      }
    };
    input.click();
  }, [refreshList, messageApi, t]);

  const handleImportFromDiagram = useCallback(() => {
    const selectedNodes = reactFlowInstance.getNodes().filter((node) => node.selected);

    if (selectedNodes.length !== 1) {
      messageApi.info(t('sidebar.localComponents.selectComponentFirst'));
      return;
    }

    const node = selectedNodes[0] as Node<ComponentDataType>;
    const data = node.data;

    if (!data?.technicalID) {
      messageApi.info(t('sidebar.localComponents.selectComponentFirst'));
      return;
    }

    const componentId = data.technicalID;
    const existingPackages = listLocalPackages();
    const existingIds = new Set(existingPackages.map((pkg) => pkg.id));

    const existingLocalWithSameId = existingPackages.find((pkg) => {
      try {
        const raw = localStorage.getItem(`wled-wiring-component-local-${pkg.id}`);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        return parsed?.component?.id === componentId;
      } catch {
        return false;
      }
    });

    const existingPackageId = data.componentRef?.source === 'local' ? data.componentRef.packageId : undefined;
    const existingLocalWithSamePackageId = existingPackageId && existingIds.has(existingPackageId);

    if (existingLocalWithSameId || existingLocalWithSamePackageId) {
      setConflictComponentId(componentId);
      setConflictNode(node);
      setConflictModalOpen(true);
      return;
    }

    const pkg = diagramNodeToComponentPackage(node);

    // Always check for core ID conflict and add _lokal suffix if needed
    const allCoreIds = new Set(
      getAllComponentDefinitions()
        .filter((d) => d.source.type === 'core')
        .map((d) => d.componentId),
    );
    const allLocalIds = new Set(
      existingPackages
        .map((p) => loadLocalPackage(p.id)?.component.id)
        .filter((id): id is string => Boolean(id)),
    );
    const allExistingIds = new Set([...allCoreIds, ...allLocalIds]);
    const newComponentId = generateUniqueComponentId(componentId, allExistingIds);
    if (newComponentId !== componentId) {
      pkg.component.id = newComponentId;
      pkg.source = { type: 'local', packageId: `local-${newComponentId}` };
    }

    const validation = validateComponentPackage(pkg);
    if (!validation.valid) {
      messageApi.warning(t('sidebar.localComponents.validationFailed'));
      return;
    }

    const id = saveLocalPackage(pkg);
    if (id) {
      refreshList();
      messageApi.success(t('sidebar.localComponents.importSuccess'));
    } else {
      messageApi.error(t('sidebar.localComponents.saveFailed'));
    }
  }, [reactFlowInstance, refreshList, messageApi, t]);

  const localTemplates = useMemo(() => {
    const defs = getAllComponentDefinitions();
    return localPackages
      .map((entry) => {
        const def = defs.find((d) => {
          const pkgId = d.source.type === 'local' && 'packageId' in d.source ? d.source.packageId : undefined;
          return pkgId === entry.id;
        });
        if (def) return { entry, template: createReactFlowTemplate(def) };
        const pkg = loadLocalPackage(entry.id);
        if (!pkg) return null;
        try {
          const normalized = normalizeComponentPackage(pkg);
          return { entry, template: createReactFlowTemplate(normalized) };
        } catch {
          return null;
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [localPackages]);

  return (
    <div id="localComponentPageDiv">
      {messageContextHolder}
      <Modal
        title={t('sidebar.localComponents.conflictTitle')}
        open={conflictModalOpen}
        onOk={handleCreateCopy}
        onCancel={() => { setConflictModalOpen(false); setConflictNode(null); }}
        okText={t('sidebar.localComponents.createCopy')}
        cancelText={t('sidebar.localComponents.cancel')}
      >
        <p>{t('sidebar.localComponents.conflictDescription', { id: conflictComponentId })}</p>
      </Modal>
      <Modal
        title={t('sidebar.localComponents.shareTitle')}
        open={shareModalOpen}
        onOk={handleShareConfirm}
        onCancel={() => { setShareModalOpen(false); setSharePackageId(null); setShareLink(''); }}
        okText={shareLink ? undefined : t('sidebar.localComponents.shareConfirm')}
        okButtonProps={{ disabled: !!shareLink, loading: shareLoading }}
        cancelButtonProps={{ children: shareLink ? t('sidebar.localComponents.close') : t('sidebar.localComponents.cancel') }}
        closable={false}
        maskClosable={false}
      >
        {!shareLink ? (
          <p>{t('sidebar.export.share.modalAttentionText')}</p>
        ) : (
          <div>
            <p>{t('sidebar.localComponents.shareLink')}</p>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Input value={shareLink} readOnly />
              <Button icon={<CopyOutlined />} onClick={handleCopyShareLink} />
            </div>
          </div>
        )}
      </Modal>
      <Modal
        title={t('sidebar.localComponents.addSharedTitle')}
        open={addSharedModalOpen}
        onOk={handleLoadSharedComponentInput}
        onCancel={() => { setAddSharedModalOpen(false); setAddSharedInput(''); }}
        okText={t('sidebar.localComponents.addSharedConfirm')}
        cancelText={t('sidebar.localComponents.cancel')}
        okButtonProps={{ loading: addSharedLoading }}
        confirmLoading={addSharedLoading}
      >
        <p>{t('sidebar.localComponents.addSharedDescription')}</p>
        <p>{t('sidebar.localComponents.addSharedInput')}</p>
        <Input
          value={addSharedInput}
          onChange={(e) => setAddSharedInput(e.target.value)}
          placeholder="https://wled-wiring.github.io/?component=..."
          onPressEnter={handleLoadSharedComponentInput}
        />
      </Modal>
      <Modal
        title={t('message.componentImportTitle')}
        open={sharedImportModalOpen}
        onOk={handleConfirmSharedImport}
        onCancel={() => { setSharedImportModalOpen(false); setPendingSharedPackage(null); }}
        okText={t('message.componentImportAdd')}
        cancelText={t('sidebar.localComponents.cancel')}
      >
        <p>{t('message.componentImportDescription')}</p>
        {pendingSharedPackage && (
          <p><strong>{pendingSharedPackage.componentPackage.component.id}</strong></p>
        )}
        <p>{t('message.componentImportQuestion')}</p>
      </Modal>
      <Modal
        title={t('sidebar.localComponents.conflictTitle')}
        open={sharedConflictModalOpen}
        onOk={handleCreateSharedCopy}
        onCancel={() => { setSharedConflictModalOpen(false); setSharedConflictPackage(null); }}
        okText={t('sidebar.localComponents.createCopy')}
        cancelText={t('sidebar.localComponents.cancel')}
      >
        <p>{t('sidebar.localComponents.conflictDescription', { id: sharedConflictId })}</p>
      </Modal>
      <div style={{ marginBottom: 12 }}>
        <Space wrap>
          <Button size="small" icon={<PlusOutlined />} onClick={handleNewComponent}>
            {t('componentEditor.actions.new')}
          </Button>
          <Button size="small" icon={<UploadOutlined />} onClick={handleImportFile}>
            {t('componentEditor.actions.importJson')}
          </Button>
          <Button size="small" icon={<ImportOutlined />} onClick={handleImportFromDiagram}>
            {t('sidebar.localComponents.importFromDiagram')}
          </Button>
          <Button size="small" icon={<CloudDownloadOutlined />} onClick={() => { setAddSharedModalOpen(true); setAddSharedInput(''); }}>
            {t('sidebar.localComponents.addShared')}
          </Button>
        </Space>
      </div>
      {localTemplates.length === 0 && (
        <div style={{ padding: '16px 0', color: '#888', fontSize: 13 }}>
          {t('sidebar.localComponents.empty')}
        </div>
      )}
      <div className="component-group-grid">
        {localTemplates.map(({ entry, template }) => {
          const compData = template.data as ComponentDataType;
          const showSimulationIcon = ENABLE_SIMULATION_CONTROLS && compData.simdata !== undefined;
          const connectionListData = compData.handles?.map((handle, index) => ({
            key: `${compData.technicalID}_${handle.hid}_${index}`,
            pinName: handle.name,
            description: handle.description,
          })) || [];
          const connectionListColumns = [
            {
              title: t('sidebar.components.popoverContent.listOfConnectionsHeading1'),
              dataIndex: 'pinName',
              key: 'pinName',
              width: 100,
            },
            {
              title: t('sidebar.components.popoverContent.listOfConnectionsHeading2'),
              dataIndex: 'description',
              key: 'description',
              width: 300,
            },
          ];
          return (
            <div key={entry.id} style={{ marginBottom: 12 }}>
              <Card
                hoverable
                size="small"
                title={<>{t(compData.name)}<br/>{t(compData.description)}</>}
                extra={
                  <div className="component-card-extra">
                    {showSimulationIcon && (
                      <Tooltip title={t('tooltip.simulatable')}>
                        <SimulationIcon
                          className="component-card-simulation-icon"
                          aria-hidden="true"
                          focusable="false"
                        />
                      </Tooltip>
                    )}
                    <Popover
                      trigger={componentInfoTrigger}
                      title={<>
                        <span>{t('sidebar.components.popoverTitle')}</span>&nbsp;&nbsp;&nbsp;
                        <Button
                          onClick={() => {
                            const {position, shouldCenterAfterAdd}=getAddToDiagramPlacement(reactFlowInstance, compData);
                            const type='general-component-type';
                            const newNode = {
                              id: createElementId(),
                              type,
                              position,
                              data: initializeAnalogLedSimulationValues(initializeLedSimulationOptionValues(structuredClone(compData))),
                            };
                            // The first component on an empty canvas is fitted (as when dropping it), otherwise centered if needed.
                            const canvasWasEmpty = reactFlowInstance.getNodes().length === 0;
                            takeSnapshot('add component');
                            addComponent(newNode);
                            if(canvasWasEmpty) {
                              useViewportFitRequestStore.getState().requestViewportFit([newNode.id], 'always');
                            } else if(shouldCenterAfterAdd) {
                              window.requestAnimationFrame(() => {
                                reactFlowInstance.setCenter(
                                  position.x + (compData.image?.width || 0) / 2,
                                  position.y + (compData.image?.height || 0) / 2,
                                  {
                                    duration: 250,
                                    zoom: reactFlowInstance.getZoom(),
                                  },
                                );
                              });
                            }
                            messageApi.open({
                              type: 'success',
                              content: t('message.compAddSuccess'),
                            });
                          }}
                        >
                          {t('sidebar.components.addButtonText')}
                        </Button>
                      </>}
                      content={
                        <div style={{ maxWidth: 400, maxHeight: 600 }}>
                          {compData.popover?.description && <p>{t(compData.popover.description)}</p>}
                          {compData.popover?.buyLinks && compData.popover.buyLinks.length > 0 && (
                            <div>
                              <u>{t('sidebar.components.popoverContent.whereToBuy')}</u>
                              <ul>
                                {compData.popover.buyLinks.map((link, index) => (
                                  <li key={index}>
                                    <a href={link.url} target="_blank" rel="noreferrer">{link.text}</a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {compData.handles && compData.handles.length > 0 && (
                            <div style={{ maxWidth: 400, maxHeight: 400 }}>
                              <u>{t('sidebar.components.popoverContent.listOfConnections')}</u>
                              <Table
                                columns={connectionListColumns}
                                dataSource={connectionListData}
                                rowKey="key"
                                size="small"
                                tableLayout="auto"
                                pagination={{ position: ['topRight'], pageSize: 5 }}
                              />
                            </div>
                          )}
                        </div>
                      }
                    >
                      <InfoCircleOutlined style={{ color: "blue", touchAction: "manipulation" }} title={t('tooltip.componentInfo')} />
                    </Popover>
                  </div>
                }
                style={{ fontSize: 12 }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <DragableComponent key={compData.technicalID} data={compData} />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                    <Tooltip title={t('sidebar.localComponents.edit')}>
                      <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditLocal(entry.id)} />
                    </Tooltip>
                    <Tooltip title={t('sidebar.localComponents.delete')}>
                      <Button type="link" size="small" danger icon={<DeleteOutlined />} onClick={() => handleDeleteLocal(entry.id)} />
                    </Tooltip>
                    <Tooltip title={t('sidebar.localComponents.share')}>
                      <Button type="link" size="small" icon={<ShareAltOutlined />} onClick={() => openShareModal(entry.id)} />
                    </Tooltip>
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
};
