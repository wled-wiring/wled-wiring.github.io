import { useEffect, useState, useMemo, useDeferredValue } from 'react';
import { Card, Popover, Table, Button, message, Input, Empty, Tooltip } from 'antd';

import { getComponentList, refreshComponentList } from '../components/ComponentList';
import {ComponentDataType} from '../types';

import { DragableComponent } from './DragableComponent';
import { InfoCircleOutlined } from '@ant-design/icons';
import { useReactFlow} from '@xyflow/react';

import { useTranslation } from "react-i18next";
import { useUndoRedo } from '../utils/undoRedo';
import { initializeLedSimulationOptionValues } from '../simulation/ledStripSimulationOptions';
import { initializeAnalogLedSimulationValues } from '../simulation/analogLedSimulationOptions';
import { ENABLE_SIMULATION_CONTROLS } from '../simulation/simulationFeatureFlags';
import SimulationIcon from '../icons/simulation.svg?react';

import { getAddToDiagramPlacement } from '../utils/diagramPlacement';

const ComponentGroups=["controller", "led", "psu", "levelshifter", "electronics", "others", "special"];
const touchCapablePointerQuery = '(hover: none), (pointer: coarse), (any-pointer: coarse)';
const getCoreComponentList = () => (
  getComponentList().filter((c) => (c.data as ComponentDataType).componentRef?.source !== 'local')
);

