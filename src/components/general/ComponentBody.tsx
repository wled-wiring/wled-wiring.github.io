import {memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent} from 'react';
import {createPortal} from 'react-dom';
import { Handle, NodeResizer, useUpdateNodeInternals, useViewportStore } from '@xyflow/react';
import { useTranslation } from "react-i18next";
import { InputNumber, Input, Select} from 'antd';

import type { ComponentDataType } from '../../types';
import { resizeComponent, updateComponent, updateComponentAndDisconnect } from '../../diagram/diagramActions.ts';
import { setSectionLength } from '../../diagram/physLengths';
import { useNodeMarks } from '../../utils/uiStore';
import { useUndoRedo } from '../../utils/undoRedo.tsx';
import { getCombinedHandles, getVisibleHandles } from './componentHandles.ts';
import { ResizeHandle } from './ResizeHandle.tsx';

const { TextArea } = Input;

type PinTooltipState = {
    text: string;
    anchorX: number;
    anchorTop: number;
    anchorBottom: number;
};

type PinTooltipLayout = {
    style: CSSProperties;
    arrowStyle: CSSProperties;
    placement: 'top' | 'bottom';
};

type ComponentBodyProps = {
    id: string;
    data: ComponentDataType;
    selected: boolean;
    dragging: boolean;
    width?: number;
    height?: number;
    /** The single selected component while it is not dragged: fields can be edited. */
    componentEditActive: boolean;
};

