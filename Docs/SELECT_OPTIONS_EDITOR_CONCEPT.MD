# Konzept: Überarbeitung des Select-Optionen-Editors im Fields-Tab

**Bezug:** `Docs/COMPONENT_EDITOR_UI_IMPROVEMENTS.MD` – Nr. 6
**Betroffene Datei:** `src/editor/EditorApp.tsx` (Zeilen 1540–1662)
**Betroffenes Schema:** `ComponentFieldDefinition` (Typ `select`) in `src/components/catalog/componentSchema.ts`

---

## Ausgangslage

Wenn im Fields-Tab ein Feld vom Typ `select` bearbeitet wird, erscheint unten ein Optionen-Editor. Jede Option hat 5 bearbeitbare Eigenschaften:

| Eigenschaft | Typ | Pflicht | Beschreibung |
|---|---|---|---|
| `value` | `number` | ja | Eindeutiger numerischer Schlüssel der Option |
| `label` | `LocalizedText` | ja | Anzeigename (aktuell nur `default`-Locale editierbar) |
| `x` | `number` | nein | Optionale X-Position auf dem Canvas |
| `y` | `number` | nein | Optionale Y-Position auf dem Canvas |
| `image` | `{url, width, height, assetId}` | nein | Optionales Bild für die Option |

Die aktuelle Implementierung (Zeilen 1567–1662) besteht aus:
1. Einem **manuellen Header** aus `<span>`-Elementen mit hardcoded `width`-CSS-Werten (96, 220, 96, 96, 200).
2. Einer **`.map()`-Iteration** über `activeField.options`, die pro Option eine `<Flex>`-Zeile mit 5 Eingabefeldern und einem Lösch-Button rendert.

---

## Probleme der aktuellen Implementierung

### 1. Header-Feld-Ausrichtung (Misalignment)
Die `<span>`-Header verwenden exakte Pixelbreiten (`width: 96`, `width: 220` etc.), die **nicht** mit den Breiten der darunterliegenden `<InputNumber>`- und `<Input>`-Felder korrespondieren. Die Felder haben eigene Breiten (`style={{width: 96}}`, `style={{width: 220}}`), aber AntD fügt Padding, Border und interne Strukturen hinzu. Dadurch verschieben sich die Spaltenköpfe gegenüber den Eingabefeldern – besonders sichtbar bei verschiedenen Browser-Zoomstufen oder Schriftgrößen.

### 2. Kein responsives Verhalten
Bei schmalen Bildschirmen (z. B. halbseitiges Editorfenster) wird die `<Flex wrap="wrap">`-Zeile umgebrochen. Der Header bricht jedoch **nicht** synchron um, weil er in einer separaten `<Flex>`-Zeile lebt. Das Ergebnis: Header und Datenzeilen haben nach dem Umbruch unterschiedliche Spaltenreihenfolge.

### 3. Keine Scrollbarkeit
Hat ein Select-Feld 10+ Optionen (z. B. Board-Mode-Felder mit 42 Optionen), wird die Seite extrem lang. Es gibt keine feste Tabellenhöhe mit vertikalem Scroll.

### 4. Keine Drag-and-Drop-Sortierung
Die Reihenfolge der Optionen ist semantisch relevant (z. B. für Dropdown-Reihenfolge). Aktuell gibt es keine Möglichkeit, Optionen umzusortieren – nur Löschen und Neu-Erstellen.

### 5. Code-Wartbarkeit
Pro Option werden ~80 Zeilen JSX mit 5 verschachtelten `updateActiveField`-Aufrufen gerendert. Jeder Aufruf enthält eine `item.type === 'select'`-Typprüfung. Das ist schwer lesbar und fehleranfällig.

### 6. Keine Bildvorschau
Das `image.url`-Feld ist ein einfaches `<Input>`. Der Benutzer sieht nicht, welches Bild er konfiguriert hat, bis er die Komponente in der Vorschau betrachtet.

