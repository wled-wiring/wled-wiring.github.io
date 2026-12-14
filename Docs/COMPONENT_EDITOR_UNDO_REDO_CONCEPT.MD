# Konzept: Undo/Redo fuer den Komponenteneditor

**Betroffene Dateien:**
- `src/utils/undoRedo.tsx` (bestehend, wiederverwendbar)
- `src/editor/EditorApp.tsx` (Integration)

---

## Ausgangslage

Der Diagramm-Editor verfuegt ueber ein Undo/Redo-System, implementiert in `src/utils/undoRedo.tsx`. Es verwendet ein Zwei-Stack-Modell (past/future) (`src/utils/historyStack.ts`) und Context. Der Komponenteneditor hat aktuell kein Undo/Redo — jede Aenderung ist sofort endgueltig.

---

## Architektur

Die bestehende `useUndoRedoController`-Hook aus `src/utils/undoRedo.tsx` wird wiederverwendet. Sie ist framework-agnostic und erwartet drei Callbacks. Die Schnappschuesse werden so aufbewahrt, wie sie uebergeben werden; der Komponenteneditor uebergibt deshalb eine Kopie und vergleicht den Inhalt:

```ts
type UseUndoRedoControllerParams = {
  getSnapshot: () => DiagramSnapshot;
  restoreSnapshot: (snapshot: DiagramSnapshot) => void;
  isSameSnapshot: (a: DiagramSnapshot, b: DiagramSnapshot) => boolean;
  maxHistory?: number;
};
```

Fuer den Komponenteneditor wird der Snapshot-Typ angepasst:

```ts
type ComponentEditorSnapshot = {
  componentPackage: ComponentPackage;
};
```

Die Hook selbst bleibt unveraendert — nur die Snapshot-Struktur und die Restore-Logik werden angepasst.

---

## Integration in `EditorApp.tsx`

### 1. Hook-Instantiierung

In `ComponentEditorContent`:

```tsx
const undoRedo = useUndoRedoController({
  getSnapshot: useCallback(() => ({
    componentPackage: structuredClone(componentPackage),
  }), [componentPackage]),

  isSameSnapshot: useCallback((a: ComponentEditorSnapshot, b: ComponentEditorSnapshot) => (
    JSON.stringify(a) === JSON.stringify(b)
  ), []),

  restoreSnapshot: useCallback((snapshot: ComponentEditorSnapshot) => {
    replacePackage(snapshot.componentPackage);
  }, [replacePackage]),

  maxHistory: 100,
});
```

### 2. Snapshot-Triggerpunkte

`takeSnapshot(label?)` wird **vor** jeder Mutation aufgerufen. Alle Aenderungen im Komponenteneditor laufen ueber zwei Funktionen:

| Funktion | Aufrufort | Snapshot-Label |
|---|---|---|
| `updateComponent(updater)` | Handles-Editor, Fields-Editor, Connections-Editor, Simulation-Editor, Runtime-Editor, Basics-Tab, Geometry-Tab | `'edit component'` |
| `replacePackage(pkg)` | Neu, Open Core, Open Draft, Open Local, Import, Restore | `'load component'` |

Fuer `updateComponent` wird ein Snapshot **vor** der Mutation genommen:

```tsx
const updateComponent = (updater: (component: ComponentDefinition) => ComponentDefinition) => {
  undoRedo.takeSnapshot('edit component');
  setComponentPackage((current) => ({
    ...current,
    component: updater(current.component),
  }));
};
```

Fuer `replacePackage` wird die History **geloescht** (nicht nur ein Snapshot genommen), da ein vollstaendiger Laden eine neue Sitzung beginnt:

```tsx
const replacePackage = (nextPackage: ComponentPackage) => {
  undoRedo.clearHistory();
  setComponentPackage(nextPackage);
  // ... restliche Reset-Logik
};
```

### 3. JSON-Section-Editor

Die JSON-Section-Editoren (`handlesJson`, `fieldsJson`, `connectionsJson`, `simulationJson`, `runtimeJson`, `globalJson`) verwenden eigene `onApply`-Callbacks. Diese werden ebenfalls mit Snapshot versehen:

```tsx
const handlesJson = useJsonSection<ComponentHandleDefinition[]>(
  componentPackage.component.handles,
  (handles) => {
    undoRedo.takeSnapshot('edit handles JSON');
    setComponentPackage((current) => ({
      ...current,
      component: {...current.component, handles},
    }));
  },
  t('componentEditor.messages.invalidJson'),
);
```

Analog fuer alle anderen JSON-Sections.

### 4. Bild-Upload

`handleImageUpload` und `handleRemoveEmbeddedImage` aendern `componentPackage` direkt. Diese werden ebenfalls mit Snapshot versehen:

```tsx
const handleImageUpload = () => {
  // ... Datei lesen ...
  undoRedo.takeSnapshot('upload image');
  setComponentPackage((current) => ({...current, assets: [...]}));
};
```

---

## Tastaturkuerzel

Die bestehende `useUndoRedoController`-Hook registriert bereits globale Tastaturkuerzel:

- `Ctrl+Z` → Undo
- `Ctrl+Shift+Z` → Redo
- `Ctrl+Y` → Redo

Die Hook prueft bereits, ob der Fokus auf einem Formularelement liegt (`INPUT`, `TEXTAREA`, `SELECT`, `contenteditable`) und ignoriert in diesem Fall die Kuerzel. Das ist fuer den Komponenteneditor genau richtig — waehrend der Eingabe in Textfeldern soll nicht rueckgaengig gemacht werden.

**Problem:** Der Komponenteneditor besteht fast ausschliesslich aus Formularelementen. Die Tastaturkuerzel wuerden fast nie ausloesen.

