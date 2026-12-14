import type { Edge, Node } from "@xyflow/react";

import i18next from "../i18n";
import { createDiagramCheckContext } from "../check/checkContext";
import type { CheckHandle, CheckNet, CheckNetClassification } from "../check/checkContext";
import type { ComponentDataType, EdgeDataType, HandleDataType } from "../types";
import { calculateCopperWireResistanceFromEdgeData } from "./wireResistance";
import { resolveLedSimulationOptionParameter } from "./ledStripSimulationOptions";
import { getAnalogLedCurrentCurveParameters, resolveAnalogLedSimulationValue } from "./analogLedSimulationOptions";
import type {
  ComponentSimulationElementUse,
  ComponentSimulationElementType,
  SimulationCheckIssue,
  SimulationCheckNetRef,
  SimulationCircuitNode,
  SimulationComponent,
  SimulationElement,
  SimulationIssueMessage,
  SimulationModel,
  SimulationNetClassification,
  SimulationParameterPrimitive,
  SimulationParameterRef,
  SimulationPin,
  SimulationPinRole,
  SimulationSettings,
  SimulationVirtualPin,
  SimulationWireElement,
  UsbPowerPairSimulationPort,
} from "./simulationTypes";

export type BuildSimulationModelResult =
  | {ok: true; model: SimulationModel; issues: SimulationCheckIssue[]}
  | {ok: false; issues: SimulationCheckIssue[]};

const DEFAULT_SIMULATION_SETTINGS: SimulationSettings = {
  ledColorMode: "RGB_WHITE",
  brightnessPercent: 100,
};

const pinId = (nodeId: string, handleId: string) => `${nodeId}::${handleId}`;
const virtualTerminalPinId = (nodeId: string, portId: string, terminalName: string) => (
  `${nodeId}::simulation-port:${portId}:${terminalName}`
);

class UnionFind {
  private parent = new Map<string, string>();

  add(value: string) {
    if(!this.parent.has(value)) {
      this.parent.set(value, value);
    }
  }

  find(value: string): string {
    const parent = this.parent.get(value);
    if(parent === undefined || parent === value) {
      return value;
    }

    const root = this.find(parent);
    this.parent.set(value, root);
    return root;
  }

  union(a: string, b: string) {
    this.add(a);
    this.add(b);

    const rootA = this.find(a);
    const rootB = this.find(b);

    if(rootA !== rootB) {
      this.parent.set(rootB, rootA);
    }
  }

  values() {
    return Array.from(this.parent.keys());
  }
}

const isHiddenByCondition = (node: Node<ComponentDataType>, handle: HandleDataType) => (
  handle.hideConditions?.some((condition) => {
    const selectedValue = node.data.selectFields?.find((field) => (
      field.technicalID === condition.selectHID
    ))?.selectedValue;

    return selectedValue !== undefined && condition.values.includes(selectedValue);
  }) || false
);

const visibleHandles = (node: Node<ComponentDataType>) => (
  [
    ...(node.data.handles || []),
    ...(node.data.repeatedHandleArray || []),
  ].filter((handle) => !isHiddenByCondition(node, handle))
);

const allHandles = (node: Node<ComponentDataType>) => [
  ...(node.data.handles || []),
  ...(node.data.repeatedHandleArray || []),
];

const isPassiveJoinNode = (node: Node<ComponentDataType>) => (
  ["SolderJoint", "WAGO_2X", "WAGO_3X", "WAGO_5X"].includes(node.data.technicalID)
);

const isDcIgnoredNoElementNode = (node: Node<ComponentDataType>) => (
  ["Kerko", "Elko"].includes(node.data.technicalID)
);

const handlePosition = (node: Node<ComponentDataType>, handle: HandleDataType) => ({
  x: node.position.x + handle.x,
  y: node.position.y + handle.y,
});

type DigitalLedSectionPlan = {
  sectionIndex: number;
  startIndex: number;
  endIndex: number;
  lengthM: number;
  distanceStartM: number;
  logicLedCount: number;
  supplyPinIds: string[];
  gndPinIds: string[];
};

type DigitalLedElementUse = Extract<ComponentSimulationElementUse, {type: "digitalLed"}>;

type DigitalLedElementPlan = {
  element: DigitalLedElementUse;
  parameters: Record<string, SimulationParameterPrimitive> | undefined;
  sections: DigitalLedSectionPlan[];
};

type AnalogLedColorChannelDef = {
  color: string;
  inTerminal: string;
  outTerminal: string;
  resistanceParam: string;
  seriesResistanceParam: string;
  currentCurveParam: string;
};

type AnalogLedSegmentPlan = {
  segmentIndex: number;
  supplyInPinId: string;
  supplyOutPinId: string;
  colorChannels: Array<{
    color: string;
    inPinId: string;
    outPinId: string;
    intermediatePinId: string;
  }>;
};

type AnalogLedSectionPlan = {
  sectionIndex: number;
  startIndex: number;
  endIndex: number;
  lengthM: number;
  distanceStartM: number;
  segmentCount: number;
  segments: AnalogLedSegmentPlan[];
};

type AnalogLedElementUse = Extract<ComponentSimulationElementUse, {type: "analogLed"}>;

type AnalogLedElementPlan = {
  element: AnalogLedElementUse;
  parameters: Record<string, SimulationParameterPrimitive> | undefined;
  colorChannels: AnalogLedColorChannelDef[];
  sections: AnalogLedSectionPlan[];
};

type UsbPowerPairPortRef = {
  node: Node<ComponentDataType>;
  port: UsbPowerPairSimulationPort;
  positivePinId: string;
  negativePinId: string;
};

type SimulationTerminalResolutionContext = {
  handleByPinId: Map<string, CheckHandle>;
  virtualTerminalPinByNodeId: Map<string, Map<string, string>>;
  hiddenVirtualTerminalByNodeId: Map<string, Set<string>>;
};

const isDigitalLedElement = (
  element: ComponentSimulationElementUse,
): element is DigitalLedElementUse => element.type === "digitalLed";

const isAnalogLedElement = (
  element: ComponentSimulationElementUse,
): element is AnalogLedElementUse => element.type === "analogLed";

const ANALOG_LED_COLOR_DEFS: AnalogLedColorChannelDef[] = [
  {color: "R", inTerminal: "R_In", outTerminal: "R_Out", resistanceParam: "redResistanceOhm", seriesResistanceParam: "redSeriesResistanceOhm", currentCurveParam: "redCurrentCurve"},
  {color: "G", inTerminal: "G_In", outTerminal: "G_Out", resistanceParam: "greenResistanceOhm", seriesResistanceParam: "greenSeriesResistanceOhm", currentCurveParam: "greenCurrentCurve"},
  {color: "B", inTerminal: "B_In", outTerminal: "B_Out", resistanceParam: "blueResistanceOhm", seriesResistanceParam: "blueSeriesResistanceOhm", currentCurveParam: "blueCurrentCurve"},
  {color: "W", inTerminal: "W_In", outTerminal: "W_Out", resistanceParam: "whiteResistanceOhm", seriesResistanceParam: "whiteSeriesResistanceOhm", currentCurveParam: "whiteCurrentCurve"},
  {color: "WW", inTerminal: "WW_In", outTerminal: "WW_Out", resistanceParam: "warmWhiteResistanceOhm", seriesResistanceParam: "warmWhiteSeriesResistanceOhm", currentCurveParam: "warmWhiteCurrentCurve"},
];

const detectAnalogLedColorChannels = (
  element: AnalogLedElementUse,
): AnalogLedColorChannelDef[] => {
  const terminalKeys = new Set(Object.keys(element.terminals));
  return ANALOG_LED_COLOR_DEFS.filter((def) => terminalKeys.has(def.inTerminal));
};

const netClassifications: Record<CheckNetClassification, SimulationNetClassification | undefined> = {
  gnd_net_type: "gnd",
  suppl_net_type: "supply",
  pwm_net_type: "pwm",
  digital_net_type: undefined,
  analog_net_type: undefined,
  audio_net_type: undefined,
  eth_net_type: undefined,
  usb_net_type: undefined,
  rs485_a_net_type: undefined,
  rs485_b_net_type: undefined,
  N_net_type: undefined,
  L_net_type: undefined,
  PE_net_type: undefined,
};

const mapNetClassifications = (classifications: CheckNetClassification[]) => (
  classifications.flatMap((classification) => {
    const mapped = netClassifications[classification];
    return mapped ? [mapped] : [];
  })
);

const pinRoleFromFunctions = (functions: string[]): SimulationPinRole => {
  if(functions.includes("gnd")) return "gnd";
  if(
    functions.includes("suppl_in") ||
    functions.includes("suppl_out") ||
    functions.includes("usb_power_out") ||
    functions.includes("usb_full")
  ) {
    return "supply";
  }
  if(
    functions.includes("pwm_out") ||
    functions.includes("pwm_in_R") ||
    functions.includes("pwm_in_G") ||
    functions.includes("pwm_in_B") ||
    functions.includes("pwm_in_W") ||
    functions.includes("pwm_in_WW")
  ) {
    return "pwm";
  }

  return "other";
};

