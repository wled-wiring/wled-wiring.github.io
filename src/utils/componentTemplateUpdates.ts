import type { Edge, Node } from '@xyflow/react';

import { getComponentList } from '../components/ComponentList.ts';
import { ComponentDataType } from '../types';
import { withUpdatedLedSimulationOptionDefaults } from '../simulation/ledStripSimulationOptions';
import { withUpdatedAnalogLedSimulationDefaults } from '../simulation/analogLedSimulationOptions';
import { getRenderedWireEndpoint } from './utils_functions';
import { rebuildRepeatedHandleArray } from './repeatedHandles';

// Node data key that remembers a skipped template update (hash of the changes the user declined).
// Stored in the diagram, so the decision travels with exports, autosave and shared links.
export const TEMPLATE_UPDATE_SKIPPED_KEY = "templateUpdateSkippedHash";

const ignoredComponentDataKeys = new Set([
    "rotation",
    "selectedHid",
    "checkHighlighted",
    "simulationHighlighted",
    "simulationHighlightedHandleIds",
    "nodeLength",
    "repeatedHandleArray",
    "physLengths",
    "InfoText",
    "infoText",
    "textColor",
    "infoTextSize",
    "color",
    "onlyBorder",
    "wireInfoForNodeId",
    "correspondingWireSelected",
    "wireInfo_length",
    "wireInfo_crosssection",
    "wireInfo_crosssectionUnit",
    "wireInfo_color",
    "ledSimulationOptionValues",
    TEMPLATE_UPDATE_SKIPPED_KEY,
]);

const isRecord = (value: unknown): value is Record<string, unknown> => (
    typeof value === "object" && value !== null && !Array.isArray(value)
);

const findByIdentityKey = (
    array: unknown[],
    identityKey: string,
    identityValue: unknown,
) => array.find((item) => isRecord(item) && item[identityKey] === identityValue);

type CompareContext = {
    componentTechnicalID: string;
    currentComponentData: ComponentDataType;
    templateComponentData: ComponentDataType;
    path: string[];
}

export type ComponentUpdateChange = {
    key: string;
    path: string;
    currentValue: string;
    templateValue: string;
    // Full template value as JSON (not shortened, language independent), used for the skip hash.
    templateJson: string;
}

export type ComponentTemplateUpdateInfo = {
    nodeId: string;
    technicalID: string;
    templateData: ComponentDataType;
    changes: ComponentUpdateChange[];
}

const shouldIgnoreTemplateCompareKey = (key: string, context: CompareContext) => {
    if(context.path.length===0 && ignoredComponentDataKeys.has(key)) return true;
    if(context.path[0]==="inputFields" && key==="value") return true;
    if(context.path[0]==="selectFields" && key==="selectedValue") return true;
    if(context.path[0]==="handles" && context.componentTechnicalID==="SolderJoint" && (key==="borderColor" || key==="changeColorAutomatically")) return true;
    if(
        context.path[0]==="image" &&
        (key==="width" || key==="height") &&
        (context.currentComponentData.applyNodeResizer || context.templateComponentData.applyNodeResizer)
    ) return true;

    return false;
};

const valuesDifferFromTemplate = (
    currentValue: unknown,
    templateValue: unknown,
    context: CompareContext,
): boolean => {
    if(Array.isArray(templateValue)) {
        if(!Array.isArray(currentValue)) return templateValue.length>0;

        if(context.path.length===1 && context.path[0]==="handles") {
            return templateValue.some((templateItem) => {
                if(!isRecord(templateItem)) return true;
                const currentItem = findByIdentityKey(currentValue, "hid", templateItem.hid);
                return valuesDifferFromTemplate(currentItem, templateItem, context);
            });
        }

        if(context.path.length===1 && (context.path[0]==="inputFields" || context.path[0]==="selectFields")) {
            return templateValue.some((templateItem) => {
                if(!isRecord(templateItem)) return true;
                const currentItem = findByIdentityKey(currentValue, "technicalID", templateItem.technicalID);
                return valuesDifferFromTemplate(currentItem, templateItem, context);
            });
        }

        if(currentValue.length!==templateValue.length) return true;

        return templateValue.some((templateItem, index) => (
            valuesDifferFromTemplate(currentValue[index], templateItem, {
                ...context,
                path: context.path.concat(String(index)),
            })
        ));
    }

    if(isRecord(templateValue)) {
        if(!isRecord(currentValue)) return true;

        return Object.keys(templateValue).some((key) => {
            if(shouldIgnoreTemplateCompareKey(key, context)) return false;

            return valuesDifferFromTemplate(currentValue[key], templateValue[key], {
                ...context,
                path: context.path.concat(key),
            });
        });
    }

    return !Object.is(currentValue, templateValue);
};

