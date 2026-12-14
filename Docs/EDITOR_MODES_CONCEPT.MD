# Komponenteneditor – Modus-Konzept

## Ziel

Der Komponenteneditor soll für Anwender durch drei Modi vereinfacht werden können:

1. **Einfacher Modus** – Nur Basisinformationen, Aussehen und Handles
2. **Erweiterter Modus** – Zusätzlich Felder und Simulation für einfache Komponenten
3. **Vollständiger Modus** – Alle Features, inkl. komplexe Logik

Die Modi werden über einen Code-Schalter gesteuert und können bei Bedarf komplett ausgeblendet werden (dann immer einfacher Modus).

---

## Code-Schalter

In einer zentralen Konfigurationsdatei (z. B. `src/editor/editorModeFlags.ts`):

```ts
export type EditorMode = 'simple' | 'advanced' | 'full';

export const ENABLE_EDITOR_MODE_SWITCH = true; // false = immer einfacher Modus
export const DEFAULT_EDITOR_MODE: EditorMode = 'simple';
export const EDITOR_MODE_STORAGE_KEY = 'wled-wiring-component-editor-mode-v1';
```

- `ENABLE_EDITOR_MODE_SWITCH = false`: Modus-Schalter wird nicht angezeigt, Editor ist immer im einfachen Modus.
- `ENABLE_EDITOR_MODE_SWITCH = true`: Modus-Schalter wird im Editor angezeigt, Default ist einfacher Modus.

---

## Modus-Definitionen

### Tabs im Editor

| Tab | Einfach | Erweitert | Vollständig |
|---|---|---|---|
| Basics | ✅ | ✅ | ✅ |
| Geometry | ✅ | ✅ | ✅ |
| Handles | ✅ (vereinfacht) | ✅ | ✅ |
| Fields | ❌ | ✅ | ✅ |
| Connections | ❌ | ❌ | ✅ |
| Simulation | ❌ | ✅ (einfache Komp.) | ✅ |
| Runtime | ❌ | ❌ | ✅ |

### Geometry-Tab: Vereinfachung

Im einfachen und erweiterten Modus bleiben nur die grundlegenden Geometrie- und Bilddaten sichtbar:

- `image.url` / eingebettetes Bild
- `image.width`
- `image.height`

**Nur im vollständigen Modus editierbar:**

- `rotation` – Rotation (Default 0)
- `geometry.rotatable` – Drehbar (Default true)
- `geometry.borderWidth` – Randbreite (Default 2)
- `physical.lengthStep` – Längenraster für skalierbare Komponenten
- `geometry.resizableX` – horizontale Skalierbarkeit
- `geometry.resizableY` – vertikale Skalierbarkeit
- `geometry.noBackgroundImage` – Darstellung ohne Hintergrundbild

### Handles-Tab: Vereinfachung im einfachen Modus

Im einfachen Modus werden folgende Handle-Properties **ausgeblendet**:

- `handleType` – Immer automatisch auf `"source"` gesetzt
- `xalign` – Immer `"start"`, nur bei Spezialfällen relevant
- `yalign` – Immer `"start"`, nur bei Spezialfällen relevant
- `postype` – Positionstyp
- `position` – Position (left/right/top/bottom)
- `hideConditions` – Bedingungen zum Ausblenden
- `controllableBy` – Steuerung durch anderen Handle
- `relatedToHandle` – Verwandte Handles
- `behavior.repeated` / `behavior.repeatAtFirst` – Wiederhol-Logik
- `behavior.internallyProtected` – Interne Schutzmarkierung
- `voltage.outDependency` – Spannungsabhängigkeit
- `maxCrossSectionAbsolute` – Max. Querschnitt (nur im erweiterten/vollständigen Modus)
- `behavior.changeColorAutomatically` – Automatische Farbanpassung
- `behavior.preferredLineWidth` – Bevorzugte Linienbreite