### 7. `value`-Duplikate nicht verhindert
Zwei Optionen können denselben `value` haben. Die Validierung (`validateComponent.ts:216`) erkennt das erst beim Speichern, nicht aber während der Eingabe.

---

## Lösungskonzept: AntD Editable Table

### Kernidee
Ersetzen des manuellen Flex-Grids durch eine AntD `<Table>`-Komponente mit inline-editierbaren Zellen. Die Tabelle nutzt AntDs eingebaute Spaltenausrichtung, Sortierbarkeit und Scrollbarkeit.

### Architektur

```
<SelectOptionTable>
  ├── Table (AntD)
  │   ├── Column: Value        (InputNumber, required, unique validation)
  │   ├── Column: Label        (Input, required)
  │   ├── Column: X            (InputNumber, optional)
  │   ├── Column: Y            (InputNumber, optional)
  │   ├── Column: Image URL    (Input + optional Thumbnail-Preview)
  │   └── Column: Actions      (Delete, Drag-Handle)
  └── Toolbar
      ├── "Add option" button
      └── "Selected value" indicator (highlighted row)
```

### Datenfluss

```
activeField.options (ComponentFieldDefinition.options)
        │
        ▼
<SelectOptionTable
  options={activeField.options}
  onChange={(nextOptions) => updateActiveField(...)}
/>
        │
        ▼
Table-Internal State (editableRowBuffer)
  - Während der Bearbeitung wird ein lokaler Buffer geführt
  - onBlur / onChange → onChange nach oben propagiert
```

### Spaltendefinitionen

```tsx
const columns: ColumnsType<OptionRow> = [
  {
    title: t('componentEditor.fields.optionValue'),
    dataIndex: 'value',
    width: 80,
    sorter: (a, b) => a.value - b.value,
    render: (_, record, index) => (
      <InputNumber
        value={record.value}
        size="small"
        style={{ width: '100%' }}
        status={hasDuplicateValue(record.value, options) ? 'error' : undefined}
        onChange={(v) => updateOption(index, { value: v ?? 0 })}
      />
    ),
  },
  {
    title: t('componentEditor.fields.optionLabel'),
    dataIndex: 'label',
    width: 200,
    render: (_, record, index) => (
      <Input
        value={localizedTextToInput(record.label)}
        size="small"
        onChange={(e) => updateOption(index, {
          label: inputToLocalizedText(e.target.value),
        })}
      />
    ),
  },
  {
    title: t('componentEditor.fields.optionX'),
    dataIndex: 'x',
    width: 80,
    render: (_, record, index) => (
      <InputNumber
        value={record.x}
        size="small"
        placeholder="x"
        style={{ width: '100%' }}
        onChange={(v) => updateOption(index, { x: v ?? undefined })}
      />
    ),
  },
  {
    title: t('componentEditor.fields.optionY'),
    dataIndex: 'y',
    width: 80,
    render: (_, record, index) => (
      <InputNumber
        value={record.y}
        size="small"
        placeholder="y"
        style={{ width: '100%' }}
        onChange={(v) => updateOption(index, { y: v ?? undefined })}
      />
    ),
  },
  {
    title: t('componentEditor.fields.optionImage'),
    dataIndex: ['image', 'url'],
    width: 220,
    render: (_, record, index) => (
      <Flex gap={4} align="center">
        {record.image?.url && (
          <Tooltip title={record.image.url}>
            <img
              src={record.image.url}
              alt=""
              style={{ width: 24, height: 24, objectFit: 'contain', borderRadius: 2 }}
            />
          </Tooltip>
        )}
        <Input
          size="small"
          value={record.image?.url ?? ''}
          placeholder={t('componentEditor.fields.optionImage')}
          style={{ flex: 1 }}
          onChange={(e) => updateOption(index, {
            image: {
              ...record.image,
              url: e.target.value,
              width: record.image?.width ?? 32,
              height: record.image?.height ?? 32,
            },
          })}
        />
      </Flex>
    ),
  },
  {
    title: '',
    width: 48,
    render: (_, record, index) => (
      <Button
        size="small"
        type="text"
        danger
        icon={<DeleteOutlined />}
        onClick={() => removeOption(index)}
      />
    ),
  },
];
```