const formatUpdateValue = (value: unknown, missingText: string) => {
    if(value===undefined) return missingText;
    const formattedValue = typeof value==="string" ? value : JSON.stringify(value);
    if(formattedValue===undefined) return String(value);
    return formattedValue.length>90 ? `${formattedValue.slice(0, 87)}...` : formattedValue;
};

const formatUpdatePath = (path: string[]) => path.join(".");

const buildUpdateChanges = (
    currentValue: unknown,
    templateValue: unknown,
    context: CompareContext,
    missingText: string,
): ComponentUpdateChange[] => {
    if(Array.isArray(templateValue)) {
        if(!Array.isArray(currentValue)) {
            return templateValue.length>0 ? [{
                key: formatUpdatePath(context.path),
                path: formatUpdatePath(context.path),
                currentValue: formatUpdateValue(currentValue, missingText),
                templateValue: formatUpdateValue(templateValue, missingText),
                templateJson: JSON.stringify(templateValue ?? null),
            }] : [];
        }

        if(context.path.length===1 && context.path[0]==="handles") {
            return templateValue.flatMap((templateItem) => {
                if(!isRecord(templateItem)) return [];
                const nextPath = context.path.concat(String(templateItem.hid));
                const currentItem = findByIdentityKey(currentValue, "hid", templateItem.hid);
                return buildUpdateChanges(currentItem, templateItem, {
                    ...context,
                    path: nextPath,
                }, missingText);
            });
        }

        if(context.path.length===1 && (context.path[0]==="inputFields" || context.path[0]==="selectFields")) {
            return templateValue.flatMap((templateItem) => {
                if(!isRecord(templateItem)) return [];
                const nextPath = context.path.concat(String(templateItem.technicalID));
                const currentItem = findByIdentityKey(currentValue, "technicalID", templateItem.technicalID);
                return buildUpdateChanges(currentItem, templateItem, {
                    ...context,
                    path: nextPath,
                }, missingText);
            });
        }

        if(currentValue.length!==templateValue.length || valuesDifferFromTemplate(currentValue, templateValue, context)) {
            return [{
                key: formatUpdatePath(context.path),
                path: formatUpdatePath(context.path),
                currentValue: formatUpdateValue(currentValue, missingText),
                templateValue: formatUpdateValue(templateValue, missingText),
                templateJson: JSON.stringify(templateValue ?? null),
            }];
        }

        return [];
    }

    if(isRecord(templateValue)) {
        if(!isRecord(currentValue)) {
            return [{
                key: formatUpdatePath(context.path),
                path: formatUpdatePath(context.path),
                currentValue: formatUpdateValue(currentValue, missingText),
                templateValue: formatUpdateValue(templateValue, missingText),
                templateJson: JSON.stringify(templateValue ?? null),
            }];
        }

        return Object.keys(templateValue).flatMap((key) => {
            if(shouldIgnoreTemplateCompareKey(key, context)) return [];

            return buildUpdateChanges(currentValue[key], templateValue[key], {
                ...context,
                path: context.path.concat(key),
            }, missingText);
        });
    }

    if(Object.is(currentValue, templateValue)) return [];

    return [{
        key: formatUpdatePath(context.path),
        path: formatUpdatePath(context.path),
        currentValue: formatUpdateValue(currentValue, missingText),
        templateValue: formatUpdateValue(templateValue, missingText),
        templateJson: JSON.stringify(templateValue ?? null),
    }];
};

export const getComponentTemplateData = (technicalID: string) => (
    getComponentList().find((component) => (
        (component.data as ComponentDataType).technicalID === technicalID
    ))?.data as ComponentDataType | undefined
);

export const getComponentUpdateChanges = (
    currentComponentData: ComponentDataType,
    templateComponentData: ComponentDataType,
    missingText: string,
) => buildUpdateChanges(
    currentComponentData,
    templateComponentData,
    {
        componentTechnicalID: currentComponentData.technicalID,
        currentComponentData,
        templateComponentData,
        path: [],
    },
    missingText,
);

