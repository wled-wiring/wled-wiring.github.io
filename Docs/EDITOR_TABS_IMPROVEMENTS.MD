# Editor Tabs Layout Improvement Analysis

Detailed analysis of each editor tab in `EditorApp.tsx` with specific issues and actionable fixes.

---

## Global Issues (Affecting All Tabs)

### Inconsistent Width Values Across All Tabs

| Width Pattern | Used In | Example Fields |
|---|---|---|
| `flex: '1 1 160px'` | Handles, Fields | Handle ID, Field ID |
| `flex: '1 1 180px'` | Handles, Fields, Runtime, Simulation | Name, Description, Font Family |
| `width: 108` | Handles | X, Y, Width, Height |
| `width: 112` | Handles | xalign, yalign |
| `width: 120` | Fields, Runtime | Unit, Value/Min/Max/Step, Input Fields Box |
| `width: 128` | Handles, Fields | Border Color/Type/LineWidth/Radius, Field Color |
| `width: 132` | Handles, Fields, Connections | Handle Type, Field Type, Connection Kind |
| `width: 140` | Handles, Runtime | V out, Color, Text Color, Info Text Size |
| `width: 160` | Connections | Fuse ID, Nominal Current |
| `width: 180` | Handles, Connections | Voltage fields, From/To Handle, Behavior fields |
| `width: 200` | Simulation, Connections | Terminals, Port fields, Nominal Current Field |
| `width: 220` | Fields, Simulation | Element Type, Parameter Ref Editors |
| `width: 80` | Fields (Input Fields Box) | X, Y coordinates |

**Problem:** At least 12 different width values with no clear rationale for the differences. Fields of similar type/length use different widths across tabs.

**Recommendation:** Standardize to 4-5 width tiers:
- `width: 80` - Very narrow (coordinates, small numbers)
- `width: 120` - Narrow (numeric values, units)
- `width: 160` - Medium (IDs, selects with short options)
- `width: 200` - Wide (selects with longer options)
- `flex: '1 1 200px'` - Expandable (names, descriptions, URLs)

---

## 1. Basics Tab (lines 2971-3056)

### Current Layout Structure
```
Form (layout="vertical")
  ├── Component ID (full width)
  ├── Version (full width InputNumber)
  ├── Name (LocalizedTextEditor, full width)
  ├── Description Short (LocalizedTextEditor, full width)
  ├── Description (LocalizedTextEditor multiline, full width)
  ├── Group (Select, full width)
  └── Show Name (Checkbox)
```

### Visual Issues
- **None significant.** Clean vertical stack, all items full width.

### UX Issues
- **Missing section headers.** ID/Version are metadata, Name/Description are display text, Group/ShowName are display options. Could benefit from subtle grouping.
- **Version field is full width** for a single number. Could be paired with ID in one row.

### Suggested Improvements
1. Pair `ID` and `Version` in a `Flex` row (ID: `flex: 1`, Version: `width: 120`)
2. Add section labels: "Identity" (ID, Version), "Display" (Name, Description, Group, ShowName)

---

## 2. Geometry Tab (lines 3061-3253)

### Current Layout Structure
```
Form (layout="vertical")
  ├── Image URL (full width, with upload button)
  ├── Flex row:
  │   ├── Image Width (flex: 1)
  │   └── Image Height (flex: 1)
  ├── Flex row (full mode only):
  │   ├── Rotation (flex: 1)
  │   ├── Border Width (flex: 1)
  │   └── Length Step (flex: 1)
  └── Checkboxes (wrap):
      ├── Rotatable (full mode)
      ├── Resizable X (full mode)
      ├── Resizable Y (full mode)
      └── No Background Image (full mode)
```

### Visual Issues
- **None significant.** Width/Height and Rotation/BorderWidth/LengthStep use consistent `flex: 1`.

