# Bericht: Komponenteneditor Review

Datum: 2026-06-20

Scope: Code-Review des Komponenteneditor-Pfads ohne Codeaenderungen. Geprueft wurden Nutzbarkeit, Korrektheit, Vollstaendigkeit gegen die aktuellen Komponenten-Datenstrukturen, Undo/Redo und Autosave. Konzept-Dokumente wurden nur als Kontext betrachtet; Abweichungen von Docs sind nicht automatisch Codefehler.

## Kurzfazit

Der Komponenteneditor ist funktional weit fortgeschritten: Es gibt strukturierte Tabs, JSON-Fallback, Live-Preview, Validierung, lokale Komponenten, Drafts, Import/Export, Undo/Redo und Autosave. Die Architektur passt grundsaetzlich zum neuen `ComponentPackage`/`ComponentDefinition`-Modell.

Es gibt aber einige relevante Korrektheitsrisiken, die im Alltag Datenverlust, unnoetige Validierungsfehler oder blockierte Speichervorgaenge verursachen koennen. Besonders wichtig sind der lokalisierte Texteditor, das Speichern neuer lokaler Komponenten und die Interaktion zwischen manuellem Speichern und Autosave-Timern.

## Gepruefte Dateien

- `src/editor/EditorApp.tsx`
- `src/editor/componentAutosaveStorage.ts`
- `src/utils/undoRedo.tsx`
- `src/utils/autosaveFeatureFlags.ts`
- `src/components/catalog/componentSchema.ts`
- `src/components/catalog/validateComponent.ts`
- `src/components/catalog/normalizeComponent.ts`
- `src/components/catalog/localComponentStorage.ts`
- `src/editor/editorModeFlags.ts`
- `src/editor/editorModeVisibility.ts`
- `src/translations/de.json`, `src/translations/en.json`, `src/translations/zh.json`

Verifikation initial: `npx.cmd tsc --noEmit` laeuft erfolgreich durch. `npx tsc --noEmit` direkt ist unter PowerShell wegen Execution Policy blockiert, `npx.cmd` funktioniert.

Nachpruefung 2026-06-20:

- [x] Befund 1 behoben.
- [x] Befund 2 behoben.
- [x] Befund 3 behoben.
- [x] Befund 4 behoben.
- [x] Befund 5 behoben: Komponenteneditor-Controls verwenden ein explizites Undo-Scope-Opt-in; Textfelder behalten natives Text-Undo.
- [x] Befund 6 behoben.
- [x] Befund 8 behoben.
- [x] Befund 9 behoben.
- [x] Befund 10 behoben.

Verifikation Nachpruefung: `npx.cmd tsc --noEmit` laeuft erfolgreich durch.

## Befunde

### 1. [x] Kritisch: Lokalisierte Texte koennen in DE/ZH den Pflichtwert `default` verlieren

Status Nachpruefung 2026-06-20: behoben. `updateLocale` verwendet nun eine Fallback-Reihenfolge ueber `default`, `en`, `de`, `zh` und den aktuellen Text.

Ort: `src/editor/EditorApp.tsx`, `LocalizedTextEditor`, insbesondere `updateLocale` um Zeile 399.

`updateLocale` setzt immer:

```ts
next.default = next.en || '';
```

Wenn die UI-Sprache Deutsch oder Chinesisch ist und der Nutzer z. B. Komponentenname oder Kurzbeschreibung bearbeitet, wird `de` bzw. `zh` gesetzt, aber `default` kann auf leer fallen. Die Validierung in `validateComponentPackage` prueft bei lokalisierten Texten nur `default`. Ergebnis: Ein sichtbar ausgefuellter Name kann als fehlend validiert werden.

Auswirkung:

- Nutzer in deutscher/chinesischer UI koennen scheinbar korrekte Namen/Beschreibungen eingeben, bekommen aber Validierungsfehler.
- Lokales Speichern kann dadurch fehlschlagen.
- Der Fehler betrifft zentrale Pflichtfelder wie `display.name`, `display.descriptionShort` und lokalisierte Beschreibungen.

Empfehlung:

- `default` nicht blind aus `en` ableiten.
- Sinnvolle Reihenfolge: `default = next.default || next.en || next.de || next.zh || text || ''`.
- Alternativ `default` explizit als Fallback-Feld behandeln und nicht automatisch loeschen.