const mergeTemplateArrayByIdentity = (
    currentValue: unknown[],
    templateValue: unknown[],
    identityKey: string,
    context: CompareContext,
) => {
    const templateIdentityValues = templateValue
        .filter(isRecord)
        .map((item) => item[identityKey]);

    const updatedTemplateItems = templateValue.map((templateItem) => {
        if(!isRecord(templateItem)) return structuredClone(templateItem);
        const currentItem = findByIdentityKey(currentValue, identityKey, templateItem[identityKey]);
        return mergeTemplateValueIntoCurrent(currentItem, templateItem, context);
    });

    const currentOnlyItems = currentValue.filter((currentItem) => (
        !isRecord(currentItem) || !templateIdentityValues.includes(currentItem[identityKey])
    ));

    return updatedTemplateItems.concat(structuredClone(currentOnlyItems));
};

const mergeTemplateValueIntoCurrent = (
    currentValue: unknown,
    templateValue: unknown,
    context: CompareContext,
): unknown => {
    if(Array.isArray(templateValue)) {
        if(Array.isArray(currentValue)) {
            if(context.path.length===1 && context.path[0]==="handles") {
                return mergeTemplateArrayByIdentity(currentValue, templateValue, "hid", context);
            }

            if(context.path.length===1 && (context.path[0]==="inputFields" || context.path[0]==="selectFields")) {
                return mergeTemplateArrayByIdentity(currentValue, templateValue, "technicalID", context);
            }
        }

        return structuredClone(templateValue);
    }

    if(isRecord(templateValue)) {
        const mergedValue = isRecord(currentValue) ? structuredClone(currentValue) : {};

        Object.keys(templateValue).forEach((key) => {
            if(shouldIgnoreTemplateCompareKey(key, context)) return;

            mergedValue[key] = mergeTemplateValueIntoCurrent(
                isRecord(currentValue) ? currentValue[key] : undefined,
                templateValue[key],
                {
                    ...context,
                    path: context.path.concat(key),
                },
            );
        });

        return mergedValue;
    }

    return structuredClone(templateValue);
};

// Repeated handles (segments of resizable components) are derived from the updated templates.
const withRebuiltRepeatedHandles = (componentData: ComponentDataType): ComponentDataType => {
    if(!componentData.repeatedHandleArray) return componentData;
    return { ...componentData, repeatedHandleArray: rebuildRepeatedHandleArray(componentData) };
};

export const buildUpdatedComponentData = (
    currentComponentData: ComponentDataType,
    templateComponentData: ComponentDataType,
) => withoutSkippedMarker(withRebuiltRepeatedHandles(withUpdatedAnalogLedSimulationDefaults(
    withUpdatedLedSimulationOptionDefaults(
        mergeTemplateValueIntoCurrent(
            currentComponentData,
            templateComponentData,
            {
                componentTechnicalID: currentComponentData.technicalID,
                currentComponentData,
                templateComponentData,
                path: [],
            },
        ) as ComponentDataType,
    ),
)));

export const getNodeComponentTemplateUpdateInfo = (
    node: Node,
    missingText: string,
): ComponentTemplateUpdateInfo | undefined => {
    const componentData = node.data as ComponentDataType | undefined;
    if(!componentData?.technicalID) return undefined;

    const templateData = getComponentTemplateData(componentData.technicalID);
    if(!templateData) return undefined;

    const changes = getComponentUpdateChanges(componentData, templateData, missingText);
    if(changes.length===0) return undefined;

    return {
        nodeId: node.id,
        technicalID: componentData.technicalID,
        templateData,
        changes,
    };
};

export const findNodeComponentTemplateUpdates = (
    nodes: Node[],
    missingText: string,
) => nodes
    .map((node) => getNodeComponentTemplateUpdateInfo(node, missingText))
    .filter((info): info is ComponentTemplateUpdateInfo => Boolean(info));

