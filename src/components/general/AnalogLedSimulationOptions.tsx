import { useTranslation } from 'react-i18next';
import { Button as AntButton, InputNumber, Popover, Select } from 'antd';

import type { ComponentDataType } from '../../types';
import { updateComponent } from '../../diagram/diagramActions.ts';
import { ANALOG_LED_CURRENT_CURVE_OPTIONS } from '../../simulation/analogLedSimulationOptions.ts';
import { useUndoRedo } from '../../utils/undoRedo.tsx';

export function AnalogLedSimulationOptions({id, data: compData}: {id: string; data: ComponentDataType}) {
    const {t} = useTranslation(['main']);
    const { takeSnapshot, recordEdit, endEdit } = useUndoRedo();

    const analogLedSimulationFieldLabel = (key: string): string => {
        return t(`analogLedSimulationOptions.fields.${key}`, {defaultValue: key});
    };

    const setAnalogLedSimulationValue = (key: string, value: number | string) => {
        updateComponent(id, {
            analogLedSimulationValues: {
                ...compData.analogLedSimulationValues,
                [key]: value,
            },
        });
    };

    const chooseAnalogLedSimulationValue = (key: string, value: string) => {
        takeSnapshot('update analog LED simulation options');
        setAnalogLedSimulationValue(key, value);
    };

    const typeAnalogLedSimulationValue = (key: string, value: number) => {
        recordEdit(`${id}:analog:${key}`);
        setAnalogLedSimulationValue(key, value);
    };

    const analogLedSimulationOptionsContent = compData.analogLedSimulationInputs
        ? (
            <div style={{width: 'min(520px, 90vw)', maxHeight: '70vh', overflowY: 'auto', scrollbarGutter: 'stable', paddingRight: 12}}>
                {/* Header with reset and why buttons */}
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10}}>
                    <Popover
                        content={
                            <div style={{maxWidth: 320, lineHeight: 1.45}}>
                                {t('analogLedSimulationOptions.whyExplanation')}
                            </div>
                        }
                        title={t('analogLedSimulationOptions.whyTitle')}
                        trigger="click"
                        placement="rightTop"
                    >
                        <AntButton
                            size="small"
                            type="link"
                            style={{paddingInline: 0, height: "auto"}}
                        >
                            {t('analogLedSimulationOptions.whyButton')}
                        </AntButton>
                    </Popover>
                    <AntButton
                        size="small"
                        onClick={() => {
                            const defaults = Object.fromEntries(
                                Object.entries(compData.analogLedSimulationInputs!).map(([key, input]) => {
                                    if(input.kind === "currentCurve") return [key, input.recommended ?? ""];
                                    if(input.kind === "resistanceOhm") return [key, input.range.recommendedValueOhm];
                                    if(input.kind === "resistanceOhmPerMeter") return [key, input.range.recommendedValueOhmPerMeter];
                                    if(input.kind === "integer") return [key, input.recommended];
                                    return [key, 0];
                                })
                            );
                            takeSnapshot('reset analog LED simulation defaults');
                            updateComponent(id, {
                                analogLedSimulationValues: defaults,
                            });
                        }}
                    >
                        {t('analogLedSimulationOptions.resetDefaults')}
                    </AntButton>
                </div>

                {/* Integer fields (segmentsPerMeter, ledsInSeries) in one row */}
                {Object.entries(compData.analogLedSimulationInputs)
                    .filter(([_, input]) => input.kind === "integer")
                    .length > 0 && (
                    <div style={{display: "flex", gap: 12, marginBottom: 10}}>
                        {Object.entries(compData.analogLedSimulationInputs)
                            .filter(([_, input]) => input.kind === "integer")
                            .map(([key, input]) => {
                                if(input.kind !== "integer") return null;
                                const currentValue = compData.analogLedSimulationValues?.[key];
                                const numValue = typeof currentValue === "number" ? currentValue : input.recommended;
                                return (
                                    <div key={key} style={{flex: 1}}>
                                        <div style={{fontWeight: 600, fontSize: 12, marginBottom: 2}}>
                                            {analogLedSimulationFieldLabel(key)}
                                        </div>
                                        <div style={{display: "flex", alignItems: "center", gap: 4}}>
                                            <InputNumber
                                                size="small"
                                                value={numValue}
                                                min={input.min}
                                                max={input.max}
                                                step={1}
                                                style={{flex: 1}}
                                                onFocus={endEdit}
                                                onChange={(v) => {
                                                    if(v !== null && Number.isFinite(v) && v >= input.min && v <= input.max) {
                                                        typeAnalogLedSimulationValue(key, Math.round(v));
                                                    }
                                                }}
                                            />
                                        </div>
                                        <div style={{fontSize: 10, color: "rgba(0,0,0,0.45)", marginTop: 1}}>
                                            {input.min}–{input.max}
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                )}

                {/* Supply resistance in compact row */}
                {compData.analogLedSimulationInputs.supplyResistance && (() => {
                    const input = compData.analogLedSimulationInputs.supplyResistance;
                    if(input.kind !== "resistanceOhmPerMeter") return null;
                    const currentValue = compData.analogLedSimulationValues?.supplyResistance;
                    const numValue = typeof currentValue === "number" ? currentValue : input.range.recommendedValueOhmPerMeter;
                    return (
                        <div style={{marginBottom: 10}}>
                            <div style={{fontWeight: 600, fontSize: 12, marginBottom: 2}}>
                                {analogLedSimulationFieldLabel("supplyResistance")}
                            </div>
                            <div style={{display: "flex", alignItems: "center", gap: 4}}>
                                <InputNumber
                                    size="small"
                                    value={numValue}
                                    min={input.range.minValueOhmPerMeter}
                                    max={input.range.maxValueOhmPerMeter}
                                    step={0.01}
                                    style={{flex: 1}}
                                    onFocus={endEdit}
                                    onChange={(v) => {
                                        if(v !== null && Number.isFinite(v) && v > 0) typeAnalogLedSimulationValue("supplyResistance", v);
                                    }}
                                />
                                <span style={{fontSize: 11, color: "rgba(0,0,0,0.45)"}}>Ohm/m</span>
                                <span style={{fontSize: 10, color: "rgba(0,0,0,0.35)"}}>
                                    ({input.range.minValueOhmPerMeter}–{input.range.maxValueOhmPerMeter})
                                </span>
                            </div>
                        </div>
                    );
                })()}

                {/* Color channels in grid */}
                {(() => {
                    const colorChannels = ["R", "G", "B", "WW", "W"];
                    const activeChannels = colorChannels.filter(color =>
                        Object.keys(compData.analogLedSimulationInputs!).some(key => {
                            const k = key.toLowerCase();
                            if(color === "WW") return k.startsWith("warmwhite");
                            if(color === "W") return k.startsWith("white");
                            return k.startsWith(color.toLowerCase()) && key !== "supplyResistance";
                        })
                    );

                    if(activeChannels.length === 0) return null;

                    return (
                        <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, marginBottom: 10}}>
                            {activeChannels.map(color => {
                                const colorInputs = Object.entries(compData.analogLedSimulationInputs!)
                                    .filter(([key]) => {
                                        const k = key.toLowerCase();
                                        if(color === "WW") return k.startsWith("warmwhite");
                                        if(color === "W") return k.startsWith("white");
                                        return k.startsWith(color.toLowerCase());
                                    });

                                return (
                                    <div key={color} style={{border: "1px solid #e8e8e8", borderRadius: 4, padding: "6px 8px"}}>
                                        <div style={{fontWeight: 700, fontSize: 12, marginBottom: 6, color: "#333", display: "flex", alignItems: "center", gap: 4}}>
                                            <span style={{
                                                display: "inline-block",
                                                width: 8,
                                                height: 8,
                                                borderRadius: "50%",
                                                backgroundColor: color === "R" ? "#ef4444" : color === "G" ? "#22c55e" : color === "B" ? "#3b82f6" : color === "W" ? "#9ca3af" : "#f59e0b"
                                            }} />
                                            {color === "WW" ? "Warm White" : color === "W" ? "White" : color}
                                        </div>
                                        {colorInputs.map(([key, input]) => {
                                            const currentValue = compData.analogLedSimulationValues?.[key];

                                            if(input.kind === "currentCurve") {
                                                const selectedId = String(currentValue ?? input.recommended ?? "");
                                                return (
                                                    <div key={key} style={{marginBottom: 6}}>
                                                        <div style={{fontSize: 11, fontWeight: 600, marginBottom: 2}}>
                                                            {analogLedSimulationFieldLabel(key)}
                                                        </div>
                                                        <Select
                                                            size="small"
                                                            value={selectedId || undefined}
                                                            disabled={input.options.length <= 1}
                                                            style={{width: "100%"}}
                                                            options={input.options.map((optionId) => {
                                                                const opt = ANALOG_LED_CURRENT_CURVE_OPTIONS[optionId];
                                                                const label = opt ? t(opt.name) : optionId;
                                                                return {
                                                                    value: optionId,
                                                                    label: optionId === input.recommended
                                                                        ? `${label} *`
                                                                        : label,
                                                                };
                                                            })}
                                                            onChange={(value) => chooseAnalogLedSimulationValue(key, value)}
                                                        />
                                                    </div>
                                                );
                                            }

                                            if(input.kind === "resistanceOhmPerMeter") {
                                                const numValue = typeof currentValue === "number" ? currentValue : input.range.recommendedValueOhmPerMeter;
                                                return (
                                                    <div key={key} style={{marginBottom: 6}}>
                                                        <div style={{fontSize: 11, fontWeight: 600, marginBottom: 2}}>
                                                            {analogLedSimulationFieldLabel(key)}
                                                        </div>
                                                        <div style={{display: "flex", alignItems: "center", gap: 4}}>
                                                            <InputNumber
                                                                size="small"
                                                                value={numValue}
                                                                min={input.range.minValueOhmPerMeter}
                                                                max={input.range.maxValueOhmPerMeter}
                                                                step={0.01}
                                                                style={{flex: 1}}
                                                                onFocus={endEdit}
                                                                onChange={(v) => {
                                                                    if(v !== null && Number.isFinite(v) && v > 0) typeAnalogLedSimulationValue(key, v);
                                                                }}
                                                            />
                                                            <span style={{fontSize: 10, color: "rgba(0,0,0,0.45)"}}>Ohm/m</span>
                                                        </div>
                                                        <div style={{fontSize: 9, color: "rgba(0,0,0,0.35)", marginTop: 1}}>
                                                            {input.range.minValueOhmPerMeter}–{input.range.maxValueOhmPerMeter} (* = {input.range.recommendedValueOhmPerMeter})
                                                        </div>
                                                    </div>
                                                );
                                            }

                                            if(input.kind === "resistanceOhm") {
                                                const numValue = typeof currentValue === "number" ? currentValue : input.range.recommendedValueOhm;
                                                return (
                                                    <div key={key} style={{marginBottom: 6}}>
                                                        <div style={{fontSize: 11, fontWeight: 600, marginBottom: 2}}>
                                                            {analogLedSimulationFieldLabel(key)}
                                                        </div>
                                                        <div style={{display: "flex", alignItems: "center", gap: 4}}>
                                                            <InputNumber
                                                                size="small"
                                                                value={numValue}
                                                                min={input.range.minValueOhm}
                                                                max={input.range.maxValueOhm}
                                                                step={1}
                                                                style={{flex: 1}}
                                                                onFocus={endEdit}
                                                                onChange={(v) => {
                                                                    if(v !== null && Number.isFinite(v) && v > 0) typeAnalogLedSimulationValue(key, v);
                                                                }}
                                                            />
                                                            <span style={{fontSize: 10, color: "rgba(0,0,0,0.45)"}}>Ohm</span>
                                                        </div>
                                                        <div style={{fontSize: 9, color: "rgba(0,0,0,0.35)", marginTop: 1}}>
                                                            {input.range.minValueOhm}–{input.range.maxValueOhm} (* = {input.range.recommendedValueOhm})
                                                        </div>
                                                    </div>
                                                );
                                            }

                                            return null;
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    );
                })()}
            </div>
        )
        : null;

    return analogLedSimulationOptionsContent;
}
