import type { ComponentDataType } from "../types";
import type { SimulationCheckIssue, SimulationParameterPrimitive } from "./simulationTypes";

export type AnalogLedCurrentCurveParameters = {
  rs: number;
  k: number;
  is: number;
};

export type AnalogLedColorChannel = "R" | "G" | "B" | "W" | "WW";

export type AnalogLedCurrentCurveOption = {
  id: string;
  name: string;
  description: string;
  parameters: AnalogLedCurrentCurveParameters;
};

export type AnalogLedResistanceRange = {
  minValueOhm: number;
  maxValueOhm: number;
  recommendedValueOhm: number;
};

export type AnalogLedResistancePerMeterRange = {
  minValueOhmPerMeter: number;
  maxValueOhmPerMeter: number;
  recommendedValueOhmPerMeter: number;
};

export type AnalogLedSimulationInputEntry =
  | { kind: "resistanceOhm"; range: AnalogLedResistanceRange }
  | { kind: "resistanceOhmPerMeter"; range: AnalogLedResistancePerMeterRange }
  | { kind: "currentCurve"; options: string[]; recommended?: string }
  | { kind: "integer"; min: number; max: number; recommended: number };

export type AnalogLedSimulationInputs = Record<string, AnalogLedSimulationInputEntry>;

export type AnalogLedSimulationValues = Record<string, number | string>;

export const ANALOG_LED_CURRENT_CURVE_OPTIONS: Record<string, AnalogLedCurrentCurveOption> = {
  white_SMD_LED_2835: {
    id: "white_SMD_LED_2835",
    name: "analogLedSimulationOptions.currentCurve.white_SMD_LED_2835.name",
    description: "analogLedSimulationOptions.currentCurve.white_SMD_LED_2835.description",
    parameters: {rs: 6.97, k: 18.43, is: 6.2e-25},
  },
  red_SMD_RGBWW_LED_5050: {
    id: "red_SMD_RGBWW_LED_5050",
    name: "analogLedSimulationOptions.currentCurve.red_SMD_RGBWW_LED_5050.name",
    description: "analogLedSimulationOptions.currentCurve.red_SMD_RGBWW_LED_5050.description",
    parameters: {rs: 11, k: 25, is: 6.2e-25},
  },
  green_SMD_RGBWW_LED_5050: {
    id: "green_SMD_RGBWW_LED_5050",
    name: "analogLedSimulationOptions.currentCurve.green_SMD_RGBWW_LED_5050.name",
    description: "analogLedSimulationOptions.currentCurve.green_SMD_RGBWW_LED_5050.description",
    parameters: {rs: 17.8, k: 10.29, is: 6.78e-15},
  },
  blue_SMD_RGBWW_LED_5050: {
    id: "blue_SMD_RGBWW_LED_5050",
    name: "analogLedSimulationOptions.currentCurve.blue_SMD_RGBWW_LED_5050.name",
    description: "analogLedSimulationOptions.currentCurve.blue_SMD_RGBWW_LED_5050.description",
    parameters: {rs: 13, k: 15.55, is: 3e-22},
  },
  white_SMD_RGBWW_LED_5050: {
    id: "white_SMD_RGBWW_LED_5050",
    name: "analogLedSimulationOptions.currentCurve.white_SMD_RGBWW_LED_5050.name",
    description: "analogLedSimulationOptions.currentCurve.white_SMD_RGBWW_LED_5050.description",
    parameters: {rs: 5, k: 17.8, is: 6.2e-25},
  },
  warmWhite_SMD_RGBWW_LED_5050: {
    id: "warmWhite_SMD_RGBWW_LED_5050",
    name: "analogLedSimulationOptions.currentCurve.warmWhite_SMD_RGBWW_LED_5050.name",
    description: "analogLedSimulationOptions.currentCurve.warmWhite_SMD_RGBWW_LED_5050.description",
    parameters: {rs: 5, k: 17.8, is: 6.2e-25},
  },
};

const createIssue = (
  nodeId: string,
  message: string,
): SimulationCheckIssue => ({
  id: `simulation-analog-led-options:${nodeId}:${message.replace(/\W+/g, "-").toLowerCase()}`,
  severity: "error",
  title: "Analog LED simulation options need an update",
  description: `${message} Please update this component from the current component template.`,
  // The UI shows the translated generic text; the English detail stays in `description` (tests, logs).
  titleMessage: {key: "sidebar.simulation.issues.analogLedOptionsOutdated.title"},
  descriptionMessage: {key: "sidebar.simulation.issues.analogLedOptionsOutdated.description"},
  targets: [{type: "node", nodeId}],
});

