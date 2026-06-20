# Konzept: Validierungsfehler-Navigation im Komponenteneditor

Datum: 2026-06-20

Status: Konzept geprueft und gegen den aktuellen Komponenteneditor-Code abgeglichen. Die Navigation ist noch nicht implementiert; die aktuelle Validierungstabelle in `src/editor/EditorApp.tsx` zeigt Severity, Path und Message. Dieses Dokument beschreibt die naechste Umsetzung und korrigiert fruehere Unstimmigkeiten.

## Ausgangslage

Die Validierungsfehlerliste im Komponenteneditor zeigt aktuell eine AntD-Tabelle mit:

- Severity (`error` oder `warning`) als lokalisiertes Tag
- Path als technischer Validierungspfad
- Message als lokalisierte bzw. uebersetzte Meldung

Der Nutzer muss den Fehler danach manuell im Editor finden. Das ist besonders aufwendig bei tief verschachtelten Pfaden wie:

- `component.simulation.elements[2].parameters`
- `component.fields[1].options[0].image.assetId`
- `component.handles[3].behavior.hideConditions`
- `component.internalConnections[0].nominalCurrentField`

Der strukturierte Editor arbeitet nicht mit einer langen Formularseite, sondern mit Tabs und jeweils einer aktiven Auswahlkarte:

- `handles`: Auswahl ueber `selectedHandleId`
- `fields`: Auswahl ueber `selectedFieldIndex`
- `connections`: Auswahl ueber `selectedConnectionIndex`
- `simulation`: Auswahl ueber `selectedSimulationElementIndex` und lokalem `selectedPortIndex` innerhalb des `SimulationEditor`
- `runtime`: keine Listen-Selektion im Parent-State

Der JSON-Modus ist ein globaler Editor fuer das komplette `ComponentPackage`. Per-Tab-JSON-Sections existieren im Code noch als Hilfsstruktur, werden im UI aber nicht mehr angezeigt; `StructuredSection` rendert nur das strukturierte UI. Die JSON-Navigation muss deshalb immer in den globalen JSON-Modus gehen.

## Ziel

Jede Validierungszeile bekommt Navigationsaktionen, damit ein Fehler direkt auffindbar wird:

1. **UI**: Springt zur passendsten Stelle im strukturierten Editor.
2. **JSON**: Wechselt in den globalen JSON-Modus und markiert die passendste JSON-Stelle.

Die Aktionen duerfen keine Daten aendern und keinen Undo-Snapshot erzeugen. Navigation ist reine UI-Zustandsaenderung.

## Nutzererlebnis

### Validierungstabelle

Die Tabelle erhaelt eine zusaetzliche Action-Spalte rechts. Die Spalte bleibt schmal und enthaelt Icon-Buttons mit Tooltip:

- UI-Button: z.B. `SelectOutlined` oder ein passendes AntD-Symbol, Tooltip `Im Editor anzeigen`
- JSON-Button: z.B. `CodeOutlined`, Tooltip `Im JSON anzeigen`

Wenn fuer einen Pfad kein strukturiertes UI-Ziel existiert, wird der UI-Button deaktiviert oder ausgeblendet. Der JSON-Button bleibt fuer jeden Pfad verfuegbar, sofern der globale JSON-Text parsebar bzw. aus dem aktuellen Paket generierbar ist.

### Verhalten bei Klick auf UI

1. Falls der Ziel-Tab im aktuellen Editor-Modus nicht sichtbar ist, wird der Modus automatisch auf die niedrigste notwendige Stufe angehoben:
   - `basics`, `geometry`, `handles`: mindestens `simple`
   - `fields`, `simulation`: mindestens `advanced`
   - `connections`, `runtime`: mindestens `full`
2. Der passende Tab wird gesetzt (`setActiveEditorTab(target.tab)`).
3. Wenn der Zielbereich eine Liste ist, wird das passende Element ausgewaehlt:
   - Handle: `setSelectedHandleId(component.handles[index]?.id)`
   - Field: `setSelectedFieldIndex(index)`
   - Connection: `setSelectedConnectionIndex(index)`
   - Simulation element: `setSelectedSimulationElementIndex(index)`
   - Simulation port: siehe Abschnitt "Simulation-Port-Navigation"
4. Nach dem Rendern wird zum Zielbereich gescrollt.
5. Das Ziel bekommt ein temporaeres Highlight fuer ca. 3 Sekunden.