/** Everything drawn inside a component. Memoized: moving the component does not draw it again. */
export const ComponentBody = memo(function ComponentBody({id, data, selected, dragging, width, height, componentEditActive}: ComponentBodyProps) {
    const {t} = useTranslation(['main']);
    const [pinTooltip, setPinTooltip] = useState<PinTooltipState | null>(null);
    const [pinTooltipLayout, setPinTooltipLayout] = useState<PinTooltipLayout | null>(null);
    const [infoTextDraft, setInfoTextDraft] = useState(() => data.InfoText ?? data.infoText ?? "");
    const infoTextFocusedRef = useRef(false);
    const infoTextMeasureCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const infoTextSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const updateNodeInternals = useUpdateNodeInternals();
    const compData = data;
    const { takeSnapshot, recordEdit, endEdit } = useUndoRedo();

    const rotatable=compData.rotatable;
    const rotation=rotatable?compData.rotation:0;
    const {
        checkHighlighted,
        simulationHighlighted,
        simulationHandleIds: simulationHighlightedHandleIds,
        correspondingWireSelected,
    } = useNodeMarks(id);
    const isInfoNode=compData.technicalID=="InfoNode";

    const nodeLength=(compData?.nodeLength || 1);


    const nodeBasicSizeX=compData.image?.width || 0;
    const nodeBasicSizeY=compData.image?.height || 0;
    const flowNodeWidth=typeof width=="number"?width:undefined;
    const flowNodeHeight=typeof height=="number"?height:undefined;
    const infoTextValue=isInfoNode?infoTextDraft:(compData.InfoText ?? compData.infoText ?? "");
    const infoTextSize=compData.infoTextSize || 12;
    const infoTextFontFamily=compData.infoTextFontFamily || "Arial, sans-serif";
    const infoTextBold=Boolean(compData.infoTextBold);
    const infoTextAlign=compData.infoTextAlign || "left";
    const infoTextMinWidth=80;
    const infoTextMinHeight=32;
    const infoTextPadding=18;
    const getInfoTextSizeForValue = useCallback((value: string) => {
        const lines=value.split(/\r?\n/);
        const fontWeight=infoTextBold ? 700 : 400;
        let longestLineWidth=0;

        if(typeof document!="undefined") {
            const canvas=infoTextMeasureCanvasRef.current || document.createElement("canvas");
            infoTextMeasureCanvasRef.current=canvas;
            const context=canvas.getContext("2d");
            if(context) {
                context.font=`${fontWeight} ${infoTextSize}px ${infoTextFontFamily}`;
                longestLineWidth=Math.max(1, ...lines.map((line) => context.measureText(line || " ").width));
            }
        }

        if(longestLineWidth==0) {
            const longestLineLength=Math.max(1, ...lines.map((line) => line.length));
            longestLineWidth=longestLineLength * infoTextSize * (infoTextFontFamily.includes("Courier") ? 0.62 : 0.52);
        }

        return {
            width: Math.max(infoTextMinWidth, Math.ceil(longestLineWidth + infoTextPadding)),
            height: Math.max(infoTextMinHeight, Math.ceil(Math.max(1, lines.length) * infoTextSize * 1.25 + 14)),
        };
    }, [infoTextBold, infoTextFontFamily, infoTextSize]);
    const {width: infoTextRequiredWidth, height: infoTextRequiredHeight}=useMemo(
        () => getInfoTextSizeForValue(infoTextValue),
        [getInfoTextSizeForValue, infoTextValue],
    );
    const infoNodeCurrentWidth=Math.max(flowNodeWidth || 0, nodeBasicSizeX);
    const infoNodeCurrentHeight=Math.max(flowNodeHeight || 0, nodeBasicSizeY);
    const infoNodeWidth=Math.max(infoNodeCurrentWidth, infoTextRequiredWidth);
    const infoNodeHeight=Math.max(infoNodeCurrentHeight, infoTextRequiredHeight);
    const rotationSwapImgWH = (rotation==90) || (rotation==270);
    //const rotatedImgWidth=rotationSwapImgWH?nodeBasicSizeY:nodeBasicSizeX;
    //const rotatedImgHeight=rotationSwapImgWH?nodeBasicSizeX:nodeBasicSizeY;

    // calculate position and rotation of showName element
    let M=2; // margin
    const showName_top = rotation==0?-M:(rotation==90?0:(rotation==180?-M:nodeLength*nodeBasicSizeX));
    const showName_left = rotation==0?0:(rotation==90?nodeBasicSizeY+M:(rotation==180?0:-M));
    const showName_rotation = rotation==0?0:(rotation==90?90:(rotation==180?0:270));
    const showName_translate_x = 0;
    const showName_translate_y = -100;
    

    const resizableX=compData.resizableX || false;
    const backgroundImageURL=(compData.noBackgroundImage?"":( compData.image?.url || ""));

    const updateInfoNodeDataAndSize = useCallback((
        dataPatch: Partial<ComponentDataType>,
        size?: {width: number; height: number},
    ) => {
        if(Object.prototype.hasOwnProperty.call(dataPatch, "InfoText") && infoTextSaveTimerRef.current) {
            clearTimeout(infoTextSaveTimerRef.current);
            infoTextSaveTimerRef.current=null;
        }

        const nextWidth=size?Math.ceil(size.width):undefined;
        const nextHeight=size?Math.ceil(size.height):undefined;

        resizeComponent(id, dataPatch, nextWidth!=undefined && nextHeight!=undefined
            ? {width: nextWidth, height: nextHeight}
            : undefined);

        if(nextWidth!=undefined && nextHeight!=undefined) {
            updateNodeInternals(id);
        }
    }, [id, updateNodeInternals]);

    const scheduleInfoTextUpdate = useCallback((value: string) => {
        if(infoTextSaveTimerRef.current) {
            clearTimeout(infoTextSaveTimerRef.current);
        }

        infoTextSaveTimerRef.current=setTimeout(() => {
            infoTextSaveTimerRef.current=null;
            updateInfoNodeDataAndSize({InfoText: value});
        }, 250);
    }, [updateInfoNodeDataAndSize]);

    const flushInfoTextUpdate = useCallback((value: string) => {
        if(infoTextSaveTimerRef.current) {
            clearTimeout(infoTextSaveTimerRef.current);
            infoTextSaveTimerRef.current=null;
        }
        updateInfoNodeDataAndSize({InfoText: value});
    }, [updateInfoNodeDataAndSize]);

    useEffect(() => () => {
        if(infoTextSaveTimerRef.current) {
            clearTimeout(infoTextSaveTimerRef.current);
        }
    }, []);

    useEffect(() => {
        if(!isInfoNode || infoTextFocusedRef.current) return;

        const externalInfoText = compData.InfoText ?? compData.infoText ?? "";
        setInfoTextDraft(externalInfoText);
    }, [compData.InfoText, compData.infoText, isInfoNode]);

    useEffect(() => {
        if(!isInfoNode || !compData.image) return;
        if(infoTextRequiredWidth<=infoNodeCurrentWidth && infoTextRequiredHeight<=infoNodeCurrentHeight) return;

        updateInfoNodeDataAndSize({}, {
            width: Math.max(infoNodeCurrentWidth, infoTextRequiredWidth),
            height: Math.max(infoNodeCurrentHeight, infoTextRequiredHeight),
        });
    }, [
        compData.image,
        infoNodeCurrentHeight,
        infoNodeCurrentWidth,
        infoTextRequiredHeight,
        infoTextRequiredWidth,
        isInfoNode,
        updateInfoNodeDataAndSize,
    ]);

    const showPinTooltip = (event: MouseEvent<HTMLDivElement>, text: string) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPinTooltipLayout(null);
        setPinTooltip({
            text,
            anchorX: rect.left + rect.width / 2,
            anchorTop: rect.top,
            anchorBottom: rect.bottom,
        });
    };

    const hidePinTooltip = () => {
        setPinTooltip(null);
        setPinTooltipLayout(null);
    };

    useLayoutEffect(() => {
        if(!pinTooltip) return;

        const tooltipElement = document.getElementById(`pin-tooltip-${id}`);
        if(!tooltipElement) return;

        const gap = 10;
        const viewportMargin = 8;
        const tooltipRect = tooltipElement.getBoundingClientRect();

        const maxLeft = Math.max(viewportMargin, window.innerWidth - tooltipRect.width - viewportMargin);
        const left = Math.min(Math.max(pinTooltip.anchorX - tooltipRect.width / 2, viewportMargin), maxLeft);

        const hasRoomAbove = pinTooltip.anchorTop - tooltipRect.height - gap >= viewportMargin;
        const placement = hasRoomAbove ? 'top' : 'bottom';
        const top = placement === 'top'
            ? Math.max(viewportMargin, pinTooltip.anchorTop - tooltipRect.height - gap)
            : Math.min(window.innerHeight - tooltipRect.height - viewportMargin, pinTooltip.anchorBottom + gap);

        const arrowX = Math.min(Math.max(pinTooltip.anchorX - left, 12), Math.max(12, tooltipRect.width - 12));

        setPinTooltipLayout({
            placement,
            style: {
                left,
                top: Math.max(viewportMargin, top),
                opacity: 1,
                visibility: 'visible',
            },
            arrowStyle: {
                left: arrowX,
            },
        });
    }, [id, pinTooltip]);

    const borderWidth = compData.borderWidth ?? 2;
    const combinedHandlesArray=getCombinedHandles(compData);
    const combinedHandlesArrayVisible=getVisibleHandles(compData);

    // inputFields 
    const inputFieldsExist= (compData.inputFields?.length || 0)>0;
    const selectFieldsExist= (compData.selectFields?.length || 0)>0;

   
    let inputFieldsBox_y=compData.inputFieldsBox?.y || 0;
    let inputFieldsBox_x=compData.inputFieldsBox?.x || 0;
    if(rotation==180) {
        inputFieldsBox_x=nodeLength*nodeBasicSizeX-inputFieldsBox_x;
        inputFieldsBox_y=nodeBasicSizeY-inputFieldsBox_y;
        // if inputFieldsBox.y is higher than image height (==inputFildsBox at the bottom of component), then move
        // it also to the bottom when component is 180 degrees rotated
        if((compData.inputFieldsBox?.y || 0)> (compData.image?.height || 0)) {
            inputFieldsBox_y=compData.inputFieldsBox?.y || 0;
        }
    }
    if(rotation==90) {
        inputFieldsBox_x=nodeBasicSizeY-inputFieldsBox_y;
        inputFieldsBox_y=(compData.inputFieldsBox?.x || 0);
    }
    if(rotation==270) {
        inputFieldsBox_x=inputFieldsBox_y;
        inputFieldsBox_y=nodeLength*nodeBasicSizeX-(compData.inputFieldsBox?.x || 0);
    }
    const inputFieldsBox_rotation_notSelected = (rotation==180)?0:rotation;
    const inputFieldsBox_rotation_selected = 0;
    const inputFieldsBox_rotation = componentEditActive?inputFieldsBox_rotation_selected:inputFieldsBox_rotation_notSelected;

    // physLengths
    const drawPhysLengths=compData.physLengths || [{startIndex: 0, length:undefined}];
    let widthPhysLengths = new Array(drawPhysLengths.length).fill(0) as number[];
    let offsetsPhysLengths= new Array(drawPhysLengths.length).fill(0)  as number[];
    for(let i=0; i<drawPhysLengths.length; i++) {
        if(i<drawPhysLengths.length-1) {
            widthPhysLengths[i]=(drawPhysLengths[i+1].startIndex-drawPhysLengths[i].startIndex)*nodeBasicSizeX;
        } else {
            widthPhysLengths[i]=(nodeLength-drawPhysLengths[i].startIndex)*nodeBasicSizeX;
        }
        offsetsPhysLengths[i]=drawPhysLengths[i].startIndex*nodeBasicSizeX;
    }
    let top_PhysLengths= new Array(drawPhysLengths.length).fill(0)  as number[];
    let left_PhysLengths= new Array(drawPhysLengths.length).fill(0)  as number[];
    let rotation_PhysLengthsText=0;
    let translate_x_PhysLengths=0;
    let translate_y_PhysLengths=0;
    if(rotation==0) {
        for(let i=0; i<left_PhysLengths.length; i++) {
            left_PhysLengths[i]=offsetsPhysLengths[i];
            top_PhysLengths[i]=nodeBasicSizeY;
        }
    }
    if(rotation==180) {
        for(let i=0; i<left_PhysLengths.length; i++) {
            left_PhysLengths[i]=nodeLength*nodeBasicSizeX-offsetsPhysLengths[i]-widthPhysLengths[i];
            top_PhysLengths[i]=nodeBasicSizeY;
        }
    }
    if(rotation==90) {
        for(let i=0; i<left_PhysLengths.length; i++) {
            left_PhysLengths[i]=0;
            top_PhysLengths[i]=offsetsPhysLengths[i];
        }
        translate_x_PhysLengths=-100;
        rotation_PhysLengthsText=90;
    }
    if(rotation==270) {
        for(let i=0; i<left_PhysLengths.length; i++) {
            left_PhysLengths[i]=nodeBasicSizeY;
            top_PhysLengths[i]=nodeLength*nodeBasicSizeX-offsetsPhysLengths[i]-widthPhysLengths[i];
        }
        rotation_PhysLengthsText=-90;
    }

    // The length labels and option lists keep a readable size when zoomed out.
    const lengthZoom = useViewportStore((state) => (resizableX ? Math.min(1/state.transform[2], 2) : 1));
    const selectZoom = useViewportStore((state) => (componentEditActive && selectFieldsExist ? Math.min(1/state.transform[2], 1.5) : 1));
    const dragResizeActive = componentEditActive && resizableX;

    useLayoutEffect(() => {
        if(!dragging) return;

        setPinTooltip(null);
        setPinTooltipLayout(null);

        if(document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
    }, [dragging]);

    return (
      <>
        {pinTooltip && createPortal(
            <div
                id={`pin-tooltip-${id}`}
                className={`pin-tooltip-floating pin-tooltip-floating--${pinTooltipLayout?.placement || 'top'}`}
                style={pinTooltipLayout?.style}
            >
                {pinTooltip.text}
                <span
                    className="pin-tooltip-floating__arrow"
                    style={pinTooltipLayout?.arrowStyle}
                />
            </div>,
            document.body
        )}
        {
            compData.applyNodeResizer && <NodeResizer
                color={isInfoNode ? "#1677ff" : "#ff0071"}
                isVisible={componentEditActive}
                minWidth={isInfoNode ? infoTextRequiredWidth : 5}
                minHeight={isInfoNode ? infoTextRequiredHeight : 5}
                onResizeStart={() => {
                    takeSnapshot('resize component');
                }}
                onResize={(_, { width, height }) => {
                    if(isInfoNode) {
                        updateInfoNodeDataAndSize({}, {width, height});
                        return;
                    }

                    if(!compData.image) return;

                    updateComponent(id, {
                        image: {
                            ...compData.image,
                            width,
                            height,
                        },
                    });
                    updateNodeInternals(id);
                }}
            />
        }
        <div
        className={(compData.technicalID=="SolderJoint"?"node-type_solderjoint":"")+(compData.putToBackground?" node-type_background":"")+(dragResizeActive?" node-type_resize-active":"")}
        style={{
            border: (selected && !compData.applyNodeResizer)?`${borderWidth}px solid #333333`:(compData.changableColor?`${borderWidth}px solid ${compData.color}`:`${borderWidth}px solid transparent`),
            boxSizing: compData.applyNodeResizer?"border-box":"content-box",
            boxShadow: simulationHighlighted
                ? "0 0 0 3px #1677ff, 0 0 10px #1677ff"
                : checkHighlighted
                    ? "0 0 0 3px #faad14, 0 0 10px #faad14"
                    : undefined,
            height: isInfoNode?(flowNodeHeight!=undefined?"100%":infoNodeHeight):(compData.wireInfoForNodeId?"":(rotationSwapImgWH?(nodeLength*nodeBasicSizeX):nodeBasicSizeY)),
            width: (compData.wireInfoForNodeId)?"":(isInfoNode?(flowNodeWidth!=undefined?"100%":infoNodeWidth):(rotationSwapImgWH?nodeBasicSizeY:(nodeLength*nodeBasicSizeX))),
            //backgroundImage: `url(${backgroundImageURL})`,
            backgroundColor: (compData.changableColor && !compData.onlyBorder)?(compData.color || "black"):"transparent",
            //backgroundRepeat: bgrepeat,
            backgroundClip: 'content-box',
            //backgroundSize: `${rotatedImgWidth}px ${rotatedImgHeight}px`,
            transform: `rotate(${0}deg)`,
            position: "relative",
        }}
        >
            { [...Array(nodeLength).keys()].map((i)=>(
            backgroundImageURL && <img
                key={"bgimg"+i.toString()}
                style={{
                    position: "absolute",
                    transformOrigin: "center",
                    transform: `translate(${(rotationSwapImgWH?(nodeBasicSizeY-nodeBasicSizeX)/2:0+i*nodeBasicSizeX)}px, ${rotationSwapImgWH?(nodeBasicSizeX-nodeBasicSizeY)/2+i*nodeBasicSizeX:0}px) rotate(${rotation}deg)`,
                    width: `${nodeBasicSizeX}px`,
                    height: `${nodeBasicSizeY}px`
                }}
                src = {backgroundImageURL}
            ></img>
            ))
        }
            { dragResizeActive &&
                <ResizeHandle
                    id={id}
                    nodeLength={nodeLength}
                    rotation={rotation}
                    nodeBasicSizeX={nodeBasicSizeX}
                    nodeBasicSizeY={nodeBasicSizeY}
                />
            }
            
            {
                compData.selectFields?.filter((sf)=>sf.customImage==true).map((sf)=>{
                    const option=sf.options.filter((option)=>(option.value==sf.selectedValue))[0];
                    // No image for the selected option (no img or empty url): render no <img>, an <img> without src
                    // breaks the PNG/JPEG/SVG export (html-to-image rejects and no file is written).
                    if(!option?.img?.url) return <div key={"image_for_selectField_"+sf.technicalID}></div>;
                    let option_x=option.x;
                    let option_y=option.y;
                    let option_transition_x=0;
                    let option_transition_y=0;

                    if(rotation==180) {
                        option_x=nodeLength*nodeBasicSizeX-(option.x || 0);
                        option_y=nodeBasicSizeY-(option.y || 0);
                    }
                    if(rotation==90) {
                        option_x=nodeBasicSizeY-(option.y || 0);
                        option_y=(option.x || 0);
                    }
                    if(rotation==270) {
                        option_x=(option.y || 0);
                        option_y=nodeLength*nodeBasicSizeX-(option.x || 0);
                    }

                    return <img
                        key={"image_for_selectField_"+sf.technicalID}
                        style={{
                            position: "absolute",
                            top: `${option_y}px`,
                            left: `${option_x}px`,
                            transformOrigin: "0 0",
                            transform: `translate(${option_transition_x}%,${option_transition_y}%) rotate(${rotation}deg)`
                        }}
                        src={option.img?.url}
                        width={option.img?.width}
                        height={option.img?.height}
                    >
                    </img>}
                )
            }
            { compData.wireInfoForNodeId && <div
            
                style={{
                    fontSize: "10px",
                    color: compData.wireInfo_color || "black",
                    textShadow: (correspondingWireSelected?"0px 0px 2px #333333":""),
                }}>{t('compData.WireInfoNode.name')}:<br/>
                L = {compData.wireInfo_length || "xx"} m, 
                &#8855; = {compData.wireInfo_crosssection || "xx"}{compData.wireInfo_crosssectionUnit}<br/>
                </div>
            }
            { isInfoNode && <div
                    className='info-node-text-wrap'
                    style={{
                        padding: "4px",
                        backgroundColor: componentEditActive?"rgba(22, 119, 255, 0.06)":"transparent",
                        border: componentEditActive?"1px solid rgba(22, 119, 255, 0.45)":"1px solid transparent",
                        borderRadius: 4,
                        boxSizing: "border-box",
                        height: "100%",
                        width: "100%",
                        transform: `rotate(${rotation}deg)`,
                    }}
                >
                <TextArea
                    placeholder="info text"
                    autoSize={false}
                    size="small"
                    value={infoTextValue}
                    className='nopan nodrag info-node-textarea'
                    variant='borderless'
                    onFocus={() => {
                        infoTextFocusedRef.current=true;
                        endEdit();
                    }}
                    onBlur={(e) => {
                        infoTextFocusedRef.current=false;
                        flushInfoTextUpdate(e.currentTarget.value);
                    }}
                    onChange={(e)=>{
                        recordEdit(`${id}:infoText`);
                        const nextText=e.target.value;
                        const nextSize=getInfoTextSizeForValue(nextText);
                        const nextWidth=Math.max(infoNodeCurrentWidth, nextSize.width);
                        const nextHeight=Math.max(infoNodeCurrentHeight, nextSize.height);
                        setInfoTextDraft(nextText);

                        if(nextWidth>infoNodeCurrentWidth || nextHeight>infoNodeCurrentHeight) {
                            updateInfoNodeDataAndSize({InfoText: nextText}, {
                                width: nextWidth,
                                height: nextHeight,
                            });
                            return;
                        }

                        scheduleInfoTextUpdate(nextText);
                    }}
                    style={{
                        backgroundColor: "transparent",
                        color: compData.changableTextColor?(compData.textColor || "black"):"black",
                        fontSize: infoTextSize,
                        fontFamily: infoTextFontFamily,
                        fontWeight: infoTextBold ? 700 : 400,
                        textAlign: infoTextAlign,
                        boxSizing: "border-box",
                        height: "100%",
                        lineHeight: 1.25,
                        minHeight: "100%",
                        overflow: "hidden",
                        padding: 2,
                        resize: "none",
                        width: "100%",
                    }}
                />
                </div>
            }
            {((!selected || dragging) && resizableX) && drawPhysLengths.map(({length}, index)=>(
                <div
                    key={`node${id}_lengthsdiv_${index}`}
                    style={{
                            position: "absolute",
                            fontSize: "10px",
                            border: "0px solid red",
                            color: "black",
                            top: top_PhysLengths[index],
                            left: left_PhysLengths[index],
                            width: rotationSwapImgWH?"12px":widthPhysLengths[index],
                            height: rotationSwapImgWH?widthPhysLengths[index]:"12px",
                            transform: `translate(${translate_x_PhysLengths}%, ${translate_y_PhysLengths}%) rotate(${0}deg)`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                >
                    <div 
                        key={`node${id}_lengthtext_${index}`}
                        style={{
                            zoom: lengthZoom,
                            transformOrigin: "center",
                            transform: `rotate(${rotation_PhysLengthsText}deg)`,
                        }}
                    >
                        &larr;&nbsp;{String(length || "xx")}&nbsp;m&nbsp;&rarr;
                    </div>
                </div>
            ))}
            {
                !componentEditActive && compData.showName && 
                <div
                key={`node${id}_showname`}
                style={{
                        position: "absolute",
                        fontSize: "9px",
                        border: "0px solid red",
                        color: "black",
                        top: `${showName_top}px`,
                        left: `${showName_left}px`,
                        transformOrigin: "left top",
                        transform: `rotate(${showName_rotation}deg) translate(${showName_translate_x}%,${showName_translate_y}%)`,
                        textWrap: "nowrap",
                        //zoom: lengthZoom,
                    }}
                >
                        {t(compData.name)}
                </div>
            }
            {(componentEditActive && resizableX) && drawPhysLengths.map(({length}, index)=>(
                <div
                    className='nopan nodrag'
                    key={`node${id}_lengthsdivselected_${index}`}
                    style={{
                            position: "absolute",
                            fontSize: "10px",
                            border: "0px solid red",
                            color: "black",
                            top: top_PhysLengths[index],
                            left: left_PhysLengths[index],
                            width: rotationSwapImgWH?"12px":widthPhysLengths[index],
                            height: rotationSwapImgWH?widthPhysLengths[index]:"12px",
                            transform: `translate(${translate_x_PhysLengths}%, ${translate_y_PhysLengths}%) rotate(${0}deg)`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                >
                    <div
                        key={`node${id}_lengthtextselected_${index}`}
                        style={{
                            zoom: lengthZoom,
                            transformOrigin: "center",
                            transform: `rotate(${rotation_PhysLengthsText}deg)`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                    <div>&larr;&nbsp;</div>
                    <InputNumber
                        size={"small"}
                        style={{
                            //width: "8em",
                            //height: "8em",
                            //zoom: selectZoom,
                            //transform: ` rotate(${0}deg)`
                        }}
                        suffix="m"
                        defaultValue={(length || 0) as number}
                        min={0} max={100}
                        onFocus={endEdit}
                        onChange={(value)=>{
                            recordEdit(`${id}:length:${index}`);
                            const physLengths=setSectionLength(compData.physLengths, index, value || 0);
                            updateComponent(id, {physLengths: physLengths});
                        }}
                    />
                    <div>&nbsp;&rarr;</div>
                    </div>
                </div>
            ))}

            {
                (combinedHandlesArrayVisible).map(({hid, type, x, y, xalign, yalign, width, height, borderType, borderColor, borderLineWidth, borderRadius, position, name, repeated, repeatAtFirst}) => {
                    const rotated_width=(rotationSwapImgWH)?height:width;
                    const rotated_height=(rotationSwapImgWH)?width:height;
                    const editorSelected=compData.editorSelectedHandleId===hid;
                    const simulationHandleHighlighted=simulationHighlightedHandleIds.has(hid);

                    //const posArray=[Position.Left, Position.Top, Position.Right, Position.Bottom, Position.Left, Position.Top, Position.Right, Position.Bottom];
                    //const posIndex= (position==Position.Left)?0:((position==Position.Top)?1:((position==Position.Right)?2:(3)));
                    //const rotated_position=posArray[posIndex+rotation/90];

                    const original_left=(xalign=="start")?x:nodeLength*nodeBasicSizeX-x;
                    const original_top=(yalign=="start")?y:(compData.image?.height || 0)-y;
                    const rotated_left=(rotation==0)?original_left:((rotation==90)?nodeBasicSizeY-original_top:((rotation==180)?nodeLength*nodeBasicSizeX-original_left:(original_top)));

                    const rotated_top=(rotation==0)?original_top:((rotation==90)?original_left:((rotation==180)?nodeBasicSizeY-original_top:(nodeLength*nodeBasicSizeX-original_left)));

                    return (repeated==undefined || repeated=="no" || repeatAtFirst=="yes") && <Handle
                        className={`react-flow__handle${editorSelected ? " react-flow__handle--editor-selected" : ""}`}
                        id={hid}
                        key={`node${id}_handle_${hid}`}
                        type={type}
                        position={position}
                        onClick={(event) => {
                            if(compData.editorOnHandleSelect) {
                                event.stopPropagation();
                                compData.editorOnHandleSelect(hid);
                            }
                        }}
                        onMouseEnter={(event) => {
                            if(name) showPinTooltip(event, name);
                        }}
                        onMouseLeave={hidePinTooltip}
                        style={{
                            //background: (compData.technicalID=="SolderJoint")?borderColor:(combinedHandlesArrayIsConnected[index]?borderColor:"transparent"),
                            background: (compData.technicalID=="SolderJoint")?borderColor:"transparent",
                            boxSizing: "border-box",
                            borderColor: borderColor,
                            borderStyle: borderType,
                            borderRadius: borderRadius,
                            borderWidth: borderLineWidth,
                            boxShadow: simulationHandleHighlighted
                                ? "0 0 0 3px #1677ff, 0 0 8px 5px rgba(22, 119, 255, 0.55)"
                                : editorSelected
                                    ? "0 0 0 3px #faad14, 0 0 8px 5px rgba(250, 173, 20, 0.55)"
                                    : undefined,
                            position: "absolute",
                            top: rotated_top,
                            left: rotated_left,
                            width: rotated_width,
                            height: rotated_height,
                            margin: "auto"
                        }}
                    />
                })
            }
            
            {inputFieldsExist &&
                <div
                    style={{
                        position: "absolute",
                        fontSize: "10px",
                        borderColor: compData.inputFieldsBox?.borderColor,
                        borderStyle: compData.inputFieldsBox?.borderType,
                        borderWidth: compData.inputFieldsBox?.borderLineWidth,
                        borderRadius: compData.inputFieldsBox?.borderRadius,
                        backgroundColor: selected?(compData.inputFieldsBox?.backgroundColorSelected || compData.inputFieldsBox?.backgroundColor):compData.inputFieldsBox?.backgroundColor,
                        color: "black",
                        top: `${inputFieldsBox_y}px`,
                        left: `${inputFieldsBox_x}px`,
                        transform: `translate(-50%, -50%) rotate(${inputFieldsBox_rotation}deg)`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "left",
                        justifyContent: "left",
                    }}
                >
                {
                    !componentEditActive && compData.inputFields?.filter(
                        (inputFieldData)=>(inputFieldData.type=="number_input")
                    ).map((inputFieldData, index)=>(
                        <div 
                            key={`node${id}_inputfieldtext_${index}`}
                            style={{
                                whiteSpace: "nowrap",
                                color: inputFieldData.color,
                            }}
                            >
                            {inputFieldData.name}&nbsp;=&nbsp;{inputFieldData.value}&nbsp;{inputFieldData.unit}
                        </div>
                    ))
                }
                {
                    componentEditActive && compData.inputFields?.filter(
                        (inputFieldData)=>(inputFieldData.type=="number_input")
                    ).map((inputFieldData, index)=>(
                        <div 
                            key={`node${id}_inputfieldtext_${index}`}
                            className='nopan nodrag'
                            >
                            <InputNumber
                                size={"small"}
                                style={{
                                    zoom:0.8,
                                    width: `${inputFieldData.fieldWidth}px`,
                                }}
                                suffix={inputFieldData.unit}
                                defaultValue={inputFieldData.value}
                                precision={1}
                                min={inputFieldData.min}
                                max={inputFieldData.max}
                                step={0.1}
                                onFocus={endEdit}
                                onChange={(value)=>{
                                    recordEdit(`${id}:input:${inputFieldData.technicalID}`);
                                    const inputFields=structuredClone(compData.inputFields);
                                    if(inputFields!=undefined) {
                                        const index=inputFields?.findIndex(e=>(e.technicalID==inputFieldData.technicalID));
                                        inputFields[index].value=value || 0;
                                        updateComponent(id, {inputFields: inputFields});
                                    }
                                }}
                            />
                        </div>
                    ))
                }
                </div>
            }
            {selectFieldsExist &&
                <div
                    style={{
                        position: "absolute",
                        fontSize: "10px",
                        borderColor: compData.inputFieldsBox?.borderColor,
                        borderStyle: compData.inputFieldsBox?.borderType,
                        borderWidth: compData.inputFieldsBox?.borderLineWidth,
                        borderRadius: compData.inputFieldsBox?.borderRadius,
                        backgroundColor: selected?(compData.inputFieldsBox?.backgroundColorSelected || compData.inputFieldsBox?.backgroundColor):compData.inputFieldsBox?.backgroundColor,
                        color: "black",
                        top: `${inputFieldsBox_y}px`,
                        left: `${inputFieldsBox_x}px`,
                        transform: `translate(-50%, -50%) rotate(${inputFieldsBox_rotation}deg)`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "left",
                        justifyContent: "left",
                    }}
                >
                {
                    !componentEditActive && compData.selectFields?.filter((selectFieldData, _)=>selectFieldData.hide!=true).map((selectFieldData, index)=>(
                        <div 
                            key={`node${id}_selectfieldtext_${index}`}
                            style={{
                                whiteSpace: "nowrap",
                                color: selectFieldData.color,
                            }}
                            >
                            {selectFieldData.displayName && <span>{selectFieldData.name}&nbsp;=&nbsp;</span>}{selectFieldData.options.filter((option)=>option.value==selectFieldData.selectedValue)[0].label}
                        </div>
                    ))
                }
                {
                    componentEditActive && compData.selectFields?.map((selectFieldData, index)=>(
                        <div 
                            key={`node${id}_selectfieldtext_${index}`}
                            className='nopan nodrag'
                            >
                            { selectFieldData.showNameIfSelected && 
                            <span
                                style={{color: selectFieldData.color}}
                            >{selectFieldData.name}</span>
                            }
                            <Select
                                defaultValue={String(selectFieldData.selectedValue)}
                                options={selectFieldData.options.map((option)=>({value: String(option.value), label:option.label}))}
                                size='small'
                                style={{
                                    zoom: selectZoom,
                                    width: `${selectFieldData.fieldWidth}px`,
                                }}
                                onChange={(value, _)=> {
                                    takeSnapshot('update component option');
                                    const selectFields=structuredClone(compData.selectFields);
                                    if(selectFields!=undefined) {
                                        const index=selectFields?.findIndex(e=>(e.technicalID==selectFieldData.technicalID));
                                        selectFields[index].selectedValue=parseFloat(value) || 0;
                                        // hidden handles lose their wires
                                        const handlesBeHidden=combinedHandlesArray.filter((handleData) => {
                                            const conditions = handleData.hideConditions?.filter((cond)=>cond.selectHID==selectFields[index].technicalID);
                                            let retval=false;
                                            conditions?.forEach(element => {
                                                if(element.values.filter((value)=>value==selectFields[index].selectedValue).length>0) retval=true;
                                            });
                                            return retval;
                                        });
                                        updateComponentAndDisconnect(id, {selectFields: selectFields}, new Set(handlesBeHidden.map((handle)=>handle.hid)));

                                        // update required!! reason: handles that hide if option is not selected
                                        updateNodeInternals(id);
                                    }
                                }}
                            >
                            </Select>
                        </div>
                    ))
                }
                </div>
            }
        </div>
      </>
    );
});