Im einfachen Modus sind nur editierbar:
- `id`, `name`, `description`
- `x`, `y`, `width`, `height`
- `functions` (Grundfunktionen: gnd, suppl_in, suppl_out, dig_in, dig_out, etc.)
- `voltage` (toleranceMin, toleranceMax, out)
- `Imax`
- `border.color` (Handle-Farbe)
- `border.type` – Randtyp (dotted, solid, etc.)
- `border.lineWidth` – Randbreite
- `border.radius` – Randradius
- `behavior.mustBeConnected` – Pflicht-Verbindung
- `behavior.preferredLineDirection`

**Nur im vollständigen Modus editierbar:**
- `xalign` – Immer `"start"`, nur bei Spezialfällen relevant. Im einfachen/erweiterten Modus automatisch `"start"`.
- `yalign` – Immer `"start"`, nur bei Spezialfällen relevant. Im einfachen/erweiterten Modus automatisch `"start"`.
- `postype` – Immer `"centered"`, nur bei Spezialfällen relevant.
- `position` – Immer `"left"`, nur bei Spezialfällen relevant.

**Ignoriert in allen Modi:**
- `type` – Immer automatisch auf `"source"` gesetzt. Verbindungsrichtung wird über `functions` bestimmt (dig_in/suppl_in = Eingang, dig_out/suppl_out = Ausgang).

---

## Komponenten-Kategorisierung

> **Wichtig:** Die Kategorisierung dient nur als Grundlage zur Überlegung, welche Properties in welchem Modus editierbar sein sollen. **Alle Komponenten sind in allen Modi editierbar.** Der Modus bestimmt nur, welche Properties angezeigt werden – nicht, ob eine Komponente bearbeitet werden darf.

### Kategorie A: Immer einfach editierbar (Basis + Handles)

Diese Komponenten haben keine Felder, keine komplexen Handle-Features. Im einfachen Modus sind alle relevanten Properties verfügbar.

| Component | Group | Anmerkung |
|---|---|---|
| AUDIO_SOURCE | others | 1 Handle |
| Router | others | 2 Handles |
| PLUG_LNPE | psu | Einfacher Stecker |
| IRLZ44N | electronics | MOSFET, 3 Handles |

### Kategorie B: Im erweiterten Modus editierbar (Felder + Simulation)

Einfache Komponenten mit Feldern (Spannung/Strom) und/oder Simulation, aber ohne komplexe Handle-Logik.

| Component | Group | Hat Felder | Hat Simulation | Anmerkung |
|---|---|---|---|---|
| PSU_USB | psu | ✅ | ✅ | USB-Netzteil |
| PSU_USB_WIRES | psu | ✅ | ✅ | USB-Netzteil mit Kabeln |
| PSU_HP | psu | ✅ | ✅ | Hochleistungsnetzteil |
| DC_JACK_FEMALE | electronics | ✅ | ✅ | DC-Buchse |
| DCDC_mini | electronics | ✅ | ✅ | DC/DC-Wandler |
| LM2596_PCB | electronics | ✅ | ✅ | DC/DC-Wandler-Modul |
| Elko | electronics | ✅ | ✅ | Elektrolytkondensator |
| Kerko | electronics | ✅ | ✅ | Keramikkondensator |
| Resistor | electronics | ✅ | ✅ | Widerstand |
| Button | electronics | - | ✅ | Taster |
| WAGO_2X | electronics | - | ✅ | 2er-Klemme |
| WAGO_3X | electronics | - | ✅ | 3er-Klemme |
| WAGO_5X | electronics | - | ✅ | 5er-Klemme |
| SN74AHCT125N | levelshifter | - | ✅ | Level Shifter |
| INMP441 | electronics | - | ✅ | Mikrofon |
| IR_KY022 | electronics | - | ✅ | IR-Empfänger |
| IR_TSOP38238 | electronics | - | ✅ | IR-Empfänger |
| PIR_HCSR501 | electronics | - | ✅ | Bewegungsmelder |