### 2. [x] Kritisch: Neu gespeicherte lokale Komponente wird im Editor-State nicht auf ihre `packageId` aktualisiert

Status Nachpruefung 2026-06-20: behoben. Nach `saveLocalPackage(componentPackage)` wird das gespeicherte Paket via `loadLocalPackage(id)` geladen, in den Editor-State uebernommen und die URL auf `editLocalTemplate` mit `localPackageId` gesetzt.

Orte:

- `src/editor/EditorApp.tsx`, lokales Speichern um Zeile 3581
- `src/components/catalog/localComponentStorage.ts`, `saveLocalPackage` um Zeile 61

`saveLocalPackage(componentPackage)` erzeugt bei neuen Paketen eine `packageId` und speichert ein `packageToStore` mit `source: {type: 'local', packageId: id}`. Der Editor uebernimmt dieses gespeicherte Paket aber nicht zurueck in `componentPackage`.

Auswirkung:

- Nach dem ersten Speichern einer neuen lokalen Komponente bleibt der Editor-State typischerweise bei `source: {type: 'local'}` ohne `packageId`.
- Beim zweiten Speichern prueft der Editor lokale ID-Konflikte. Da `currentPkgId` fehlt, wird die gerade eben gespeicherte Komponente als fremde lokale Komponente mit gleicher `component.id` erkannt.
- Ergebnis: Der Nutzer kann eine neu gespeicherte lokale Komponente nicht direkt weiterbearbeiten und erneut speichern, sondern muss sie erst aus der lokalen Komponentenliste neu laden.

Empfehlung:

- `saveLocalPackage` sollte optional das gespeicherte `ComponentPackage` zurueckgeben oder der Editor sollte nach erfolgreichem Save `loadLocalPackage(id)` laden.
- Danach URL auf `mode=editLocalTemplate&localPackageId=...` aktualisieren.
- `manualSaveFingerprint` und `autosaveFingerprint` auf den gespeicherten Zustand setzen.

### 3. [x] Hoch: Manuelles Speichern/Exportieren kann durch laufenden Autosave-Timer wieder einen Autosave erzeugen

Status Nachpruefung 2026-06-20: behoben. Draft-Save, Local-Save und Export synchronisieren den Autosave-Fingerprint auf den gespeicherten/exportierten Zustand; dadurch wird der laufende Autosave-Effect durch den State-Wechsel invalidiert.

Orte:

- `src/editor/EditorApp.tsx`, `downloadPackage` um Zeile 509
- `saveDraft` um Zeile 3145
- lokales Speichern um Zeile 3581
- Autosave-Effect um Zeile 3324

Der Autosave-Effect schreibt 1500 ms nach einer Aenderung, wenn `buildComponentFingerprint(componentPackage) !== autosaveFingerprint`. Manuelle Save-Pfade rufen `clearComponentAutosave()` auf, setzen aber nicht durchgaengig `autosaveFingerprint` auf den aktuellen Fingerprint und brechen einen bereits geplanten Timer nicht explizit ab.

Auswirkung:

- Nutzer klickt kurz nach einer Aenderung auf "Speichern" oder "Export".
- Der Autosave wird geloescht.
- Ein vorher geplanter Timer kann danach trotzdem wieder einen Autosave schreiben.
- Beim naechsten Oeffnen kann ein Wiederherstellungsdialog erscheinen, obwohl der Nutzer gerade gespeichert/exportiert hat.

Empfehlung:

- Nach jedem erfolgreichen manuellen Save/Export: `setAutosaveFingerprint(buildComponentFingerprint(componentPackage))`.
- Geplante Autosave-Timer sollten durch den State-Wechsel sauber invalidiert werden.
- Bei Export ist fachlich zu entscheiden, ob Export als manuelles Speichern zaehlt. Der Code loescht aktuell Autosave, also sollte er konsistent auch den Fingerprint aktualisieren.

### 4. [x] Hoch: Autosave-Event-Listener fuer `visibilitychange` wird nicht entfernt

Status Nachpruefung 2026-06-20: behoben. Der `visibilitychange`-Handler ist nun benannt und wird im Cleanup zusammen mit `pagehide` entfernt.

