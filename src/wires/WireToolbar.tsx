import { useMemo, useState } from 'react';
import { EdgeToolbar, useReactFlow, useViewportStore, type Edge, type Node } from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import { InputNumber, Flex, Tooltip, Popover, ColorPicker, Radio, Select } from 'antd';
import Icon, {
  BranchesOutlined, ColumnWidthOutlined, DeleteOutlined, InfoCircleOutlined, ShareAltOutlined,
} from '@ant-design/icons';

import LineWidthSvg from '../icons/linewidth.svg?react';
import CrosssectionSvg from '../icons/crosssection.svg?react';
import type { ComponentDataType, EdgeDataType } from '../types.ts';
import { createDiagramCheckContext } from '../check/checkContext.ts';
import { WireInfoNode } from '../components/catalog/internalTemplates.ts';
import {
  addComponent,
  deleteElements,
  updateWire,
  updateWireAndInfo,
  updateWiresAndJoin,
} from '../diagram/diagramActions.ts';
import { useDiagramStore } from '../diagram/diagramStore.ts';
import { createElementId } from '../utils/elementIds.ts';
import { useZustandStore } from '../utils/pathfinder_functions.ts';
import { routeWireWithPathfinder } from '../utils/rotateWireRouting.ts';
import { useUiStore } from '../utils/uiStore.ts';
import { useUndoRedo } from '../utils/undoRedo.tsx';
import { colorNameToRGBString } from '../utils/utils_functions.ts';
import { WIRE_COLOR_PICKER_PRESETS, customColorPanelRender } from '../utils/wireColors';
import {
  DEFAULT_USB_WIRE_AWG,
  GENERAL_WIRE_AWG_PRESETS,
  GENERAL_WIRE_MM2_PRESETS,
  USB_WIRE_AWG_PRESETS,
  USB_WIRE_MM2_PRESETS,
} from './wireDefaults.ts';
import { withComputedWireEndpoints, type WireGeometry } from './wireGeometry.ts';
import { placeWireToolbar, type WireToolbarAnchor } from './wireToolbarPlacement.ts';
import { aggregateWireValue, aggregatedValueOrUndefined } from './wireValues.ts';

const MIXED_WIRE_VALUE_PLACEHOLDER = "-";
// The toolbar keeps its screen size at every zoom (EdgeToolbar).
const BUTTON_STYLE = { fontSize: 14 };

type WireToolbarProps = {
  id: string;
  data: EdgeDataType;
  geometry: WireGeometry;
  /** Where the wire was pressed; the middle of the first segment if unknown. */
  anchor: WireToolbarAnchor | null;
  selectedNetworkEdgeIds: string[] | null;
  setSelectedNetworkEdgeIds: (edgeIds: string[] | null) => void;
};

