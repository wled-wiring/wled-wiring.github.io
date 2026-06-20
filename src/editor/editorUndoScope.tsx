import { Checkbox, InputNumber, Select, Segmented, ColorPicker } from 'antd';
import type { CheckboxProps, InputNumberProps, SelectProps, SegmentedProps, ColorPickerProps } from 'antd';

const UNDO_SCOPE_ATTR = { 'data-editor-undo-scope': 'component' as const };

export const EditorSelect = <V = string,>(props: SelectProps<V>) => (
  <Select {...props} {...UNDO_SCOPE_ATTR} />
);

const EditorInputNumberImpl: React.FC<InputNumberProps> = (props) => (
  <InputNumber {...props} {...UNDO_SCOPE_ATTR} />
);
export const EditorInputNumber = EditorInputNumberImpl as unknown as typeof InputNumber;

export const EditorCheckbox = (props: CheckboxProps) => (
  <Checkbox {...props} {...UNDO_SCOPE_ATTR} />
);

export const EditorSegmented = <V = string,>(props: SegmentedProps<V>) => (
  <Segmented {...props} {...UNDO_SCOPE_ATTR} />
);

export const EditorColorPicker = (props: ColorPickerProps) => (
  <ColorPicker {...props} {...UNDO_SCOPE_ATTR} />
);
