import { useCallback, useEffect, useState, useMemo } from 'react';
import { Button, Card, message, Tooltip, Space, Popover, Table } from 'antd';
import { PlusOutlined, UploadOutlined, EditOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useReactFlow } from '@xyflow/react';

import { ComponentDataType } from '../types';
import { DragableComponent } from './DragableComponent';
import { listLocalPackages, loadLocalPackage, deleteLocalPackage, saveLocalPackage } from '../components/catalog/localComponentStorage';
import { refreshLocalComponents, getAllComponentDefinitions } from '../components/catalog/componentRegistry';
import { createReactFlowTemplate, normalizeComponentPackage } from '../components/catalog/normalizeComponent';
import { ENABLE_SIMULATION_CONTROLS } from '../simulation/simulationFeatureFlags';
import { initializeLedSimulationOptionValues } from '../simulation/ledStripSimulationOptions';
import { useUndoRedo } from '../utils/undoRedo';
import { getAddToDiagramPlacement } from '../utils/diagramPlacement';
import { refreshComponentList } from '../components/ComponentList';
import SimulationIcon from '../icons/simulation.svg?react';

export const LocalComponentPage = () => {
  const { t } = useTranslation(['main']);
  const reactFlowInstance = useReactFlow();
  const { takeSnapshot } = useUndoRedo();
  const [messageApi, messageContextHolder] = message.useMessage();
  const [localPackages, setLocalPackages] = useState(() => listLocalPackages());
  const [componentInfoTrigger] = useState<'hover' | 'click'>('click');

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
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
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
      <div style={{ marginBottom: 12 }}>
        <Space wrap>
          <Button size="small" icon={<PlusOutlined />} onClick={handleNewComponent}>
            {t('componentEditor.actions.new')}
          </Button>
          <Button size="small" icon={<UploadOutlined />} onClick={handleImportFile}>
            {t('componentEditor.actions.importJson')}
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
                              id: String(Math.random()),
                              type,
                              position,
                              data: initializeLedSimulationOptionValues(structuredClone(compData)),
                            };
                            takeSnapshot('add component');
                            reactFlowInstance.setNodes((nds) => nds.concat(newNode));
                            if(shouldCenterAfterAdd) {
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