const getInputFieldValue = (
  node: Node<ComponentDataType>,
  technicalID: string,
): SimulationParameterPrimitive | undefined => (
  node.data.inputFields?.find((field) => field.technicalID === technicalID)?.value
);

const getSelectFieldValue = (
  node: Node<ComponentDataType>,
  technicalID: string,
): SimulationParameterPrimitive | undefined => (
  node.data.selectFields?.find((field) => field.technicalID === technicalID)?.selectedValue
);

type IssueText = string | SimulationIssueMessage;

// Translation key below sidebar.simulation.issues; the UI translates it in the language it shows.
const text = (key: string, options?: SimulationIssueMessage["options"]): SimulationIssueMessage => ({
  key: `sidebar.simulation.issues.${key}`,
  options,
});

// English fallback for plain-text consumers (tests, logs). Fixed language: the simulation runs in a worker.
const englishText = (value: IssueText) => (
  typeof value === "string" ? value : String(i18next.getFixedT("en", "main")(value.key, value.options))
);

const issue = (
  id: string,
  title: IssueText,
  description: IssueText,
  targets?: SimulationCheckIssue["targets"],
  severity: SimulationCheckIssue["severity"] = "error",
): SimulationCheckIssue => ({
  id,
  severity,
  title: englishText(title),
  description: englishText(description),
  titleMessage: typeof title === "string" ? undefined : title,
  descriptionMessage: typeof description === "string" ? undefined : description,
  targets,
});

const isRelevantSimulationNet = (net: CheckNet | undefined) => (
  Boolean(net && mapNetClassifications(net.classifications).length > 0)
);

const resolveParameter = (
  ref: SimulationParameterRef,
  node: Node<ComponentDataType>,
  settings: SimulationSettings,
): {ok: true; value: SimulationParameterPrimitive} | {ok: false; message: IssueText; issue?: SimulationCheckIssue} => {
  if(typeof ref === "number" || typeof ref === "string" || typeof ref === "boolean") {
    return {ok: true, value: ref};
  }

  if("const" in ref) {
    return {ok: true, value: ref.const};
  }

  if("field" in ref) {
    const value = getInputFieldValue(node, ref.field);
    if(value !== undefined) return {ok: true, value};
    if(ref.default !== undefined) return {ok: true, value: ref.default};

    return {ok: false, message: text("parameterMissingInput.description", {field: ref.field})};
  }

  if("select" in ref) {
    const value = getSelectFieldValue(node, ref.select);
    if(value !== undefined) return {ok: true, value};
    if(ref.default !== undefined) return {ok: true, value: ref.default};

    return {ok: false, message: text("parameterMissingSelect.description", {select: ref.select})};
  }

  if("table" in ref) {
    const selector = resolveParameter(ref.by, node, settings);
    if(!selector.ok) return selector;

    const value = ref.table[String(selector.value)];
    if(value !== undefined) return {ok: true, value};
    if(ref.default !== undefined) return {ok: true, value: ref.default};

    return {ok: false, message: text("parameterNoTableValue.description", {value: String(selector.value)})};
  }

  if("ledCurve" in ref) {
    return {
      ok: true,
      value: ref.ledCurve,
    };
  }

  if("ledSimulationOption" in ref) {
    const result = resolveLedSimulationOptionParameter(node.data, node.id, ref.ledSimulationOption);
    if(result.ok) return result;

    return {
      ok: false,
      message: result.issue.description,
      issue: result.issue,
    };
  }

  if("analogLedSimulationValue" in ref) {
    const result = resolveAnalogLedSimulationValue(
      node.data.analogLedSimulationInputs,
      node.data.analogLedSimulationValues,
      node.id,
      ref.analogLedSimulationValue,
    );
    if(result.ok) return result;

    return {
      ok: false,
      message: result.issue.description,
      issue: result.issue,
    };
  }

  return {ok: false, message: text("parameterUnsupported.description")};
};

const isLedSimulationOptionRef = (ref: SimulationParameterRef | undefined) => (
  typeof ref === "object" &&
  ref !== null &&
  !Array.isArray(ref) &&
  "ledSimulationOption" in ref
);

const resolveParameters = (
  element: ComponentSimulationElementUse,
  node: Node<ComponentDataType>,
  settings: SimulationSettings,
  issues: SimulationCheckIssue[],
) => {
  const parameters = element.parameters;
  if(!parameters) return undefined;

  const resolved: Record<string, SimulationParameterPrimitive> = {};

  if(element.type === "digitalLed") {
    const digitalParameters = parameters as DigitalLedElementUse["parameters"];
    [
      ["supplyResistanceOhm", digitalParameters.supplyResistanceOhm],
      ["gndResistanceOhm", digitalParameters.gndResistanceOhm],
      ["currentCurve", digitalParameters.currentCurve],
    ].forEach(([key, ref]) => {
      if(isLedSimulationOptionRef(ref as SimulationParameterRef)) return;

      issues.push(issue(
        `simulation-led-options:${node.id}:${element.id}:${key}`,
        text("ledOptionsOutdated.title"),
        text("ledOptionsOutdated.description"),
        [{type: "node", nodeId: node.id}],
      ));
    });
  }

  Object.entries(parameters).forEach(([key, ref]) => {
    const result = resolveParameter(ref, node, settings);
    if(result.ok) {
      resolved[key] = result.value;
      return;
    }

    issues.push(result.issue ?? issue(
      `simulation-parameter:${node.id}:${element.id}:${key}`,
      text("parameterUnresolved.title"),
      result.message,
      [{type: "node", nodeId: node.id}],
    ));
  });

  return resolved;
};

const scaleDigitalLedParameters = (
  element: ComponentSimulationElementUse,
  node: Node<ComponentDataType>,
  parameters: Record<string, SimulationParameterPrimitive> | undefined,
  issues: SimulationCheckIssue[],
) => {
  if(element.type !== "digitalLed" || !parameters) {
    return parameters;
  }

  const physLedsPerLogicLed = parameters.physLedsPerLogicLed;
  if(typeof physLedsPerLogicLed !== "number" || !Number.isFinite(physLedsPerLogicLed) || physLedsPerLogicLed <= 0) {
    issues.push(issue(
      `simulation-led-grouping:${node.id}:${element.id}`,
      text("ledGroupingInvalid.title"),
      text("ledGroupingInvalid.description"),
      [{type: "node", nodeId: node.id}],
    ));
    return parameters;
  }

  const scaled = {...parameters};
  const supplyResistanceOhm = scaled.supplyResistanceOhm;
  const gndResistanceOhm = scaled.gndResistanceOhm;
  const ledsPerMeter = scaled.ledsPerMeter;

  if(typeof ledsPerMeter !== "number" || !Number.isFinite(ledsPerMeter) || ledsPerMeter <= 0) {
    issues.push(issue(
      `simulation-led-density:${node.id}:${element.id}`,
      text("ledDensityInvalid.title"),
      text("ledDensityInvalid.description"),
      [{type: "node", nodeId: node.id}],
    ));
    return parameters;
  }

  if(typeof supplyResistanceOhm === "number") {
    scaled.supplyResistanceOhm = supplyResistanceOhm * physLedsPerLogicLed / ledsPerMeter;
    scaled.supplyResistanceOhmPerMeter = supplyResistanceOhm;
  }

  if(typeof gndResistanceOhm === "number") {
    scaled.gndResistanceOhm = gndResistanceOhm * physLedsPerLogicLed / ledsPerMeter;
    scaled.gndResistanceOhmPerMeter = gndResistanceOhm;
  }

  scaled.logicLedsPerMeter = ledsPerMeter / physLedsPerLogicLed;
  scaled.currentScaleFactor = physLedsPerLogicLed;

  return scaled;
};

const terminalPinIds = (
  node: Node<ComponentDataType>,
  element: ComponentSimulationElementUse,
  resolutionContext: SimulationTerminalResolutionContext,
  issues: SimulationCheckIssue[],
): {status: "ok"; terminals: Record<string, string>} | {status: "ignored"} | {status: "invalid"} => {
  const terminals: Record<string, string> = {};
  let hasInvalidTerminal = false;
  let hasHiddenTerminal = false;

  Object.entries(element.terminals).forEach(([terminalName, handleId]) => {
    const virtualPinId = resolutionContext.virtualTerminalPinByNodeId.get(node.id)?.get(handleId);
    if(virtualPinId) {
      terminals[terminalName] = virtualPinId;
      return;
    }

    if(resolutionContext.hiddenVirtualTerminalByNodeId.get(node.id)?.has(handleId)) {
      hasHiddenTerminal = true;
      return;
    }

    const id = pinId(node.id, handleId);
    if(resolutionContext.handleByPinId.has(id)) {
      terminals[terminalName] = id;
      return;
    }

    const handle = allHandles(node).find((candidate) => candidate.hid === handleId);
    if(handle && isHiddenByCondition(node, handle)) {
      hasHiddenTerminal = true;
      return;
    }

    hasInvalidTerminal = true;
    issues.push(issue(
      `simulation-terminal:${node.id}:${element.id}:${terminalName}`,
      text("terminalMissingPin.title"),
      text("terminalMissingPin.description", {terminal: terminalName, handle: handleId}),
      [{type: "node", nodeId: node.id}],
    ));
  });

  if(hasInvalidTerminal) {
    return {status: "invalid"};
  }

  if(hasHiddenTerminal) {
    return {status: "ignored"};
  }

  return {status: "ok", terminals};
};