Wenn ein Index ausserhalb des aktuellen Arrays liegt, darf keine falsche Auswahl getroffen werden. In diesem Fall:

- Tab wechseln, wenn moeglich
- keine Elementauswahl setzen
- kurze Warnmeldung anzeigen, z.B. `Der betroffene Eintrag existiert nicht mehr.`

### Verhalten bei Klick auf JSON

1. Der Editor-Modus wird ueber denselben Pfad gesetzt wie die sichtbare Mode-Auswahl, damit `localStorage` konsistent bleibt:
   - bevorzugt `handleEditorModeChange('json')`
   - nicht nur `setEditorMode('json')`
2. Der globale JSON-Text basiert auf `formatJson(componentPackage)`.
3. Nach dem Rendern wird die beste JSON-Position fuer den Validierungspfad berechnet.
4. Die passende Textstelle wird per `setSelectionRange(start, end)` markiert.
5. Die TextArea scrollt zur Markierung.

Der JSON-Button navigiert immer zum globalen JSON. JSON-Sections pro Tab sind nicht Teil dieser Umsetzung.

## Mapping: Validation Path zu Editor-Ziel

Die Validierung in `src/components/catalog/validateComponent.ts` erzeugt Pfade im Format:

- `schemaVersion`
- `component.id`
- `component.version`
- `component.display.name`
- `component.display.descriptionShort`
- `component.display.group`
- `component.geometry.image`
- `component.geometry.image.assetId`
- `component.handles[0]`
- `component.handles[0].name`
- `component.handles[0].functions`
- `component.handles[0].relatedToHandle`
- `component.handles[0].behavior.hideConditions`
- `component.fields[0]`
- `component.fields[0].name`
- `component.fields[0].options[0]`
- `component.fields[0].options[0].image.assetId`
- `component.fields[0].selectedValue`
- `component.internalConnections[0].fromHandle`
- `component.internalConnections[0].toHandle`
- `component.internalConnections[0].nominalCurrentField`
- `component.simulation.ports[0]`
- `component.simulation.ports[0].type`
- `component.simulation.ports[0].handle`
- `component.simulation.elements[0].type`
- `component.simulation.elements[0].terminals`
- `component.simulation.elements[0].parameters`
- `assets[0].dataUrl`

### Tab-Mapping

| Pfad | Ziel-Tab | Mindest-Modus | Selektion |
|---|---|---|---|
| `schemaVersion` | JSON-only | `json` | keine strukturierte UI |
| `source.*` | JSON-only | `json` | keine strukturierte UI |
| `component.id` | `basics` | `simple` | keine |
| `component.version` | `basics` | `simple` | keine |
| `component.display.*` | `basics` | `simple` | keine |
| `component.geometry.image*` | `geometry` | `simple` | keine |
| `component.geometry.rotation` | `geometry` | `full` | keine |
| `component.geometry.rotatable` | `geometry` | `full` | keine |
| `component.geometry.borderWidth` | `geometry` | `full` | keine |
| `component.geometry.resizableX` | `geometry` | `full` | keine |
| `component.geometry.resizableY` | `geometry` | `full` | keine |
| `component.geometry.noBackgroundImage` | `geometry` | `full` | keine |
| `component.physical.lengthStep` | `geometry` | `full` | keine |
| `assets[n]...` | `geometry` | `simple` | Asset-Liste, optional Asset-Index |
| `component.handles[n]...` | `handles` | je nach Unterfeld `simple`/`advanced`/`full` | Handle `n` |
| `component.fields[n]...` | `fields` | `advanced` | Field `n` |
| `component.internalConnections[n]...` | `connections` | `full` | Connection `n` |
| `component.simulation.elements[n]...` | `simulation` | `advanced` | Simulation element `n` |
| `component.simulation.ports[n]...` | `simulation` | `advanced` | Simulation port `n` |
| `component.runtime.*` | `runtime` oder `simulation` | `full` oder `advanced` | siehe Runtime-Mapping |
| `component.editor`, `translations`, `store` | JSON-only | `json` | keine strukturierte UI |

### Runtime-Mapping

Runtime-Daten sind im strukturierten Editor auf zwei Bereiche verteilt:

- Allgemeine Runtime-Display-/Layout-Felder liegen im `runtime`-Tab und benoetigen `full`.
- Runtime-Simulationsschemas wie `runtime.ledSimulationOptions` und `runtime.analogLedSimulationInputs` liegen im `simulation`-Tab hinter dem aufklappbaren Schema-Editor und benoetigen mindestens `advanced`.