**Controller:**

| Component | Group | Hat Felder | Hat Simulation | Anmerkung |
|---|---|---|---|---|
| ESP32_30P | controller | - | ✅ | Dev-Board |
| ESP32_38P | controller | - | ✅ | Dev-Board |
| ESP32C3_supermini | controller | - | ✅ | Dev-Board |
| ESP32C3D1mini | controller | - | ✅ | Dev-Board |
| ESP32D1mini | controller | - | ✅ | Dev-Board |
| ESP32S3D1mini | controller | - | ✅ | Dev-Board |
| ESP8266D1mini | controller | - | ✅ | Dev-Board |

**LED-Streifen (analog, ohne Runtime):**

| Component | Group | Hat Simulation | Anmerkung |
|---|---|---|---|
| AN_RGB_24V_120LPM | led | - | Analog, kein Sim |
| AN_RGB_CCT_48V_90LPM | led | - | Analog, kein Sim |
| AN_WHITE_24V_240LPM | led | - | Analog, kein Sim |

**LED-Streifen (digital, mit Simulation, ohne Runtime-Options):**

| Component | Group | Hat Runtime | Anmerkung |
|---|---|---|---|
| WS2813_5V_60LPM | led | - | Digital, Sim ohne Options |
| WS2815_12V_30LPM | led | - | Digital, Sim ohne Options |

### Kategorie C: Nur im vollständigen Modus editierbar

Komplexe Komponenten mit Runtime-Options, hideConditions, controllableBy, internalConnections oder Spezialfeatures.

> Präzisierung: Auch diese Komponenten dürfen in einfachen Modi geöffnet und mit sichtbaren Basisfeldern bearbeitet werden. Für eine vollständige, verlustfrei nachvollziehbare Bearbeitung der komplexen Eigenschaften wird aber der vollständige Modus benötigt.

**LED-Streifen mit Runtime-Options (resizable, repeated handles, ledSimulationOptions):**

| Component | Group | Anmerkung |
|---|---|---|
| APA102_5V_30LPM | led | Runtime: ledSimulationOptions |
| FCOB_12V_720LPM | led | Runtime: ledSimulationOptions |
| FCOB_24V_720LPM | led | Runtime: ledSimulationOptions |
| FCOB_24V_784LPM | led | Runtime: ledSimulationOptions |
| WS2805_12V_60LPM | led | Runtime: ledSimulationOptions |
| WS2805_24V_60LPM | led | Runtime: ledSimulationOptions |
| WS2812B_5V_30LPM | led | Runtime: ledSimulationOptions |
| WS2814_12V_30LPM | led | Runtime: ledSimulationOptions |
| WS2814_24V_60LPM | led | Runtime: ledSimulationOptions |
| WS2818_12V_30LPM | led | Runtime: ledSimulationOptions |

**Komponenten mit internalConnections:**

| Component | Group | Anmerkung |
|---|---|---|
| FUSE_Board | electronics | 4 Fuse-Felder, internalConnections |
| miniOTOFuse | electronics | Fuse-Feld, internalConnections |
| MHC_PWMBoard | electronics | 8 PWM-Felder, internalConnections |

**Komponenten mit controllableBy:**

| Component | Group | Anmerkung |
|---|---|---|
| MHC_Relay5V | electronics | controllableBy, internalConnections |
| MHC_Relay12V | electronics | controllableBy, internalConnections |
| MHC_Relay24V | electronics | controllableBy, internalConnections |
| MHC_SwitchBoard | electronics | controllableBy, internalConnections |

**Komponenten mit hideConditions (komplexe GPIO-Logik):**

| Component | Group | Anmerkung |
|---|---|---|
| MHC_V43 | controller | 42 hideConditions, Board-Mode-Feld |
| MHC_V57 | controller | 42 hideConditions, Board-Mode-Feld |

**Spezialkomponenten (nicht im einfachen/erweiterten Modus sinnvoll editierbar):**

