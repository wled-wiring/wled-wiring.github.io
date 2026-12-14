import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import { Tooltip } from 'antd';

import { useUndoRedo } from '../../utils/undoRedo.tsx';
import { useComponentResize } from './useComponentResize.ts';

type ResizeDragState = {
    startFlowX: number;
    startFlowY: number;
    startNodeLength: number;
    rotation: number;
    nodeBasicSizeX: number;
    lastAppliedLength: number;
    pointerId: number;
    lastClientX: number;
    lastClientY: number;
    autopanDelta: {x: number; y: number};
    revealPanDelta: {x: number; y: number};
    viewport: {x: number; y: number; zoom: number};
    catchUpDirection: -1 | 1 | null;
};

const resizeHandleOffsetPx = 18;

const resizeAxisUnitForRotation = (componentRotation: number) => {
    if(componentRotation==90) return {x: 0, y: 1};
    if(componentRotation==180) return {x: -1, y: 0};
    if(componentRotation==270) return {x: 0, y: -1};
    return {x: 1, y: 0};
};

type ResizeHandleProps = {
    id: string;
    nodeLength: number;
    rotation: number;
    nodeBasicSizeX: number;
    nodeBasicSizeY: number;
};

/** The handle at the end of a selected strip that changes its length by dragging. */
export function ResizeHandle({id, nodeLength, rotation, nodeBasicSizeX, nodeBasicSizeY}: ResizeHandleProps) {
    const {t} = useTranslation(['main']);
    const reactFlowInstance = useReactFlow();
    const { takeSnapshot } = useUndoRedo();
    const resizeComponentToLength = useComponentResize(id, nodeBasicSizeX);
    const [resizeDragging, setResizeDragging] = useState(false);
    const resizeDragRef = useRef<ResizeDragState | null>(null);
    const resizeAutopanFrameRef = useRef<number | null>(null);

    const resizeHandleAnchor = useMemo(() => {
        const stripLengthPx=nodeLength*nodeBasicSizeX;
        if(rotation==90) return {left: nodeBasicSizeY/2, top: stripLengthPx+resizeHandleOffsetPx};
        if(rotation==180) return {left: -resizeHandleOffsetPx, top: nodeBasicSizeY/2};
        if(rotation==270) return {left: nodeBasicSizeY/2, top: -resizeHandleOffsetPx};
        return {left: stripLengthPx+resizeHandleOffsetPx, top: nodeBasicSizeY/2};
    }, [nodeBasicSizeX, nodeBasicSizeY, nodeLength, rotation]);
    const resizeHandleCursor = (rotation==90 || rotation==270) ? "ns-resize" : "ew-resize";

    const stopResizeAutopan = useCallback(() => {
        if(resizeAutopanFrameRef.current!=null) {
            window.cancelAnimationFrame(resizeAutopanFrameRef.current);
            resizeAutopanFrameRef.current=null;
        }
        if(resizeDragRef.current) {
            resizeDragRef.current.autopanDelta={x: 0, y: 0};
            resizeDragRef.current.revealPanDelta={x: 0, y: 0};
        }
    }, []);

    const screenToResizeFlowPosition = useCallback((
        clientX: number,
        clientY: number,
        viewport: {x: number; y: number; zoom: number},
    ) => {
        const wrapper=document.querySelector(".react-flow") as HTMLElement | null;
        const rect=wrapper?.getBoundingClientRect();
        if(!rect || viewport.zoom<=0) return null;

        return {
            x: (clientX-rect.left-viewport.x)/viewport.zoom,
            y: (clientY-rect.top-viewport.y)/viewport.zoom,
        };
    }, []);

    const updateResizeLengthFromPointer = useCallback((clientX: number, clientY: number) => {
        const dragState=resizeDragRef.current;
        if(!dragState) return;

        const currentFlow=screenToResizeFlowPosition(clientX, clientY, dragState.viewport);
        if(!currentFlow) return;

        const flowDeltaX=currentFlow.x-dragState.startFlowX;
        const flowDeltaY=currentFlow.y-dragState.startFlowY;
        const projectedDeltaPx = dragState.rotation==90
            ? flowDeltaY
            : dragState.rotation==180
                ? -flowDeltaX
                : dragState.rotation==270
                    ? -flowDeltaY
                    : flowDeltaX;

        if(dragState.catchUpDirection!=null) {
            const caughtUp = dragState.catchUpDirection>0
                ? projectedDeltaPx>=0
                : projectedDeltaPx<=0;
            const reversedFarEnough = dragState.catchUpDirection>0
                ? projectedDeltaPx<=-dragState.nodeBasicSizeX
                : projectedDeltaPx>=dragState.nodeBasicSizeX;
            if(!caughtUp && !reversedFarEnough) return;
            dragState.catchUpDirection=null;
        }

        const resizeStepThresholdPx=Math.min(dragState.nodeBasicSizeX*0.5, 48);
        const stepDelta = projectedDeltaPx>=resizeStepThresholdPx
            ? 1
            : projectedDeltaPx<=-resizeStepThresholdPx
                ? -1
                : 0;
        if(stepDelta==0) return;

        const nextNodeLength=Math.max(1, dragState.startNodeLength+stepDelta);

        if(nextNodeLength==dragState.lastAppliedLength) return;
        if(resizeComponentToLength(nextNodeLength)) {
            const axisUnit=resizeAxisUnitForRotation(dragState.rotation);
            dragState.lastAppliedLength=nextNodeLength;
            dragState.startNodeLength=nextNodeLength;
            dragState.startFlowX+=axisUnit.x*dragState.nodeBasicSizeX*stepDelta;
            dragState.startFlowY+=axisUnit.y*dragState.nodeBasicSizeX*stepDelta;
            dragState.catchUpDirection=stepDelta;

            if(stepDelta>0 && (dragState.autopanDelta.x!=0 || dragState.autopanDelta.y!=0)) {
                const revealPanPx=Math.min(dragState.nodeBasicSizeX*dragState.viewport.zoom, 96);
                dragState.revealPanDelta={
                    x: dragState.revealPanDelta.x-axisUnit.x*revealPanPx,
                    y: dragState.revealPanDelta.y-axisUnit.y*revealPanPx,
                };
            }
        }
    }, [resizeComponentToLength, screenToResizeFlowPosition]);

    const runResizeAutopan = useCallback(() => {
        const dragState=resizeDragRef.current;
        if(!dragState) {
            resizeAutopanFrameRef.current=null;
            return;
        }

        const panDelta={
            x: dragState.autopanDelta.x+dragState.revealPanDelta.x,
            y: dragState.autopanDelta.y+dragState.revealPanDelta.y,
        };
        dragState.revealPanDelta={x: 0, y: 0};

        if(panDelta.x!=0 || panDelta.y!=0) {
            const nextViewport={
                x: dragState.viewport.x+panDelta.x,
                y: dragState.viewport.y+panDelta.y,
                zoom: dragState.viewport.zoom,
            };
            dragState.viewport=nextViewport;
            reactFlowInstance.setViewport(nextViewport);
            updateResizeLengthFromPointer(dragState.lastClientX, dragState.lastClientY);
            resizeAutopanFrameRef.current=window.requestAnimationFrame(runResizeAutopan);
            return;
        }

        resizeAutopanFrameRef.current=null;
    }, [reactFlowInstance, updateResizeLengthFromPointer]);

    const updateResizeAutopan = useCallback((clientX: number, clientY: number) => {
        const dragState=resizeDragRef.current;
        if(!dragState) return;

        const wrapper=document.querySelector(".react-flow") as HTMLElement | null;
        const rect=wrapper?.getBoundingClientRect();
        if(!rect) {
            stopResizeAutopan();
            return;
        }

        const edgeSize=48;
        const maxSpeed=16;
        const distanceToLeft=clientX-rect.left;
        const distanceToRight=rect.right-clientX;
        const distanceToTop=clientY-rect.top;
        const distanceToBottom=rect.bottom-clientY;
        const panDelta={x: 0, y: 0};

        if(distanceToLeft<edgeSize) panDelta.x=maxSpeed*(1-Math.max(0, distanceToLeft)/edgeSize);
        if(distanceToRight<edgeSize) panDelta.x=-maxSpeed*(1-Math.max(0, distanceToRight)/edgeSize);
        if(distanceToTop<edgeSize) panDelta.y=maxSpeed*(1-Math.max(0, distanceToTop)/edgeSize);
        if(distanceToBottom<edgeSize) panDelta.y=-maxSpeed*(1-Math.max(0, distanceToBottom)/edgeSize);

        dragState.autopanDelta=panDelta;

        if((panDelta.x!=0 || panDelta.y!=0) && resizeAutopanFrameRef.current==null) {
            resizeAutopanFrameRef.current=window.requestAnimationFrame(runResizeAutopan);
        } else if(panDelta.x==0 && panDelta.y==0) {
            stopResizeAutopan();
        }
    }, [runResizeAutopan, stopResizeAutopan]);

    const finishResizeDrag = useCallback((event?: PointerEvent<HTMLDivElement>) => {
        if(event && event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        resizeDragRef.current=null;
        setResizeDragging(false);
        stopResizeAutopan();
    }, [stopResizeAutopan]);

    const startResizeDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
        event.stopPropagation();
        event.preventDefault();
        if(nodeBasicSizeX<=0) return;

        event.currentTarget.setPointerCapture(event.pointerId);
        takeSnapshot('resize component');
        setResizeDragging(true);
        const viewport=reactFlowInstance.getViewport();
        const startFlow=screenToResizeFlowPosition(event.clientX, event.clientY, viewport);
        if(!startFlow) {
            event.currentTarget.releasePointerCapture(event.pointerId);
            setResizeDragging(false);
            return;
        }
        resizeDragRef.current={
            startFlowX: startFlow.x,
            startFlowY: startFlow.y,
            startNodeLength: nodeLength,
            rotation,
            nodeBasicSizeX,
            lastAppliedLength: nodeLength,
            pointerId: event.pointerId,
            lastClientX: event.clientX,
            lastClientY: event.clientY,
            autopanDelta: {x: 0, y: 0},
            revealPanDelta: {x: 0, y: 0},
            viewport,
            catchUpDirection: null,
        };
    }, [nodeBasicSizeX, nodeLength, reactFlowInstance, rotation, screenToResizeFlowPosition, takeSnapshot]);

    useEffect(() => () => {
        if(resizeAutopanFrameRef.current!=null) {
            window.cancelAnimationFrame(resizeAutopanFrameRef.current);
            resizeAutopanFrameRef.current=null;
        }
    }, []);

    return (
        <Tooltip
            title={t('tooltip.resizeLength')}
            open={resizeDragging ? false : undefined}
            placement="bottom"
        >
            <div
                className="nopan nodrag"
                role="slider"
                aria-valuemin={1}
                aria-valuenow={nodeLength}
                aria-label={t('tooltip.resizeLength')}
                onPointerDown={startResizeDrag}
                onPointerMove={(event) => {
                    const dragState=resizeDragRef.current;
                    if(!dragState || dragState.pointerId!=event.pointerId) return;
                    event.stopPropagation();
                    event.preventDefault();
                    dragState.lastClientX=event.clientX;
                    dragState.lastClientY=event.clientY;
                    updateResizeLengthFromPointer(event.clientX, event.clientY);
                    updateResizeAutopan(event.clientX, event.clientY);
                }}
                onPointerUp={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    finishResizeDrag(event);
                }}
                onPointerCancel={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    finishResizeDrag(event);
                }}
                style={{
                    position: "absolute",
                    left: resizeHandleAnchor.left,
                    top: resizeHandleAnchor.top,
                    width: 16,
                    height: 16,
                    borderRadius: 3,
                    border: "2px solid #1677ff",
                    background: "#ffffff",
                    boxShadow: "0 0 0 2px rgba(22, 119, 255, 0.18), 0 2px 6px rgba(0, 0, 0, 0.22)",
                    color: "#1677ff",
                    cursor: resizeHandleCursor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 700,
                    lineHeight: 1,
                    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                    transformOrigin: "center",
                    zIndex: 20,
                    userSelect: "none",
                }}
            >
                &#9654;
            </div>
        </Tooltip>
    );
}
