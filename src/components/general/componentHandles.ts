import type { ComponentDataType } from '../../types';

/** All pins of a component, including the repeated ones of a strip. */
export const getCombinedHandles = (data: ComponentDataType) => data.handles
    .filter((handleData) => (
        handleData.repeated==undefined || handleData.repeated=="no" || (handleData.repeated=="yes" && handleData.repeatAtFirst=="yes")
    ))
    .concat(data.repeatedHandleArray || []);

/** The pins without those hidden by a selected option (hideConditions). */
export const getVisibleHandles = (data: ComponentDataType) => getCombinedHandles(data).filter((handleData) => (
    !handleData.hideConditions?.some((condition) => {
        const selectedValue = data.selectFields?.filter((field)=>(field.technicalID==condition.selectHID))[0].selectedValue;
        return condition.values.some((value)=>value==selectedValue);
    })
));
