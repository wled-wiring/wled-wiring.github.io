# Anzeigezustand (UI-Store)

Stand: 2026-12-12 (Stufe WR5, Review-Befund I-11)

## Grundsatz

Knoten- und Leitungsdaten (`node.data`, `edge.data`) beschreiben nur das Diagramm. Was nur die Anzeige betrifft, liegt im zustand-Store `src/utils/uiStore.ts`. Er wird nie gespeichert, exportiert, geteilt oder in Undo-Schritte übernommen. Deshalb brauchen der Fingerprint (`diagramFingerprint.ts`) und der Vergleich mit dem gespeicherten Stand (`diagram/savedDiagram.ts`) keine Filterlisten dafür, und eine Markierung schreibt nicht alle Knoten oder Leitungen neu.

## Inhalt

| Feld | Bedeutung | Gesetzt von |
|---|---|---|
| `checkNodeIds`, `checkEdgeIds` | Markierung der Diagramm-Prüfung (gelb) und „ganzes Netz auswählen“ | `DiagramCheckPage`, `EditableWire` |
| `simulationNodeIds`, `simulationHandleIds`, `simulationEdgeIds` | Markierung eines Simulationsbefunds (blau), Pins je Knoten | `SimulationPage` |
| `componentUpdateEdgeIds` | Leitungen, deren Ende sich durch ein Komponenten-Update verschoben hat (pink) | `App.tsx` |
| `infoNodeIdsOfSelectedWire` | Info-Felder der einen ausgewählten Leitung | `App.tsx` (`onSelectionChange`) |
| `wireIdsOfSelectedInfoNode` | Leitung des einen ausgewählten Info-Felds | `App.tsx` (`onSelectionChange`) |
| `connectionStart` | Startpin einer Verbindung über die Knoten-Werkzeugleiste | `GeneralComponent` |
| `activeWirePoint` | Eckpunkt, der gerade gezogen wird | `EditableWire` |

Lötpunkte erhalten keine Knotenmarkierung von Prüfung oder Simulation, wohl aber Pinmarkierungen.

## Lesen

Knoten und Leitungen lesen nur ihren eigenen Wert (`useNodeMarks(id)`, `useWireMarks(id)`, `useActiveWirePointIndex(id)`). Ein Element rendert neu, wenn sich sein Wert ändert, nicht bei jeder Markierung. Setzer behalten das bisherige Mengen-Objekt, wenn sich der Inhalt nicht ändert.

## Lebensdauer

- Laden eines anderen Diagramms (`applyImportedFlow`) setzt alles zurück (`reset`), weil IDs sich wiederholen können.
- Werden zwei Leitungen an einem Lötpunkt zusammengeführt, gehen die Markierungen der entfernten Leitung auf die verbleibende über (`collapseMergeableSolderJoints` liefert `wireMerges`, danach `applyWireMerges`).
- Undo/Redo selbst ändert keine Markierungen. Prüfmarkierungen (auch die Netzmarkierung, dieselbe Menge) entfallen wie bisher, wenn Undo das Prüfergebnis verwirft; Simulationsmarkierungen entfallen mit der Invalidierung der Simulation. Markierungen des Komponenten-Updates bleiben nur für Leitungen, deren Pins gleich bleiben (wie vor WR5). Weil Undo-Schritte keine Markierungen mehr enthalten, holt Undo auch keine alten Markierungen zurück (vor WR5 möglich, z. B. ein Netz, das zum Zeitpunkt des Schritts markiert war).
- Der Startpin der Werkzeugleiste (`connectionStart`) gehört nicht zum Diagramm: Er übersteht Undo, macht das Diagramm nicht „ungespeichert“ und die Prüfung nicht „veraltet“.
- Wird genau ein Bauteil ausgewählt, das kein Info-Feld ist, oder etwas anderes, endet die Leitungsmarkierung des Info-Felds (TODO 91; vorher blieb sie bei einem einzelnen anderen Bauteil stehen).
- Ein gezogener Eckpunkt wird spätestens freigegeben, wenn die Leitung nicht mehr ausgewählt ist.

## Alte Dateien

Frühere Versionen speicherten den Anzeigezustand in den Daten (`checkHighlighted`, `simulationHighlighted`, `simulationHighlightedHandleIds`, `componentUpdateHighlighted`, `correspondingWireSelected`, `correspondingInfoNodeSelected`, `selectedHid`, `edgePoints[].active`). `parseImportedFlowObject` (`diagramModel.ts`) entfernt diese Schlüssel beim Öffnen von Dateien, Autosaves und geteilten Links. Dateien ohne diese Schlüssel lassen sich auch mit dem bisherigen Live-Stand öffnen.

Das frühere Feld „Entsprechende Leitung markieren“ (`correspondingWireSelected`) des Komponenten-Editors ist entfernt (TODO 92): Es hatte keine Wirkung auf die Anzeige. Der Loader entfernt den Schlüssel weiterhin aus alten Diagrammdateien; ältere eigene Komponentenpakete, die ihn noch enthalten, laden weiter. `normalizeComponent.ts` lässt ihn (wie alle früheren Anzeigeschlüssel) beim Erzeugen der Vorlage weg, damit kein Komponenten-Update gemeldet wird.

## Tests

- `tests/unit/wr5.test.ts`: Laden entfernt alle Anzeigeschlüssel (eigene, ausgeschriebene Liste) aus allen Beispiel- und Simulationsdateien und ändert sonst nichts; Store-Verhalten; Zusammenführen an Lötpunkten; Quelltext-Wächter: Nur der Lader und das Katalogfeld dürfen die Schlüssel nennen, Eckpunkte entstehen ohne `active`.
- `tests/e2e/marks.spec.ts`: Markierungen von Info-Feld und Leitung, Netz, Prüfung, Simulation und Komponenten-Update gegen eine Referenz (`tests/e2e/golden/marks.*.json`, aufgenommen mit dem Stand vor WR5). Die Datei von „Save model“ enthält bei markiertem Info-Feld, markierter Leitung, markiertem Netz und Update-Markierung keinen Anzeigeschlüssel. Prüf- und Simulationsmarkierungen enden mit dem Schließen ihres Bereichs, dort sichert der Quelltext-Wächter ab.
- Nicht automatisch getestet (von Hand geprüft): Eckpunkt ziehen samt eingefügtem Mittelpunkt, Verbindung über die Werkzeugleiste.
