import { useContext, useMemo, useState } from 'react';
import {
    AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, ArrowsAltOutlined, BoldOutlined, BorderOutlined,
    CopyOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined, RotateLeftOutlined, RotateRightOutlined,
    ShrinkOutlined, XFilled,
} from '@ant-design/icons';
import Icon from '@ant-design/icons';
import { NodeToolbar, Position, useReactFlow, useUpdateNodeInternals, type Edge } from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import { Button as AntButton, ColorPicker, InputNumber, Popover, Segmented, Select, Table, Tooltip } from 'antd';

import type { ComponentDataType, edgePoint, GeneralComponent, TextAlignType } from '../../types';
import {
    addComponent,
    addWire,
    deleteElements,
    replaceComponentData,
    rotateComponent as rotateComponentInDiagram,
    updateComponent,
} from '../../diagram/diagramActions.ts';
import { ENABLE_SIMULATION_CONTROLS } from '../../simulation/simulationFeatureFlags.ts';
import { buildUpdatedComponentData, findWiresMovedByComponentUpdate, getComponentTemplateData, getComponentUpdateChanges } from '../../utils/componentTemplateUpdates.ts';
import { useComponentUpdateRequestStore } from '../../utils/componentUpdateRequestStore.ts';
import { createElementId, nextWireZIndex } from '../../utils/elementIds.ts';
import { findPathBetweenTwoHandles, useZustandStore } from '../../utils/pathfinder_functions.ts';
import { useUiStore } from '../../utils/uiStore';
import { useUndoRedo } from '../../utils/undoRedo.tsx';
import { colorNameToRGBString } from '../../utils/utils_functions';
import { WIRE_COLOR_PICKER_PRESETS, customColorPanelRender } from '../../utils/wireColors';
import { wirePhysicalDefaultsForConnection } from '../../wires/wireDefaults.ts';
import { getAllComponentDefinitions } from '../catalog/componentRegistry';
import ConnectionIcon from '../../icons/connection.svg?react';
import StartConnectionIcon from '../../icons/startconnection.svg?react';
import SimulationIcon from '../../icons/simulation.svg?react';
import { AnalogLedSimulationOptions } from './AnalogLedSimulationOptions.tsx';
import { getVisibleHandles } from './componentHandles.ts';
import { ComponentMessageContext } from './componentMessage.ts';
import { LedSimulationOptions } from './LedSimulationOptions.tsx';
import { useComponentResize } from './useComponentResize.ts';

/**
 * Toolbar of the single selected component with everything that opens from it. It is mounted only while the
 * component is selected and not dragged, so its popovers start closed every time (WR8).
 */
