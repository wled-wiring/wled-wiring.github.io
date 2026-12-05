import type { ComponentDataType, HandleDataType } from '../types';

export const repeatedRelatedHandleIds = (
    relatedToHandle: string[] | undefined,
    repeatedTemplates: HandleDataType[],
    repeatIndex: number,
) => (
    relatedToHandle?.map((relatedHandleId) => {
        const relatedTemplate = repeatedTemplates.find((handle) => handle.hid===relatedHandleId);
        return relatedTemplate ? `${relatedHandleId}_${repeatIndex}` : relatedHandleId;
    })
);

// Copy of a repeated template handle for one segment of a resizable component (e.g. LED strip).
export const createRepeatedHandle = (
    templateHandle: HandleDataType,
    repeatedTemplates: HandleDataType[],
    repeatIndex: number,
    nodeBasicSizeX: number,
): HandleDataType => {
    const newHandle = structuredClone(templateHandle);
    newHandle.repeated="no";
    newHandle.xalign="start";
    newHandle.repeatIndex = repeatIndex;
    newHandle.relatedToHandle=repeatedRelatedHandleIds(newHandle.relatedToHandle, repeatedTemplates, repeatIndex);
    newHandle.hid=`${newHandle.hid}_${repeatIndex}`;
    newHandle.x=newHandle.x+repeatIndex*nodeBasicSizeX;
    return newHandle;
};

// Rebuilds the repeated handles from the component's (updated) templates, so a template update
// reaches every segment. Entries without a matching template are kept unchanged.
export const rebuildRepeatedHandleArray = (componentData: ComponentDataType): HandleDataType[] | undefined => {
    const current = componentData.repeatedHandleArray;
    const templates = componentData.handles.filter((handleData) => handleData.repeated=="yes");
    const nodeLength = componentData.nodeLength || 1;
    if((!current || current.length===0) && nodeLength<=1) return current;

    const nodeBasicSizeX = componentData.image?.width || 0;
    const rebuilt: HandleDataType[] = [];
    const used = new Set<HandleDataType>();
    for(let repeatIndex=1; repeatIndex<nodeLength; repeatIndex++) {
        templates.forEach((templateHandle) => {
            const hid = `${templateHandle.hid}_${repeatIndex}`;
            const existing = current?.find((handleData) => handleData.hid===hid);
            if(existing) used.add(existing);
            rebuilt.push(createRepeatedHandle(templateHandle, templates, repeatIndex, nodeBasicSizeX));
        });
    }
    const kept = (current || []).filter((handleData) => !used.has(handleData) && !rebuilt.some((h) => h.hid===handleData.hid));
    const result = rebuilt.concat(structuredClone(kept));
    return result.length>0 ? result : undefined;
};