Ort: `src/editor/EditorApp.tsx`, um Zeilen 3346-3350.

Der Code registriert:

```ts
window.addEventListener('visibilitychange', () => { ... });
```

Im Cleanup wird nur `pagehide` entfernt. Die anonyme `visibilitychange`-Funktion kann nicht entfernt werden.

Auswirkung:

- Bei Remounts des Editors koennen Listener akkumulieren.
- Mehrfaches Schreiben von Autosave ist moeglich.
- Im aktuellen App-Lebenszyklus ist das vermutlich selten, aber technisch unsauber und leicht korrigierbar.

Empfehlung:

- Handler in eine benannte Konstante legen und im Cleanup sowohl `pagehide` als auch `visibilitychange` entfernen.

### 5. [x] Mittel: Undo/Redo ist vorhanden, aber Eingabefokus blockiert globale Shortcuts

Status Nachpruefung 2026-06-20: behoben.

Aktueller Stand in `src/utils/undoRedo.tsx`:

- `shouldIgnoreShortcut` prueft zuerst `target.closest('[data-editor-undo-scope="component"]')`.
- Bei einem Treffer wird der Shortcut nicht ignoriert, damit der Editor-Undo/Redo-Controller greifen kann.
- Ohne Opt-in bleiben `TEXTAREA`, `INPUT`, `SELECT` und `contentEditable` beim Standardverhalten. Dadurch behalten normale Textfelder ihr natives Text-Undo.
- `src/editor/editorUndoScope.tsx` kapselt das Opt-in in `EditorSelect`, `EditorInputNumber`, `EditorCheckbox`, `EditorSegmented` und `EditorColorPicker`.
- `src/editor/EditorApp.tsx` verwendet diese Wrapper fuer die nicht-textuellen AntD-Controls. Rohverwendungen von `Select`, `InputNumber`, `Checkbox`, `Segmented` oder `ColorPicker` sind im Komponenteneditor nicht mehr vorhanden.

Verifikation:

- Suche nach Rohverwendungen in `src/editor/EditorApp.tsx` ohne Treffer fuer die betroffenen AntD-Controls.
- `npx.cmd tsc --noEmit` laeuft erfolgreich durch.

Orte:

- `src/utils/undoRedo.tsx`, `shouldIgnoreShortcut` um Zeile 55
- `src/editor/EditorApp.tsx`, Undo/Redo-Integration um Zeile 2983

Der Editor nutzt den gemeinsamen Undo/Redo-Controller. Snapshots enthalten das ganze `componentPackage`, was fuer referenzielle Aenderungen gut ist. Buttons sind vorhanden.

Bewertung:

- Kein Datenmodellfehler.
- Die urspruengliche Einschraenkung ist durch das explizite Opt-in fuer nicht-textuelle Komponenteneditor-Controls adressiert.
- Normale Textfelder und JSON-Textareas bleiben bewusst beim Browser-/Control-internen Text-Undo.

### 6. [x] Mittel: Erste Aenderung nach Laden kann wegen Snapshot-Throttle nicht undo-faehig sein

Status Nachpruefung 2026-06-20: behoben. `replacePackage` setzt `lastSnapshotTimeRef.current = 0`, damit die erste Aenderung nach Paketwechsel wieder einen Snapshot nehmen kann.

Ort: `src/editor/EditorApp.tsx`, `updateComponent` um Zeile 3133.

`updateComponent` nimmt nur dann einen Snapshot, wenn seit `lastSnapshotTimeRef.current` mehr als 500 ms vergangen sind. `replacePackage` leert zwar die History, setzt aber `lastSnapshotTimeRef` nicht zurueck.

Auswirkung:

- Wenn direkt nach "Neu", Import oder Oeffnen einer Komponente innerhalb von 500 ms editiert wird, kann die erste Aenderung ohne Snapshot passieren.
- Danach ist Undo fuer genau diese erste Aenderung ggf. nicht moeglich.

Empfehlung:

- In `replacePackage` `lastSnapshotTimeRef.current = 0` setzen.

### 7. Mittel: Strukturierter Editor deckt nicht alle aktuellen Datenstrukturen ab

Orte:

- Schema: `src/components/catalog/componentSchema.ts`
- Editor: `src/editor/EditorApp.tsx`