### UX Issues
- **Image Width and Height** are not labeled as a group. Adding "Image Dimensions" as a section header would help.
- **Rotation, Border Width, Length Step** are semantically different but grouped in one row. Consider:
  - Rotation + Rotatable checkbox together
  - Border Width separate
  - Length Step separate, add note, that it is for Components that can change their length (led strips)

### Suggested Improvements
1. Add section header "Image" before URL field
2. Add section header "Dimensions" before Width/Height row
3. Move `Rotatable` checkbox directly after `Rotation` field
4. Add section header "Advanced Geometry" before Border Width / Length Step

---

## 3. Handles Tab (lines 760-1251)

### Current Layout Structure
```
Flex (vertical)
  ├── Select (handle picker) + Add/Delete buttons
  └── Card (active handle)
      └── Form (layout="vertical")
          ├── Flex row:
          │   ├── Handle ID (flex: '1 1 160px')
          │   ├── Name (flex: '1 1 180px')
          │   ├── Description (flex: '1 1 180px')
          │   └── Handle Type (width: 120) [full mode]
          ├── Section: "Position and Size"
          │   └── Flex row:
          │       ├── X (width: 108)
          │       ├── Y (width: 108)
          │       ├── Width (width: 108)
          │       ├── Height (width: 108)
          │       ├── xalign (width: 112) [full mode]
          │       ├── yalign (width: 112) [full mode]
          │       ├── postype (width: 132) [full mode]
          │       └── position (width: 132) [full mode]
          ├── Functions (full width, multiple Select)
          ├── Flex row:
          │   ├── Border Color (width: 128)
          │   ├── Border Type (width: 128)
          │   ├── Border Line Width (width: 128)
          │   └── Border Radius (width: 128)
          ├── Flex row:
          │   ├── V out (width: 140)
          │   ├── V out Dependency (width: 180) [advanced+]
          │   ├── Tolerance Min (width: 180)
          │   ├── Tolerance Max (width: 180)
          │   ├── Imax (width: 180)
          │   ├── Cross Section Absolute (width: 180) [advanced+]
          │   └── Cross Section Warning (width: 180) [advanced+]
          ├── Related To Handle (full width) [advanced+]
          ├── Checkboxes (wrap):
          │   ├── Must Be Connected
          │   ├── Change Color Automatically [advanced+]
          │   ├── Repeated [full mode]
          │   ├── Repeat At First [full mode]
          │   └── Internally Protected [full mode]
          ├── Flex row:
          │   ├── Controllable By (width: 180) [full mode]
          │   ├── Preferred Line Width (width: 180) [advanced+]
          │   └── Preferred Line Direction (width: 180)
          └── Hide Conditions (full width) [full mode]
```

### Visual Issues

| Field | Width | Issue |
|---|---|---|
| X, Y, Width, Height | `108` | Too narrow for "Width" label text |
| xalign, yalign | `112` | Should match X/Y at `108` or all use `112` |
| postype, position | `132` | Different from align fields for no reason |
| Handle ID | `flex: '1 1 160px'` | Different flex basis from Name/Description (`180px`) |
| V out | `140` | Narrower than other voltage fields (`180`) |
| Border fields | `128` | Good consistency within group |

**Specific problems:**
1. **Position fields have 3 different widths:** 108, 112, 132 - all should be the same
2. **V out (140) vs other voltage fields (180)** - V out addon "V" is shorter but field should match siblings
3. **Handle ID flex basis (160) differs from Name/Description (180)** - should be identical

### UX Issues

1. **Pin movement buttons (nudge) are in the preview area**, not in the Handles tab. The arrow buttons for moving selected handles (Left/Right/Up/Down) should be integrated into the Handles tab, near the X/Y position fields. This keeps all pin editing controls in one place.
2. **"Position and Size" section** has 8 fields in one row on full mode. This overflows on smaller screens even with wrapping.
3. **No section header for Border properties.** Border Color/Type/LineWidth/Radius are grouped visually but not labeled.
4. **No section header for Electrical properties.** V out, Tolerance, Imax, Cross Section are mixed together.
5. **Voltage and Electrical fields** are in one flat row with no logical sub-grouping:
   - V out + V out Dependency (output voltage)
   - Tolerance Min + Tolerance Max (tolerance range)
   - Imax (current limit)
   - Cross Section Absolute + Warning (wire sizing)
