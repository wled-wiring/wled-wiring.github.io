# Verbesserungsvorschläge (Konzept)

Stand: 2026-12-12

Sammlung offener Vorschläge zum Konzept und zur Umsetzung, die noch nicht freigegeben sind. Umgesetzte Punkte werden hier entfernt und in das passende Konzeptdokument übernommen. Grundlage der ersten Einträge ist das Review vom 2026-12-11 (Befund-IDs I-xx Implementierung, R-xx Regeln, S-xx Simulation).

## Bereits umgesetzt (zur Einordnung)

- Tests, CI und Fixtures, Tempo beim Ziehen, kleine Fehler, Katalogtest, Umstieg auf React Flow 13 (Stufen WR0–WR4, 2026-12-11).
- Anzeigezustand getrennt (I-11, zweiter Teil von I-04; Stufe WR5, 2026-12-12), siehe `UI_STATE_CONCEPT.MD`.

## Architektur

- **Geometrie-Schicht für Leitungen (I-10, I-02):** Endpunkte, Eckpunkte und Kreuzungen einmal zentral berechnen und je Leitung zwischenspeichern. `EditableWire` schreibt beim Rendern nichts mehr; erzwungene Neuzeichnungen entfallen. Ziel: Ziehen unabhängig von der Leitungszahl.
- **Diagramm-Aktionen und unveränderliche Daten (I-12, I-13, I-07):** ein Diagramm-Store mit Aktionen (`moveNodes`, `connectPins`, `updateWire`, `rotateComponent`, `resizeStrip`, `deleteElements` …) statt direkter Mutationen; Undo als Liste von Referenzen; „geändert?“ als Referenzvergleich.
- **Bedienkomponenten (I-16 bis I-20, I-08):** Leitungseditor nur für die ausgewählte Leitung mit Pointer-Capture; Leitungs-Werkzeugleiste auf `EdgeToolbar`; `GeneralComponent` und `EditableWire.tsx` in Darstellung und Bedienteil aufteilen.
- **Nach Bedarf (I-06, I-19, I-21, I-09):** Raster des Pfadfinders einmal je Verbindungsvorgang, eine gemeinsame Drehfunktion für Komponenten, kleineres Bundle (Katalog nachladen, Prüfung und Simulation per `import()`).

## Regeln

- **Mehrere unabhängige Schaltungen (R-02, S-05):** Massenetz-Regel und Simulation je zusammenhängender Schaltung (vom Inhaber grundsätzlich entschieden: erlauben).
- **Masse hinter Lötpunkten:** Die Quellen-Leitungsregel prüft bei Masse nur die Leitung direkt am Netzteil-Pin (siehe `LEITUNGSQUERSCHNITT_ABSICHERUNG_KONZEPT.MD`). Ein Lötpunkt mit dünnem Abzweig dahinter schaltet die Warnung ab, obwohl der Abzweig ungeschützt bleibt. Erweiterung zusammen mit den übrigen Regeländerungen, mit Regressionsfällen.
- **Merkmale statt fester IDs (R-01):** `traits` (`passiveJoin`, `twoTerminalPassive`, `ignoredInDc`) und Pin-Bereich `area` statt Namensmustern; optional `rules.ts` nach Themen aufteilen (R-05).

## Simulation

- **Löser (S-03):** Spalten-Index und Neu-Elimination nur bei Zustandswechsel; Ziel deutlich unter 1 s für etwa 1 000 Elemente.
- **Bauteile ohne Simulationsdaten (S-02):** rechnen und als unvollständig kennzeichnen statt die Simulation zu sperren (vom Inhaber grundsätzlich entschieden).
- **Fehlende Simulationsdaten (S-01):** `AN_RGB_24V_120LPM` und `IRLZ44N`, nur mit belegter Datenquelle (Datenblatt oder Messung).