Mapping:

- `component.runtime.ledSimulationOptions` -> Tab `simulation`, Modus `advanced`, Schema-Editor oeffnen
- `component.runtime.analogLedSimulationInputs` -> Tab `simulation`, Modus `advanced`, Schema-Editor oeffnen
- andere `component.runtime.*` -> Tab `runtime`, Modus `full`

### Handle-Unterfelder und Mindest-Modus

Der Handles-Tab ist in allen Modi sichtbar, aber einige Controls werden nur in `advanced` oder `full` angezeigt. Die Navigation muss den Modus passend anheben.

Beispiele:

- `component.handles[n].id`, `.name`, `.description`, `.x`, `.y`, `.width`, `.height`, `.functions`, `.voltage.out`, `.voltage.toleranceMin`, `.voltage.toleranceMax`, `.Imax`, `.border.*`, `.behavior.mustBeConnected`, `.behavior.preferredLineDirection` -> `simple`
- `.voltage.outDependency`, `.maxCrossSectionAbsolute`, `.maxCrossSectionWarning`, `.relatedToHandle`, `.behavior.changeColorAutomatically`, `.behavior.preferredLineWidth` -> `advanced`
- `.type`, `.xalign`, `.yalign`, `.postype`, `.position`, `.behavior.repeated`, `.behavior.repeatAtFirst`, `.behavior.controllableBy`, `.behavior.internallyProtected`, `.behavior.hideConditions` -> `full`

Diese Einteilung muss mit `src/editor/editorModeVisibility.ts` synchron bleiben. Wenn dort die Sichtbarkeit geaendert wird, ist dieses Mapping mit anzupassen.

## Deterministische Pfadauflösung

Es darf keine unscharfe Suche als primaerer Mechanismus verwendet werden. Die Pfadauflösung soll den Validierungspfad strukturiert parsen.

### Typen

```ts
type EditorTabKey =
  | 'basics'
  | 'geometry'
  | 'handles'
  | 'fields'
  | 'connections'
  | 'simulation'
  | 'runtime';

type ValidationNavigationTarget = {
  tab?: EditorTabKey;
  minimumMode: EditorMode;
  jsonOnly?: boolean;
  handleIndex?: number;
  fieldIndex?: number;
  fieldOptionIndex?: number;
  connectionIndex?: number;
  simulationElementIndex?: number;
  simulationPortIndex?: number;
  assetIndex?: number;
  openSimulationSchemaEditors?: boolean;
  path: string;
};
```

### Parser-Regeln

```ts
function resolveValidationNavigationTarget(path: string): ValidationNavigationTarget {
  if (path === 'schemaVersion' || path.startsWith('source.')) {
    return {path, minimumMode: 'json', jsonOnly: true};
  }

  if (path === 'component.id' || path === 'component.version' || path.startsWith('component.display.')) {
    return {path, tab: 'basics', minimumMode: 'simple'};
  }

  if (path.startsWith('component.geometry.') || path.startsWith('component.physical.')) {
    return {
      path,
      tab: 'geometry',
      minimumMode: isFullOnlyGeometryPath(path) ? 'full' : 'simple',
    };
  }

  const assetIndex = matchIndex(path, /^assets\[(\d+)\]/);
  if (assetIndex !== undefined) {
    return {path, tab: 'geometry', minimumMode: 'simple', assetIndex};
  }

  const handleIndex = matchIndex(path, /^component\.handles\[(\d+)\]/);
  if (handleIndex !== undefined) {
    return {
      path,
      tab: 'handles',
      minimumMode: minimumModeForHandlePath(path),
      handleIndex,
    };
  }

  const fieldIndex = matchIndex(path, /^component\.fields\[(\d+)\]/);
  if (fieldIndex !== undefined) {
    return {
      path,
      tab: 'fields',
      minimumMode: 'advanced',
      fieldIndex,
      fieldOptionIndex: matchIndex(path, /\.options\[(\d+)\]/),
    };
  }

  const connectionIndex = matchIndex(path, /^component\.internalConnections\[(\d+)\]/);
  if (connectionIndex !== undefined) {
    return {path, tab: 'connections', minimumMode: 'full', connectionIndex};
  }

  const simulationElementIndex = matchIndex(path, /^component\.simulation\.elements\[(\d+)\]/);
  if (simulationElementIndex !== undefined) {
    return {path, tab: 'simulation', minimumMode: 'advanced', simulationElementIndex};
  }

  const simulationPortIndex = matchIndex(path, /^component\.simulation\.ports\[(\d+)\]/);
  if (simulationPortIndex !== undefined) {
    return {path, tab: 'simulation', minimumMode: 'advanced', simulationPortIndex};
  }

  if (path.startsWith('component.runtime.ledSimulationOptions') || path.startsWith('component.runtime.analogLedSimulationInputs')) {
    return {path, tab: 'simulation', minimumMode: 'advanced', openSimulationSchemaEditors: true};
  }

  if (path.startsWith('component.runtime.')) {
    return {path, tab: 'runtime', minimumMode: 'full'};
  }

  return {path, minimumMode: 'json', jsonOnly: true};
}
```