### Besonderheiten

#### 1. Zeilen-Highlight für `selectedValue`
Die aktuell ausgewählte Option (definiert durch `activeField.selectedValue`) wird visuell hervorgehoben:

```tsx
<Table
  rowClassName={(record) =>
    record.value === activeField.selectedValue ? 'selected-option-row' : ''
  }
/>
```

Mit CSS:
```css
.selected-option-row td {
  background-color: #e6f4ff !important; /* AntD blue-1 */
}
```

#### 2. Duplikat-Warnung bei `value`
Beim Rendern der `value`-Spalte wird geprüft, ob mehrere Optionen denselben Wert haben:

```tsx
const duplicateValues = useMemo(() => {
  const counts = new Map<number, number>();
  options.forEach((opt) => counts.set(opt.value, (counts.get(opt.value) ?? 0) + 1));
  return new Set([...counts.entries()].filter(([, c]) => c > 1).map(([v]) => v));
}, [options]);

// Im render:
<InputNumber
  status={duplicateValues.has(record.value) ? 'error' : undefined}
/>
```

#### 3. Bildvorschau im Tooltip
Wenn eine Option ein `image.url` hat, wird ein 24×24px Miniaturbild links neben dem URL-Feld angezeigt. Bei Hover erscheint eine größere Vorschau im Tooltip.

#### 4. Sortierbarkeit per Drag-and-Drop (optional, Phase 2)
AntD unterstützt über `react-dnd` oder `@dnd-kit/core` Drag-and-Drop für Tabellenzeilen. In einer späteren Phase können Optionen per Drag-and-Drop umsortiert werden. In Phase 1 kann stattdessen eine Spalte mit Hoch/Runter-Buttons (analog zu anderen Editoren im Projekt) dienen.

#### 5. Feste Tabellenhöhe mit Scroll
```tsx
<Table
  scroll={{ y: 320 }}
  pagination={false}
  size="small"
/>
```
Bei mehr als ~6 Optionen wird automatisch gescrollt. Die Tabelle bleibt kompakt.

#### 6. "Selected Value" als Select über der Tabelle
Der bestehende "Selected Value"-Selektor bleibt als `<Form.Item>` über der Tabelle. Er wird zusätzlich visuell mit der Tabellenzeile verknüpft: Beim Ändern des `selectedValue` scrollt die Tabelle automatisch zur betroffenen Zeile.

---

## Integrationspunkt in `FieldsEditor`

Der Optionen-Editor wird nur angezeigt, wenn `activeField.type === 'select'`. Der Integrationspunkt in `FieldsEditor` (Zeile 1540) ändert sich von:

```tsx
) : (
  <Flex vertical gap={8}>
    <Form.Item label={t('componentEditor.fields.selectedValue')} style={{maxWidth: 220}}>
      <Select ... />
    </Form.Item>
    <Button icon={<PlusOutlined />} onClick={...}>
      {t('componentEditor.actions.addOption')}
    </Button>
    {/* Header spans */}
    {/* Option rows */}
  </Flex>
)}
```

Zu:

```tsx
) : (
  <SelectOptionTable
    options={activeField.options}
    selectedValue={activeField.selectedValue}
    onOptionsChange={(options) => updateActiveField((item) =>
      item.type === 'select' ? { ...item, options } : item
    )}
    onSelectedValueChange={(selectedValue) => updateActiveField((item) =>
      item.type === 'select' ? { ...item, selectedValue } : item
    )}
  />
)}
```

---

## Tabellenhöhe und Scroll-Verhalten

| Optionen-Anzahl | Verhalten |
|---|---|
| 0 | Tabelle nicht sichtbar, nur "Add option"-Button und Info-Alert |
| 1–6 | Tabelle zeigt alle Zeilen, kein Scroll |
| 7+ | Tabelle mit fester Höhe (320px) und vertikalem Scroll |