Der strukturierte Editor deckt viel ab, aber nicht alles. JSON-Modus dient als Fallback.

Nicht oder nur eingeschraenkt strukturiert editierbar:

- `display.buyLinks` : SOLLEN AUCH NICHT EDITIERBAR SEIN
- `geometry.nodeOrigin` : SOLLEN AUCH NICHT EDITIERBAR SEIN
- `component.editor` : SOLLEN AUCH NICHT EDITIERBAR SEIN
- `componentPackage.translations` : SOLLEN AUCH NICHT EDITIERBAR SEIN
- `componentPackage.store` : SOLLEN AUCH NICHT EDITIERBAR SEIN
- `source`/`schemaVersion` nur indirekt
- Asset-Management ausser Hauptbild-Upload
- `select`-Optionen mit `assetId`/eingebetteten Bildern
- Anlegen/Verwalten von `runtime.ledSimulationOptions` und `runtime.analogLedSimulationInputs`; vorhandene Werte werden teilweise angezeigt, aber die Definitionsstrukturen selbst sind nicht vollstaendig editierbar.

Bewertung:

- Durch JSON-Modus ist es nicht blockierend.
- Fuer "Vollstaendigkeit" des strukturierten Editors ist es eine Luecke.
- Besonders `buyLinks`, `nodeOrigin` und Runtime-Simulationsoptionen sind reale Schemafelder, die im Katalog relevant sein koennen.

Empfehlung:

- Pro Feld entscheiden: bewusst JSON-only dokumentieren oder strukturierte Controls ergaenzen.
- In der UI sichtbar machen, dass JSON-Modus fuer vollstaendige Paketbearbeitung erforderlich sein kann.

Status Umsetzung 2026-06-20: Umgesetzt.

Umgesetzt:

- **Asset-Management**: Asset-Liste im Geometry-Tab mit Thumbnails, Upload, Delete. Assets werden per ID referenziert. Hauptbild-Referenz wird beim Loeschen automatisch zurueckgesetzt.
- **Select-Optionen mit Bildern**: Bild-Spalte in `SelectOptionTable` unterstuetzt jetzt sowohl URL- als auch Asset-Modus. Umschalt-Button zwischen den Modi. Asset-Picker zeigt verfuegbare Assets mit Thumbnails.
- **Runtime-Simulationsschemas**: Erweiterbare Schema-Editoren fuer `ledSimulationOptions` und `analogLedSimulationInputs` im Simulation-Tab. LED-Optionen: Options-Array und Recommended-Wert editierbar. Analog-Inputs: Key-Namen, Kind, bereichsspezifische Felder (Range, Min/Max, Options) editierbar. Hinzufuegen/Loeschen von Eintraegen moeglich.

Nicht umgesetzt (bewusst JSON-only):

- `display.buyLinks`, `geometry.nodeOrigin`, `component.editor`, `componentPackage.translations`, `componentPackage.store`
- `source`/`schemaVersion` (indirekt)

### 8. Mittel: Auswahl/Referenzmigration ist gut, aber nicht vollstaendig symmetrisch fuer geloeschte Felder

Status Umsetzung 2026-06-20: behoben.

Umgesetzt:

- `cleanupDeletedFieldRefs` in `src/editor/EditorApp.tsx` ergaenzt.
- Beim Loeschen eines Felds werden `hideConditions`, Fuse-`nominalCurrentField` und Simulation-Parameterrefs auf dieses Feld bereinigt.
- Die Bereinigung wird im Parent-`onChange` des `FieldsEditor` angewendet, weil dort das gesamte `ComponentDefinition` verfuegbar ist.

Orte:

- Handle-Referenzen: `migrateHandleId`, `cleanupDeletedHandleRefs`
- Field-Referenzen: `migrateFieldId`
- Field-Loeschen im `FieldsEditor`

Positiv:

- Handle-Umbenennung migriert viele Referenzen: Voltage dependency, `relatedToHandle`, `controllableBy`, interne Verbindungen, Simulation-Terminals und Ports.
- Handle-Loeschen entfernt viele betroffene Referenzen.
- Field-Umbenennung migriert HideConditions, Fuse-Feldreferenzen und Simulation-Parameterrefs.

Luecke:

- Beim Loeschen eines Feldes wird nicht analog zu Handles eine Bereinigung aller Field-Referenzen erkennbar.
- Validierung meldet danach Fehler, aber der Editor hilft nicht aktiv beim Aufraeumen.

Auswirkung:

- Nach Feldloeschung koennen `hideConditions`, Fuse-Nennstrom-Feldreferenzen oder Simulation-Parameter auf nicht mehr vorhandene Felder zeigen.
- Kein stiller Datenfehler, weil Validierung greift, aber UX und Reparaturpfad sind rau.

Empfehlung:

- `cleanupDeletedFieldRefs` analog zu `cleanupDeletedHandleRefs` einfuehren.

### 9. Niedrig bis Mittel: Sichtbare Encoding-Artefakte in Editor-UI

Status Umsetzung 2026-06-20: behoben.

Umgesetzt:

- Simulation-Port-Terminals verwenden nun ASCII-Label `USB terminal ...` statt Symbol.
- Wertebereiche in Analog-LED-Runtime-Optionen verwenden `min-max` statt Unicode-Dash.
- Suche nach `🔌`, `–`, `â`, `ð`, `Ã`, `�` in `src/editor/EditorApp.tsx` ohne Treffer.

Ort: `src/editor/EditorApp.tsx`, SimulationEditor bei Port-Terminal-Labels und Wertebereichen.

Gefunden wurden sichtbare Artefakte wie:

- `ðŸ”Œ` statt Stecker-Symbol/sauberem Label
- `â€“` statt Gedankenstrich/Minusbereich

Auswirkung:

- UI wirkt an einzelnen Stellen kaputt.
- Kein Logikfehler.

Empfehlung:

- Echte UTF-8-Zeichen korrekt speichern oder ASCII verwenden, z. B. `USB terminal` und `min-max`.
- Da das Projekt bei `src/translations` explizit UTF-8-Sorgfalt verlangt, sollten solche Artefakte bereinigt werden.

### 10. Niedrig: Validierung ist solide, aber Fehlermeldungen sind technisch

Status Umsetzung 2026-06-20: behoben fuer die aktuelle UI-Tabelle.

Umgesetzt:

- Validierungstabellen-Spalten und Severity-Tags sind i18n-faehig.
- Bekannte Validierungsmeldungen werden im Komponenteneditor ueber eine Uebersetzungsschicht lokalisiert.
- Neue Keys unter `componentEditor.validation` in `en`, `de`, `zh` ergaenzt.
- Die Validierungslogik und das Issue-Datenformat bleiben unveraendert.

Ort: `src/components/catalog/validateComponent.ts` und Validierungstabelle im Editor.

Positiv:

- Es gibt Validierung fuer Schema-Version, Pflichtfelder, Bildreferenzen, eindeutige IDs, Handles, Field-Optionen, interne Verbindungen, Simulation-Ports/-Elemente und Asset-Groesse.
- Live-Preview wird nur bei validem Paket normalisiert, wodurch kaputte Zwischenzustaende die Preview nicht sprengen.

Einschraenkung:

- Fehlermeldungen sind englisch und schemaorientiert.
- Tabelle ist hilfreich fuer Entwickler, aber fuer normale Nutzer schwer.

Empfehlung:

- Fehlermeldungen i18n-faehig machen.
- [NOCH NICHT UMSETZEN] Spaeter Pfade klickbar machen oder Fehler den Tabs/Controls zuordnen.

## Stimmigkeit mit Datenmodell

### Positiv

- `ComponentPackage` ist die zentrale Editor-State-Einheit.
- Preview nutzt denselben Normalisierungspfad wie der Katalog: `normalizeComponentPackage` und `createReactFlowTemplate`.
- Lokale Komponenten werden vor Speicherung validiert.
- Eingebettete Hauptbilder werden als `assets` mit `dataUrl` modelliert und ueber `geometry.image.assetId` referenziert.
- Handle-Farben nutzen die kanonischen Presets aus `src/utils/wireColors.tsx`, passend zur Projektregel.

### Risiken

- Strukturierter Editor und Schema entwickeln sich auseinander, wenn JSON-only-Felder nicht bewusst markiert werden.
- `LocalizedText`-Handling ist aktuell nicht robust genug fuer mehrsprachige Eingabe.
- Save-State (`source.packageId`) und Storage-State koennen auseinanderlaufen.

