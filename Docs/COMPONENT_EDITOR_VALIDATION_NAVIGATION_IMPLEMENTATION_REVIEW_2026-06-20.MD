# Review: Implementierung Validierungsfehler-Navigation

Datum: 2026-06-20

Scope: Review der uncommitted Implementierung zu `Docs/COMPONENT_EDITOR_VALIDATION_NAVIGATION_CONCEPT.MD`.

Gepruefte Dateien:

- `src/editor/EditorApp.tsx`
- `src/editor/validationNavigation.ts`
- `src/index.css`
- `src/translations/de.json`
- `src/translations/en.json`
- `src/translations/zh.json`
- `Docs/COMPONENT_EDITOR_VALIDATION_NAVIGATION_CONCEPT.MD`

Verifikation:

- `npx.cmd tsc --noEmit`: erfolgreich
- `npm run lint`: unter PowerShell durch Execution Policy blockiert
- `npm.cmd run lint`: erfolgreich

## Kurzfazit

Die Implementierung deckt den Hauptpfad gut ab: Action-Spalte, UI-/JSON-Navigation, Mode-Anhebung, Parent-State fuer Simulation-Ports, Highlighting, CSS und Uebersetzungen sind vorhanden und kompilieren sauber.

Nicht vollstaendig bzw. korrekt sind vor allem Randfaelle der Zielgenauigkeit: JSON-Offset-Suche kann ausserhalb des aktuellen Objekts weitersuchen, die Schema-Editor-Navigation ist nach manuellem Schliessen nur einmal ausloesbar, und Asset-/Leaf-Ziele werden im UI nur grob getroffen.

## Befunde

### 1. Mittel: JSON-Offset-Suche ist nicht auf das aktuelle Objekt begrenzt

Ort:

- `src/editor/validationNavigation.ts:167`
- `src/editor/validationNavigation.ts:267`

`findJsonOffsetForValidationPath` ruft `findPropertyKeyOffset(jsonText, objectStart, jsonText.length, segment.key)` auf. Dadurch sucht `findPropertyKeyOffset` ab dem aktuellen Objekt bis zum Ende des gesamten JSON-Texts, nicht nur bis zum Ende des aktuellen Objekts.

Auswirkung:

- Wenn ein Ziel-Key auf der aktuellen Ebene fehlt, aber spaeter in einem Geschwisterobjekt oder nachfolgenden Abschnitt vorkommt, kann die JSON-Navigation die falsche Stelle markieren.
- Das widerspricht dem Konzeptziel einer deterministischen Navigation zum exakten Pfad.

Beispiel-Risiko:

- Bei Pfaden in Arrays kann nach dem Ende des eigentlich adressierten Array-Elements weiter in spaeteren Elementen gesucht werden.

Empfehlung:

- Vor `findPropertyKeyOffset` das Ende des aktuellen Objekts bestimmen, z.B. ueber `skipObject(jsonText, objectStart)`.
- Dann nur innerhalb `[objectStart, objectEnd)` nach Top-Level-Properties dieses Objekts suchen.
- Idealerweise kleine Tests fuer verschachtelte Objekte und Arrays ergaenzen.

### 2. Mittel: Runtime-Schema-Navigation kann nach manuellem Schliessen nicht erneut oeffnen

Ort:

- `src/editor/EditorApp.tsx:2775`
- `src/editor/EditorApp.tsx:3650`
- `src/editor/EditorApp.tsx:4135`

Der Parent-State `openSimulationSchemaEditors` wird bei Navigation zu Runtime-Simulationsschemas auf `true` gesetzt. `SimulationEditor` reagiert mit:

```ts
useEffect(() => {
  if (openSchemaEditors) setShowSchemaEditors(true);
}, [openSchemaEditors]);
```

Wenn der Nutzer den Schema-Editor danach ueber den Toggle wieder schliesst, bleibt der Parent-Prop trotzdem `true`. Ein spaeterer Klick auf denselben oder einen anderen Runtime-Schema-Fehler setzt wieder `true`, erzeugt aber keinen Prop-Wechsel. Der Effect laeuft nicht erneut.