5. **Behavior checkboxes** have no section header. "Must Be Connected" is basic, others are advanced/full.
6. **Controllable By, Preferred Line Width/Direction** are in a row with no label.

### Suggested Improvements

1. **Move pin nudge buttons to Handles tab** — place them in the "Position and Size" section, directly below or beside the X/Y fields. Remove from preview area.
2. **Standardize position field widths** to `112` for all 8 fields
3. **Add section headers:**
   - "Identity" (before ID/Name/Description/Type)
   - "Border" (before Border Color/Type/LineWidth/Radius)
   - "Electrical Limits" (before V out, Tolerance, Imax, Cross Section)
   - "Behavior" (before checkboxes)
   - "Line Routing" (before Controllable By, Preferred Line Width/Direction)
3. **Split voltage row into sub-groups:**
   - Row 1: V out + V out Dependency
   - Row 2: Tolerance Min + Tolerance Max
   - Row 3: Imax
   - Row 4: Cross Section Absolute + Cross Section Warning
4. **Standardize flex basis** for ID/Name/Description to `'1 1 180px'`

---

## 4. Fields Tab (lines 1263-1661)

### Current Layout Structure
```
Flex (vertical)
  ├── Select (field picker) + Add/Delete buttons
  └── Card (active field)
      └── Form (layout="vertical")
          ├── Flex row:
          │   ├── Field ID (flex: '1 1 160px')
          │   ├── Name (flex: '1 1 180px')
          │   ├── Field Type (width: 132)
          │   └── Unit (width: 120)
          ├── [If number type] Flex row:
          │   ├── Value (width: 120)
          │   ├── Min (width: 120)
          │   ├── Max (width: 120)
          │   └── Step (width: 120)
          ├── [If select type] Vertical:
          │   ├── Selected Value (maxWidth: 220)
          │   ├── Add Option button
          │   ├── Header row (96, 220, 96, 96, 200)
          │   └── Option rows (InputNumber 96, Input 220, InputNumber 96, InputNumber 96, Input 200)
          ├── Divider [advanced+]
          ├── Checkboxes (wrap): displayName, hide, showNameIfSelected, customImage
          └── Flex row [advanced+]:
              ├── Field Width (width: 120)
              └── Color (width: 128)
  ├── Divider
  ├── "Input Fields Box" section header
  └── Flex row:
      ├── X (width: 80)
      ├── Y (width: 80)
      ├── Border Type (width: 120)
      ├── Border Color (width: 100)
      └── Background Color (width: 120)
```

### Visual Issues

| Field | Width | Issue |
|---|---|---|
| Field ID | `flex: '1 1 160px'` | Different basis from Name (`180px`) |
| Field Type | `132` | OK |
| Unit | `120` | OK |
| Value/Min/Max/Step | `120` | Consistent - good |
| Selected Value | `maxWidth: 220` | Uses maxWidth instead of width - inconsistent pattern |
| Option columns | `96, 220, 96, 96, 200` | Header widths don't match all input widths |
| Field Width | `120` | OK |
| Color | `128` | Slightly wider than Field Width for no reason |
| X, Y | `80` | Very narrow, may clip on some locales |
| Border Type | `120` | OK |
| Border Color | `100` | Narrower than Border Type and BG Color |
| Background Color | `120` | OK |

**Specific problems:**
1. **Input Fields Box uses raw `<Input>` for colors** instead of `<ColorPicker>` (inconsistent with Border Color in Handles tab)
2. **Border Color (100) is narrower** than Border Type (120) and Background Color (120)
3. **X/Y at 80px** are the narrowest fields in the entire editor

### UX Issues