| Component | Group | Anmerkung |
|---|---|---|
| InfoNode | others | Nur Runtime (Anzeige) |
| LineBoxNode | others | Nur Runtime (Anzeige) |
| SolderJoint | others | Spezial: Lötverbindung |

---

## Zusammenfassung: Was ist in welchem Modus sichtbar?

### Einfacher Modus

- **Tabs:** Basics, Geometry, Handles (vereinfacht)
- **Komponenten:** ALLE Komponenten können bearbeitet werden
- **Properties:** Nur Basis-Properties (siehe Handles-Tab oben)

### Erweiterter Modus

- **Tabs:** Basics, Geometry, Handles (vollständig), Fields, Simulation
- **Komponenten:** ALLE Komponenten können bearbeitet werden
- **Properties:** Zusätzlich Felder und Simulation (wenn vorhanden)

### Vollständiger Modus

- **Tabs:** Alle Tabs
- **Komponenten:** ALLE Komponenten, alle Properties
- **Keine Einschränkungen**

---

## Implementierungs-Hinweise

### Sichtbarkeits-Logik im Editor

```ts
// src/editor/editorModeVisibility.ts
export const EDITOR_MODE_ORDER: Record<EditorMode, number> = {
  simple: 0,
  advanced: 1,
  full: 2,
};

const TAB_MODE_REQUIREMENTS: Record<EditorTabKey, EditorMode> = {
  basics: 'simple',
  geometry: 'simple',
  handles: 'simple',
  fields: 'advanced',
  connections: 'full',
  simulation: 'advanced',
  runtime: 'full',
};

export const isEditorModeAtLeast = (mode: EditorMode, requiredMode: EditorMode): boolean =>
  EDITOR_MODE_ORDER[mode] >= EDITOR_MODE_ORDER[requiredMode];

export const isEditorTabVisible = (tabKey: string, mode: EditorMode): boolean => {
  const requiredMode = TAB_MODE_REQUIREMENTS[tabKey as EditorTabKey];
  if (!requiredMode) return true;
  return isEditorModeAtLeast(mode, requiredMode);
};
```

### Handle-Properties im einfachen Modus

Im einfachen Modus werden nur die folgenden Handle-Properties im UI angezeigt:

```ts
// src/editor/editorModeVisibility.ts
export const SIMPLE_HANDLE_PROPERTIES = [
  'id', 'name', 'description',
  'x', 'y', 'width', 'height',
  'functions', // Grundfunktionen
  'voltage.out', 'voltage.toleranceMin', 'voltage.toleranceMax',
  'Imax',
  'border.color', 'border.type', 'border.lineWidth', 'border.radius',
  'behavior.mustBeConnected',
  'behavior.preferredLineDirection',
];

export const ADVANCED_HANDLE_PROPERTIES = [
  ...SIMPLE_HANDLE_PROPERTIES,
  'voltage.outDependency',
  'maxCrossSectionAbsolute',
  'maxCrossSectionWarning',
  'relatedToHandle',
  'behavior.changeColorAutomatically',
  'behavior.preferredLineWidth',
];
```

`type` wird in allen Modi beim Erzeugen und Normalisieren automatisch als `"source"` behandelt. `yalign` wird im einfachen und erweiterten Modus nicht angezeigt und bleibt automatisch `"start"`.

### Geometry-Properties nach Modus

```ts
// src/editor/editorModeVisibility.ts
export const SIMPLE_GEOMETRY_PROPERTIES = [
  'geometry.image.url',
  'geometry.image.assetId',
  'geometry.image.width',
  'geometry.image.height',
];

export const FULL_ONLY_GEOMETRY_PROPERTIES = [
  'geometry.rotation',
  'geometry.rotatable',
  'geometry.borderWidth',
  'physical.lengthStep',
  'geometry.resizableX',
  'geometry.resizableY',
  'geometry.noBackgroundImage',
];
```