Auswirkung:

- Navigation zu `component.runtime.ledSimulationOptions...` oder `component.runtime.analogLedSimulationInputs...` kann nach einmaligem Schliessen sichtbar ins Leere laufen bzw. nur zum Simulation-Tab springen.

Empfehlung:

- Statt boolean einen Zaehl-/Nonce-State verwenden, z.B. `openSimulationSchemaEditorsNonce`.
- Oder den Parent-State nach Verarbeitung im Child quittieren/zuruecksetzen.

### 3. Mittel: UI-Zielabdeckung fuer Assets und Leaf-Felder ist nur grob

Orte:

- `src/editor/validationNavigation.ts:79`
- `src/editor/EditorApp.tsx:3980`
- `src/editor/EditorApp.tsx:1161`
- `src/editor/EditorApp.tsx:2091`
- `src/editor/EditorApp.tsx:2617`
- `src/editor/EditorApp.tsx:2909`
- `src/editor/EditorApp.tsx:3022`
- `src/editor/EditorApp.tsx:4563`

`resolveValidationNavigationTarget` erkennt `assets[n]` und speichert `assetIndex`, aber `findValidationTargetElement` verwendet `assetIndex` nicht. In `EditorApp.tsx` gibt es zudem keine `data-validation-entity="asset"`-Attribute an Asset-Zeilen.

Auswirkung:

- `assets[0].dataUrl` navigiert zwar in den Geometry-Tab, markiert aber nur den aktiven Tab-Panel-Fallback oder einen groben Parent, nicht das betroffene Asset.
- Aehnlich werden viele Leaf-Pfade innerhalb von Handles, Fields, Connections und Simulation-Elementen nur auf die jeweilige Karte gemappt, nicht auf das konkrete Control. Das ist als Start brauchbar, aber nicht vollstaendig im Sinne der Konzeptbeschreibung "relevante Container/Controls".

Empfehlung:

- Asset-Listeneintraege mit `data-validation-path={`assets[${index}]`}`, `data-validation-entity="asset"` und `data-validation-index={index}` versehen.
- `findValidationTargetElement` um `assetIndex` erweitern.
- Fuer haeufige Leaf-Pfade nachziehen, z.B. `component.geometry.image.assetId`, `component.geometry.image.width`, `component.geometry.image.height`, `component.handles[n].name`, `component.fields[n].selectedValue`, `component.simulation.elements[n].parameters`.

### 4. Niedrig bis Mittel: Konzept-Checkliste markiert Tests als erledigt, obwohl keine Tests vorhanden sind

Ort:

- `Docs/COMPONENT_EDITOR_VALIDATION_NAVIGATION_CONCEPT.MD:778`

Die Checkliste markiert `resolveValidationNavigationTarget(path) inklusive Tests ...` als erledigt. Im Workspace wurden aber keine Testdateien oder sonstigen automatisierten Tests fuer `validationNavigation.ts` gefunden.

Auswirkung:

- Die Dokumentation wirkt vollstaendiger als die Implementierung.
- Gerade die neue Pfad- und JSON-Offset-Logik ist parserartig und waere testwuerdig.

Empfehlung:

- Entweder echte Tests ergaenzen oder die Checkliste praezisieren, z.B. "Mapping implementiert; automatisierte Tests offen".
- Die noch offene manuelle Regression in der Checkliste passt zum aktuellen Stand und sollte offen bleiben.

## Positive Punkte

- `selectedSimulationPortIndex` wurde sinnvoll in `ComponentEditorContent` gehoben und in Undo/Redo/Package-Replace beruecksichtigt.
- Navigation aus `json` zur strukturierten UI behandelt den Sonderfall korrekt und wechselt explizit in den Zielmodus.
- UI- und JSON-Buttons sind lokalisiert und haben `aria-label`.
- TypeScript und ESLint laufen erfolgreich durch.