1. **No section header for basic field properties** (ID, Name, Type, Unit)
2. **Number fields (Value/Min/Max/Step)** have no visual grouping label
3. **Select options table** has hardcoded widths that don't adapt
4. **Input Fields Box** is appended at the bottom with a divider but feels disconnected from the field editor
5. **Border Color uses `<Input>` instead of `<ColorPicker>`** - inconsistent with all other color fields

### Suggested Improvements

1. **Add section headers:**
   - "Field Identity" (before ID/Name/Type/Unit)
   - "Numeric Range" (before Value/Min/Max/Step)
   - "UI Options" (before checkboxes)
2. **Standardize Input Fields Box widths:**
   - X, Y: `width: 80` (OK for coordinates)
   - Border Type: `width: 120`
   - Border Color: `width: 120` (match Border Type)
   - Background Color: `width: 120`
3. **Replace `<Input>` with `<ColorPicker>`** for Border Color and Background Color in Input Fields Box
4. **Standardize Field ID flex basis** to `'1 1 180px'` (match Name)
5. **Move Input Fields Box** to Runtime tab or create dedicated section

---

## 5. Connections Tab (lines 1802-1977)

### Current Layout Structure
```
Flex (vertical)
  ├── Select (connection picker) + Add/Delete buttons
  └── Card (active connection)
      └── Flex row:
          ├── Connection Kind (width: 132)
          ├── From Handle (width: 180)
          ├── To Handle (width: 180)
          └── [If fuse]:
              ├── Fuse ID (width: 160)
              ├── Nominal Current (width: 160)
              └── Nominal Current Field (width: 200)
```

### Visual Issues

| Field | Width | Issue |
|---|---|---|
| Connection Kind | `132` | OK |
| From Handle | `180` | OK |
| To Handle | `180` | OK |
| Fuse ID | `160` | Narrower than From/To Handle for no clear reason |
| Nominal Current | `160` | OK |
| Nominal Current Field | `200` | Wider than other fuse fields |

**Specific problems:**
1. **Fuse fields appear/disappear** based on Connection Kind selection, causing layout shift
2. **Fuse ID (160) vs Nominal Current Field (200)** - 40px difference with no clear rationale

### UX Issues

1. **No section header** for connection properties
2. **No section header** for fuse-specific properties
3. **From Handle and To Handle** should be visually linked (they form a pair)
4. **No visual indication** that fuse fields are conditional

### Suggested Improvements

1. **Add section headers:**
   - "Connection" (before Kind/From/To)
   - "Fuse Properties" (before Fuse ID/Nominal Current/Field) - only when kind is 'fuse'
2. **Standardize fuse field widths** to `180` (match From/To Handle)
3. **Use a `<Card size="small">` or `<Divider>`** to visually separate fuse fields

---

## 6. Simulation Tab (lines 2015-2437)

### Current Layout Structure
```
Flex (vertical)
  ├── Select (element picker) + Add/Delete buttons
  └── Card (active element)
      └── Form (layout="vertical")
          ├── Flex row:
          │   ├── Element ID (flex: '1 1 180px')
          │   └── Element Type (width: 220)
          ├── Section: "Terminals"
          │   └── Flex row:
          │       └── Terminal selects (width: 200 each)
          └── Section: "Parameters"
              └── Flex vertical:
                  └── Flex rows:
                      ├── Parameter label (width: 220)
                      └── ParameterRefEditor (kind-select + value)
  ├── Divider
  ├── Section: "Simulation Ports"
  │   ├── Select (port picker) + Add/Delete buttons
  │   └── Card (active port)
  │       └── Form (layout="vertical")
  │           ├── Flex row:
  │           │   ├── Port ID (flex: '1 1 180px')
  │           │   └── Port Type (width: 200)
  │           └── Flex row:
  │               ├── Port Handle ID (width: 200)
  │               ├── Port Positive Terminal (flex: '1 1 180px')
  │               └── Port Negative Terminal (flex: '1 1 180px')
  ├── Divider
  └── Section: "Simulation Options" (from runtime)
      ├── LED Simulation Options
      └── Analog LED Simulation Options
```

