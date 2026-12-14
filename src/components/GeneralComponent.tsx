import { type NodeProps } from '@xyflow/react';

import type { GeneralComponent as GeneralComponentType } from '../types';
import { useMultipleElementsSelected } from '../utils/useMultipleElementsSelected.ts';
import { ComponentBody } from './general/ComponentBody.tsx';
import { ComponentToolbar } from './general/ComponentToolbar.tsx';

export function GeneralComponent({id, data, selected, dragging, width, height}: NodeProps<GeneralComponentType>) {
    const multipleSelect = useMultipleElementsSelected();
    const componentEditActive = Boolean(selected && !multipleSelect && !dragging);

    return (
        <>
            {componentEditActive && <ComponentToolbar id={id} data={data} />}
            <ComponentBody
                id={id}
                data={data}
                selected={Boolean(selected)}
                dragging={Boolean(dragging)}
                width={width}
                height={height}
                componentEditActive={componentEditActive}
            />
        </>
    );
}