`matchIndex` ist eine kleine Regex-Hilfsfunktion, die nur exakte numerische Indizes aus bekannten Pfadsegmenten extrahiert. Sie darf keine Bedeutung aus Feldnamen raten.

## UI-Navigation im aktuellen Code

### Parent-State

`ComponentEditorContent` besitzt bereits die meisten notwendigen States:

- `editorMode`, `setEditorMode`, `handleEditorModeChange`
- `activeEditorTab`, `setActiveEditorTab`
- `selectedHandleId`, `setSelectedHandleId`
- `selectedFieldIndex`, `setSelectedFieldIndex`
- `selectedConnectionIndex`, `setSelectedConnectionIndex`
- `selectedSimulationElementIndex`, `setSelectedSimulationElementIndex`
- `globalJson`

Die Navigation sollte in `ComponentEditorContent` implementiert werden, weil dort Validierungstabelle, Editor-Modus und alle Parent-Selektionen zusammenlaufen.

### Mode-Anhebung

```ts
function ensureEditorModeAtLeast(required: EditorMode) {
  if (required === 'json') {
    handleEditorModeChange('json');
    return;
  }
  if (!isEditorModeAtLeast(editorMode, required)) {
    handleEditorModeChange(required);
  }
}
```

Wichtig: Wenn der aktuelle Modus `json` ist und zur UI navigiert wird, muss auf den Ziel-Modus gewechselt werden. `isEditorModeAtLeast('json', 'advanced')` ist technisch wahr, aber im JSON-Modus sind keine Tabs sichtbar. Deshalb:

```ts
if (editorMode === 'json') handleEditorModeChange(target.minimumMode);
else ensureEditorModeAtLeast(target.minimumMode);
```

### Selektion

```ts
function navigateValidationIssueToUi(issue: ComponentValidationIssue) {
  const target = resolveValidationNavigationTarget(issue.path);
  if (target.jsonOnly || !target.tab) {
    navigateValidationIssueToJson(issue);
    return;
  }

  if (editorMode === 'json') handleEditorModeChange(target.minimumMode);
  else ensureEditorModeAtLeast(target.minimumMode);

  setActiveEditorTab(target.tab);

  if (target.handleIndex !== undefined) {
    const handle = componentPackage.component.handles[target.handleIndex];
    if (handle) setSelectedHandleId(handle.id);
    else notifyMissingTarget();
  }

  if (target.fieldIndex !== undefined) {
    if (target.fieldIndex < (componentPackage.component.fields?.length ?? 0)) {
      setSelectedFieldIndex(target.fieldIndex);
    } else {
      notifyMissingTarget();
    }
  }

  if (target.connectionIndex !== undefined) {
    if (target.connectionIndex < (componentPackage.component.internalConnections?.length ?? 0)) {
      setSelectedConnectionIndex(target.connectionIndex);
    } else {
      notifyMissingTarget();
    }
  }

  if (target.simulationElementIndex !== undefined) {
    if (target.simulationElementIndex < (componentPackage.component.simulation?.elements?.length ?? 0)) {
      setSelectedSimulationElementIndex(target.simulationElementIndex);
    } else {
      notifyMissingTarget();
    }
  }

  scheduleValidationScrollAndHighlight(target);
}
```

## Simulation-Port-Navigation

Aktuell verwaltet `SimulationEditor` den ausgewaehlten Port intern:

```ts
const [selectedPortIndex, setSelectedPortIndex] = useState<number | undefined>(
  ports.length > 0 ? 0 : undefined
);
```

Damit `component.simulation.ports[n]...` von der Validierungstabelle aus exakt navigierbar ist, gibt es zwei moegliche Umsetzungen:

### Option A: Port-Selektion in Parent-State heben