// FNV-1a over the offered changes (path and template value): the dialog asks again only when the
// catalog brings a change the user has not declined yet. Changes in ignored fields do not count.
export const getComponentUpdateChangesHash = (changes: ComponentUpdateChange[]) => {
    const text = JSON.stringify(changes.map((change) => [change.path, change.templateJson])) ?? "";
    let hash = 0x811c9dc5;
    for(let index = 0; index < text.length; index++) {
        hash ^= text.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
};

const wasTemplateUpdateSkipped = (node: Node, changes: ComponentUpdateChange[]) => (
    (node.data as Record<string, unknown> | undefined)?.[TEMPLATE_UPDATE_SKIPPED_KEY] === getComponentUpdateChangesHash(changes)
);

// Updates the user has not declined yet for the current catalog version.
export const findPendingComponentTemplateUpdates = (
    nodes: Node[],
    missingText: string,
) => {
    const nodesById = new Map(nodes.map((node) => [node.id, node]));
    return findNodeComponentTemplateUpdates(nodes, missingText).filter((info) => {
        const node = nodesById.get(info.nodeId);
        return !node || !wasTemplateUpdateSkipped(node, info.changes);
    });
};

export const markComponentTemplateUpdatesSkipped = (
    nodes: Node[],
    updateInfos: ComponentTemplateUpdateInfo[],
) => {
    const hashByNodeId = new Map(updateInfos.map((info) => [info.nodeId, getComponentUpdateChangesHash(info.changes)]));
    return nodes.map((node) => {
        const hash = hashByNodeId.get(node.id);
        if(!hash) return node;
        return {
            ...node,
            data: {
                ...node.data,
                [TEMPLATE_UPDATE_SKIPPED_KEY]: hash,
            },
        };
    });
};

const withoutSkippedMarker = (componentData: ComponentDataType) => {
    const data = { ...componentData } as Record<string, unknown>;
    delete data[TEMPLATE_UPDATE_SKIPPED_KEY];
    return data as ComponentDataType;
};

// Changes that move pins: a new image, image size or handle geometry.
const PIN_GEOMETRY_HANDLE_KEYS = new Set(["x", "y", "xalign", "yalign", "width", "height", "postype"]);

export const updateInfosChangePinGeometry = (updateInfos: ComponentTemplateUpdateInfo[]) => (
    updateInfos.some((info) => info.changes.some((change) => {
        const parts = change.path.split(".");
        if(parts[0]==="image") return true;
        return parts[0]==="handles" && (parts.length<3 || PIN_GEOMETRY_HANDLE_KEYS.has(parts[2]));
    }))
);

// Edge data flag for wires whose end moved because a component update shifted its pin.
export const COMPONENT_UPDATE_HIGHLIGHT_KEY = "componentUpdateHighlighted";

const endpointMoved = (before: Node | undefined, after: Node | undefined, handleId: string | null | undefined) => {
    const beforePoint = getRenderedWireEndpoint(before, handleId);
    const afterPoint = getRenderedWireEndpoint(after, handleId);
    if(!beforePoint || !afterPoint) return Boolean(beforePoint) !== Boolean(afterPoint);
    return Math.abs(beforePoint.x - afterPoint.x) > 0.01 || Math.abs(beforePoint.y - afterPoint.y) > 0.01;
};

// Compares the rendered wire end before and after the update (same formula the wires use).
export const findWiresMovedByComponentUpdate = (
    nodesBefore: Node[],
    nodesAfter: Node[],
    edges: Edge[],
    updatedNodeIds: string[],
) => {
    const updated = new Set(updatedNodeIds);
    const beforeById = new Map(nodesBefore.map((node) => [node.id, node]));
    const afterById = new Map(nodesAfter.map((node) => [node.id, node]));
    return edges
        .filter((edge) => (
            (updated.has(edge.source) && endpointMoved(beforeById.get(edge.source), afterById.get(edge.source), edge.sourceHandle)) ||
            (updated.has(edge.target) && endpointMoved(beforeById.get(edge.target), afterById.get(edge.target), edge.targetHandle))
        ))
        .map((edge) => edge.id);
};

export const setComponentUpdateHighlight = (edges: Edge[], highlightedEdgeIds: Set<string>) => edges.map((edge) => {
    const highlighted = highlightedEdgeIds.has(edge.id);
    if(Boolean(edge.data?.[COMPONENT_UPDATE_HIGHLIGHT_KEY]) === highlighted) return edge;
    const data = { ...edge.data } as Record<string, unknown>;
    if(highlighted) data[COMPONENT_UPDATE_HIGHLIGHT_KEY] = true;
    else delete data[COMPONENT_UPDATE_HIGHLIGHT_KEY];
    return { ...edge, data };
});

// onlyNodeIds: restrict to the nodes offered in the dialog (skipped ones stay as they are).
export const applyComponentTemplateUpdatesToNodes = (nodes: Node[], onlyNodeIds?: Set<string>) => {
    const updatedNodeIds: string[] = [];

    const updatedNodes = nodes.map((node) => {
        if(onlyNodeIds && !onlyNodeIds.has(node.id)) return node;
        const componentData = node.data as ComponentDataType | undefined;
        if(!componentData?.technicalID) return node;

        const templateData = getComponentTemplateData(componentData.technicalID);
        if(!templateData) return node;

        if(getComponentUpdateChanges(componentData, templateData, "").length===0) return node;

        const updatedData = buildUpdatedComponentData(componentData, templateData);
        updatedNodeIds.push(node.id);
        return {
            ...node,
            data: updatedData,
        };
    });

    return {
        nodes: updatedNodes,
        updatedNodeIds,
    };
};