Hinweis: `rotation` (Default 0), `rotatable` (Default true) und `borderWidth` (Default 2) sind nur im Vollmodus editierbar.

---

## Detaillierter Implementierungsplan

### Status

- [x] Phase 1: Modus-Grundlage und Konfiguration
- [x] Phase 2: Editor-UI an Modi anbinden
- [x] Phase 2a: Geometry-Tab vereinfachen
- [x] Phase 3: Handles-Tab vereinfachen
- [x] Phase 4: JSON-Editor und versteckte Eigenschaften absichern
- [x] Phase 5: Übersetzungen ergänzen
- [x] Phase 6: Tests, Build und Dokumentationsabgleich

### Phase 1: Modus-Grundlage und Konfiguration

- [x] Datei `src/editor/editorModeFlags.ts` anlegen.
  - Exportiert `EditorMode = 'simple' | 'advanced' | 'full'`.
  - Exportiert `ENABLE_EDITOR_MODE_SWITCH`.
  - Exportiert `DEFAULT_EDITOR_MODE`.
  - Exportiert `EDITOR_MODE_STORAGE_KEY`, z. B. `wled-wiring-component-editor-mode-v1`.
- [x] Datei `src/editor/editorModeVisibility.ts` anlegen.
  - Enthält `EDITOR_MODE_ORDER`.
  - Enthält `TAB_MODE_REQUIREMENTS`.
  - Enthält `isEditorModeAtLeast(mode, requiredMode)`.
  - Enthält `isEditorTabVisible(tabKey, mode)`.
  - Enthält zentrale Konstanten für Handle-Feldsichtbarkeit, damit die Logik nicht direkt im JSX verteilt wird.
- [x] Entscheidung beim Laden treffen:
  - Wenn `ENABLE_EDITOR_MODE_SWITCH === false`, wird immer `DEFAULT_EDITOR_MODE` oder fest `simple` verwendet.
  - Wenn `ENABLE_EDITOR_MODE_SWITCH === true`, wird zuerst `localStorage`, danach `DEFAULT_EDITOR_MODE`, danach `simple` verwendet.
  - Ungültige gespeicherte Werte werden ignoriert und durch den Default ersetzt.

### Phase 2: Editor-UI an Modi anbinden

- [x] In `src/editor/EditorApp.tsx` `editorMode` als State in `ComponentEditorContent` ergänzen.
- [x] Einen Modus-Schalter im Header einbauen.
  - AntD `Segmented` oder `Select` verwenden.
  - Nur anzeigen, wenn `ENABLE_EDITOR_MODE_SWITCH === true`.
  - Labels über Übersetzungen laden, keine fest verdrahteten UI-Texte.
  - Änderung direkt in `localStorage` speichern.
- [x] Tab-Liste vor Übergabe an `<Tabs>` filtern.
  - Aktuell wird das `items`-Array direkt inline erzeugt.
  - Neuer Schritt: `const editorTabs = [...]` bauen, dann `.filter((tab) => isEditorTabVisible(tab.key, editorMode))`.
- [x] Aktiven Tab stabil halten.
  - Wenn der aktuelle Tab im neuen Modus nicht sichtbar ist, automatisch auf `basics` wechseln.
  - Dafür `useEffect` auf `editorMode` und sichtbare Tab-Keys setzen.
- [x] Vorschau unverändert lassen.
  - Die Preview soll weiterhin die gesamte aktuelle Komponente anzeigen, auch wenn bestimmte Bearbeitungsfelder im aktuellen Modus ausgeblendet sind.

### Phase 2a: Geometry-Tab vereinfachen

- [x] Im Geometry-Tab die folgenden Felder nur im vollständigen Modus anzeigen:
  - `rotation` (Default 0)
  - `geometry.rotatable` (Default true)
  - `geometry.borderWidth` (Default 2)
  - `physical.lengthStep`
  - `geometry.resizableX`
  - `geometry.resizableY`
  - `geometry.noBackgroundImage`