Empfohlen fuer Vollstaendigkeit.

- In `ComponentEditorContent` neuen State einfuehren:
  - `selectedSimulationPortIndex`
  - `setSelectedSimulationPortIndex`
- Props an `SimulationEditor` geben:
  - `selectedPortIndex`
  - `onSelectedPortIndexChange`
- Undo/Redo-Restore und `replacePackage` analog zu Elementen anpassen.
- Navigation kann `setSelectedSimulationPortIndex(target.simulationPortIndex)` direkt setzen.

Vorteil:

- Symmetrisch zu Handles, Fields, Connections und Simulation-Elementen.
- Validierungsnavigation kann Ports exakt oeffnen.
- Spaetere Features wie Highlighting oder Deep-Linking bleiben einfacher.

Nachteil:

- Kleine Codeaenderung an `SimulationEditor`-Props.

### Option B: Imperativer Navigate-Ref

Nicht bevorzugt.

- `SimulationEditor` stellt eine Ref-Funktion bereit, z.B. `selectPort(index)`.
- Parent ruft diese nach Tabwechsel auf.

Nachteil:

- Mehr Timing-Risiko beim Rendern.
- Weniger konsistent mit dem restlichen Editor.

Empfehlung: Option A.

## Scroll und Highlight

### Grundprinzip

Der erste Schritt darf nur Tab + Auswahl setzen. Fuer gute Nutzerfreundlichkeit soll danach aber zielgenau gescrollt und markiert werden.

Der bestehende Code hat noch keine `data-validation-path`-Attribute. Diese sollten nach und nach an relevante Container/Controls ergaenzt werden.

### Data-Attribute

Jedes relevante Form-Item oder Karten-Root bekommt mindestens ein stabiles Attribut:

```tsx
<Form.Item
  label={t('componentEditor.fields.id')}
  data-validation-path="component.id"
>
```

Fuer Listenbereiche:

```tsx
<Card
  data-validation-path={`component.handles[${activeIndex}]`}
  data-validation-entity="handle"
  data-validation-index={activeIndex}
>
```

Fuer Unterfelder:

```tsx
<Form.Item
  data-validation-path={`component.handles[${activeIndex}].name`}
  label={t('componentEditor.fields.name')}
>
```

Wenn ein Validierungspfad nur auf einen Container zeigt, z.B. `component.simulation.elements[2].parameters`, dann soll die Elementkarte oder der Parameterbereich markiert werden.

### Pfad-Fallback

Die Suche nach dem UI-Ziel erfolgt in dieser Reihenfolge:

1. Exaktes `data-validation-path="${issue.path}"`
2. Naechster bekannter Parent-Pfad:
   - `component.fields[1].options[0].image.assetId`
   - `component.fields[1].options[0]`
   - `component.fields[1]`
3. Entity/Index-Attribut:
   - `data-validation-entity="field"` und `data-validation-index="1"`
4. Tab-Root als letzter UI-Fallback

Das ist kein Raten aus frei formulierten Texten, sondern ein deterministischer Parent-Pfad-Fallback.

### Timing

Nach Modus-/Tab-/Selektionswechsel braucht React einen Renderzyklus. Der Scroll sollte deshalb nach dem Rendern geplant werden:

```ts
window.requestAnimationFrame(() => {
  window.requestAnimationFrame(() => {
    scrollAndHighlightValidationTarget(target);
  });
});
```

### Highlight-CSS

In `src/index.css` oder in einer Editor-spezifischen CSS-Datei:

```css
.validation-highlight {
  outline: 2px solid #ff4d4f;
  outline-offset: 3px;
  border-radius: 4px;
  transition: outline-color 0.2s ease;
}
```

Die Klasse wird nach ca. 3 Sekunden entfernt. Vor dem Setzen eines neuen Highlights muss ein altes Highlight entfernt und ein alter Timeout gecleart werden.

## JSON-Navigation

### Problem mit Textsuche

Eine reine Suche nach dem letzten Key ist nicht praezise genug:

- `name` kommt mehrfach vor.
- `id` kommt sehr haeufig vor.
- `parameters` kann in vielen Simulationselementen existieren.
- Fehlermeldungen koennen auf Containerpfade zeigen, nicht auf konkrete Leaf-Keys.

Deshalb ist Textsuche hoechstens ein letzter Fallback. Die primaere Umsetzung soll Offsets aus dem strukturierten JSON ableiten.

