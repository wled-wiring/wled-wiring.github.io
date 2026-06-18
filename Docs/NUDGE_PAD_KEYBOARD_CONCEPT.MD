# Konzept: Ergonomisches Nudge-Pad & Tastatursteuerung

**Bezug:** `Docs/COMPONENT_EDITOR_UI_IMPROVEMENTS.MD` – Nr. 9
**Betroffene Datei:** `src/editor/EditorApp.tsx` (Zeilen 904–940)
**Betroffene Komponente:** `HandlesEditor`

---

## Ausgangslage

Im Handles-Tab befindet sich ein Nudge-Pad neben den X/Y-Eingabefeldern eines Anschlusses. Es besteht aus 5 Buttons im Kreuz-Layout:

```
        [▲]
   [◄]  [ ]  [►]
        [▼]
```

Jeder Button bewegt den Anschluss um genau **1 Pixel** in die jeweilige Richtung:

```tsx
<Button size="small" icon={<UpOutlined />} onClick={() => {
  updateActiveHandle((item) => ({...item, y: item.y - 1}));
}} style={{width: 28, height: 22, padding: 0}} />
```

### Probleme

| Problem | Beschreibung |
|---|---|
| **Keine Skalierung** | Jeder Klick bewegt exakt 1px. Um 20px zu verschieben, sind 20 Klicks nötig. |
| **Keine Tastatursteuerung** | Pfeiltasten auf der Tastatur werden nicht unterstützt. Der Benutzer muss mit der Maus auf winzige 28×22px-Buttons klicken. |
| **Kein visuelles Feedback** | Es wird nicht angezeigt, um wie viel Pixel verschoben wird. |
| **Kein Fokus-Management** | Nach einem Klick auf einen Nudge-Button verliert der Fokus. Wiederholte Klicks erfordern erneutes Zielen. |

---

## Lösungskonzept

### 1. Shift-Modifier für Grobschritte (+10 / -10)

**Verhalten:**
- Normaler Klick: `±1` Pixel (wie bisher)
- Klick mit gedrückter **Shift-Taste**: `±10` Pixel

**Umsetzung:**
Die `onClick`-Handler der Nudge-Buttons erhalten das Klick-Event und prüfen `event.shiftKey`:

```tsx
const nudge = (dx: number, dy: number, event?: React.MouseEvent) => {
  const step = event?.shiftKey ? 10 : 1;
  updateActiveHandle((item) => ({
    ...item,
    x: item.x + dx * step,
    y: item.y + dy * step,
  }));
};

// Verwendung:
<Button size="small" icon={<UpOutlined />}
  onClick={(e) => nudge(0, -1, e)}
  style={{width: 28, height: 22, padding: 0}}
/>
<Button size="small" icon={<LeftOutlined />}
  onClick={(e) => nudge(-1, 0, e)}
  style={{width: 28, height: 22, padding: 0}}
/>
// ... analog für Right und Down
```

**Tooltip-Hinweis:**
Jeder Nudge-Button erhält einen `<Tooltip>` mit dem Hinweis auf die Shift-Taste:

```tsx
<Tooltip title={t('componentEditor.tooltips.nudgeHint')}>
  <Button ... />
</Tooltip>
```

Übersetzung: `"Nudge 1px (Shift: 10px)"` / `"Um 1px verschieben (Shift: 10px)"`

---

### 2. Tastatursteuerung (Arrow Keys)

**Verhalten:**
Wenn der Handles-Tab aktiv ist und der Fokus **nicht** in einem Texteingabefeld (`<Input>`, `<InputNumber>`, `<TextArea>`, `<Select>`) liegt, werden Pfeiltasten der Tastatur abgefangen:

| Taste | Aktion |
|---|---|
| `ArrowUp` | Y − 1 (Shift: Y − 10) |
| `ArrowDown` | Y + 1 (Shift: Y + 10) |
| `ArrowLeft` | X − 1 (Shift: X − 10) |
| `ArrowRight` | X + 1 (Shift: X + 10) |

**Umsetzung:**
Ein `useEffect`-Hook in `HandlesEditor` registriert einen `keydown`-Listener auf `window`, der nur aktiv ist, wenn der Tab aktiv ist:

```tsx
useEffect(() => {
  const handleKeyDown = (event: KeyboardEvent) => {
    // Nur wenn der Handles-Tab aktiv ist
    if (!tabActive) return;

    // Nicht abfangen wenn Fokus in Eingabefeldern liegt
    const tag = (event.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if ((event.target as HTMLElement)?.getAttribute('contenteditable') === 'true') return;

    const step = event.shiftKey ? 10 : 1;
    let handled = false;

    switch (event.key) {
      case 'ArrowUp':
        updateActiveHandle((item) => ({...item, y: item.y - step}));
        handled = true;
        break;
      case 'ArrowDown':
        updateActiveHandle((item) => ({...item, y: item.y + step}));
        handled = true;
        break;
      case 'ArrowLeft':
        updateActiveHandle((item) => ({...item, x: item.x - step}));
        handled = true;
        break;
      case 'ArrowRight':
        updateActiveHandle((item) => ({...item, x: item.x + step}));
        handled = true;
        break;
    }

    if (handled) {
      event.preventDefault();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [tabActive, updateActiveHandle]);
```