- [x] Im einfachen und erweiterten Modus sichtbar lassen:
  - Bild-URL / eingebettetes Bild
  - Bildbreite
  - Bildhöhe
- [x] Bestehende Werte nicht entfernen.
  - Wenn eine Komponente bereits `resizableX`, `resizableY`, `lengthStep` oder `noBackgroundImage` gesetzt hat, bleiben diese Werte beim Moduswechsel erhalten.
  - Export, Import, lokale Speicherung und Drafts arbeiten weiterhin mit dem vollständigen `componentPackage`.

### Phase 3: Handles-Tab vereinfachen

- [x] `HandlesEditorProps` um `editorMode: EditorMode` erweitern.
- [x] Sichtbarkeits-Helfer innerhalb oder neben `HandlesEditor` nutzen:
  - `isSimpleMode = editorMode === 'simple'`
  - `isFullMode = editorMode === 'full'`
  - `showAdvancedHandleFields = editorMode !== 'simple'`
- [x] Im einfachen Modus ausblenden:
  - `handleType`
  - `yalign`
  - `postype`
  - `voltage.outDependency`
  - `maxCrossSectionAbsolute`
  - `maxCrossSectionWarning`
  - `relatedToHandle`
  - `behavior.repeated`
  - `behavior.repeatAtFirst`
  - `behavior.changeColorAutomatically`
  - `behavior.internallyProtected`
  - `behavior.controllableBy`
  - `behavior.preferredLineWidth`
  - `behavior.hideConditions`
- [x] Im einfachen Modus sichtbar lassen:
  - `id`, `name`, `description`
  - `x`, `y`, `width`, `height`
  - `functions`
  - `border.color`, `border.type`, `border.lineWidth`, `border.radius`
  - `voltage.out`, `voltage.toleranceMin`, `voltage.toleranceMax`
  - `Imax`
  - `behavior.mustBeConnected`
  - `behavior.preferredLineDirection`
- [x] Im erweiterten Modus zusätzlich sichtbar machen:
  - `voltage.outDependency`
  - `maxCrossSectionAbsolute`
  - `maxCrossSectionWarning`
  - `relatedToHandle`
  - `behavior.changeColorAutomatically`
  - `behavior.preferredLineWidth`
- [x] Nur im vollständigen Modus sichtbar machen:
  - `handleType`
  - `xalign`
  - `yalign`
  - `postype`
  - `position`
  - `behavior.repeated`
  - `behavior.repeatAtFirst`
  - `behavior.internallyProtected`
  - `behavior.controllableBy`
  - `behavior.hideConditions`
- [x] Neue Handles mit einfachen, sicheren Defaults erzeugen:
  - `type: 'source'`
  - `xalign: 'start'`
  - `yalign: 'start'`
  - `postype: 'centered'`
  - `position: 'left'`
  - Keine komplexen `behavior`-Einträge vorbelegen.
- [x] Handle-Beschreibung ergänzen.
  - `description` wird im `HandlesEditor` als mehrzeiliges LocalizedText-Feld ergänzt.
  - Das Feld ist in allen Modi sichtbar, weil es zu den Basisinformationen eines Handles gehört.
  - Eingabe und Ausgabe verwenden dieselben Hilfsfunktionen wie andere LocalizedText-Felder (`localizedTextToInput` / `inputToLocalizedText`).

### Phase 4: JSON-Editor und versteckte Eigenschaften absichern

- [x] JSON-Untertabs nur im vollständigen Modus anzeigen.
  - In `simple` und `advanced` wird nur die UI-Ansicht der sichtbaren Haupt-Tabs angeboten.
  - Direkte JSON-Bearbeitung ist damit bewusst eine vollständige Experten-Funktion.
- [x] Keine versteckten Daten löschen.
  - Das Ausblenden im UI darf bestehende Felder wie `hideConditions`, `internalConnections`, `runtime` oder Simulation nicht entfernen.
  - Beim Speichern, Importieren und Exportieren wird weiterhin das vollständige `componentPackage` verwendet.