### Gewaehlte Option: Line-/Offset-Berechnung

Der globale JSON-Text wird mit `JSON.stringify(componentPackage, null, 2)` erzeugt. Die Navigation verwendet denselben Text wie die TextArea.

Ziel:

- Bei Leaf-Pfaden den Property-Key markieren, z.B. `"selectedValue"`.
- Bei Array-Element-Pfaden den Anfang des Objekts markieren.
- Bei Container-Pfaden den Container-Key markieren, z.B. `"parameters"`.
- Bei nicht auffindbaren Pfaden zum Anfang des JSON springen und eine kurze Info anzeigen.

### Pfad-Parser fuer JSON

Validierungspfade werden in Segmente zerlegt:

```ts
component.fields[1].options[0].image.assetId
```

wird zu:

```ts
[
  {type: 'property', key: 'component'},
  {type: 'property', key: 'fields'},
  {type: 'index', index: 1},
  {type: 'property', key: 'options'},
  {type: 'index', index: 0},
  {type: 'property', key: 'image'},
  {type: 'property', key: 'assetId'},
]
```

### Offset-Ermittlung

Eine robuste erste Implementierung kann mit einem kleinen JSON-String-Scanner arbeiten:

1. String aus `formatJson(componentPackage)` verwenden.
2. Pfadsegmente nacheinander verfolgen.
3. Auf jeder Objekt-Ebene den passenden Property-Key innerhalb der aktuellen Objektspanne finden.
4. Auf jeder Array-Ebene das passende Array-Element anhand von Top-Level-Kommas innerhalb der Arrayspanne finden.
5. Die Startposition des letzten gefundenen Property-Keys oder Array-Elements zurueckgeben.

Der Scanner muss String-Literale korrekt ueberspringen, damit Klammern oder Kommata innerhalb von Strings nicht als Strukturzeichen zaehlen.

Falls das fuer die erste Implementierung zu gross ist, ist ein begrenzter Fallback erlaubt:

- Exakten Parent-Container per Pfad finden.
- Wenn das scheitert: JSON-Modus oeffnen und eine Meldung anzeigen.

Nicht empfohlen: als primaeren Weg nur den letzten Key mit `indexOf` suchen.

### TextArea-Referenz

Die globale JSON-TextArea sollte eine Ref oder eindeutige Klasse bekommen:

```tsx
<TextArea
  ref={globalJsonTextAreaRef}
  className="component-editor-global-json-textarea"
  ...
/>
```

Bei AntD muss geprueft werden, ob die Ref direkt auf das TextArea-Element zeigt oder ob `resizableTextArea?.textArea` verwendet werden muss.

### Scroll in TextArea

Nach `setSelectionRange(start, end)`:

- Fokus auf TextArea setzen.
- Zeile aus Offset berechnen: Anzahl `\n` vor `start`.
- `scrollTop` anhand geschaetzter Line-Height setzen.
- Zusaetzlich `textarea.scrollIntoView({ block: 'center' })`, falls die TextArea selbst nicht sichtbar ist.

## Technische Architektur

### Datenfluss

```txt
ValidationTable
  columns:
    severity
    path
    message
    actions

Action column
  UI button:
    disabled/hidden when target.jsonOnly
    onClick -> navigateValidationIssueToUi(issue)

  JSON button:
    always available
    onClick -> navigateValidationIssueToJson(issue)

navigateValidationIssueToUi(issue)
  1. resolveValidationNavigationTarget(issue.path)
  2. if jsonOnly: navigateValidationIssueToJson(issue)
  3. ensure visible editor mode
  4. set active tab
  5. set selected list item if applicable
  6. optionally open nested section, e.g. simulation schema editors
  7. schedule scroll + highlight

navigateValidationIssueToJson(issue)
  1. handleEditorModeChange('json')
  2. ensure globalJson text is synced with current componentPackage
  3. after render, locate JSON offset from issue.path
  4. set selection and scroll TextArea
```

### `createValidationColumns`

Aktuell:

```ts
const validationColumns = useMemo(() => createValidationColumns(t), [t]);
```

Ziel:

```ts
const validationColumns = useMemo(
  () => createValidationColumns({
    t,
    onNavigateUi: navigateValidationIssueToUi,
    onNavigateJson: navigateValidationIssueToJson,
    canNavigateUi: (issue) => !resolveValidationNavigationTarget(issue.path).jsonOnly,
  }),
  [t, navigateValidationIssueToUi, navigateValidationIssueToJson],
);
```