```tsx
<Table
  dataSource={options}
  columns={columns}
  pagination={false}
  size="small"
  scroll={{ y: options.length > 6 ? 320 : undefined }}
  locale={{ emptyText: t('componentEditor.messages.noOptions') }}
/>
```

---

## Optionales Bild-Asset-Management (Phase 2)

In der aktuellen Implementierung ist `image.url` ein freier Texteingabebereich. In einer späteren Phase kann dies durch eine erweiterte Darstellung ergänzt werden:

- Kleines Upload-Icon neben dem URL-Feld (analog zum Bild-Upload im Geometry-Tab).
- Wenn die Komponente bereits ein Asset mit passender `assetId` hat, wird das Bild direkt als Thumbnail angezeigt.
- Konfliktbehandlung: Wenn `image.assetId` gesetzt ist, aber das Asset nicht im `componentPackage.assets` existiert, wird eine Warnung angezeigt.

Dies ist **nicht** Teil der ersten Umsetzung, sondern eine optionale Erweiterung.

---

## Übersetzungsschlüssel

Folgende neue oder bestehende Schlüssel werden benötigt:

| Schlüssel | EN | DE |
|---|---|---|
| `componentEditor.fields.optionValue` | Value | Wert |
| `componentEditor.fields.optionLabel` | Label | Bezeichnung |
| `componentEditor.fields.optionX` | Position X | Position X |
| `componentEditor.fields.optionY` | Position Y | Position Y |
| `componentEditor.fields.optionImage` | Image | Bild |
| `componentEditor.actions.addOption` | Add option | Option hinzufügen |
| `componentEditor.messages.noOptions` | No options defined | Keine Optionen definiert |
| `componentEditor.messages.duplicateValue` | Duplicate value | Doppelter Wert |

Die meisten Schlüssel existieren bereits. Nur `noOptions` und `duplicateValue` sind neu.

---

## Implementierungsplan

### Phase 1: Kern-Table (empfohlen für erste Umsetzung)

1. **Neue Komponente `SelectOptionTable`** in `EditorApp.tsx` definieren (inline oder als separate Datei).
2. **Spalten definieren** mit den 6 Spalten (Value, Label, X, Y, Image URL, Delete).
3. **`selectedValue`-Highlight** per `rowClassName` implementieren.
4. **Duplikat-Warnung** per `useMemo` auf `options` implementieren.
5. **Bild-Thumbnail** in der Image-URL-Spalte anzeigen (24×24px, nur wenn URL gesetzt).
6. **Feste Scroll-Höhe** bei > 6 Optionen.
7. **Integration** in `FieldsEditor` anstelle des aktuellen Flex-Grids.
8. **Übersetzungen** für `noOptions` und `duplicateValue` ergänzen.

### Phase 2: Sortierung & erweiterte Features

9. **Hoch/Runter-Buttons** als optionale Spalte für Optionen-Sortierung.
10. **Drag-and-Drop-Sortierung** über `@dnd-kit/core` oder similar.
11. **Asset-Upload** neben dem URL-Feld (analog Geometry-Tab).
12. **Lokalisierte Labels** inline editierbar (Sprachumschaltung wie im `LocalizedTextEditor`).

---

## Offene Fragen

1. **Sollen Optionen mit leeren `label`-Werten erlaubt sein?** Aktuell ja (leerer String). Die Validierung könnte einen `warning`-Issue erzeugen.
2. **Soll `value` auf Nicht-Negative-Werte beschränkt werden?** Das Schema erlaubt beliebige `number`. Komponenten wie `MHC_V43` verwenden negative Werte als "nicht ausgewählt"-Marker.
3. **Maximale Optionen-Anzahl?** Keine Schemabegrenzung. Board-Mode-Felder haben bis zu 42 Optionen. Die Tabelle muss damit performant umgehen.
