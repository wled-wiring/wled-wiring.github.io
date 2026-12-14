import { useTranslation } from 'react-i18next';
import { Button as AntButton, Popover, Select } from 'antd';

import type { ComponentDataType } from '../../types';
import { updateComponent } from '../../diagram/diagramActions.ts';
import {
    LED_STRIP_CURRENT_CURVE_OPTIONS,
    LED_STRIP_RESISTANCE_OPTIONS,
    type LedStripSimulationOptionKey,
} from '../../simulation/ledStripSimulationOptions.ts';
import { useUndoRedo } from '../../utils/undoRedo.tsx';

export function LedSimulationOptions({id, data: compData}: {id: string; data: ComponentDataType}) {
    const {t} = useTranslation(['main']);
    const { takeSnapshot } = useUndoRedo();

    const ledSimulationOptionLabels: Record<LedStripSimulationOptionKey, string> = {
        supplyResistance: t('ledSimulationOptions.fields.supplyResistance'),
        gndResistance: t('ledSimulationOptions.fields.gndResistance'),
        currentCurve: t('ledSimulationOptions.fields.currentCurve'),
    };

    const ledSimulationOptionDetails = (key: LedStripSimulationOptionKey, optionId: string) => {
        const option = key==="currentCurve"
            ? LED_STRIP_CURRENT_CURVE_OPTIONS[optionId]
            : LED_STRIP_RESISTANCE_OPTIONS[optionId];

        return option
            ? {
                name: t(option.name),
                description: t(option.description),
            }
            : {
                name: optionId,
                description: t('ledSimulationOptions.unknownOption'),
            };
    };

    const updateLedSimulationOption = (key: LedStripSimulationOptionKey, value: string) => {
        takeSnapshot('update led simulation options');
        updateComponent(id, {
            ledSimulationOptionValues: {
                ...compData.ledSimulationOptionValues,
                [key]: value,
            } as ComponentDataType['ledSimulationOptionValues'],
        });
    };

    const ledSimulationOptionsContent = (
        <div
            style={{
                width: 360,
                maxWidth: 360,
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginBottom: 8,
                }}
            >
                <Popover
                    content={
                        <div
                            style={{
                                maxWidth: 320,
                                lineHeight: 1.45,
                            }}
                        >
                            {t('ledSimulationOptions.whyExplanation')}
                        </div>
                    }
                    title={t('ledSimulationOptions.whyTitle')}
                    trigger="click"
                    placement="rightTop"
                >
                    <AntButton
                        size="small"
                        type="link"
                        style={{
                            paddingInline: 0,
                            height: "auto",
                        }}
                    >
                        {t('ledSimulationOptions.whyButton')}
                    </AntButton>
                </Popover>
            </div>
            {(["supplyResistance", "gndResistance", "currentCurve"] as LedStripSimulationOptionKey[]).map((key) => {
                const selection = compData.ledSimulationOptions?.[key];
                if(!selection) return null;

                const selectedValue = compData.ledSimulationOptionValues?.[key] || selection.recommended || selection.options[0];
                const selectedDetails = ledSimulationOptionDetails(key, selectedValue);
                const recommended = selection.recommended || (selection.options.length===1 ? selection.options[0] : undefined);

                return (
                    <div
                        key={key}
                        style={{
                            marginBottom: 14,
                        }}
                    >
                        <div
                            style={{
                                fontWeight: 600,
                                marginBottom: 4,
                            }}
                        >
                            {ledSimulationOptionLabels[key]}
                        </div>
                        <Select
                            size="small"
                            value={selectedValue}
                            disabled={selection.options.length<=1}
                            style={{
                                width: "100%",
                            }}
                            options={selection.options.map((optionId) => {
                                const details = ledSimulationOptionDetails(key, optionId);
                                return {
                                    value: optionId,
                                    label: optionId===recommended
                                        ? `${details.name} (${t('ledSimulationOptions.recommended')})`
                                        : details.name,
                                };
                            })}
                            onChange={(value) => updateLedSimulationOption(key, value)}
                        />
                        <div
                            style={{
                                color: "rgba(0, 0, 0, 0.65)",
                                fontSize: 12,
                                lineHeight: 1.35,
                                marginTop: 4,
                            }}
                        >
                            {selectedDetails.description}
                        </div>
                    </div>
                );
            })}
        </div>
    );

    return ledSimulationOptionsContent;
}