Die Handler muessen mit `useCallback` stabilisiert werden, damit die Tabelle nicht unnoetig neu rendert.

### Neue Hilfsfunktionen

Empfohlene Hilfsfunktionen in `EditorApp.tsx`, spaeter ggf. auslagerbar:

- `resolveValidationNavigationTarget(path)`
- `matchIndex(path, regex)`
- `minimumModeForHandlePath(path)`
- `isFullOnlyGeometryPath(path)`
- `ensureEditorModeForNavigation(target)`
- `scheduleValidationScrollAndHighlight(target)`
- `findValidationTargetElement(target)`
- `parentValidationPaths(path)`
- `parseValidationPath(path)`
- `findJsonOffsetForValidationPath(jsonText, path)`

Wenn der Block groesser wird, sollte er in eine neue Datei ausgelagert werden:

- `src/editor/validationNavigation.ts`

Dann bleiben `EditorApp.tsx` und die reine Logik testbarer.

## Uebersetzungen

Neue Keys in `src/translations/de.json`, `src/translations/en.json`, `src/translations/zh.json`:

```json
{
  "componentEditor": {
    "validation": {
      "actions": "Aktionen",
      "navigateUi": "Im Editor anzeigen",
      "navigateJson": "Im JSON anzeigen",
      "navigationTargetMissing": "Der betroffene Eintrag existiert nicht mehr.",
      "navigationJsonTargetMissing": "Die genaue JSON-Position wurde nicht gefunden."
    }
  }
}
```

Die konkreten Texte muessen passend pro Sprache uebersetzt werden. Dateien in `src/translations/` sind UTF-8; beim Bearbeiten keine Encoding-Artefakte einfuehren.

## Vollstaendigkeit gegen aktuelles Datenmodell

### Strukturiert navigierbar

- Stammdaten: ID, Version, Name, Kurzbeschreibung, Beschreibung, Gruppe, Anzeigename
- Geometrie: Bild-URL/Asset, Breite, Hoehe, Rotation, Border, Resizing, Hintergrundbild-Flag, physikalischer Laengenschritt
- Assets: Asset-Liste im Geometry-Tab
- Handles: aktive Handle-Karte
- Fields: aktive Field-Karte inklusive Select-Optionen und Optionsbildern
- Interne Verbindungen: aktive Connection-Karte
- Simulationselemente: aktive Simulation-Element-Karte
- Simulationsports: nach Parent-State-Erweiterung exakt navigierbar
- Runtime-Display/Layout: Runtime-Tab
- Runtime-Simulationsschemas: Simulation-Tab mit Schema-Editoren

### JSON-only

Bewusst nicht strukturiert editierbare oder nur indirekt gepflegte Bereiche:

- `schemaVersion`
- `source`
- `display.buyLinks`
- `geometry.nodeOrigin`
- `component.editor`
- `componentPackage.translations`
- `componentPackage.store`

Fuer diese Pfade fuehrt der UI-Button direkt zur JSON-Navigation oder wird deaktiviert.

## Potentielle Fehler und Gegenmassnahmen

### Tab unsichtbar wegen Editor-Modus

Risiko: `setActiveEditorTab('connections')` greift nicht sinnvoll, wenn der Modus `simple` ist.

Gegenmassnahme: Vor dem Tabwechsel den Modus auf mindestens `full` anheben.

### JSON-Modus gilt in `isEditorModeAtLeast` als hoechster Modus

Risiko: Eine UI-Navigation aus `json` heraus hebt den Modus nicht um, weil `json >= advanced` ist.

Gegenmassnahme: `editorMode === 'json'` gesondert behandeln und explizit auf den Zielmodus wechseln.

### Simulation-Port-Selektion liegt lokal im Child

Risiko: Parent kann Ports nicht exakt auswaehlen.

Gegenmassnahme: `selectedSimulationPortIndex` in `ComponentEditorContent` heben.

### Validierungspfad zeigt auf geloeschten Index

Risiko: Zwischen Validierung und Klick wurde ein Eintrag geloescht.

Gegenmassnahme: Index pruefen, keine falsche Auswahl setzen, kurze Warnung anzeigen.

### Highlight trifft falsches Element

Risiko: Mehrere Controls haben aehnliche Labels oder Keys.

Gegenmassnahme: Exakte `data-validation-path`-Attribute und deterministischer Parent-Pfad-Fallback statt Labelsuche.