const unionShortBridgeTerminals = (
  nodes: Node<ComponentDataType>[],
  terminalResolutionContext: SimulationTerminalResolutionContext,
  unionFind: UnionFind,
  issues: SimulationCheckIssue[],
) => {
  nodes.forEach((node) => {
    node.data.simdata?.elements
      ?.filter((element) => element.type === "shortBridge")
      .forEach((element) => {
        const terminalResolution = terminalPinIds(node, element, terminalResolutionContext, issues);
        if(terminalResolution.status !== "ok") return;

        const a = terminalResolution.terminals.a;
        const b = terminalResolution.terminals.b;

        if(a && b) {
          unionFind.union(a, b);
        }
      });
  });
};

const unionPassiveJoinNodeTerminals = (
  nodes: Node<ComponentDataType>[],
  handleByPinId: Map<string, CheckHandle>,
  unionFind: UnionFind,
) => {
  nodes
    .filter(isPassiveJoinNode)
    .forEach((node) => {
      const nodePinIds = visibleHandles(node)
        .map((handle) => pinId(node.id, handle.hid))
        .filter((id) => handleByPinId.has(id));

      nodePinIds.slice(1).forEach((id) => {
        unionFind.union(nodePinIds[0], id);
      });
    });
};

const createSimulationCheckNetRef = (net: CheckNet): SimulationCheckNetRef => ({
  id: net.id,
  classifications: mapNetClassifications(net.classifications),
  pinIds: net.handles.map((handle) => pinId(handle.node.id, handle.handle.hid)),
  wireIds: net.edges.map((edge) => edge.id),
});

const collectUsbPowerPairPorts = (
  nodes: Node<ComponentDataType>[],
  handleByPinId: Map<string, CheckHandle>,
  unionFind: UnionFind,
  issues: SimulationCheckIssue[],
) => {
  const ports: UsbPowerPairPortRef[] = [];
  const virtualTerminalPinByNodeId = new Map<string, Map<string, string>>();
  const hiddenVirtualTerminalByNodeId = new Map<string, Set<string>>();
  const portByNodeHandle = new Map<string, UsbPowerPairPortRef>();

  nodes.forEach((node) => {
    const terminalMap = new Map<string, string>();
    const seenPortIds = new Set<string>();

    node.data.simdata?.ports?.forEach((port) => {
      if(port.type !== "usbPowerPair") return;

      if(seenPortIds.has(port.id)) {
        issues.push(issue(
          `simulation-port:${node.id}:${port.id}:duplicate`,
          text("portDuplicate.title"),
          text("portDuplicate.description", {port: port.id}),
          [{type: "node", nodeId: node.id}],
        ));
        return;
      }
      seenPortIds.add(port.id);

      const handle = handleByPinId.get(pinId(node.id, port.handle));
      if(!handle) {
        const rawHandle = allHandles(node).find((candidate) => candidate.hid === port.handle);
        if(rawHandle && isHiddenByCondition(node, rawHandle)) {
          const hiddenTerminals = hiddenVirtualTerminalByNodeId.get(node.id) ?? new Set<string>();
          hiddenTerminals.add(port.positiveTerminal);
          hiddenTerminals.add(port.negativeTerminal);
          hiddenVirtualTerminalByNodeId.set(node.id, hiddenTerminals);
        } else {
          issues.push(issue(
            `simulation-port:${node.id}:${port.id}:handle`,
            text("portMissingPin.title"),
            text("portMissingPin.description", {port: port.id, handle: port.handle}),
            [{type: "node", nodeId: node.id}],
          ));
        }
        return;
      }

      if(port.positiveTerminal === port.negativeTerminal) {
        issues.push(issue(
          `simulation-port:${node.id}:${port.id}:terminals`,
          text("portTerminalsInvalid.title"),
          text("portTerminalsInvalid.description"),
          [{type: "node", nodeId: node.id}],
        ));
        return;
      }

      const positivePinId = virtualTerminalPinId(node.id, port.id, "VBUS");
      const negativePinId = virtualTerminalPinId(node.id, port.id, "GND");
      unionFind.add(positivePinId);
      unionFind.add(negativePinId);
      terminalMap.set(port.positiveTerminal, positivePinId);
      terminalMap.set(port.negativeTerminal, negativePinId);

      const portRef = {
        node,
        port,
        positivePinId,
        negativePinId,
      };
      ports.push(portRef);
      portByNodeHandle.set(`${node.id}:${port.handle}`, portRef);
    });

    if(terminalMap.size > 0) {
      virtualTerminalPinByNodeId.set(node.id, terminalMap);
    }
  });

  return {
    ports,
    portByNodeHandle,
    virtualTerminalPinByNodeId,
    hiddenVirtualTerminalByNodeId,
  };
};

const collectReferenceCandidate = (
  element: ComponentSimulationElementUse,
  node: Node<ComponentDataType>,
  settings: SimulationSettings,
  terminalResolutionContext: SimulationTerminalResolutionContext,
  issues: SimulationCheckIssue[],
) => {
  if(element.type !== "voltageSource") return undefined;

  const terminalResolution = terminalPinIds(node, element, terminalResolutionContext, issues);
  if(terminalResolution.status !== "ok") return undefined;

  const currentLimit = resolveParameter(element.parameters.currentLimitA, node, settings);
  if(!currentLimit.ok || typeof currentLimit.value !== "number") return undefined;

  return {
    currentLimitA: currentLimit.value,
    sourceId: `${node.id}:${element.id}`,
    negativePinId: terminalResolution.terminals.negative,
  };
};

const voltageSourceCircuitTerminals = (element: SimulationElement) => {
  if(element.type === "voltageSource") {
    return {
      positive: element.terminals.positive,
      negative: element.terminals.negative,
      voltageV: typeof element.parameters?.voltageV === "number" ? element.parameters.voltageV : undefined,
    };
  }

  if(element.type === "dcdcConverter") {
    return {
      positive: element.terminals.outPositive,
      negative: element.terminals.outNegative,
      voltageV: typeof element.parameters?.outputVoltageV === "number" ? element.parameters.outputVoltageV : undefined,
    };
  }

  return undefined;
};

const addVoltageSourceConflictIssues = (
  elements: SimulationElement[],
  issues: SimulationCheckIssue[],
) => {
  const voltageToleranceV = 0.0005;
  const sourceGroups = new Map<string, Array<{element: SimulationElement; voltageV: number}>>();

  elements.forEach((element) => {
    const source = voltageSourceCircuitTerminals(element);
    if(!source?.positive || !source.negative || source.voltageV === undefined) return;

    const key = `${source.positive}->${source.negative}`;
    const group = sourceGroups.get(key) ?? [];
    group.push({element, voltageV: source.voltageV});
    sourceGroups.set(key, group);
  });

  sourceGroups.forEach((group, key) => {
    const reference = group[0];
    const hasConflict = group.some((candidate) => (
      Math.abs(candidate.voltageV - reference.voltageV) > voltageToleranceV
    ));
    if(!hasConflict) return;

    issues.push(issue(
      `simulation-voltage-source-conflict:${key}`,
      text("voltageSourceConflict.title"),
      text("voltageSourceConflict.description"),
      group.map(({element}) => ({type: "element", elementId: element.id})),
    ));
  });
};

const simulationPinId = (
  nodeId: string,
  elementId: string,
  rail: "supply" | "gnd",
  segment: string,
  index: number,
) => `${nodeId}::simulation:${elementId}:${rail}:${segment}:${index}`;

const middleHandleId = (baseHandleId: string, index: number) => `${baseHandleId}_middle_${index}`;

const terminalBaseHandleId = (handleId: string) => (
  handleId.replace(/_(start|end)$/, "")
);

const sortedLedPhysLengths = (
  node: Node<ComponentDataType>,
  requiredBoundaryIndexes: Set<number>,
) => {
  const nodeLength = node.data.nodeLength || 1;
  const byStartIndex = new Map<number, number | undefined>();
  byStartIndex.set(0, undefined);

  node.data.physLengths?.forEach((physLength) => {
    if(
      Number.isInteger(physLength.startIndex) &&
      physLength.startIndex >= 0 &&
      physLength.startIndex < nodeLength
    ) {
      byStartIndex.set(physLength.startIndex, physLength.length);
    }
  });

  requiredBoundaryIndexes.forEach((startIndex) => {
    if(startIndex > 0 && startIndex < nodeLength && !byStartIndex.has(startIndex)) {
      byStartIndex.set(startIndex, undefined);
    }
  });

  return Array.from(byStartIndex.entries())
    .map(([startIndex, length]) => ({startIndex, length}))
    .sort((a, b) => a.startIndex - b.startIndex);
};

