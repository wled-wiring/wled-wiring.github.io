import { useCallback } from 'react';
import { useUpdateNodeInternals } from '@xyflow/react';

import type { ComponentDataType } from '../../types';
import { updateComponentAndDisconnect } from '../../diagram/diagramActions.ts';
import { useDiagramStore } from '../../diagram/diagramStore';
import { createRepeatedHandle } from '../../utils/repeatedHandles.ts';

/** Sets the number of repeated sections of a strip; used by the toolbar buttons and the drag handle. */
export const useComponentResize = (id: string, nodeBasicSizeX: number) => {
    const updateNodeInternals = useUpdateNodeInternals();

    const getResizePositionDelta = useCallback((previousLength: number, nextLength: number, componentRotation: number) => {
        const deltaPx=(nextLength-previousLength)*nodeBasicSizeX;
        if(componentRotation==180) return {x: -deltaPx, y: 0};
        if(componentRotation==270) return {x: 0, y: -deltaPx};
        return {x: 0, y: 0};
    }, [nodeBasicSizeX]);

    const resizeComponentToLength = useCallback((requestedNodeLength: number, options?: {
        deleteRemovedHandleEdges?: boolean;
    }) => {
        const nextNodeLength=Math.max(1, Math.round(requestedNodeLength));
        // From the store: a second resize step can come before the next rendering.
        const currentNode=useDiagramStore.getState().nodes.find((node)=>node.id===id);
        if(!currentNode) return false;

        const currentData=currentNode.data as ComponentDataType;
        const previousNodeLength=currentData.nodeLength || 1;
        if(nextNodeLength==previousNodeLength) return false;

        let nextRepeatedHandleArray=structuredClone(currentData.repeatedHandleArray) || [];
        const removedHandleIds=new Set<string>();
        const repeatedHandleTemplates=currentData.handles.filter((handleData)=>(handleData.repeated=="yes"));

        if(nextNodeLength>previousNodeLength) {
            for(let repeatIndex=previousNodeLength; repeatIndex<nextNodeLength; repeatIndex++) {
                currentData.handles.forEach((handleData)=> {
                    if(handleData.repeated!="yes") return;
                    if(nextRepeatedHandleArray.some((repeatedHandle)=>(repeatedHandle.repeatIndex==repeatIndex && repeatedHandle.hid.startsWith(`${handleData.hid}_`)))) return;

                    const newHandle = createRepeatedHandle(handleData, repeatedHandleTemplates, repeatIndex, nodeBasicSizeX);
                    nextRepeatedHandleArray.push(newHandle);
                });
            }
        } else {
            const removedHandles=nextRepeatedHandleArray.filter((handleData)=>(handleData.repeatIndex as number)>=nextNodeLength);

            if(options?.deleteRemovedHandleEdges !== false) {
                removedHandles.forEach((handleData)=>removedHandleIds.add(handleData.hid));
            }

            nextRepeatedHandleArray=nextRepeatedHandleArray.filter((handleData)=>(handleData.repeatIndex as number)<nextNodeLength);
        }

        const positionDelta=getResizePositionDelta(previousNodeLength, nextNodeLength, currentData.rotatable?currentData.rotation:0);

        updateComponentAndDisconnect(id, {
            nodeLength: nextNodeLength,
            repeatedHandleArray: nextRepeatedHandleArray.length>0 ? nextRepeatedHandleArray : undefined,
        }, removedHandleIds, positionDelta);
        updateNodeInternals(id);
        return true;
    }, [getResizePositionDelta, id, nodeBasicSizeX, updateNodeInternals]);

    return resizeComponentToLength;
};