export function ComponentToolbar({id, data: compData}: {id: string; data: ComponentDataType}) {
    const {t} = useTranslation(['main']);
    const messageApi = useContext(ComponentMessageContext);
    const reactFlowInstance = useReactFlow();
    const updateNodeInternals = useUpdateNodeInternals();
    const { takeSnapshot, recordEdit, endEdit } = useUndoRedo();

    const [openColorPicker, setOpenColorPicker] = useState(false);
    const [openComponentUpdatePopover, setOpenComponentUpdatePopover] = useState(false);
    const [openLedSimulationOptionsPopover, setOpenLedSimulationOptionsPopover] = useState(false);
    const [openAnalogLedSimulationOptionsPopover, setOpenAnalogLedSimulationOptionsPopover] = useState(false);
    const [openStartConnection, setOpenStartConnection] = useState(false);
    const [openCloseConnection, setOpenCloseConnection] = useState(false);

    const isLocalComponent = useMemo(() => {
      const def = getAllComponentDefinitions().find((d) => d.componentId === compData.technicalID);
      return def?.source.type === 'local';
    }, [compData.technicalID]);

    const rotatable=compData.rotatable;
    const rotation=rotatable?compData.rotation:0;
    const isInfoNode=compData.technicalID=="InfoNode";
    const nodeLength=(compData.nodeLength || 1);
    const resizableX=compData.resizableX || false;
    const resizeComponentToLength = useComponentResize(id, compData.image?.width || 0);

    const infoTextSize=compData.infoTextSize || 12;
    const infoTextFontFamily=compData.infoTextFontFamily || "Arial, sans-serif";
    const infoTextBold=Boolean(compData.infoTextBold);
    const infoTextAlign=compData.infoTextAlign || "left";
    const infoTextFontOptions=[
        {value: "Arial, sans-serif", label: "Arial"},
        {value: "Verdana, sans-serif", label: "Verdana"},
        {value: "Georgia, serif", label: "Georgia"},
        {value: "'Courier New', monospace", label: "Courier"},
    ];
    const infoTextAlignOptions=[
        {value: "left", label: <AlignLeftOutlined />},
        {value: "center", label: <AlignCenterOutlined />},
        {value: "right", label: <AlignRightOutlined />},
    ];

    const rotateComponent = (newRotation: number) => {
        takeSnapshot('rotate component');
        rotateComponentInDiagram(id, newRotation, useZustandStore.getState().pathFindingEnabled);
        updateNodeInternals(id);
    };

    const combinedHandlesArrayVisible=getVisibleHandles(compData);
    const connectionOptions=combinedHandlesArrayVisible.map( (handle) => ({
        value: handle.hid,
        label: handle.name + (handle.repeated?(" ("+handle.repeatIndex+")"):"")
    }));
    const showLedSimulationOptions = ENABLE_SIMULATION_CONTROLS && compData.group==="led" && compData.ledSimulationOptions!=undefined;
    const showAnalogLedSimulationOptions = ENABLE_SIMULATION_CONTROLS && compData.group==="led" && compData.analogLedSimulationInputs!=undefined;

    const componentTemplateData = getComponentTemplateData(compData.technicalID);
    const requestWireHighlight = useComponentUpdateRequestStore((state) => state.requestWireHighlight);

    const componentUpdateChanges = componentTemplateData
        ? getComponentUpdateChanges(compData, componentTemplateData, t('sidebar.components.updateValueMissing'))
        : [];

    const updateComponentEnabled = componentUpdateChanges.length>0;

    const componentInfoConnectionListColumns = [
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

    const componentInfoConnectionListData = compData.handles?.map((handle, index) => ({
        key: handle.hid || index,
        pinName: handle.name,
        description: handle.description || "",
    })) || [];

    const componentUpdateChangeColumns = [
        {
            title: t('sidebar.components.updateChangeProperty'),
            dataIndex: 'path',
            key: 'path',
            width: 180,
        },
        {
            title: t('sidebar.components.updateChangeCurrent'),
            dataIndex: 'currentValue',
            key: 'currentValue',
            width: 180,
        },
        {
            title: t('sidebar.components.updateChangeTemplate'),
            dataIndex: 'templateValue',
            key: 'templateValue',
            width: 180,
        }
    ];

    const applyComponentUpdates = () => {
        if(!componentTemplateData) return;

        takeSnapshot('update component template');
        const updatedComponentData = buildUpdatedComponentData(compData, componentTemplateData);
        const nodeBefore = reactFlowInstance.getNode(id);
        // replace: the update drops the remembered "skip" marker
        replaceComponentData(id, updatedComponentData);
        updateNodeInternals(id);
        if(nodeBefore) {
            requestWireHighlight(findWiresMovedByComponentUpdate(
                [nodeBefore],
                [{ ...nodeBefore, data: updatedComponentData }],
                reactFlowInstance.getEdges(),
                [id],
            ));
        }
        setOpenComponentUpdatePopover(false);
        messageApi.open({
            type: 'success',
            content: t('message.componentUpdatesApplied'),
            duration: 5,
        });
    };

    const componentUpdateContent = (
        <div
            style={{
                maxWidth: 650,
                maxHeight: 500,
                overflow: "auto",
            }}
        >
            <AntButton
                type="primary"
                disabled={!updateComponentEnabled}
                onClick={applyComponentUpdates}
                style={{
                    marginBottom: 10,
                }}
            >
                {t('sidebar.components.applyUpdatesButtonText')}
            </AntButton>
            <p
                style={{
                    marginTop: 0,
                }}
            >
                {t('sidebar.components.updateExplanation')}
            </p>
            {componentUpdateChanges.length>0 ?
                <Table
                    columns={componentUpdateChangeColumns}
                    dataSource={componentUpdateChanges}
                    size='small'
                    tableLayout='auto'
                    pagination={{ position: ['topRight'], pageSize: 5 }}
                />
            :
                <p>{t('sidebar.components.noUpdateChanges')}</p>
            }
        </div>
    );

    const componentInfoContent = (
        <div
            style={{
                maxWidth: 400,
                maxHeight: 600,
                overflow: "auto",
            }}
        >
            <p><b>{t(compData.name)}</b><br/>{t(compData.description)}</p>
            {compData.popover?.description && <p>{t(compData.popover.description)}</p>}
            {compData.popover?.buyLinks && compData.popover.buyLinks.length>0 &&
                <div>
                    <u>{t('sidebar.components.popoverContent.whereToBuy')}</u><ul>
                    {compData.popover.buyLinks.map((link, index) => (
                        <li key={index}>
                            <a href={link.url} target="_blank" rel="noopener noreferrer">{link.text}</a>
                        </li>
                    ))}
                    </ul>
                </div>
            }
            {componentInfoConnectionListData.length>0 &&
                <div
                    style={{
                        maxWidth: 400,
                        maxHeight: 400,
                    }}
                >
                    <u>{t('sidebar.components.popoverContent.listOfConnections')}</u>
                    <Table
                        columns={componentInfoConnectionListColumns}
                        dataSource={componentInfoConnectionListData}
                        size='small'
                        tableLayout='auto'
                        virtual
                        pagination={{ position: ['topRight'], pageSize: 5 }}
                    />
                </div>
            }
            <Popover
                content={componentUpdateContent}
                title={t('sidebar.components.updatePopoverTitle')}
                trigger="click"
                open={openComponentUpdatePopover}
                onOpenChange={(open) => setOpenComponentUpdatePopover(updateComponentEnabled ? open : false)}
            >
                <AntButton
                    type="primary"
                    disabled={!updateComponentEnabled}
                    style={{
                        marginTop: 10,
                    }}
                >
                    {t('sidebar.components.updateButtonText')}
                </AntButton>
            </Popover>
        </div>
    );

    const startConnectionContent = (
        <Select
            showSearch
            placeholder={t('select.startConnection')}
            optionFilterProp="label"
            options={connectionOptions}
            onSelect={(value,_) => {
                messageApi.open({
                    type: 'success',
                    content: t('message.startPinSelected'),
                    duration: 2,
                  });
                  useUiStore.getState().setConnectionStart({nodeId: id, handleId: String(value)});
                  setOpenStartConnection(false);
            }}
        >
        </Select>
    );

    const closeConnectionContent = (
        <Select
            showSearch
            placeholder={t('select.closeConnection')}
            optionFilterProp="label"
            options={connectionOptions}
            onSelect={(value,_) => {
                const connectionStart = useUiStore.getState().connectionStart;
                const startNode = connectionStart ? reactFlowInstance.getNode(connectionStart.nodeId) : undefined;
                if(!connectionStart || !startNode) {
                    messageApi.open({
                        type: 'error',
                        content: t('message.startPinFirst'),
                        duration: 2,
                      });
                    setOpenCloseConnection(false);
                    return;
                }
                const startNodeID=startNode.id;
                const startNodeHid=connectionStart.handleId;
                console.log("startNodeHid", startNodeHid);

                if(startNodeID==id && (startNodeHid  as string)==(value as string)) {
                    messageApi.open({
                        type: 'error',
                        content: t('message.startPinFirst'),
                        duration: 2,
                      });
                    setOpenCloseConnection(false);
                    return;
                }
                // do connect
                const edges=reactFlowInstance.getEdges();

                let color = "black";
                let startHandle = (startNode.data as ComponentDataType).handles.find((handle)=> (handle.hid==startNodeHid));
                if(!startHandle) {
                    startHandle=(startNode.data as ComponentDataType).repeatedHandleArray?.find((handleData)=>(handleData.hid==startNodeHid));
                }
                if(startHandle) {
                    color = startHandle.borderColor || "#000000";
                }

                let edgePoints=[] as edgePoint[];
                if(useZustandStore.getState().pathFindingEnabled) {
                    edgePoints = findPathBetweenTwoHandles(reactFlowInstance, startNodeID, startNodeHid || "", id, value);
                }

                const edge = {
                    zIndex: nextWireZIndex(edges),
                    id: createElementId(),
                    data: {
                        edgePoints: edgePoints,
                        color: color,
                        color_selected: color, 
                        width: 1,
                        physLength: 0.1,
                        ...wirePhysicalDefaultsForConnection(
                            reactFlowInstance.getNodes() as GeneralComponent[],
                            {
                                source: startNodeID,
                                sourceHandle: startNodeHid as string,
                                target: id,
                                targetHandle: value as string,
                            },
                        ),
                    },
                    type: "editable-wire-type",
                    source: startNodeID,
                    target: id,
                    sourceHandle: startNodeHid as string,
                    targetHandle: value as string,
                } as Edge;
                takeSnapshot('connect wire from pin menu');
                addWire(edge);

                setOpenCloseConnection(false);
                messageApi.open({
                type: 'success',
                content: t('message.closePinSelected'),
                duration: 2,
                });
            }}
        >
        </Select>
    );

    return (
        <NodeToolbar
            isVisible
            position={Position.Top}
            align={"center"}
            className="component-node-toolbar"
        >
            {rotatable &&
                <Tooltip
                    title={t('tooltip.rotateLeft')}
                    placement="bottom"
                >
                    <button
                        onClick={()=>{
                            rotateComponent(((rotation) +90+180) % 360);
                        }}
                    ><RotateLeftOutlined/></button>
                </Tooltip>
            }
            {rotatable &&
                <Tooltip
                    title={t('tooltip.rotateRight')}
                    placement="bottom"
                >
                    <button
                        onClick={()=>{
                            rotateComponent(((rotation) +90) % 360);
                        }}
                    ><RotateRightOutlined/></button>
                </Tooltip>
            }

            <Tooltip
                title={t('tooltip.delete')}
                placement="bottom"
            >
                <button
                    onClick={()=>{
                        takeSnapshot('delete');
                        deleteElements({ nodeIds: [id] });
                    }}
                ><DeleteOutlined/></button>
            </Tooltip>
            <Tooltip
                title={t('tooltip.copy')}
                placement="bottom"
            >
                <button
                    onClick={()=>{
                        const newNode = structuredClone(reactFlowInstance.getNode(id));
                        if(newNode!=undefined) {
                            takeSnapshot('copy component');
                            newNode.id = createElementId();
                            newNode.position = {x:newNode.position.x+20, y: newNode.position.y+20};
                            if(compData.physLengths != undefined) {
                                newNode.data.physLengths=[{startIndex:0, length: compData.physLengths
                                    .reduce((partialSum, a) => partialSum + (a.length || 0), 0)}]
                            }
                            newNode.selected=false;
                            addComponent(newNode);
                        }
                    }}
                ><CopyOutlined/></button>
            </Tooltip>
            <Popover
                content={componentInfoContent}
                title={t('sidebar.components.popoverTitle')}
                trigger="click"
            >
                <Tooltip
                    title={t('tooltip.componentInfo')}
                    placement="bottom"
                >
                    <button><InfoCircleOutlined /></button>
                </Tooltip>
            </Popover>
            {isLocalComponent &&
                <Tooltip
                    title={t('tooltip.editComponent')}
                    placement="bottom"
                >
                    <button
                        onClick={() => {
                            window.open(`./?componentEditor=1&mode=editLocalTemplate&localPackageId=${encodeURIComponent(compData.componentRef?.packageId ?? '')}`, '_blank');
                        }}
                    ><EditOutlined /></button>
                </Tooltip>
            }
            {showLedSimulationOptions &&
                <Popover
                    content={<LedSimulationOptions id={id} data={compData} />}
                    title={t('ledSimulationOptions.title')}
                    trigger="click"
                    open={openLedSimulationOptionsPopover}
                    onOpenChange={(open) => setOpenLedSimulationOptionsPopover(open)}
                >
                    <Tooltip
                        title={t('tooltip.ledSimulationOptions')}
                        placement="bottom"
                    >
                        <button><SimulationIcon /></button>
                    </Tooltip>
                </Popover>
            }
            {showAnalogLedSimulationOptions &&
                <Popover
                    content={<AnalogLedSimulationOptions id={id} data={compData} />}
                    title={t('analogLedSimulationOptions.title')}
                    trigger="click"
                    open={openAnalogLedSimulationOptionsPopover}
                    onOpenChange={(open) => setOpenAnalogLedSimulationOptionsPopover(open)}
                >
                    <Tooltip
                        title={t('analogLedSimulationOptions.title')}
                        placement="bottom"
                    >
                        <button><SimulationIcon /></button>
                    </Tooltip>
                </Popover>
            }

            {
                combinedHandlesArrayVisible.length>0 && 
                <Popover
                    content={startConnectionContent}
                    title={t('popover.startConnection')}
                    trigger="click"
                    open={openStartConnection}
                    onOpenChange={(open) => setOpenStartConnection(open)}
                >
                    <Tooltip
                        title={t('tooltip.startConnection')}
                        placement="bottom"
                    >
                        <button
                        ><Icon component={StartConnectionIcon} /></button>
                    </Tooltip>
                </Popover>
            }
            {
                combinedHandlesArrayVisible.length>0 && 
                <Popover
                    content={closeConnectionContent}
                    title={t('popover.closeConnection')}
                    trigger="click"
                    open={openCloseConnection}
                    onOpenChange={(open) => setOpenCloseConnection(open)}
                >
                    <Tooltip
                        title={t('tooltip.closeConnection')}
                        placement="bottom"
                    >
                        <button
                        ><Icon component={ConnectionIcon} /></button>
                    </Tooltip>
                </Popover>
            }
            {resizableX &&
            <Tooltip
                title={t('tooltip.enlarge')}
                placement="bottom"
            >
                <button
                    onClick={()=>{
                        takeSnapshot('resize component');
                        resizeComponentToLength(nodeLength+1);
                    }}
                ><ArrowsAltOutlined rotate={45+rotation}/></button>
            </Tooltip>
            }
            {(resizableX && nodeLength>1)  &&
            <Tooltip
                title={t('tooltip.shorten')}
                placement="bottom"
            >
                <button
                    onClick={()=>{
                        takeSnapshot('resize component');
                        resizeComponentToLength(nodeLength-1);
                    }}
                ><ShrinkOutlined rotate={45+rotation}/></button>
            </Tooltip>
            }
            { compData.technicalID=="SolderJoint" &&
            <Tooltip
                title={t('tooltip.selectColor')}
                placement="bottom"
            >
                <ColorPicker
                  defaultValue={colorNameToRGBString(compData.handles[0].borderColor)}
                  //styles={{ popupOverlayInner: { width: 480 } }}
                  presets={WIRE_COLOR_PICKER_PRESETS}
                  panelRender={customColorPanelRender}
                  size={"small"}
                  //disabledAlpha={true}
                  open={openColorPicker}
                  onOpenChange={(open) => {
                    if(open) endEdit();
                    setOpenColorPicker(open);
                  }}
                  //format={"rgb"}
                  onChange={(_,color)=>{
                    recordEdit(`${id}:color`);
                    const newHandles=structuredClone(compData.handles);
                    newHandles[0].borderColor=color;
                    newHandles[0].changeColorAutomatically=false;
                    updateComponent(id, {handles: newHandles});
                    setOpenColorPicker(false);
                  }}
                  style={{zoom: 1}}
                />
            </Tooltip>
            }
            { compData.changableColor &&
                <Tooltip
                    title={t('tooltip.selectColor')}
                    placement="bottom"
                >
                    <ColorPicker
                    defaultValue={colorNameToRGBString(compData.color || "black")}
                    size={"small"}
                    //disabledAlpha={true}
                    onOpenChange={(open) => {
                        if(open) endEdit();
                        setOpenColorPicker(open);
                    }}
                    //format={"rgb"}
                    onChange={(_,color)=>{
                        recordEdit(`${id}:color`);
                        updateComponent(id, {color: color});
                    }}
                    style={{zoom: 1}}
                    />
                </Tooltip>
            }
            { compData.changableTextColor &&
                <Tooltip
                    title={t('tooltip.selectColor')}
                    placement="bottom"
                >
                    <ColorPicker
                    defaultValue={colorNameToRGBString(compData.textColor || "black")}
                    size={"small"}
                    //disabledAlpha={true}
                    onOpenChange={(open) => {
                        if(open) endEdit();
                        setOpenColorPicker(open);
                    }}
                    //format={"rgb"}
                    onChange={(_,color)=>{
                        recordEdit(`${id}:textColor`);
                        updateComponent(id, {textColor: color});
                    }}
                    style={{zoom: 1}}
                    />
                </Tooltip>
            }

            { compData.changableColor && compData.onlyBorder &&
                <Tooltip
                    title={t('tooltip.switchFilled')}
                    placement="bottom"
                >
                    <button
                    onClick={()=>{
                        takeSnapshot('update component fill');
                        updateComponent(id, {onlyBorder: false});
                        updateNodeInternals(id);
                    }}
                    ><BorderOutlined /></button>
                </Tooltip>
            }
             { compData.changableColor && !compData.onlyBorder &&
                <Tooltip
                    title={t('tooltip.switchFilled')}
                    placement="bottom"
                >
                        <button
                        onClick={()=>{
                            takeSnapshot('update component fill');
                            updateComponent(id, {onlyBorder: true});
                            updateNodeInternals(id);
                        }}
                    ><XFilled /></button>
                </Tooltip>
            }
            { isInfoNode &&
                <Tooltip
                    title={t('tooltip.toggleBold')}
                    placement="bottom"
                >
                    <button
                        onClick={()=>{
                            takeSnapshot('update text style');
                            updateComponent(id, {infoTextBold: !infoTextBold});
                        }}
                        style={{
                            backgroundColor: infoTextBold ? "#e6f4ff" : undefined,
                        }}
                    ><BoldOutlined /></button>
                </Tooltip>
            }
            { isInfoNode &&
                <Tooltip
                    title={t('tooltip.textAlign')}
                    placement="bottom"
                >
                    <Segmented
                        className='nopan nodrag'
                        size='small'
                        value={infoTextAlign}
                        options={infoTextAlignOptions}
                        onChange={(value)=>{
                            takeSnapshot('update text alignment');
                            updateComponent(id, {infoTextAlign: value as TextAlignType});
                        }}
                    />
                </Tooltip>
            }
            { isInfoNode &&
                <Tooltip
                    title={t('tooltip.selectFont')}
                    placement="bottom"
                >
                    <Select
                        className='nopan nodrag'
                        size='small'
                        value={infoTextFontFamily}
                        options={infoTextFontOptions}
                        popupMatchSelectWidth={false}
                        style={{
                            minWidth: 92,
                        }}
                        onChange={(value)=>{
                            takeSnapshot('update text font');
                            updateComponent(id, {infoTextFontFamily: value});
                        }}
                    />
                </Tooltip>
            }
            { isInfoNode &&
                <Tooltip
                    title={t('tooltip.textSize')}
                    placement="bottom"
                >
                    <InputNumber
                        className='nopan nodrag'
                        size='small'
                        min={8}
                        max={72}
                        value={infoTextSize}
                        suffix="px"
                        style={{
                            width: 92,
                        }}
                        onFocus={endEdit}
                        onChange={(value)=>{
                            recordEdit(`${id}:textSize`);
                            updateComponent(id, {infoTextSize: value || 12});
                        }}
                    />
                </Tooltip>
            }
        </NodeToolbar>
    );
}
