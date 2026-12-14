import type { CSSProperties, ReactNode } from 'react';
import { useViewportStore } from '@xyflow/react';

type ReadableAtZoomProps = {
    /** Largest enlargement when zoomed out. */
    max: number;
    style?: CSSProperties;
    children: ReactNode;
};

/** Content that keeps a readable size when zoomed out. Only this element is drawn again when the zoom changes. */
export function ReadableAtZoom({max, style, children}: ReadableAtZoomProps) {
    const zoom = useViewportStore((state) => Math.min(1/state.transform[2], max));
    return <div style={{...style, zoom}}>{children}</div>;
}
