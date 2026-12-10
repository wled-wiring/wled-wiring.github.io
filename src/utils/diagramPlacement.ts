import type { ReactFlowInstance } from '@xyflow/react';
import type { ComponentDataType } from '../types';

const addComponentScreenMargin = 24;
const addComponentScreenGap = 32;

const clampToRange = (value: number, min: number, max: number) => {
  if (max < min) {
    return (min + max) / 2;
  }
  return Math.min(Math.max(value, min), max);
};

export const getAddToDiagramPlacement = (reactFlowInstance: ReactFlowInstance, compData: ComponentDataType) => {
  const componentWidth = compData.image?.width || 0;
  const componentHeight = compData.image?.height || 0;
  const flowElement = document.querySelector('#reactflowDiv .react-flow');
  const flowBounds = flowElement?.getBoundingClientRect();

  if (!flowBounds || flowBounds.width <= 0 || flowBounds.height <= 0) {
    const fallbackPosition = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    return {
      position: {
        x: fallbackPosition.x - componentWidth / 2,
        y: fallbackPosition.y - componentHeight / 2,
      },
      shouldCenterAfterAdd: false,
    };
  }

  const screenMargin = Math.min(
    addComponentScreenMargin,
    Math.max(0, flowBounds.width / 2 - 1),
    Math.max(0, flowBounds.height / 2 - 1),
  );
  const visibleTopLeft = reactFlowInstance.screenToFlowPosition({
    x: flowBounds.left + screenMargin,
    y: flowBounds.top + screenMargin,
  });
  const visibleBottomRight = reactFlowInstance.screenToFlowPosition({
    x: flowBounds.right - screenMargin,
    y: flowBounds.bottom - screenMargin,
  });
  const visibleLeft = Math.min(visibleTopLeft.x, visibleBottomRight.x);
  const visibleRight = Math.max(visibleTopLeft.x, visibleBottomRight.x);
  const visibleTop = Math.min(visibleTopLeft.y, visibleBottomRight.y);
  const visibleBottom = Math.max(visibleTopLeft.y, visibleBottomRight.y);
  const visibleCenter = reactFlowInstance.screenToFlowPosition({
    x: flowBounds.left + flowBounds.width / 2,
    y: flowBounds.top + flowBounds.height / 2,
  });
  const nodes = reactFlowInstance.getNodes();
  const flowGap = addComponentScreenGap / Math.max(reactFlowInstance.getZoom(), 0.01);
  const nodeBounds = nodes.map((node) => {
    const nodeData = node.data as ComponentDataType;
    const width = node.measured?.width || node.width || nodeData.image?.width || 0;
    const height = node.measured?.height || node.height || nodeData.image?.height || 0;
    return {
      left: node.position.x,
      top: node.position.y,
      right: node.position.x + width,
      bottom: node.position.y + height,
      width,
      height,
    };
  });
  if (nodeBounds.length > 0) {
    const anchorBottom = Math.max(...nodeBounds.map((bounds) => bounds.bottom));
    const lowestAnchors = nodeBounds.filter((bounds) => Math.abs(bounds.bottom - anchorBottom) < 1);
    const anchor = lowestAnchors.reduce((closest, bounds) => {
      const closestDistance = Math.abs((closest.left + closest.width / 2) - visibleCenter.x);
      const boundsDistance = Math.abs((bounds.left + bounds.width / 2) - visibleCenter.x);
      return boundsDistance < closestDistance ? bounds : closest;
    });
    const position = {
      x: anchor.left + (anchor.width - componentWidth) / 2,
      y: anchor.bottom + flowGap,
    };
    return {
      position,
      shouldCenterAfterAdd:
        position.x < visibleLeft ||
        position.x + componentWidth > visibleRight ||
        position.y < visibleTop ||
        position.y + componentHeight > visibleBottom,
    };
  }

  return {
    position: {
      x: clampToRange(visibleCenter.x - componentWidth / 2, visibleLeft, visibleRight - componentWidth),
      y: clampToRange(visibleCenter.y - componentHeight / 2, visibleTop, visibleBottom - componentHeight),
    },
    shouldCenterAfterAdd: false,
  };
};