export const ComponentPage = () => {
  const {t} = useTranslation(['main']);
  const reactFlowInstance=useReactFlow();
  const [messageApi, messageContextHolder] = message.useMessage();
  const { takeSnapshot } = useUndoRedo();
  const [componentInfoTrigger, setComponentInfoTrigger] = useState<'hover' | 'click'>(() => (
    typeof window !== 'undefined' &&
    window.matchMedia(touchCapablePointerQuery).matches
      ? 'click'
      : 'hover'
  ));

  const [searchText, setSearchText] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('all');
  const [componentList, setComponentList] = useState(getCoreComponentList);
  const debouncedSearchText = useDeferredValue(searchText);

  useEffect(() => {
    const mediaQuery = window.matchMedia(touchCapablePointerQuery);
    const updateTrigger = () => {
      setComponentInfoTrigger(mediaQuery.matches ? 'click' : 'hover');
    };

    updateTrigger();
    mediaQuery.addEventListener('change', updateTrigger);
    return () => mediaQuery.removeEventListener('change', updateTrigger);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key?.startsWith('wled-wiring-component-local-') || event.key === 'wled-wiring-local-components-v1') {
        refreshComponentList();
        setComponentList(getCoreComponentList());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const nonEmptyGroups = useMemo(() => {
    const groupHasItems = new Map<string, boolean>();
    for (const group of ComponentGroups) {
      groupHasItems.set(group, componentList.some(
        (component) => (component.data as ComponentDataType).group === group,
      ));
    }
    return ComponentGroups.filter((g) => groupHasItems.get(g));
  }, [componentList]);

  const groupOptions = useMemo(() => {
    const options: { label: string; value: string }[] = [
      { label: t('sidebar.components.allGroups'), value: 'all' },
    ];
    for (const group of nonEmptyGroups) {
      options.push({ label: t('componentGroupTypes.' + group), value: group });
    }
    return options;
  }, [nonEmptyGroups, t]);

  const filteredComponents = useMemo(() => {
    if (!debouncedSearchText) {
      return null;
    }
    const query = debouncedSearchText.toLowerCase();
    return componentList.filter((component) => {
      const compData = component.data as ComponentDataType;
      const name = t(compData.name).toLowerCase();
      const desc = t(compData.description).toLowerCase();
      return name.includes(query) || desc.includes(query);
    });
  }, [debouncedSearchText, t, componentList]);

  const displayedComponents = useMemo(() => {
    if (debouncedSearchText) {
      return filteredComponents ?? [];
    }
    if (selectedGroup === 'all') {
      return componentList;
    }
    return componentList.filter(
      (component) => (component.data as ComponentDataType).group === selectedGroup,
    );
  }, [debouncedSearchText, filteredComponents, selectedGroup, componentList]);

  const connectionListColumns=[
    {
      title: t('sidebar.components.popoverContent.listOfConnectionsHeading1'),
      dataIndex: 'pinName',
      key: 'pinName',
      width: 100
    },
    {
      title: t('sidebar.components.popoverContent.listOfConnectionsHeading2'),
      dataIndex: 'description',
      key: 'description',
      width: 300
    }
  ];

  const renderComponentCard = (component: ReturnType<typeof getComponentList>[number]) => {
    const compData=(component.data as ComponentDataType);
    const connectionListData = compData.handles?.map((handle, index) => {
      return {
        key: `${compData.technicalID}_${handle.hid}_${index}`,
        pinName: handle.name,
        description: handle.description,
      };
    }
    ) || [];

    if(compData.image !== undefined) {
      const showSimulationIcon = ENABLE_SIMULATION_CONTROLS && compData.simdata !== undefined;
      return <Card
          key={"Card_"+compData.technicalID}
          hoverable
          size='small'
          title={<>{t(compData.name)}<br/>{t(compData.description)}</>}
          extra = {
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
                title=<>
                  <span>{t('sidebar.components.popoverTitle')}</span>&nbsp;&nbsp;&nbsp;
                  <Button
                    onClick={(_)=>{
                      const {position, shouldCenterAfterAdd}=getAddToDiagramPlacement(reactFlowInstance, compData);
                      const type='general-component-type';
                      const newNode = {
                        id: String(Math.random()),
                        type,
                        position,
                        data: initializeAnalogLedSimulationValues(initializeLedSimulationOptionValues(structuredClone(compData))),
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
                        content:  t('message.compAddSuccess'),
                      });
                    }}
                  >
                  {t('sidebar.components.addButtonText')}
                  </Button>
                </>
                content= {
                  <div
                    style={{
                      maxWidth: 400,
                      maxHeight: 600,
                    }}
                  >
                    {compData.popover?.description && <p>{t(compData.popover.description)}</p>}
                    {compData.popover?.buyLinks && compData.popover?.buyLinks.length>0 &&
                      <div>
                        <u>{t('sidebar.components.popoverContent.whereToBuy')}</u><ul>
                        {compData.popover.buyLinks.map((link, index) => {
                          return <li key={index}>
                            <a href={link.url} target="_blank">{link.text}</a>
                          </li>;
                        })}
                        </ul>
                      </div>
                    }
                    {
                      compData.handles && compData.handles.length>0 &&
                      <div
                        style={{
                          maxWidth: 400,
                          maxHeight: 400,
                        }}
                      >
                        <u>{t('sidebar.components.popoverContent.listOfConnections')}</u>
                        <Table
                          columns={connectionListColumns}
                          dataSource={connectionListData}
                          rowKey="key"
                          size='small'
                          tableLayout='auto'
                          pagination={{ position: ['topRight'], pageSize: 5 }}
                        >
                        </Table>
                      </div>
                    }
                  </div>
                }
              
              ><InfoCircleOutlined style={{color: "blue", touchAction: "manipulation"}} title={t('tooltip.componentInfo')} /></Popover>
            </div>
          }
          style={{ 
            fontSize: 12,
          }}
          >
            <DragableComponent 
              key={compData.technicalID}
              data={compData}
            />
        </Card>
    } else {
      return <div key={"Card_"+compData.technicalID}></div>;
    }
  };

    return <div id="componentPageDiv">
      {messageContextHolder}
      <div id="componentPageFlexDiv">
        <div className="component-page-toolbar">
          <Input.Search
            placeholder={t('sidebar.components.searchPlaceholder')}
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {!debouncedSearchText && (
            <div className="component-pills">
              {groupOptions.map((opt) => (
                <span
                  key={opt.value}
                  className={'component-pill' + (selectedGroup === opt.value ? ' component-pill--active' : '')}
                  onClick={() => setSelectedGroup(opt.value)}
                >
                  {opt.label}
                </span>
              ))}
            </div>
          )}
        </div>
        {debouncedSearchText && filteredComponents && filteredComponents.length === 0 ? (
          <Empty
            description={t('sidebar.components.noResults')}
            style={{ marginTop: 24 }}
          />
        ) : (
          <div className="component-group-grid">
            {displayedComponents.map((component) => renderComponentCard(component))}
          </div>
        )}
      </div>
    </div>
}