const connectedMiddleBoundaryIndexes = (
  node: Node<ComponentDataType>,
  edges: Edge<EdgeDataType>[],
  baseHandleIds: string[],
) => {
  const baseHandleIdSet = new Set(baseHandleIds);
  const indexes = new Set<number>();

  edges.forEach((edge) => {
    const handleId = edge.source === node.id ? edge.sourceHandle : edge.target === node.id ? edge.targetHandle : undefined;
    if(!handleId) return;

    const match = /^(.+)_middle_(\d+)$/.exec(handleId);
    if(!match || !baseHandleIdSet.has(match[1])) return;

    indexes.add(Number(match[2]));
  });

  return indexes;
};

const findMiddleHandlePinId = (
  node: Node<ComponentDataType>,
  baseHandleId: string,
  boundaryIndex: number,
) => {
  const expectedHandleId = middleHandleId(baseHandleId, boundaryIndex);
  const handle = visibleHandles(node).find((candidate) => (
    candidate.hid === expectedHandleId ||
    (candidate.repeatIndex === boundaryIndex && candidate.hid === expectedHandleId)
  ));

  return handle ? pinId(node.id, handle.hid) : undefined;
};

const collectLedBoundaryPinId = (
  node: Node<ComponentDataType>,
  element: DigitalLedElementUse,
  rail: "supply" | "gnd",
  boundaryIndex: number,
  terminalPins: Record<string, string>,
  unionFind: UnionFind,
) => {
  const nodeLength = node.data.nodeLength || 1;

  if(rail === "supply") {
    if(boundaryIndex === 0) return terminalPins.supplyIn;
    if(boundaryIndex === nodeLength) return terminalPins.supplyOut;
  } else {
    if(boundaryIndex === 0) return terminalPins.gndIn;
    if(boundaryIndex === nodeLength) return terminalPins.gndOut;
  }

  const boundaryPinId = simulationPinId(node.id, element.id, rail, "boundary", boundaryIndex);
  unionFind.add(boundaryPinId);

  const terminalName = rail === "supply" ? "supplyIn" : "gndIn";
  const baseHandleId = terminalBaseHandleId(String(element.terminals[terminalName]));
  const concreteMiddlePinId = findMiddleHandlePinId(node, baseHandleId, boundaryIndex);

  if(concreteMiddlePinId) {
    unionFind.union(boundaryPinId, concreteMiddlePinId);
  }

  return boundaryPinId;
};

const analogLedBoundaryHandleId = (
  element: AnalogLedElementUse,
  channel: string,
  boundaryIndex: number,
  nodeLength: number,
) => {
  if(channel === "supply") {
    if(boundaryIndex === 0) return String(element.terminals.supplyIn);
    if(boundaryIndex === nodeLength) return String(element.terminals.supplyOut);
    return middleHandleId(terminalBaseHandleId(String(element.terminals.supplyIn)), boundaryIndex);
  }

  const inKey = `${channel}_In`;
  const outKey = `${channel}_Out`;
  if(boundaryIndex === 0) return String(element.terminals[inKey]);
  if(boundaryIndex === nodeLength) return String(element.terminals[outKey]);
  return middleHandleId(terminalBaseHandleId(String(element.terminals[inKey])), boundaryIndex);
};

const analogLedBoundaryPosition = (
  node: Node<ComponentDataType>,
  handleId: string,
  boundaryIndex: number,
  channel: string,
) => {
  const handle = visibleHandles(node).find((candidate) => candidate.hid === handleId);
  if(handle) return handlePosition(node, handle);

  const width = node.measured?.width ?? node.width ?? node.data.image?.width ?? 0;
  const height = node.measured?.height ?? node.height ?? node.data.image?.height ?? 0;
  const nodeLength = node.data.nodeLength || 1;
  const x = node.position.x + width * Math.min(1, Math.max(0, boundaryIndex / nodeLength));
  const y = node.position.y + (channel === "supply" ? height * 0.25 : height * 0.75);

  return {x, y};
};

const collectAnalogLedBoundaryPinId = (
  node: Node<ComponentDataType>,
  element: AnalogLedElementUse,
  channel: string,
  boundaryIndex: number,
  terminalPins: Record<string, string>,
  unionFind: UnionFind,
) => {
  const nodeLength = node.data.nodeLength || 1;

  if(channel === "supply") {
    if(boundaryIndex === 0) return terminalPins.supplyIn;
    if(boundaryIndex === nodeLength) return terminalPins.supplyOut;
  } else {
    const inKey = `${channel}_In`;
    const outKey = `${channel}_Out`;
    if(boundaryIndex === 0) return terminalPins[inKey];
    if(boundaryIndex === nodeLength) return terminalPins[outKey];
  }

  const boundaryPinId = `${node.id}::simulation:${element.id}:${channel}:boundary:${boundaryIndex}`;
  unionFind.add(boundaryPinId);

  const terminalName = channel === "supply" ? "supplyIn" : `${channel}_In`;
  const baseHandleId = terminalBaseHandleId(String(element.terminals[terminalName]));
  const concreteMiddlePinId = findMiddleHandlePinId(node, baseHandleId, boundaryIndex);

  if(concreteMiddlePinId) {
    unionFind.union(boundaryPinId, concreteMiddlePinId);
  }

  return boundaryPinId;
};

const collectDigitalLedElementPlans = (
  nodes: Node<ComponentDataType>[],
  edges: Edge<EdgeDataType>[],
  settings: SimulationSettings,
  terminalResolutionContext: SimulationTerminalResolutionContext,
  unionFind: UnionFind,
  issues: SimulationCheckIssue[],
) => {
  const plans = new Map<string, DigitalLedElementPlan>();

  nodes.forEach((node) => {
    node.data.simdata?.elements
      ?.filter(isDigitalLedElement)
      .forEach((element) => {
        const terminalResolution = terminalPinIds(node, element, terminalResolutionContext, issues);
        if(terminalResolution.status !== "ok") return;

        const resolvedParameters = resolveParameters(element, node, settings, issues);
        const parameters = scaleDigitalLedParameters(element, node, resolvedParameters, issues);
        const ledsPerMeter = parameters?.ledsPerMeter;
        const physLedsPerLogicLed = parameters?.physLedsPerLogicLed;

        if(
          typeof ledsPerMeter !== "number" ||
          typeof physLedsPerLogicLed !== "number" ||
          !Number.isFinite(ledsPerMeter) ||
          !Number.isFinite(physLedsPerLogicLed) ||
          ledsPerMeter <= 0 ||
          physLedsPerLogicLed <= 0
        ) {
          issues.push(issue(
            `simulation-led-segments:${node.id}:${element.id}:parameters`,
            text("ledSegmentationFailed.title"),
            text("ledSegmentationFailed.description"),
            [{type: "node", nodeId: node.id}],
          ));
          return;
        }

        const nodeLength = node.data.nodeLength || 1;
        const physLengths = sortedLedPhysLengths(
          node,
          connectedMiddleBoundaryIndexes(node, edges, [
            terminalBaseHandleId(element.terminals.supplyIn),
            terminalBaseHandleId(element.terminals.gndIn),
          ]),
        );
        let distanceStartM = 0;
        const sections = physLengths.flatMap((physLength, index): DigitalLedSectionPlan[] => {
          const endIndex = physLengths[index + 1]?.startIndex ?? nodeLength;
          const lengthM = physLength.length;

          if(typeof lengthM !== "number" || !Number.isFinite(lengthM) || lengthM <= 0) {
            issues.push(issue(
              `simulation-led-segments:${node.id}:${element.id}:${physLength.startIndex}:length`,
              text("ledSegmentLengthMissing.title"),
              text("ledSegmentLengthMissing.description", {index: physLength.startIndex}),
              [{type: "node", nodeId: node.id}],
            ));
            return [];
          }

          const logicLedCount = Math.round(lengthM * ledsPerMeter / physLedsPerLogicLed);
          if(logicLedCount <= 0) {
            distanceStartM += lengthM;
            return [];
          }

          const supplyPinIds = Array.from({length: logicLedCount + 1}, (_unused, ledIndex) => {
            if(ledIndex === 0) {
              return collectLedBoundaryPinId(
                node,
                element,
                "supply",
                physLength.startIndex,
                terminalResolution.terminals,
                unionFind,
              );
            }
            if(ledIndex === logicLedCount) {
              return collectLedBoundaryPinId(
                node,
                element,
                "supply",
                endIndex,
                terminalResolution.terminals,
                unionFind,
              );
            }

            const id = simulationPinId(node.id, element.id, "supply", `${physLength.startIndex}:led`, ledIndex);
            unionFind.add(id);
            return id;
          });

          const gndPinIds = Array.from({length: logicLedCount + 1}, (_unused, ledIndex) => {
            if(ledIndex === 0) {
              return collectLedBoundaryPinId(
                node,
                element,
                "gnd",
                physLength.startIndex,
                terminalResolution.terminals,
                unionFind,
              );
            }
            if(ledIndex === logicLedCount) {
              return collectLedBoundaryPinId(
                node,
                element,
                "gnd",
                endIndex,
                terminalResolution.terminals,
                unionFind,
              );
            }

            const id = simulationPinId(node.id, element.id, "gnd", `${physLength.startIndex}:led`, ledIndex);
            unionFind.add(id);
            return id;
          });

          const section: DigitalLedSectionPlan = {
            sectionIndex: index,
            startIndex: physLength.startIndex,
            endIndex,
            lengthM,
            distanceStartM,
            logicLedCount,
            supplyPinIds,
            gndPinIds,
          };
          distanceStartM += lengthM;
          return [section];
        });

        plans.set(`${node.id}:${element.id}`, {
          element,
          parameters,
          sections,
        });
      });
  });

  return plans;
};