export const resolveAnalogLedSimulationValue = (
  inputs: AnalogLedSimulationInputs | undefined,
  values: AnalogLedSimulationValues | undefined,
  nodeId: string,
  key: string,
): {ok: true; value: SimulationParameterPrimitive} | {ok: false; issue: SimulationCheckIssue} => {
  const input = inputs?.[key];
  if(!input) {
    return {ok: false, issue: createIssue(nodeId, `Missing analog LED simulation input definition for ${key}.`)};
  }

  const value = values?.[key];
  if(value === undefined || value === null) {
    return {ok: false, issue: createIssue(nodeId, `Missing analog LED simulation value for ${key}.`)};
  }

  if(input.kind === "currentCurve") {
    const selectedId = String(value);
    if(!input.options.includes(selectedId)) {
      return {ok: false, issue: createIssue(nodeId, `Selected analog LED current curve ${selectedId} is not allowed for ${key}.`)};
    }
    const option = ANALOG_LED_CURRENT_CURVE_OPTIONS[selectedId];
    if(!option) {
      return {ok: false, issue: createIssue(nodeId, `Unknown analog LED current curve option ${selectedId}.`)};
    }
    return {ok: true, value: option.id};
  }

  if(input.kind === "resistanceOhm") {
    const numValue = Number(value);
    if(!Number.isFinite(numValue) || numValue <= 0) {
      return {ok: false, issue: createIssue(nodeId, `Invalid resistance value for ${key}: ${value}.`)};
    }
    if(numValue < input.range.minValueOhm || numValue > input.range.maxValueOhm) {
      return {ok: false, issue: createIssue(nodeId, `Resistance value ${numValue} Ohm for ${key} is out of range [${input.range.minValueOhm}, ${input.range.maxValueOhm}].`)};
    }
    return {ok: true, value: numValue};
  }

  if(input.kind === "resistanceOhmPerMeter") {
    const numValue = Number(value);
    if(!Number.isFinite(numValue) || numValue <= 0) {
      return {ok: false, issue: createIssue(nodeId, `Invalid resistance per meter value for ${key}: ${value}.`)};
    }
    if(numValue < input.range.minValueOhmPerMeter || numValue > input.range.maxValueOhmPerMeter) {
      return {ok: false, issue: createIssue(nodeId, `Resistance per meter value ${numValue} Ohm/m for ${key} is out of range [${input.range.minValueOhmPerMeter}, ${input.range.maxValueOhmPerMeter}].`)};
    }
    return {ok: true, value: numValue};
  }

  if(input.kind === "integer") {
    const numValue = Number(value);
    if(!Number.isFinite(numValue) || numValue < input.min || numValue > input.max) {
      return {ok: false, issue: createIssue(nodeId, `Value ${numValue} for ${key} is out of range [${input.min}, ${input.max}].`)};
    }
    return {ok: true, value: Math.round(numValue)};
  }

  return {ok: false, issue: createIssue(nodeId, `Unknown input kind for ${key}.`)};
};

export const createDefaultAnalogLedSimulationValues = (
  inputs: AnalogLedSimulationInputs | undefined,
): AnalogLedSimulationValues | undefined => {
  if(!inputs) return undefined;

  const values: AnalogLedSimulationValues = {};
  for(const [key, input] of Object.entries(inputs)) {
    if(input.kind === "currentCurve") {
      if(!input.recommended) return undefined;
      values[key] = input.recommended;
    } else if(input.kind === "resistanceOhm") {
      values[key] = input.range.recommendedValueOhm;
    } else if(input.kind === "resistanceOhmPerMeter") {
      values[key] = input.range.recommendedValueOhmPerMeter;
    } else if(input.kind === "integer") {
      values[key] = input.recommended;
    }
  }
  return values;
};

export const getAnalogLedCurrentCurveParameters = (
  curveId: string,
): AnalogLedCurrentCurveParameters | undefined => {
  return ANALOG_LED_CURRENT_CURVE_OPTIONS[curveId]?.parameters;
};

export const initializeAnalogLedSimulationValues = (
  componentData: ComponentDataType,
): ComponentDataType => {
  const inputs = componentData.analogLedSimulationInputs;
  if(!inputs) return componentData;

  const defaults = createDefaultAnalogLedSimulationValues(inputs);
  if(!defaults) return componentData;

  return {
    ...componentData,
    analogLedSimulationValues: {
      ...defaults,
      ...componentData.analogLedSimulationValues,
    },
  };
};

export const withUpdatedAnalogLedSimulationDefaults = (
  componentData: ComponentDataType,
): ComponentDataType => {
  const inputs = componentData.analogLedSimulationInputs;
  if(!inputs) return componentData;

  const defaults = createDefaultAnalogLedSimulationValues(inputs);
  if(!defaults) return componentData;

  const currentValues = componentData.analogLedSimulationValues;
  if(!currentValues) {
    return {
      ...componentData,
      analogLedSimulationValues: defaults,
    };
  }

  const nextValues: AnalogLedSimulationValues = {};

  for(const [key, input] of Object.entries(inputs)) {
    const current = currentValues[key];
    const defaultVal = defaults[key];

    // If current equals default (or is missing), use new default
    // If user changed it from default, keep their value
    if(current === undefined || current === defaultVal) {
      nextValues[key] = defaultVal;
    } else {
      // Validate: for current curves, check if still a valid option
      if(input.kind === "currentCurve") {
        const selectedId = String(current);
        if(input.options.includes(selectedId)) {
          nextValues[key] = current;
        } else {
          nextValues[key] = defaultVal;
        }
      } else {
        // For resistances, keep user's value
        nextValues[key] = current;
      }
    }
  }

  return {
    ...componentData,
    analogLedSimulationValues: nextValues,
  };
};