### Visual Issues

| Field | Width | Issue |
|---|---|---|
| Element ID | `flex: '1 1 180px'` | OK |
| Element Type | `220` | Wider than most selects, OK for long type names |
| Terminals | `200` | OK |
| Port ID | `flex: '1 1 180px'` | OK |
| Port Type | `200` | Matches Terminal width - good |
| Port Handle ID | `200` | OK |
| Port Positive/Negative | `flex: '1 1 180px'` | OK |

**Specific problems:**
1. **Parameter label (220) + ParameterRefEditor** - the label is not a `Form.Item`, just a `<Typography.Text>` with hardcoded width. This breaks the form pattern.
2. **ParameterRefEditor** has its own internal widths:
   - Kind select: `width: 148`
   - Type select: `width: 104`
   - Value input: `width: 180`
   - Field/select: `width: 220`
   - JSON textarea: `width: 320`

### UX Issues

1. **Parameters use a non-standard layout** - `<Typography.Text>` for labels instead of `<Form.Item label>` pattern
2. **ParameterRefEditor** is complex with 8 possible kinds, each with different width needs
3. **Simulation Options section** (LED/Analog) is appended at the bottom from runtime data, feels disconnected
4. **No clear separation** between element configuration and port configuration

### Suggested Improvements

1. **Convert parameter labels** to `<Form.Item label>` for consistency
2. **Add section headers:**
   - "Element" (before ID/Type)
   - Already has "Terminals" and "Parameters" - good
   - "Ports" (before port section)
   - "LED Options" / "Analog LED Options" (already exist)
3. **Move Simulation Options** to Runtime tab (they belong to runtime, not simulation elements)
4. **Standardize ParameterRefEditor internal widths:**
   - Kind select: `width: 160`
   - Type select: `width: 120`
   - Value input: `width: 200`
   - Field/select: `width: 220`

---

## 7. Runtime Tab (lines 1674-1791)

### Current Layout Structure
```
Form (layout="vertical")
  ├── Section: "Display"
  │   ├── Flex row:
  │   │   ├── Color (width: 140)
  │   │   ├── Text Color (width: 140)
  │   │   ├── Info Text Size (width: 140)
  │   │   ├── Info Text Align (width: 140)
  │   │   └── Info Text Font Family (flex: '1 1 180px')
  │   ├── Info Text (full width Input)
  │   └── Info Text Bold (Checkbox)
  ├── Divider
  ├── Section: "Layout"
  │   └── Checkboxes (wrap):
  │       ├── applyNodeResizer
  │       ├── putToBackground
  │       ├── onlyBorder
  │       ├── noBackgroundImageURL
  │       ├── changableColor
  │       └── changableTextColor
  ├── Divider
  └── Section: "Connection"
      ├── Wire Info For Node ID (flex: '1 1 180px')
      └── Corresponding Wire Selected (Checkbox)
```

### Visual Issues

| Field | Width | Issue |
|---|---|---|
| Color | `140` | OK for ColorPicker |
| Text Color | `140` | OK for ColorPicker |
| Info Text Size | `140` | OK for InputNumber |
| Info Text Align | `140` | OK for Select |
| Info Text Font Family | `flex: '1 1 180px'` | OK, expandable |
| Wire Info For Node ID | `flex: '1 1 180px'` | OK |

**Specific problems:**
1. **All Display fields except Font Family use 140px** - Font Family is expandable while others are fixed. This creates uneven alignment when Font Family is empty.
2. **Layout checkboxes** are in a flat list with no visual grouping

### UX Issues

1. **Layout section has 6 checkboxes** with no logical sub-grouping:
   - Visual: `applyNodeResizer`, `putToBackground`, `onlyBorder`, `noBackgroundImageURL`
   - Color: `changableColor`, `changableTextColor`