const collectAnalogLedElementPlans = (
  nodes: Node<ComponentDataType>[],
  edges: Edge<EdgeDataType>[],
  settings: SimulationSettings,
  terminalResolutionContext: SimulationTerminalResolutionContext,
  unionFind: UnionFind,
  issues: SimulationCheckIssue[],
) => {
  const plans = new Map<string, AnalogLedElementPlan>();

  nodes.forEach((node) => {
    node.data.simdata?.elements
      ?.filter(isAnalogLedElement)
      .forEach((element) => {
        const terminalResolution = terminalPinIds(node, element, terminalResolutionContext, issues);
        if(terminalResolution.status !== "ok") return;

        const resolvedParameters = resolveParameters(element, node, settings, issues);
        const allColorChannels = detectAnalogLedColorChannels(element);

        // Filter color channels based on ledColorMode setting
        const activeColorSet = new Set<string>();
        const mode = settings.ledColorMode;
        if(mode === "R") activeColorSet.add("R");
        else if(mode === "G") activeColorSet.add("G");
        else if(mode === "B") activeColorSet.add("B");
        else if(mode === "RGB_WHITE") { activeColorSet.add("R"); activeColorSet.add("G"); activeColorSet.add("B"); }
        else if(mode === "SEPARATE_WHITE") {
          const hasW = allColorChannels.some((ch) => ch.color === "W");
          const hasWW = allColorChannels.some((ch) => ch.color === "WW");
          if(hasW) activeColorSet.add("W");
          else if(hasWW) activeColorSet.add("WW");
        }
        else if(mode === "SEPARATE_AND_RGB_WHITE") {
          activeColorSet.add("R"); activeColorSet.add("G"); activeColorSet.add("B");
          const hasW = allColorChannels.some((ch) => ch.color === "W");
          const hasWW = allColorChannels.some((ch) => ch.color === "WW");
          if(hasW) activeColorSet.add("W");
          else if(hasWW) activeColorSet.add("WW");
        }

        const colorChannels = allColorChannels.filter((ch) => activeColorSet.has(ch.color));

        if(colorChannels.length === 0) {
          issues.push(issue(
            `simulation-analog-led:${node.id}:${element.id}:no-colors`,
            text("analogLedNoColors.title"),
            text("analogLedNoColors.description"),
            [{type: "node", nodeId: node.id}],
          ));
          return;
        }

        const segmentsPerMeter = resolvedParameters?.segmentsPerMeter;
        if(typeof segmentsPerMeter !== "number" || !Number.isFinite(segmentsPerMeter) || segmentsPerMeter <= 0) {
          issues.push(issue(
            `simulation-analog-led:${node.id}:${element.id}:segmentsPerMeter`,
            text("analogLedSegmentsPerMeterInvalid.title"),
            text("analogLedSegmentsPerMeterInvalid.description"),
            [{type: "node", nodeId: node.id}],
          ));
          return;
        }

        const ledsInSeriesPerSegmentAndColor = resolvedParameters?.ledsInSeriesPerSegmentAndColor;
        if(typeof ledsInSeriesPerSegmentAndColor !== "number" || !Number.isFinite(ledsInSeriesPerSegmentAndColor) || ledsInSeriesPerSegmentAndColor <= 0) {
          issues.push(issue(
            `simulation-analog-led:${node.id}:${element.id}:ledsInSeries`,
            text("analogLedLedsInSeriesInvalid.title"),
            text("analogLedLedsInSeriesInvalid.description"),
            [{type: "node", nodeId: node.id}],
          ));
          return;
        }

        const nodeLength = node.data.nodeLength || 1;
        const allBaseHandleIds = [
          terminalBaseHandleId(element.terminals.supplyIn),
          ...colorChannels.map((ch) => terminalBaseHandleId(String(element.terminals[ch.inTerminal]))),
        ];
        const physLengths = sortedLedPhysLengths(
          node,
          connectedMiddleBoundaryIndexes(node, edges, allBaseHandleIds),
        );

        let distanceStartM = 0;
        const sections = physLengths.flatMap((physLength, index): AnalogLedSectionPlan[] => {
          const endIndex = physLengths[index + 1]?.startIndex ?? nodeLength;
          const lengthM = physLength.length;

          if(typeof lengthM !== "number" || !Number.isFinite(lengthM) || lengthM <= 0) {
            issues.push(issue(
              `simulation-analog-led:${node.id}:${element.id}:${physLength.startIndex}:length`,
              text("analogLedSegmentLengthMissing.title"),
              text("analogLedSegmentLengthMissing.description", {index: physLength.startIndex}),
              [{type: "node", nodeId: node.id}],
            ));
            return [];
          }

          const segmentCount = Math.round(lengthM * segmentsPerMeter);
          if(segmentCount <= 0) {
            distanceStartM += lengthM;
            return [];
          }

          const supplyPinIds = Array.from({length: segmentCount + 1}, (_unused, segIdx) => {
            if(segIdx === 0) {
              return collectAnalogLedBoundaryPinId(node, element, "supply", physLength.startIndex, terminalResolution.terminals, unionFind);
            }
            if(segIdx === segmentCount) {
              return collectAnalogLedBoundaryPinId(node, element, "supply", endIndex, terminalResolution.terminals, unionFind);
            }
            const id = `${node.id}::simulation:${element.id}:supply:seg-${physLength.startIndex}:${segIdx}`;
            unionFind.add(id);
            return id;
          });

          const colorPinIdsMap = new Map<string, string[]>();
          const intermediatePinIdsMap = new Map<string, string[]>();

          colorChannels.forEach((ch) => {
            const pins = Array.from({length: segmentCount + 1}, (_unused, segIdx) => {
              if(segIdx === 0) {
                return collectAnalogLedBoundaryPinId(node, element, ch.color, physLength.startIndex, terminalResolution.terminals, unionFind);
              }
              if(segIdx === segmentCount) {
                return collectAnalogLedBoundaryPinId(node, element, ch.color, endIndex, terminalResolution.terminals, unionFind);
              }
              const id = `${node.id}::simulation:${element.id}:${ch.color}:seg-${physLength.startIndex}:${segIdx}`;
              unionFind.add(id);
              return id;
            });
            colorPinIdsMap.set(ch.color, pins);

            const midPins = Array.from({length: segmentCount}, (_unused, segIdx) => {
              const id = `${node.id}::simulation:${element.id}:${ch.color}:mid-${physLength.startIndex}:${segIdx}`;
              unionFind.add(id);
              return id;
            });
            intermediatePinIdsMap.set(ch.color, midPins);
          });

          const segments: AnalogLedSegmentPlan[] = Array.from({length: segmentCount}, (_unused, segIdx) => ({
            segmentIndex: segIdx,
            supplyInPinId: supplyPinIds[segIdx],
            supplyOutPinId: supplyPinIds[segIdx + 1],
            colorChannels: colorChannels.map((ch) => ({
              color: ch.color,
              inPinId: colorPinIdsMap.get(ch.color)![segIdx],
              outPinId: colorPinIdsMap.get(ch.color)![segIdx + 1],
              intermediatePinId: intermediatePinIdsMap.get(ch.color)![segIdx],
            })),
          }));

          const section: AnalogLedSectionPlan = {
            sectionIndex: index,
            startIndex: physLength.startIndex,
            endIndex,
            lengthM,
            distanceStartM,
            segmentCount,
            segments,
          };
          distanceStartM += lengthM;
          return [section];
        });

        plans.set(`${node.id}:${element.id}`, {
          element,
          parameters: resolvedParameters,
          colorChannels,
          sections,
        });
      });
  });

  return plans;
};

const ledBoundaryHandleId = (
  element: DigitalLedElementUse,
  rail: "supply" | "gnd",
  boundaryIndex: number,
  nodeLength: number,
) => {
  if(rail === "supply") {
    if(boundaryIndex === 0) return String(element.terminals.supplyIn);
    if(boundaryIndex === nodeLength) return String(element.terminals.supplyOut);

    return middleHandleId(terminalBaseHandleId(String(element.terminals.supplyIn)), boundaryIndex);
  }

  if(boundaryIndex === 0) return String(element.terminals.gndIn);
  if(boundaryIndex === nodeLength) return String(element.terminals.gndOut);

  return middleHandleId(terminalBaseHandleId(String(element.terminals.gndIn)), boundaryIndex);
};