/** Toolbar of the single selected wire. */
export function WireToolbar({
  id,
  data,
  geometry,
  anchor,
  selectedNetworkEdgeIds,
  setSelectedNetworkEdgeIds,
}: WireToolbarProps) {
  const { t } = useTranslation(['main']);
  const reactFlowInstance = useReactFlow();
  const { takeSnapshot, recordEdit, endEdit } = useUndoRedo();
  const pathFindingEnabled = useZustandStore((state) => state.pathFindingEnabled);
  const nodes = useDiagramStore((state) => state.nodes);
  const edges = useDiagramStore((state) => state.edges);
  // A zoom changes how much room the toolbar needs, so it is placed anew. Panning does not place it anew: it
  // moves with its wire, also out of view.
  const zoom = useViewportStore((state) => state.transform[2]);

  const flowElement = document.querySelector('.react-flow') as HTMLElement | null;
  const fallbackAnchor = { x: geometry.segments[0].labelX, y: geometry.segments[0].labelY, segmentIndex: 0 };
  const position = flowElement
    ? reactFlowInstance.screenToFlowPosition(placeWireToolbar({
      anchor: anchor ?? fallbackAnchor,
      segments: geometry.segments,
      cornerPoints: geometry.cornerPoints,
      flowRect: flowElement.getBoundingClientRect(),
      toScreen: reactFlowInstance.flowToScreenPosition,
    }))
    : { x: (anchor ?? fallbackAnchor).x + 5, y: (anchor ?? fallbackAnchor).y + 5 };

  const [openColorPicker, setOpenColorPicker] = useState(false);
  const [openWireCrosssection, setOpenWireCrosssection] = useState(false);

  const updateWireDataAndCollapseIfPossible = (
    patch: Partial<EdgeDataType>,
    wireInfoPatch?: Partial<ComponentDataType>,
    shouldTakeSnapshot = true,
  ) => {
    if(shouldTakeSnapshot) takeSnapshot('update wire');
    updateWiresAndJoin(new Set([id]), patch, wireInfoPatch);
  };

  // The net lookup builds the check context of the whole diagram: only when the diagram changes, not on every
  // pan or zoom of the canvas.
  const wireNet = useMemo(() => createDiagramCheckContext(
    nodes as Node<ComponentDataType>[],
    edges as Edge<EdgeDataType>[],
  ).elementaryNets.find((net) => net.edges.some((edge) => edge.id === id)), [edges, id, nodes]);

  const selectWireNetwork = () => {
    if(!wireNet) return;

    const networkEdgeIds = wireNet.edges.map((edge) => edge.id);
    setSelectedNetworkEdgeIds(networkEdgeIds);
    useUiStore.getState().setCheckMarks([], networkEdgeIds);
  };



  const clearSelectedWireNetwork = () => {
    setSelectedNetworkEdgeIds(null);
    useUiStore.getState().setCheckMarks([], []);
  };

  const updateSelectedNetworkWireData = (
    patch: Partial<EdgeDataType>,
    wireInfoPatch?: Partial<ComponentDataType>,
    shouldTakeSnapshot = true,
  ) => {
    const networkEdgeIds = new Set(selectedNetworkEdgeIds ?? []);
    if(networkEdgeIds.size === 0) {
      updateWireDataAndCollapseIfPossible(patch, wireInfoPatch, shouldTakeSnapshot);
      return;
    }

    if(shouldTakeSnapshot) takeSnapshot('update wire network');
    // The network stays marked; wires merged at a removed solder joint keep the mark.
    const ui = useUiStore.getState();
    ui.setCheckMarks(ui.checkNodeIds, [...ui.checkEdgeIds, ...networkEdgeIds]);
    const edges = updateWiresAndJoin(networkEdgeIds, patch, wireInfoPatch, {colorJoints: true});
    const markedEdgeIds = useUiStore.getState().checkEdgeIds;
    setSelectedNetworkEdgeIds(edges.filter((edge) => markedEdgeIds.has(edge.id)).map((edge) => edge.id));
  };

  const deleteSelectedNetwork = () => {
    const networkEdgeIds = selectedNetworkEdgeIds ?? [];
    takeSnapshot('delete');
    if(networkEdgeIds.length === 0) {
      deleteElements({edgeIds: [id]});
      return;
    }

    // Solder joints go with the network if no other wire leads to them.
    const networkEdgeIdSet = new Set(networkEdgeIds);
    const {nodes, edges} = useDiagramStore.getState();
    const deletableSolderJointIds = nodes.filter((node) => {
      if(node.data.technicalID !== "SolderJoint") return false;
      const wires = edges.filter((edge) => edge.source === node.id || edge.target === node.id);
      return wires.length > 0 && wires.every((edge) => networkEdgeIdSet.has(edge.id));
    }).map((node) => node.id);

    deleteElements({edgeIds: networkEdgeIds, nodeIds: deletableSolderJointIds});
    setSelectedNetworkEdgeIds(null);
  };

  const rerouteWireWithPathfinder = () => {
    if(selectedNetworkActive || !pathFindingEnabled) return;

    const edge = reactFlowInstance.getEdge(id);
    const edgeData = edge?.data as EdgeDataType | undefined;
    if(!edge || !edgeData) return;

    const currentNodes = reactFlowInstance.getNodes() as Node<ComponentDataType>[];
    const edgesWithEndpoints = withComputedWireEndpoints(currentNodes, reactFlowInstance.getEdges());
    const routingEdges = edgesWithEndpoints.filter((candidate) => candidate.id !== id);
    const route = routeWireWithPathfinder(
      currentNodes,
      routingEdges,
      edgesWithEndpoints.find((candidate) => candidate.id === id) ?? edge,
    );
    if(!route) return;

    takeSnapshot('reroute wire');
    updateWire(id, route);
  };

  const selectedNetworkActive = Boolean(selectedNetworkEdgeIds?.length);
  const selectableNetworkEdgeCount = wireNet?.edges.length ?? 0;
  const showWireNetworkButton = selectedNetworkActive || selectableNetworkEdgeCount > 1;
  const activeWireEdges = (edges as Edge<EdgeDataType>[]).filter((edge) => (
    selectedNetworkActive ? selectedNetworkEdgeIds?.includes(edge.id) : edge.id === id
  ));
  const activeWireWidth = aggregateWireValue(activeWireEdges, (edge) => edge.data?.width);
  const activeWireCrosssection = aggregateWireValue(activeWireEdges, (edge) => edge.data?.physCrosssection);
  const activeWireCrosssectionUnit = aggregateWireValue(activeWireEdges, (edge) => edge.data?.physCrosssectionUnit);
  const activeWireScopeUsesOnlyUsbPresets = (
    activeWireEdges.length > 0 &&
    activeWireEdges.every((edge) => edge.data?.physType === "usb")
  );
  const updateActiveWireScope = (
    patch: Partial<EdgeDataType>,
    wireInfoPatch?: Partial<ComponentDataType>,
    shouldTakeSnapshot = true,
  ) => {
    if(selectedNetworkActive) {
      updateSelectedNetworkWireData(patch, wireInfoPatch, shouldTakeSnapshot);
    } else {
      updateWireDataAndCollapseIfPossible(patch, wireInfoPatch, shouldTakeSnapshot);
    }
  };

  const contentPhysLineLength = (
    <InputNumber
      size={zoom<0.7?"large":"small"}
      style={{ width: "10em"}}
      suffix="m"
      defaultValue={(data.physLength || 0.1) as number}
      min={0.1} max={100}
      onFocus={endEdit}
      onChange={(value)=>{
        recordEdit(`${id}:wireLength`);
        if(selectedNetworkActive) {
          updateSelectedNetworkWireData(
            {physLength: value},
            {wireInfo_length: value},
            false,
          );
        } else {
          updateWireAndInfo(id, {physLength: value}, {wireInfo_length: value});
        }
      }}
    />
  );

  const contentLineWidth = (
    <>
    <Radio.Group
      value={aggregatedValueOrUndefined(activeWireWidth)}
      options={[
        { value: 1, label: "1px" },
        { value: 2, label: "2px" },
        { value: 3, label: "3px" },
        { value: 4, label: "4px" },
        { value: 5, label: "5px" },
        { value: 6, label: "6px" },
      ]}
      onChange={(e)=>{
        updateActiveWireScope({width: e.target.value});
      }}
    />
    </>
  );

  const crosssectionsMM2 = activeWireScopeUsesOnlyUsbPresets ? [...USB_WIRE_MM2_PRESETS] : [...GENERAL_WIRE_MM2_PRESETS];
  const crosssectionsAWG = activeWireScopeUsesOnlyUsbPresets ? [...USB_WIRE_AWG_PRESETS] : [...GENERAL_WIRE_AWG_PRESETS];
  const activeCrosssectionUnit = aggregatedValueOrUndefined(activeWireCrosssectionUnit);
  const activeCrosssectionOptions = activeCrosssectionUnit === "AWG" ? crosssectionsAWG : crosssectionsMM2;
  const activeCrosssectionValue = activeCrosssectionUnit
    ? aggregatedValueOrUndefined(activeWireCrosssection)
    : undefined;

  const contentPhysLineCrosssection = (
    <>
    <Select
      value={activeCrosssectionValue}
      placeholder={activeWireCrosssection.kind === 'mixed' ? MIXED_WIRE_VALUE_PLACEHOLDER : undefined}
      disabled={!activeCrosssectionUnit}
      options={activeCrosssectionOptions.map(val=>({label: String(val), value: val}))}
      style={{width:100}}
      onChange={(value)=>{
        updateActiveWireScope(
          {physCrosssection: value},
          {wireInfo_crosssection: value},
        );
        setOpenWireCrosssection(false);
      }}
    />
    &nbsp;
    <Select
      value={aggregatedValueOrUndefined(activeWireCrosssectionUnit)}
      placeholder={activeWireCrosssectionUnit.kind === 'mixed' ? MIXED_WIRE_VALUE_PLACEHOLDER : undefined}
      options={[
        {value: "mm2", label: "mm2"},
        {value: "AWG", label: "AWG"},
      ]}
      style={{width:70}}
      onChange={(value)=>{
        const physCrosssectionvalue = value === "mm2"
          ? crosssectionsMM2[0]
          : activeWireScopeUsesOnlyUsbPresets
            ? DEFAULT_USB_WIRE_AWG
            : crosssectionsAWG[3];
        updateActiveWireScope(
          {physCrosssection: physCrosssectionvalue, physCrosssectionUnit: value},
          {wireInfo_crosssectionUnit: value, wireInfo_crosssection: physCrosssectionvalue},
        );
        //setOpenWireCrosssection(false);
      }}
    />
    </>
  );

  return (
    <EdgeToolbar
      edgeId={id}
      x={position.x}
      y={position.y}
      alignX="left"
      alignY="top"
      isVisible
      className="nopan nodrag"
      style={{ zIndex: 1000 }}
    >
      <Flex>
      <Tooltip
        title={t('tooltip.deleteWire')}
        placement="bottom"
      >
        <button
          style={BUTTON_STYLE}
          onClick={()=>{
              deleteSelectedNetwork();
          }}
        ><DeleteOutlined/></button>
      </Tooltip>
      <Tooltip
        title={t('tooltip.selectColor')}
        placement="bottom" 
      >
        <ColorPicker
          defaultValue={colorNameToRGBString(data.color as string)}
          presets={WIRE_COLOR_PICKER_PRESETS}
          panelRender={customColorPanelRender}
          size={"small"}
          open={openColorPicker}
          onOpenChange={(open) => {
            if(open) endEdit();
            setOpenColorPicker(open);
          }}
          onChange={(_,color)=>{
            recordEdit(`${id}:wireColor`);
            updateActiveWireScope(
              {color: color, color_selected: color},
              {wireInfo_color: color},
              false,
            );
            setOpenColorPicker(false);
          }}
        />
      </Tooltip>
      {!selectedNetworkActive &&
        <Popover
          content={contentPhysLineLength}
          title={t('popover.selectWireLength')}
          trigger="click"
        >
          <Tooltip
            title={t('tooltip.selectWireLength')}
            placement="bottom"
          >
            <button
          style={BUTTON_STYLE}
              ><ColumnWidthOutlined/></button>
          </Tooltip>
        </Popover>
      }
      <Popover
        content={contentLineWidth}
        title={t('popover.selectWireWidth')}
        trigger="click"
      >
        <Tooltip
          title={t('tooltip.selectWireWidth')}
          placement="bottom"
        >
          <button
          style={BUTTON_STYLE}
            ><Icon component={LineWidthSvg} /></button>
        </Tooltip>
      </Popover>
      <Popover
        content={contentPhysLineCrosssection}
        title={t('popover.selectWireCrossSection')}
        trigger="click"
        open={openWireCrosssection}
        onOpenChange={(open) => setOpenWireCrosssection(open)}
      >
        <Tooltip
          title={t('tooltip.selectWireCrossSection')}
          placement="bottom"
        >
          <button
          style={BUTTON_STYLE}
            ><Icon component={CrosssectionSvg} /></button>
        </Tooltip>
      </Popover>
      {!selectedNetworkActive &&
        <Tooltip
          title={t('tooltip.putWireInfoNode')}
          placement="bottom"
        >
          <button
          style={BUTTON_STYLE}
            onClick={()=>{
                const nodes=reactFlowInstance.getNodes();
                if(nodes.filter((node)=>node.data.wireInfoForNodeId==id && node.data.technicalID=="WireInfoNode").length==0) {
                  takeSnapshot('add wire info');
                  const newNode = structuredClone(WireInfoNode);
                  newNode.id = createElementId();
                  newNode.position = {x: position.x+20, y: position.y-20};
                  newNode.data.wireInfoForNodeId = id;
                  newNode.data.wireInfo_length = data.physLength;
                  newNode.data.wireInfo_crosssection = data.physCrosssection;
                  newNode.data.wireInfo_crosssectionUnit = data.physCrosssectionUnit;
                  newNode.data.wireInfo_color = data.color;
                  //console.log(data.physLength, data.physCrosssection, data.physCrosssectionUnit);
                  addComponent(newNode);
                }
            }}
          ><InfoCircleOutlined /></button>
        </Tooltip>
      }
      {!selectedNetworkActive && pathFindingEnabled &&
        <Tooltip
          title={t('tooltip.rerouteWire')}
          placement="bottom"
        >
          <button
          style={BUTTON_STYLE}
            onClick={rerouteWireWithPathfinder}
          ><BranchesOutlined /></button>
        </Tooltip>
      }
      {showWireNetworkButton &&
        <Tooltip
          title={t(selectedNetworkActive ? 'tooltip.clearWireNetwork' : 'tooltip.selectWireNetwork')}
          placement="bottom"
        >
          <button
            style={{
              ...BUTTON_STYLE,
              backgroundColor: selectedNetworkActive ? "#e6f4ff" : undefined,
            }}
            onClick={() => {
              if(selectedNetworkActive) {
                clearSelectedWireNetwork();
              } else {
                selectWireNetwork();
              }
            }}
          ><ShareAltOutlined /></button>
        </Tooltip>
      }
      </Flex>
    </EdgeToolbar>
  );
}