### JSON-Offset nach manuellem JSON-Edit veraltet

Risiko: Der Nutzer hat im JSON-Modus unuebernommenen Text editiert; der Fehlerpfad bezieht sich aber auf `componentPackage`.

Gegenmassnahme: Beim Klick auf JSON aus der Validierung zuerst `globalJson.reset(componentPackage)` oder klar definieren, dass Navigation immer den aktuellen gespeicherten Editor-State anzeigt. Wenn unuebernommener JSON-Text existiert, optional bestaetigen oder eine Info anzeigen.

### Autosave/Undo

Risiko: Navigation erzeugt Undo-Snapshots oder markiert das Paket als geaendert.

Gegenmassnahme: Navigationshandler duerfen nur UI-State aendern, nicht `updateComponent`, `setComponentPackage` oder `undoRedo.takeSnapshot` aufrufen.

### Accessibility

Risiko: Icon-only Buttons sind fuer Screenreader unklar.

Gegenmassnahme: `aria-label` und Tooltip setzen. Highlight darf nicht die einzige Rueckmeldung sein; Fokus sollte auf das Zielcontrol oder die Zielkarte gesetzt werden, wenn technisch sauber moeglich.

## Betroffene Dateien

| Datei | Aenderung |
|---|---|
| `src/editor/EditorApp.tsx` | Action-Spalte, Navigation-Handler, Mode-/Tab-/Selektionslogik, JSON-TextArea-Ref, Scroll/Highlight |
| `src/editor/validationNavigation.ts` | Optional: ausgelagerte Parser-/Mapping-/Offset-Logik |
| `src/editor/editorModeVisibility.ts` | Keine direkte Aenderung geplant; Mapping muss damit synchron bleiben |
| `src/components/catalog/validateComponent.ts` | Keine Aenderung geplant; Pfade sind Grundlage der Navigation |
| `src/translations/de.json` | Neue Labels/Tooltips/Meldungen |
| `src/translations/en.json` | Neue Labels/Tooltips/Meldungen |
| `src/translations/zh.json` | Neue Labels/Tooltips/Meldungen |
| `src/index.css` oder Editor-CSS | `validation-highlight` |

## Implementierungsreihenfolge

1. [x] `resolveValidationNavigationTarget(path)` inklusive Tests fuer alle aktuellen Validierungspfadgruppen implementieren.
2. [x] Action-Spalte in `createValidationColumns` ergaenzen und Handler aus `ComponentEditorContent` uebergeben.
3. [x] UI-Navigation mit Mode-Anhebung, Tabwechsel und bestehender Selektion fuer Handles, Fields, Connections und Simulation-Elemente implementieren.
4. [x] Simulation-Port-Selektion in Parent-State heben und Port-Navigation anschliessen.
5. [x] Relevante Container/Controls mit `data-validation-path`, `data-validation-entity` und `data-validation-index` ausstatten.
6. [x] Scroll- und Highlight-Mechanik implementieren.
7. [x] JSON-TextArea-Ref ergaenzen und globale JSON-Navigation mit deterministischer Offset-Suche implementieren.
8. [x] Uebersetzungen in `de`, `en`, `zh` ergaenzen.
9. [ ] Manuelle Regression pruefen:
   - Fehler in Basics
   - Fehler in Geometry/Asset
   - Fehler in Handle
   - Fehler in Field/Select-Option
   - Fehler in Connection
   - Fehler in Simulation-Element
   - Fehler in Simulation-Port
   - Fehler in Runtime
   - JSON-only-Pfad
   - Navigation aus `simple`, `advanced`, `full` und `json`
10. [x] `npx.cmd tsc --noEmit` ausfuehren.

## Akzeptanzkriterien

- Jede Validierungszeile hat einen JSON-Navigationsbutton.
- UI-Navigation ist fuer alle strukturiert editierbaren Pfadgruppen verfuegbar.
- Der Editor wechselt bei Bedarf automatisch aus `json` zur passenden UI und hebt `simple`/`advanced`/`full` passend an.
- Listenfehler oeffnen den richtigen Eintrag.
- Simulation-Port-Fehler oeffnen den richtigen Port.
- JSON-Navigation markiert den passenden Key bzw. Container deterministisch.
- Navigation erzeugt keine Undo-Snapshots und keine Datenveraenderung.
- Fehlende/veraenderte Zielindizes werden nutzerverstaendlich behandelt.
- Neue UI-Texte sind in `de`, `en`, `zh` vorhanden.