## Autosave-Bewertung

Positiv:

- Eigenes Storage-Modul `componentAutosaveStorage`.
- Eigenes localStorage-Key: `wled-wiring.component-editor.autosave`.
- Feature-Flag `ENABLE_COMPONENT_EDITOR_AUTOSAVE` ist vorhanden und aktiv.
- Snapshot enthaelt `savedAt`, optional `lastManualSaveAt` und `componentPackage`.
- Autosave wird bei ungueltigem Storage-Inhalt geloescht.
- Restore-Modal zeigt Komponente und Zeit.

Probleme:

- Manuelle Save-Pfade loeschen Autosave, synchronisieren aber den Autosave-Fingerprint nicht konsistent.
- Ein laufender Autosave-Timer kann nach manuellem Speichern wieder schreiben.
- `lastManualSaveAt` wird definiert, aber im Editor nicht wirklich genutzt; `markComponentAutosaveManuallySaved` wird nicht importiert/genutzt.
- `visibilitychange`-Listener wird nicht sauber entfernt.
- Es gibt nur einen globalen Slot; das ist bewusst einfach, kann aber mehrere Tabs verwirren.

## Undo/Redo-Bewertung

Positiv:

- Wiederverwendeter Controller.
- Snapshot des ganzen `componentPackage` ist fuer komplexe Referenzmigration robust.
- Redo-Stack wird bei neuen Snapshots geloescht.
- `replacePackage` leert History, was fuer neue Sitzung/importiertes Paket sinnvoll ist.
- JSON-Apply, Bild-Upload und Bild-Entfernen nehmen eigene Snapshots.

Probleme:

- Tastatur-Shortcuts greifen in vielen Controls nicht.
- Snapshot-Throttle kann direkt nach Paketwechsel eine erste Aenderung auslassen.
- Gruppierung nach 500 ms ist praktikabel, aber fuer Klick-Aktionen wie Add/Delete manchmal weniger vorhersehbar.

## Nutzbarkeit

Stark:

- Klare Tabs nach Bereich.
- Editor-Modi `simple`, `advanced`, `full`, `json` reduzieren Komplexitaet.
- Live-Preview mit Handle-Auswahl im Handles-Tab.
- Validierungsstatus direkt im Header.
- Import/Export, Core-kopieren, lokale Komponente oeffnen, Drafts und Autosave sind erreichbar.

Schwaecher:

- Viele Controls sind technisch benannt.
- Einige Strukturfelder sind nur ueber JSON erreichbar, ohne klaren Hinweis.
- Fehlerpfade sind nicht interaktiv mit Controls verbunden.
- Nach erfolgreichem neuen Local-Save bleibt der Editor nicht erkennbar im "bearbeite gespeicherte lokale Komponente"-Modus.
- Drafts und lokale Komponenten wirken konzeptionell aehnlich, speichern aber in unterschiedliche Speicherpfade.

## Empfehlungen nach Prioritaet

1. [x] `LocalizedTextEditor` korrigieren, damit `default` in allen UI-Sprachen erhalten bleibt.
2. [x] Nach `saveLocalPackage` den gespeicherten Package-State inklusive `source.packageId` in den Editor uebernehmen.
3. [x] Autosave-Fingerprint nach manuellem Speichern/Export synchronisieren und laufende Timer indirekt invalidieren.
4. [x] `visibilitychange`-Listener sauber entfernen.
5. [x] `lastSnapshotTimeRef` bei `replacePackage` zuruecksetzen.
6. [x] `cleanupDeletedFieldRefs` ergaenzen.
7. JSON-only-Felder entweder dokumentieren oder strukturierte Controls ergaenzen.
8. [x] Encoding-Artefakte in `EditorApp.tsx` bereinigen.
9. [x] Undo/Redo-Shortcuts fuer den Komponenteneditor differenzierter behandeln.
10. [x] Validierungsfehler lokalisieren.

## Umgesetzte Codeaenderungen

Dieser Bericht wurde urspruenglich ohne Codeaenderungen angelegt. Spaetere Nachbearbeitungen haben die dokumentierten Befunde umgesetzt und den Bericht entsprechend aktualisiert.
