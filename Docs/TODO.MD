# TODO: Komponenteneditor und lokale Komponenten

Stand: 2026-06-14

## API Sicherheit

- [x] `api/gate_post2.php`: Rate-Limit-Dateien mit exklusivem Locking lesen und schreiben.
- [x] `api/gate_post2.php`: `CONTENT_LENGTH` vor dem Lesen des Request-Bodys begrenzen.
- [x] `api/gate_post2.php`: Fehlerunterdrueckung mit `@` durch explizite Pruefungen und Server-Logging ersetzen.
- [x] `api/gate_post2.php`: Grobe Payload-Validierung fuer Diagramm- und Komponenten-Shares ergaenzen.
- [x] `api/gate_post2.php`: CORS-Preflight fuer erlaubte GitHub-Pages-Origin und lokale Test-Origin beantworten.

## Produktentscheidungen

- Der Editor bearbeitet bei lokalen Komponenten immer die lokale Vorlage, nie nur eine einzelne platzierte Node.
- Bereits platzierte Instanzen werden nach Aenderung einer lokalen Vorlage nicht automatisch aktualisiert. Der Nutzer muss das Update bestaetigen.
- Lokale Komponenten mit Validierungsfehlern duerfen als Entwurf existieren, erscheinen aber nicht in der Sidebar.
- Lokale Komponenten erscheinen ausschliesslich im Bereich `Lokale Komponenten`, nicht in der normalen Komponentenliste.

## Prioritaet hoch

- [x] Node-Toolbar-Edit fuer lokale Komponenten korrigieren: ueber `componentRef.packageId` genau die lokale Vorlage oeffnen, nicht einen leeren Editor.
- [x] Editor-Aufrufe vereinheitlichen: `new`, `editLocalTemplate`, `copyCoreAsLocal`; keinen Modus `editPlacedNodeOnly` anbieten.
- [x] Nach `Als lokale Komponente speichern` lokale Komponentenliste in der Hauptanwendung aktualisieren, damit neu gezogene Komponenten sofort die aktuelle Vorlage verwenden.
- [x] Update-Hinweis fuer bereits platzierte Instanzen nach Vorlagenaenderung aktiv anzeigen und erst nach Nutzerbestaetigung anwenden.
- [x] Template-Update-Logik auf aktuelle Registry-/Local-Storage-Daten umstellen; nicht auf einen einmalig erzeugten `ComponentList`-Snapshot verlassen.
- [x] Lokale Komponenten aus der normalen Komponentenliste entfernen bzw. dort bewusst nicht anzeigen; sie gehoeren nur in `LocalComponentPage`.

## Prioritaet mittel

- [x] `Lokal speichern` in `Lokal als Entwurf speichern` umbenennen und in `de/en/zh` konsistent uebersetzen.
- [x] Drafts im Editor loeschbar machen.
- [x] Handle-ID-Aenderungen referenziell migrieren: `VoutDependency`, `relatedToHandle`, `controllableBy`, `internalConnections`, Simulation-Terminals.
- [x] Handle-Loeschen referenziell behandeln: abhaengige Referenzen entfernen oder als klare Validierungsfehler anzeigen.
- [x] Field-ID-Aenderungen referenziell migrieren: `hideConditions`, Simulation-Parameter `{field: ...}` und `{select: ...}`.
- [x] Fokusverlust beim Editieren der Anschluss-ID beheben; Card-Key darf nicht von `activeHandle.id` abhaengen.

## Prioritaet niedrig

- [x] Mehrsprachige Eingabe fuer Komponentenname, Kurzbeschreibung, Beschreibung, Handle-Namen, Feldnamen und Select-Optionen anbieten.
- [x] Runtime-/Expertenoptionen im UI-Mode besser abdecken oder mit Hilfetexten versehen.
- [x] Farbmodell fuer Handle-Randfarbe und Wire-Farbe klaeren: beliebige Farben auf Wire-Presets begrenzen.
- [ ] Regression pruefen: neue lokale Komponente, lokale Vorlage bearbeiten, neue Instanz ziehen, platzierte Instanz bestaetigt aktualisieren, Draft invalid speichern, Draft loeschen, Export/Import, Checks, Simulation.

## Simulation analoger LED-Streifen

Konzept: `Docs/ANALOG_LED_SIMULATION_CONCEPT.MD`

- [ ] Typen fuer `analogLed` in `simulationTypes.ts` definieren (`AnalogLedSimulationElementUse`, `AnalogLedCurrentCurveParameters`)
- [ ] `ComponentSimulationElementType` um `"analogLed"` erweitern
- [ ] `SimulationParameterRef` um `{ analogLedSimulationOptions: string }` erweitern (nur fuer Current Curves)
- [ ] `analogLedSimulationOptions.ts` erstellen (Current-Curve-Optionen, Widerstands-Bereiche, Resolver)
- [ ] `buildSimulationModel.ts` um analoge LED-Segmentierung erweitern
- [ ] `runSimulation.ts` um nichtlineare analoge LED-Stromberechnung (Newton-Raphson) erweitern
- [ ] Simdata fuer `AN_RGB_24V_120LPM` erstellen
- [ ] Simdata fuer `AN_RGB_CCT_48V_90LPM` erstellen
- [ ] Simdata fuer `AN_WHITE_24V_240LPM` erstellen
- [ ] PWM-Duty-Cycle-Skalierung (Brightness -> RMS) implementieren
- [ ] Ergebnisdarstellung fuer analoge LED-Kanaele implementieren
- [ ] Uebersetzungen ergaenzen (`en.json`, `de.json`, `zh.json`)
- [ ] LTspice-Referenzfaelle fuer analoge LED-Streifen erstellen
- [ ] Dokumentation in `SIMUL_CONCEPT.MD` und `SOLVER.MD` aktualisieren