2. **Connection section** has only 2 items (Wire Info + checkbox) - feels sparse
3. **"changableColor" and "changableTextColor"** are misspelled (should be "changeable") - this is in the schema, not just UI

### Suggested Improvements

1. **Group Layout checkboxes:**
   - Sub-group "Appearance": `applyNodeResizer`, `putToBackground`, `onlyBorder`, `noBackgroundImageURL`
   - Sub-group "Interactive": `changableColor`, `changableTextColor`
2. **Consider moving Simulation Options** from Simulation tab here (they use `runtime` data)
3. **Standardize Display field widths** to `140` for all (including Font Family)

---

## Width Standardization Proposal

### Recommended Width Tiers

| Tier | Width | Use Case | Examples |
|---|---|---|---|
| **Tiny** | `80` | Coordinates only | X, Y |
| **Narrow** | `120` | Numeric values, units, short selects | Value, Min, Max, Step, Unit, Border Type |
| **Medium** | `160` | IDs, medium selects | Handle ID, Field ID, Fuse ID |
| **Wide** | `200` | Selects with longer labels | Terminal selects, Port Type, Element Type |
| **Extra Wide** | `240` | Very long selects | Connection Kind options with descriptions |
| **Expandable** | `flex: '1 1 200px'` | Names, descriptions, URLs | Name, Description, Font Family |

### Migration Map

| Current Width | Proposed Width | Fields Affected |
|---|---|---|
| `108` | `120` | Handle X, Y, Width, Height |
| `112` | `120` | Handle xalign, yalign |
| `128` | `120` | Border Color, Type, LineWidth, Radius, Field Color |
| `132` | `160` | Handle Type, Field Type, Connection Kind |
| `140` | `140` | Keep (ColorPicker needs this) |
| `160` | `160` | Keep |
| `180` | `200` | Voltage fields, From/To Handle, Behavior fields |
| `200` | `200` | Keep |
| `220` | `200` | Element Type, Selected Value, Parameter label |
| `flex: '1 1 160px'` | `flex: '1 1 200px'` | Handle ID, Field ID |
| `flex: '1 1 180px'` | `flex: '1 1 200px'` | Name, Description, Font Family |

---

## Section Headers Summary

All tabs should use `<Typography.Text strong>` for section headers with consistent styling:

```tsx
<Typography.Text strong style={{display: 'block', marginBottom: 8, marginTop: 12}}>
  {t('componentEditor.labels.sectionName')}
</Typography.Text>
```

### Proposed Section Headers by Tab

| Tab | Current Headers | Missing Headers |
|---|---|---|
| Basics | (none) | "Identity", "Display" |
| Geometry | (none) | "Image", "Dimensions", "Advanced Geometry" |
| Handles | "Position and Size" | "Identity", "Border", "Electrical Limits", "Behavior", "Line Routing" |
| Fields | (none) | "Field Identity", "Numeric Range", "UI Options", "Input Fields Box" (exists but weak) |
| Connections | (none) | "Connection", "Fuse Properties" |
| Simulation | "Terminals", "Parameters", "Simulation Ports" | "Element", "LED Options", "Analog LED Options" |
| Runtime | "Display", "Layout", "Connection" | "Appearance", "Interactive" (sub-groups) |

---

## Priority Implementation Order

### High Priority (Visual Consistency)
1. Standardize position field widths in Handles tab (108/112/132 → 120)
2. Standardize Input Fields Box color inputs (Input → ColorPicker)
3. Standardize flex basis for ID fields (160 → 200)

### Medium Priority (UX Grouping)
4. Add section headers to Handles tab (Identity, Border, Electrical, Behavior, Line Routing)
5. Add section headers to Fields tab (Field Identity, Numeric Range, UI Options)
6. Add section headers to Connections tab (Connection, Fuse Properties)

### Low Priority (Polish)
7. Standardize remaining width values across all tabs
8. Add section headers to Basics and Geometry tabs
9. Group Runtime Layout checkboxes into sub-categories
10. Move Simulation Options to Runtime tab
