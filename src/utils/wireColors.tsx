import type { ColorPickerProps } from 'antd';

export type WireColorPresetGroup = {
  label: string;
  colors: string[];
};

const WIRE_COLOR_PRESETS_LIST: WireColorPresetGroup[] = [
  { label: 'Power wires (+V, +5V, +12V etc.)', colors: ['#ffa39e', '#ff4d4f', '#cf1322'] },
  { label: 'Ground wire (GND)', colors: ['#141414'] },
  { label: 'Data/Clock wire etc.', colors: ['#52c41a', '#237804', '#1677ff', '#0958d9'] },
  { label: 'Other', colors: ['#13c2c2', '#eb2f96', '#722ed1', '#faad14', '#8c8c8c', '#ccff33', '#996600', '#005ce6'] },
];

export const WIRE_COLOR_FLAT: string[] = WIRE_COLOR_PRESETS_LIST.flatMap((g) => g.colors);

export const WIRE_COLOR_PICKER_PRESETS: ColorPickerProps['presets'] = WIRE_COLOR_PRESETS_LIST.map((group) => ({
  label: group.label,
  colors: group.colors,
}));

export const customColorPanelRender: ColorPickerProps['panelRender'] = (_,{ components: { Presets } }) => (
    <Presets />
);