**Wichtige Randbedingung:** `updateActiveHandle` muss in der Dependency-Array enthalten sein, da sich die Closure bei jedem Handle-Wechsel ändert. Andernfalls würde die Tastatursteuerung immer noch das alte Handle bearbeiten.

---

### 3. Prop `tabActive` für `HandlesEditor`

Damit `HandlesEditor` weiß, ob es gerade sichtbar/aktiv ist, wird ein neuer Prop eingeführt:

```tsx
type HandlesEditorProps = {
  handles: ComponentHandleDefinition[];
  fields: ComponentFieldDefinition[];
  selectedHandleId?: string;
  onSelectedHandleIdChange: (handleId: string | undefined) => void;
  onChange: (handles: ComponentHandleDefinition[]) => void;
  editorMode: EditorMode;
  tabActive?: boolean;  // NEU
};
```

Der Parent (`ComponentEditorContent`) setzt diesen Prop basierend auf `activeEditorTab`:

```tsx
<HandlesEditor
  handles={componentPackage.component.handles}
  fields={componentPackage.component.fields ?? []}
  selectedHandleId={selectedHandleId}
  onSelectedHandleIdChange={setSelectedHandleId}
  editorMode={editorMode}
  tabActive={activeEditorTab === 'handles'}
  onChange={(handles) => { ... }}
/>
```

---

### 4. Anpassung der bestehenden Nudge-Buttons [IMPLEMETED]

Die bestehenden 4 Nudge-Buttons werden von direkten `onClick`-Handlern auf die gemeinsame `nudge`-Funktion umgestellt. Die Struktur bleibt identisch, nur die Eventbehandlung ändert sich.

**Vorher (4 individuelle Handler):**
```tsx
<Button size="small" icon={<UpOutlined />} onClick={() => {
  updateActiveHandle((item) => ({...item, y: item.y - 1}));
}} style={{width: 28, height: 22, padding: 0}} />
```

**Nachher (gemeinsame `nudge`-Funktion):**
```tsx
<Button size="small" icon={<UpOutlined />}
  onClick={(e) => nudge(0, -1, e)}
  style={{width: 28, height: 22, padding: 0}}
/>
```

---

### 5. Optionaler Center-Button (Erweiterung)

In der Mitte des Nudge-Pads (aktuell ein leerer Platzhalter `<div style={{width: 28, height: 22}} />`) könnte ein optionaler "Center"- oder "Reset"-Button platziert werden, der den Anschluss auf `(0, 0)` zurücksetzt. Dies ist **nicht** Teil der Kernumsetzung, aber eine sinnvolle Ergänzung:

```tsx
<Tooltip title={t('componentEditor.tooltips.nudgeReset')}>
  <Button size="small" type="text"
    onClick={() => updateActiveHandle((item) => ({...item, x: 0, y: 0}))}
    style={{width: 28, height: 22, padding: 0, fontSize: 9}}
  >
    0,0
  </Button>
</Tooltip>
```

---

## Übersetzungsschlüssel

| Schlüssel | EN | DE | ZH |
|---|---|---|---|
| `componentEditor.tooltips.nudgeHint` | Nudge 1px (Shift: 10px) | Um 1px verschieben (Shift: 10px) | 微调 1px（Shift: 10px） |
| `componentEditor.tooltips.nudgeReset` *(optional)* | Reset to 0,0 | Auf 0,0 zurücksetzen | 重置为 0,0 |

---

## Zusammenfassung der Code-Änderungen

### `HandlesEditorProps`
- Neuer optionaler Prop `tabActive?: boolean`

### `HandlesEditor` (Funktion)
1. Neue Hilfsfunktion `nudge(dx, dy, event?)` mit Shift-Erkennung
2. Neuer `useEffect`-Hook für `window.addEventListener('keydown', ...)` — nur aktiv wenn `tabActive === true`
3. 4 Nudge-Button-`onClick`-Handler auf `nudge()` umgestellt
4. Optionaler Center-Button in der Mitte

### `ComponentEditorContent` (Parent)
- `tabActive={activeEditorTab === 'handles'}` an `<HandlesEditor>` übergeben

### `translations/{en,de,zh}.json`
- Neuer Schlüssel `componentEditor.tooltips.nudgeHint`

---

## Offene Fragen

1. **Soll die Tastatursteuerung auch im Fields-Tab funktionieren?** Nein – der Fokus liegt auf der Handle-Positionierung. Im Fields-Tab gibt es keine X/Y-Felder für Handles.
2. **Soll `Ctrl` als weiterer Modifier für `±5` unterstützt werden?** Nicht in der ersten Umsetzung. `Shift` für `±10` reicht für die meisten Anwendungsfälle.
3. **Soll die Tastatursteuerung blockiert werden, wenn ein Modal offen ist?** Ja – der `keydown`-Listener sollte prüfen, ob `document.activeElement` innerhalb des Editor-Formulars liegt, nicht in einem Modal.