**Loesung:** Die `shouldIgnoreShortcut`-Pruefung wird fuer den Komponenteneditor angepasst. Statt pauschal alle `INPUT`-Elemente zu ignorieren, wird nur ignoriert wenn ein `INPUT`-Element **fokussiert UND im Bearbeitungsmodus** ist (d.h. der Cursor blinkt). Fuer `SELECT`-Elemente wird ebenfalls ignoriert, aber fuer `InputNumber`-Felder nicht (da diese per Pfeiltasten gesteuert werden und Rueckgaengig sinnvoll ist).

**Alternative (einfacher):** Tastaturkuerzel werden nur registriert, wenn der Fokus **nicht** innerhalb eines Formulars liegt. Dazu wird die `shouldIgnoreShortcut`-Pruefung erweitert:

```tsx
const shouldIgnoreShortcut = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target) return false;

  // Ignoriere wenn Fokus in Eingabefeldern liegt
  if (target.tagName === 'TEXTAREA') return true;
  if (target.tagName === 'SELECT') return true;
  if (target.isContentEditable) return true;

  // Fuer INPUT: nur ignorieren wenn es ein Text-Input ist (nicht Number)
  if (target.tagName === 'INPUT') {
    const inputType = (target as HTMLInputElement).type;
    return inputType === 'text' || inputType === 'search' || inputType === 'url';
  }

  return false;
};
```

Diese Anpassung wird in `src/utils/undoRedo.tsx` vorgenommen und gilt dann fuer beide Editoren.

---

## UI-Buttons

Undo/Redo-Buttons werden im Header des Komponenteneditors platziert, neben dem "Neu"-Button:

```tsx
<Tooltip title={t('componentEditor.actions.undo')}>
  <Button
    icon={<UndoOutlined />}
    disabled={!undoRedo.canUndo}
    onClick={undoRedo.undo}
  />
</Tooltip>
<Tooltip title={t('componentEditor.actions.redo')}>
  <Button
    icon={<RedoOutlined />}
    disabled={!undoRedo.canRedo}
    onClick={undoRedo.redo}
  />
</Tooltip>
```

Icons werden importiert:
```tsx
import { UndoOutlined, RedoOutlined } from '@ant-design/icons';
```

---

## Sonderfaelle

### 1. Handle-ID-Migration beim Undo

Wenn ein Handle umbenannt wurde und dann Rueckgaengig gemacht wird, muessen Referenzen (`voltage.outDependency`, `relatedToHandle`, `controllableBy`, `internalConnections`, Simulation-Terminals) korrekt zurueckgesetzt werden. Da der Snapshot das gesamte `componentPackage` enthaelt, ist dies automatisch korrekt — die Referenzen werden zusammen mit dem Handle gespeichert und restauriert.

### 2. Field-ID-Migration beim Undo

Analog zu Handles. Der Snapshot enthaelt die vollstaendige Feld-Definition inklusive aller Referenzen.

### 3. Autosave-Interaktion

Nach einem Undo/Redo wird `componentPackage` geaendert. Der Autosave-Effect erkennt dies und schreibt nach 1500ms einen neuen Autosave. Das ist korrekt verhalten.

### 4. Validierung

Nach einem Undo/Redo wird die Validierung automatisch neu ausgefuehrt, da `validation` von `componentPackage` abhaengt (`useMemo`).

### 5. Vorschau

Nach einem Undo/Redo wird die Vorschau automatisch aktualisiert, da `previewTemplate` von `componentPackage` abhaengt.

---

## Uebersetzungsschluessel

| Schluessel | EN | DE | ZH |
|---|---|---|---|
| `componentEditor.actions.undo` | Undo (Ctrl+Z) | Rueckgaengig (Strg+Z) | 撤销 (Ctrl+Z) |
| `componentEditor.actions.redo` | Redo (Ctrl+Shift+Z) | Wiederherstellen (Strg+Shift+Z) | 重做 (Ctrl+Shift+Z) |

---

## Implementierungsplan

1. **`src/utils/undoRedo.tsx` anpassen:**
   - Snapshot-Typ generisch machen (oder `DiagramSnapshot` als Alias verwenden).
   - `shouldIgnoreShortcut` anpassen: `INPUT[type=number]` nicht ignorieren.

2. **`src/editor/EditorApp.tsx` integrieren:**
   - `useUndoRedoController` in `ComponentEditorContent` instantiieren.
   - `undoRedo.takeSnapshot('edit component')` in `updateComponent` einfuegen.
   - `undoRedo.clearHistory()` in `replacePackage` einfuegen.
   - Snapshot-Trigger in JSON-Sections, Bild-Upload, Handle-Loeschen ergaenzen.
   - Undo/Redo-Buttons im Header rendern.
   - `UndoOutlined`, `RedoOutlined` importieren.

3. **Uebersetzungen ergaenzen:**
   - `componentEditor.actions.undo` in EN/DE/ZH.
   - `componentEditor.actions.redo` in EN/DE/ZH.

4. **Manuell pruefen:**
   - Feld aendern → Ctrl+Z → Feld wird zurueckgesetzt.
   - Mehrfache Aenderungen → mehrfach Ctrl+Z → schrittweise Zuruecknahme.
   - Nach Undo → Ctrl+Y → Aenderung wiederherstellen.
   - Nach Undo → neue Aenderung → Redo-Stack wird geloescht.
   - Undo in Textfeld (fokussiert) → kein Undo (Textfeld behaelt Eingabe).
   - Undo outside Textfeld → Undo greift.
   - Komponente laden → History wird geloescht.