const ledBoundaryPosition = (
  node: Node<ComponentDataType>,
  handleId: string,
  boundaryIndex: number,
  rail: "supply" | "gnd",
) => {
  const handle = visibleHandles(node).find((candidate) => candidate.hid === handleId);
  if(handle) return handlePosition(node, handle);

  const width = node.measured?.width ?? node.width ?? node.data.image?.width ?? 0;
  const height = node.measured?.height ?? node.height ?? node.data.image?.height ?? 0;
  const nodeLength = node.data.nodeLength || 1;
  const x = node.position.x + width * Math.min(1, Math.max(0, boundaryIndex / nodeLength));
  const y = node.position.y + (rail === "supply" ? height * 0.25 : height * 0.75);

  return {x, y};
};

const createDigitalLedVirtualPins = (
  nodes: Node<ComponentDataType>[],
  digitalLedElementPlans: Map<string, DigitalLedElementPlan>,
  pinToCircuitNodeId: Map<string, string>,
) => {
  const virtualPins = new Map<string, SimulationVirtualPin>();
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  digitalLedElementPlans.forEach((plan, key) => {
    const [nodeId] = key.split(":");
    const node = nodeById.get(nodeId);
    if(!node) return;

    const nodeLength = node.data.nodeLength || 1;

    plan.sections.forEach((section) => {
      [
        {
          boundaryIndex: section.startIndex,
          supplyPinId: section.supplyPinIds[0],
          gndPinId: section.gndPinIds[0],
        },
        {
          boundaryIndex: section.endIndex,
          supplyPinId: section.supplyPinIds[section.supplyPinIds.length - 1],
          gndPinId: section.gndPinIds[section.gndPinIds.length - 1],
        },
      ].forEach((boundary) => {
        const supplyHandleId = ledBoundaryHandleId(plan.element, "supply", boundary.boundaryIndex, nodeLength);
        const gndHandleId = ledBoundaryHandleId(plan.element, "gnd", boundary.boundaryIndex, nodeLength);

        [
          {
            role: "supply" as const,
            handleId: supplyHandleId,
            pairedHandleId: gndHandleId,
            pinId: boundary.supplyPinId,
          },
          {
            role: "gnd" as const,
            handleId: gndHandleId,
            pairedHandleId: supplyHandleId,
            pinId: boundary.gndPinId,
          },
        ].forEach((virtualPin) => {
          const id = `${node.id}::virtual:${plan.element.id}:${virtualPin.role}:${boundary.boundaryIndex}`;
          if(virtualPins.has(id)) return;

          virtualPins.set(id, {
            id,
            nodeId: node.id,
            handleId: virtualPin.handleId,
            role: virtualPin.role,
            segmentBoundaryIndex: boundary.boundaryIndex,
            pairedHandleId: virtualPin.pairedHandleId,
            circuitNodeId: pinToCircuitNodeId.get(virtualPin.pinId),
            position: ledBoundaryPosition(node, virtualPin.handleId, boundary.boundaryIndex, virtualPin.role),
          });
        });
      });
    });
  });

  return Array.from(virtualPins.values());
};

const createAnalogLedVirtualPins = (
  nodes: Node<ComponentDataType>[],
  analogLedElementPlans: Map<string, AnalogLedElementPlan>,
  pinToCircuitNodeId: Map<string, string>,
) => {
  const virtualPins = new Map<string, SimulationVirtualPin>();
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  analogLedElementPlans.forEach((plan, key) => {
    const [nodeId] = key.split(":");
    const node = nodeById.get(nodeId);
    if(!node) return;

    const nodeLength = node.data.nodeLength || 1;

    plan.sections.forEach((section) => {
      [
        {
          boundaryIndex: section.startIndex,
          supplyPinId: section.segments[0].supplyInPinId,
        },
        {
          boundaryIndex: section.endIndex,
          supplyPinId: section.segments[section.segments.length - 1].supplyOutPinId,
        },
      ].forEach((boundary) => {
        const supplyHandleId = analogLedBoundaryHandleId(plan.element, "supply", boundary.boundaryIndex, nodeLength);
        const id = `${node.id}::virtual:${plan.element.id}:supply:${boundary.boundaryIndex}`;
        if(!virtualPins.has(id)) {
          virtualPins.set(id, {
            id,
            nodeId: node.id,
            handleId: supplyHandleId,
            role: "supply",
            kind: "ledBoundary",
            segmentBoundaryIndex: boundary.boundaryIndex,
            circuitNodeId: pinToCircuitNodeId.get(boundary.supplyPinId),
            position: analogLedBoundaryPosition(node, supplyHandleId, boundary.boundaryIndex, "supply"),
          });
        }

        plan.colorChannels.forEach((ch) => {
          const colorSeg = section.segments[0].colorChannels.find((c) => c.color === ch.color);
          if(!colorSeg) return;

          const colorPinId = boundary.boundaryIndex === section.startIndex
            ? colorSeg.inPinId
            : section.segments[section.segments.length - 1].colorChannels.find((c) => c.color === ch.color)?.outPinId;
          if(!colorPinId) return;

          const colorHandleId = analogLedBoundaryHandleId(plan.element, ch.color, boundary.boundaryIndex, nodeLength);
          const colorVirtualId = `${node.id}::virtual:${plan.element.id}:${ch.color}:${boundary.boundaryIndex}`;
          if(!virtualPins.has(colorVirtualId)) {
            virtualPins.set(colorVirtualId, {
              id: colorVirtualId,
              nodeId: node.id,
              handleId: colorHandleId,
              role: "supply",
              kind: "ledBoundary",
              segmentBoundaryIndex: boundary.boundaryIndex,
              circuitNodeId: pinToCircuitNodeId.get(colorPinId),
              position: analogLedBoundaryPosition(node, colorHandleId, boundary.boundaryIndex, ch.color),
            });
          }
        });
      });
    });
  });

  return Array.from(virtualPins.values());
};

const createUsbPowerPairVirtualPins = (
  usbPorts: UsbPowerPairPortRef[],
  pinToCircuitNodeId: Map<string, string>,
) => (
  usbPorts.flatMap((portRef) => {
    const handle = visibleHandles(portRef.node).find((candidate) => candidate.hid === portRef.port.handle);
    const position = handle ? handlePosition(portRef.node, handle) : portRef.node.position;

    return [
      {
        id: `${portRef.node.id}::virtual:${portRef.port.id}:VBUS`,
        nodeId: portRef.node.id,
        handleId: portRef.port.handle,
        role: "supply" as const,
        kind: "usbPowerPair" as const,
        pairedHandleId: portRef.port.handle,
        voltageLabel: "VUSB" as const,
        circuitNodeId: pinToCircuitNodeId.get(portRef.positivePinId),
        position,
      },
      {
        id: `${portRef.node.id}::virtual:${portRef.port.id}:GND`,
        nodeId: portRef.node.id,
        handleId: portRef.port.handle,
        role: "gnd" as const,
        kind: "usbPowerPair" as const,
        pairedHandleId: portRef.port.handle,
        circuitNodeId: pinToCircuitNodeId.get(portRef.negativePinId),
        position,
      },
    ];
  })
);