- [x] Tab-Wechsel und Modus-Wechsel dürfen keine `resetJsonSections` auslösen.
  - JSON-Texte werden nur bei Paketwechsel, Import, Neu, Öffnen oder explizitem Apply synchronisiert.
- [x] Validierung bleibt global.
  - `validateComponentPackage(componentPackage)` prüft weiterhin die gesamte Komponente.
  - Validierungsfehler zu ausgeblendeten Eigenschaften werden in der rechten Validierungsliste weiterhin angezeigt.

### Phase 5: Übersetzungen ergänzen

- [x] In `src/translations/de.json`, `src/translations/en.json`, `src/translations/zh.json` ergänzen:
  - `componentEditor.editorMode.label`
  - `componentEditor.editorMode.simple`
  - `componentEditor.editorMode.advanced`
  - `componentEditor.editorMode.full`
  - Optional: `componentEditor.messages.modeHiddenJsonHint`
- [x] Deutsche Begriffe:
  - Einfach
  - Erweitert
  - Vollständig
- [x] Englische Begriffe:
  - Simple
  - Advanced
  - Full
- [x] Chinesische Begriffe mit bestehendem Stil der Datei abgleichen.

### Phase 6: Tests, Build und Dokumentationsabgleich

- [x] TypeScript-Build ausführen, z. B. `npm run build`.
- [x] Falls Test-Skripte vorhanden sind, relevante Tests ausführen.
- [ ] Manuell im Component Editor prüfen:
  - Default-Modus ist einfach.
  - Modus-Schalter erscheint nur bei aktivem Flag.
  - Modus wird nach Reload wiederhergestellt.
  - Bei Wechsel von `full` auf `simple` springt ein nicht sichtbarer Tab zurück auf `basics`.
  - Bestehende komplexe Komponenten wie `MHC_V43`, `MHC_V57`, `DC_JACK_FEMALE` öffnen ohne Datenverlust.
  - Import/Export enthält weiterhin versteckte Eigenschaften.
  - Handle-Farbpicker nutzt weiterhin `WIRE_COLOR_PICKER_PRESETS` und `customColorPanelRender`.
- [x] Diese Datei nach Umsetzung aktualisieren:
  - Abgehakte Phasen markieren.
  - Abweichungen von der Empfehlung im Abschnitt Entscheidungen dokumentieren.
  - Falls neue Grenzen entstehen, unter "Offene Punkte" ergänzen.

---

## Offene Punkte

Keine offenen Punkte für die aktuelle Modus-Definition.

---

## Entscheidungen

1. **Persistenz:** Modus-Schalter wird persistent in `localStorage` gespeichert.
2. **Gültigkeit:** Modus gilt global (nicht pro Komponente).
3. **Komplexe Komponenten:** Im erweiterten Modus werden nur komplexe Features ausgeblendet, nicht die Bearbeitung der Komponente gesperrt.
4. **JSON-Untertab:** Nur im vollständigen Modus verfügbar. In einfachem und erweitertem Modus wird nur die UI-Ansicht angezeigt.
5. **Geometry-Vereinfachung:** `rotation`, `geometry.rotatable`, `geometry.borderWidth`, `physical.lengthStep`, `geometry.resizableX`, `geometry.resizableY` und `geometry.noBackgroundImage` sind nur im vollständigen Modus editierbar.
6. **Handle-Beschreibung:** `description` wird im `HandlesEditor` ergänzt und ist in allen Modi sichtbar.
7. **rotatable:** `geometry.rotatable` bleibt in allen Modi sichtbar (nicht im Konzept explizit als vollständig-markiert).
8. **Handle-Positionierung:** `xalign`, `yalign`, `postype` und `position` sind nur im Vollmodus editierbar. Defaults: `xalign: 'start'`, `position: 'left'`.