export const buildSimulationModel = (
  nodes: Node<ComponentDataType>[],
  edges: Edge<EdgeDataType>[],
  settings: SimulationSettings = DEFAULT_SIMULATION_SETTINGS,
): BuildSimulationModelResult => {
  const issues: SimulationCheckIssue[] = [];
  const checkContext = createDiagramCheckContext(nodes, edges);
  const checkNetByPinId = new Map<string, CheckNet>();
  const handleByPinId = new Map<string, CheckHandle>();
  const unionFind = new UnionFind();

  checkContext.handles.forEach((handle) => {
    const id = pinId(handle.node.id, handle.handle.hid);
    handleByPinId.set(id, handle);
    unionFind.add(id);

    const net = checkContext.getNetByHandle(handle);
    if(net) {
      checkNetByPinId.set(id, net);
    }
  });

  const usbPowerPairPorts = collectUsbPowerPairPorts(nodes, handleByPinId, unionFind, issues);
  const terminalResolutionContext: SimulationTerminalResolutionContext = {
    handleByPinId,
    virtualTerminalPinByNodeId: usbPowerPairPorts.virtualTerminalPinByNodeId,
    hiddenVirtualTerminalByNodeId: usbPowerPairPorts.hiddenVirtualTerminalByNodeId,
  };

  unionShortBridgeTerminals(nodes, terminalResolutionContext, unionFind, issues);
  unionPassiveJoinNodeTerminals(nodes, handleByPinId, unionFind);
  const digitalLedElementPlans = collectDigitalLedElementPlans(
    nodes,
    edges,
    settings,
    terminalResolutionContext,
    unionFind,
    issues,
  );
  const analogLedElementPlans = collectAnalogLedElementPlans(
    nodes,
    edges,
    settings,
    terminalResolutionContext,
    unionFind,
    issues,
  );

  const rootToCircuitNodeId = new Map<string, string>();
  const pinToCircuitNodeId = new Map<string, string>();

  unionFind.values().forEach((id) => {
    const root = unionFind.find(id);
    const circuitNodeId = rootToCircuitNodeId.get(root) || `circuit:${rootToCircuitNodeId.size + 1}`;
    rootToCircuitNodeId.set(root, circuitNodeId);
    pinToCircuitNodeId.set(id, circuitNodeId);
  });

  const circuitNodes: SimulationCircuitNode[] = Array.from(rootToCircuitNodeId.entries()).map(([
    root,
    id,
  ]) => {
    const groupedPinIds = Array.from(pinToCircuitNodeId.entries())
      .filter(([, circuitNodeId]) => circuitNodeId === id)
      .map(([groupedPinId]) => groupedPinId);
    const sourceCheckNetId = groupedPinIds
      .map((groupedPinId) => checkNetByPinId.get(groupedPinId)?.id)
      .find((checkNetId) => checkNetId !== undefined);

    return {
      id,
      sourceCheckNetId,
      pinIds: groupedPinIds.length > 0 ? groupedPinIds : [root],
    };
  });

  const pins: SimulationPin[] = checkContext.handles.map((handle) => {
    const id = pinId(handle.node.id, handle.handle.hid);

    return {
      id,
      nodeId: handle.node.id,
      handleId: handle.handle.hid,
      circuitNodeId: pinToCircuitNodeId.get(id),
      sourceCheckNetId: checkNetByPinId.get(id)?.id,
      connectedWireIds: handle.connectedEdges.map((edge) => edge.id),
      functions: handle.functions,
      role: pinRoleFromFunctions(handle.functions),
      voltageMin: handle.voltageMin,
      voltageMax: handle.voltageMax,
      maxCurrentA: handle.handle.Imax,
      position: handlePosition(handle.node, handle.handle),
    };
  });

  const gndNetIds = new Set(
    checkContext.componentLinkedNets
      .filter((net) => net.classifications.includes("gnd_net_type"))
      .map((net) => net.id),
  );
  if(gndNetIds.size > 1) {
    issues.push(issue(
      "simulation-gnd-reference:multiple-islands",
      text("gndMultipleIslands.title"),
      text("gndMultipleIslands.description", {count: gndNetIds.size}),
    ));
  }

  nodes.forEach((node) => {
    if(node.data.simdata !== undefined) return;
    if(isPassiveJoinNode(node)) return;
    if(isDcIgnoredNoElementNode(node)) return;

    const relevantHandles = visibleHandles(node).filter((handle) => {
      const handleRef = handleByPinId.get(pinId(node.id, handle.hid));
      if(!handleRef || handleRef.connectedEdges.length === 0) return false;

      return isRelevantSimulationNet(checkContext.getNetByHandle(handleRef));
    });
    if(relevantHandles.length === 0) return;

    issues.push(issue(
      `simulation-component:${node.id}:missing-simdata`,
      text("missingSimdata.title"),
      text("missingSimdata.description"),
      [{type: "node", nodeId: node.id}],
    ));
  });

  const wires: SimulationWireElement[] = edges.flatMap((edge): SimulationWireElement[] => {
    if(!edge.sourceHandle || !edge.targetHandle) {
      issues.push(issue(
        `simulation-wire:${edge.id}:missing-handle`,
        text("wireMissingHandle.title"),
        text("wireMissingHandle.description"),
        [{type: "wire", edgeId: edge.id}],
      ));
      return [];
    }

    const sourceHandle = handleByPinId.get(pinId(edge.source, edge.sourceHandle));
    const targetHandle = handleByPinId.get(pinId(edge.target, edge.targetHandle));
    const sourceUsbPort = usbPowerPairPorts.portByNodeHandle.get(`${edge.source}:${edge.sourceHandle}`);
    const targetUsbPort = usbPowerPairPorts.portByNodeHandle.get(`${edge.target}:${edge.targetHandle}`);
    const sourceIsUsbPowerOut = sourceHandle?.functions.includes("usb_power_out" as never) ?? false;
    const targetIsUsbPowerOut = targetHandle?.functions.includes("usb_power_out" as never) ?? false;
    const sourceIsUsbFull = sourceHandle?.functions.includes("usb_full" as never) ?? false;
    const targetIsUsbFull = targetHandle?.functions.includes("usb_full" as never) ?? false;
    const isUsbPowerPairWire = (
      sourceUsbPort &&
      targetUsbPort &&
      ((sourceIsUsbPowerOut && targetIsUsbFull) || (targetIsUsbPowerOut && sourceIsUsbFull))
    );

    const sourcePinId = pinId(edge.source, edge.sourceHandle);
    const targetPinId = pinId(edge.target, edge.targetHandle);
    const sourceCircuitNodeId = pinToCircuitNodeId.get(sourcePinId);
    const targetCircuitNodeId = pinToCircuitNodeId.get(targetPinId);

    if(!sourceCircuitNodeId || !targetCircuitNodeId) {
      issues.push(issue(
        `simulation-wire:${edge.id}:missing-node`,
        text("wireMissingNode.title"),
        text("wireMissingNode.description"),
        [{type: "wire", edgeId: edge.id}],
      ));
      return [];
    }

    if(!edge.data) {
      issues.push(issue(
        `simulation-wire:${edge.id}:missing-data`,
        text("wireMissingData.title"),
        text("wireMissingData.description"),
        [{type: "wire", edgeId: edge.id}],
      ));
      return [];
    }

    const resistance = calculateCopperWireResistanceFromEdgeData(edge.data);

    if(!resistance.ok) {
      issues.push(issue(
        `simulation-wire:${edge.id}:${resistance.reason}`,
        text("wireResistanceFailed.title"),
        text(`wireResistance.${resistance.reason}`, {
          value: String(edge.data?.physCrosssection ?? ""),
          unit: String(edge.data?.physCrosssectionUnit ?? ""),
        }),
        [{type: "wire", edgeId: edge.id}],
      ));
      return [];
    }

    if(isUsbPowerPairWire) {
      const powerPort = sourceIsUsbPowerOut ? sourceUsbPort : targetUsbPort;
      const fullPort = sourceIsUsbPowerOut ? targetUsbPort : sourceUsbPort;
      const vbusSourceCircuitNodeId = pinToCircuitNodeId.get(powerPort.positivePinId);
      const vbusTargetCircuitNodeId = pinToCircuitNodeId.get(fullPort.positivePinId);
      const gndSourceCircuitNodeId = pinToCircuitNodeId.get(fullPort.negativePinId);
      const gndTargetCircuitNodeId = pinToCircuitNodeId.get(powerPort.negativePinId);

      if(!vbusSourceCircuitNodeId || !vbusTargetCircuitNodeId || !gndSourceCircuitNodeId || !gndTargetCircuitNodeId) {
        issues.push(issue(
          `simulation-wire:${edge.id}:usb-port-node`,
          text("usbWireMissingNode.title"),
          text("usbWireMissingNode.description"),
          [{type: "wire", edgeId: edge.id}],
        ));
        return [];
      }

      return [
        {
          id: `wire:${edge.id}:usb-vbus`,
          edgeId: edge.id,
          sourceCircuitNodeId: vbusSourceCircuitNodeId,
          targetCircuitNodeId: vbusTargetCircuitNodeId,
          resistanceOhm: resistance.resistanceOhm,
          lengthM: resistance.lengthM,
          crosssectionMm2: resistance.crosssectionMm2,
          material: resistance.material,
          aggregate: {
            kind: "usbPowerPair" as const,
            conductor: "vbus" as const,
            displayDirection: "sourceToTarget" as const,
          },
        },
        {
          id: `wire:${edge.id}:usb-gnd`,
          edgeId: edge.id,
          sourceCircuitNodeId: gndSourceCircuitNodeId,
          targetCircuitNodeId: gndTargetCircuitNodeId,
          resistanceOhm: resistance.resistanceOhm,
          lengthM: resistance.lengthM,
          crosssectionMm2: resistance.crosssectionMm2,
          material: resistance.material,
          aggregate: {
            kind: "usbPowerPair" as const,
            conductor: "gnd" as const,
            displayDirection: "targetToSource" as const,
          },
        },
      ];
    }

    return [{
      id: `wire:${edge.id}`,
      edgeId: edge.id,
      sourceCircuitNodeId,
      targetCircuitNodeId,
      pinCurrentContributions: [
        {pinId: sourcePinId, sign: 1},
        {pinId: targetPinId, sign: -1},
      ],
      resistanceOhm: resistance.resistanceOhm,
      lengthM: resistance.lengthM,
      crosssectionMm2: resistance.crosssectionMm2,
      material: resistance.material,
    }];
  });

  const referenceCandidates = nodes.flatMap((node) => (
    node.data.simdata?.elements
      ?.map((element) => collectReferenceCandidate(element, node, settings, terminalResolutionContext, issues))
      .filter((candidate) => candidate !== undefined) || []
  ));
  const referenceCandidate = referenceCandidates
    .sort((a, b) => (
      (b.currentLimitA - a.currentLimitA) ||
      a.sourceId.localeCompare(b.sourceId)
    ))[0];
  const referenceNodeId = referenceCandidate
    ? pinToCircuitNodeId.get(referenceCandidate.negativePinId)
    : pins.find((pin) => pin.role === "gnd")?.circuitNodeId;

  if(!referenceNodeId) {
    issues.push(issue(
      "simulation-reference-node:missing",
      text("referenceNodeMissing.title"),
      text("referenceNodeMissing.description"),
    ));
  }

  const elements: SimulationElement[] = [];
  const components: SimulationComponent[] = nodes.map((node) => {
    const nodePinIds = visibleHandles(node).map((handle) => pinId(node.id, handle.hid));
    const elementIds: string[] = [];

    node.data.simdata?.elements?.forEach((element) => {
      const digitalLedElementPlan = element.type === "digitalLed"
        ? digitalLedElementPlans.get(`${node.id}:${element.id}`)
        : undefined;

      if(digitalLedElementPlan) {
        digitalLedElementPlan.sections.forEach((section) => {
          for(let ledIndex = 0; ledIndex < section.logicLedCount; ledIndex += 1) {
            const elementId = `component:${node.id}:${element.id}:section-${section.startIndex}:led-${ledIndex + 1}`;
            const distanceM = section.distanceStartM + section.lengthM * (ledIndex + 1) / section.logicLedCount;
            const terminals = {
              supplyIn: pinToCircuitNodeId.get(section.supplyPinIds[ledIndex]),
              supplyOut: pinToCircuitNodeId.get(section.supplyPinIds[ledIndex + 1]),
              gndIn: pinToCircuitNodeId.get(section.gndPinIds[ledIndex]),
              gndOut: pinToCircuitNodeId.get(section.gndPinIds[ledIndex + 1]),
            };

            if(!terminals.supplyIn || !terminals.supplyOut || !terminals.gndIn || !terminals.gndOut) {
              continue;
            }

            elements.push({
              id: elementId,
              componentId: node.id,
              sourceElementId: element.id,
              type: element.type as ComponentSimulationElementType,
              terminals: {
                supplyIn: terminals.supplyIn,
                supplyOut: terminals.supplyOut,
                gndIn: terminals.gndIn,
                gndOut: terminals.gndOut,
              },
              parameters: digitalLedElementPlan.parameters,
              ledStripPosition: {
                distanceM,
                sectionIndex: section.sectionIndex,
                logicLedIndex: ledIndex,
                physicalLedCount: Number(digitalLedElementPlan.parameters?.physLedsPerLogicLed) || 1,
              },
            });
            elementIds.push(elementId);
          }
        });
        return;
      }

      if(element.type === "digitalLed") return;

      const analogLedElementPlan = element.type === "analogLed"
        ? analogLedElementPlans.get(`${node.id}:${element.id}`)
        : undefined;

      if(analogLedElementPlan) {
        const N = Number(analogLedElementPlan.parameters?.ledsInSeriesPerSegmentAndColor) || 1;
        const spm = Number(analogLedElementPlan.parameters?.segmentsPerMeter) || 1;
        const supplyRPerMeter = Number(analogLedElementPlan.parameters?.supplyResistanceOhm) || 0;

        analogLedElementPlan.sections.forEach((section) => {
          section.segments.forEach((seg) => {
            const distanceM = section.distanceStartM + section.lengthM * (seg.segmentIndex + 1) / section.segmentCount;

            const supplyElementId = `component:${node.id}:${element.id}:section-${section.startIndex}:seg-${seg.segmentIndex}:supply`;
            const supplyInNode = pinToCircuitNodeId.get(seg.supplyInPinId);
            const supplyOutNode = pinToCircuitNodeId.get(seg.supplyOutPinId);

            if(supplyInNode && supplyOutNode) {
              elements.push({
                id: supplyElementId,
                componentId: node.id,
                sourceElementId: element.id,
                type: "resistor",
                terminals: {a: supplyInNode, b: supplyOutNode},
                parameters: {resistanceOhm: supplyRPerMeter / spm},
                analogLedPosition: {distanceM, segmentIndex: seg.segmentIndex, colorChannel: "supply"},
              });
              elementIds.push(supplyElementId);
            }

            analogLedElementPlan.colorChannels.forEach((ch) => {
              const colorSeg = seg.colorChannels.find((c) => c.color === ch.color);
              if(!colorSeg) return;

              const seriesR = Number(analogLedElementPlan.parameters?.[ch.seriesResistanceParam]) || 0;
              const currentCurveId = String(analogLedElementPlan.parameters?.[ch.currentCurveParam] || "");
              const curveParams = getAnalogLedCurrentCurveParameters(currentCurveId);
              const colorResistancePerMeter = Number(analogLedElementPlan.parameters?.[ch.resistanceParam]) || supplyRPerMeter;

              // Fix #1: LED branch connects at supplyOut (after Rplus), not supplyIn
              const supplyNode = pinToCircuitNodeId.get(seg.supplyOutPinId);
              const colorInNode = pinToCircuitNodeId.get(colorSeg.inPinId);
              const colorOutNode = pinToCircuitNodeId.get(colorSeg.outPinId);

              // Color channel chain resistor: models the copper return path.
              // Fix #2: Uses color-specific resistance, not supply resistance
              if(colorInNode && colorOutNode) {
                const chainRId = `component:${node.id}:${element.id}:section-${section.startIndex}:seg-${seg.segmentIndex}:${ch.color}:chainR`;
                elements.push({
                  id: chainRId,
                  componentId: node.id,
                  sourceElementId: element.id,
                  type: "resistor",
                  terminals: {a: colorInNode, b: colorOutNode},
                  parameters: {resistanceOhm: colorResistancePerMeter / spm},
                  analogLedPosition: {distanceM, segmentIndex: seg.segmentIndex, colorChannel: ch.color},
                });
                elementIds.push(chainRId);
              }

              // LED current source: from supply rail to color channel node
              if(supplyNode && colorOutNode) {
                const diodeId = `component:${node.id}:${element.id}:section-${section.startIndex}:seg-${seg.segmentIndex}:${ch.color}:diode`;
                elements.push({
                  id: diodeId,
                  componentId: node.id,
                  sourceElementId: element.id,
                  type: "currentSource",
                  terminals: {positive: supplyNode, negative: colorOutNode},
                  parameters: {
                    currentA: 0,
                    _analogLedRs: curveParams?.rs ?? 0,
                    _analogLedK: curveParams?.k ?? 0,
                    _analogLedIs: curveParams?.is ?? 0,
                    _analogLedSeriesR: seriesR,
                    _analogLedN: N,
                  },
                  analogLedPosition: {distanceM, segmentIndex: seg.segmentIndex, colorChannel: ch.color},
                });
                elementIds.push(diodeId);
              }
            });
          });
        });
        return;
      }

      if(element.type === "analogLed") return;

      const terminalResolution = terminalPinIds(node, element, terminalResolutionContext, issues);
      if(terminalResolution.status !== "ok") return;

      const terminalPins = terminalResolution.terminals;
      const resolvedTerminals = Object.fromEntries(
        Object.entries(terminalPins).flatMap(([terminalName, terminalPinId]) => {
          const circuitNodeId = pinToCircuitNodeId.get(terminalPinId);
          return circuitNodeId ? [[terminalName, circuitNodeId]] : [];
        }),
      );
      const elementId = `component:${node.id}:${element.id}`;

      const parameters = resolveParameters(element, node, settings, issues);

      elements.push({
        id: elementId,
        componentId: node.id,
        sourceElementId: element.id,
        type: element.type as ComponentSimulationElementType,
        terminals: resolvedTerminals,
        parameters: scaleDigitalLedParameters(element, node, parameters, issues),
      });
      elementIds.push(elementId);
    });

    return {
      id: `component:${node.id}`,
      nodeId: node.id,
      technicalID: node.data.technicalID,
      simdata: node.data.simdata,
      elementIds,
      pinIds: nodePinIds,
    };
  });
  const virtualPins = [
    ...createDigitalLedVirtualPins(
      nodes,
      digitalLedElementPlans,
      pinToCircuitNodeId,
    ),
    ...createAnalogLedVirtualPins(
      nodes,
      analogLedElementPlans,
      pinToCircuitNodeId,
    ),
    ...createUsbPowerPairVirtualPins(
      usbPowerPairPorts.ports,
      pinToCircuitNodeId,
    ),
  ];

  addVoltageSourceConflictIssues(elements, issues);

  if(issues.some((item) => item.severity === "error") || !referenceNodeId) {
    return {ok: false, issues};
  }

  return {
    ok: true,
    issues,
    model: {
      version: 1,
      settings,
      nodes: nodes.map((node) => ({
        id: node.id,
        technicalID: node.data.technicalID,
        technicalVersion: node.data.technicalVersion,
        position: node.position,
      })),
      checkNets: checkContext.componentLinkedNets.map(createSimulationCheckNetRef),
      circuitNodes,
      wires,
      components,
      elements,
      pins,
      virtualPins,
      referenceNodeId,
    },
  };
};
