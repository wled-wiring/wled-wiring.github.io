# Diagrammzustand und Aktionen

Stand: 2026-12-14 (Stufe WR7, Review-Befunde I-12, I-13, I-07, I-04)

## Grundsatz

Knoten und Leitungen des Diagramms liegen im zustand-Store `src/diagram/diagramStore.ts`. Ein Element wird nie verändert: Eine Änderung ersetzt das betroffene Objekt, alle anderen bleiben dieselben (Ausnahme: Beim Ziehen mit Pfadfinder kopiert der Ausgangsstand des Zugs alle Leitungen). (Die Vorschau des Komponenten-Editors hat eigene Knoten.) Darauf beruhen das gezielte Neuzeichnen (WR6), das Undo ohne Kopien und der Vergleich mit dem gespeicherten Stand. Die Reihenfolge der Listen ist die Stapelreihenfolge in der Datei. Anzeigezustand gehört nicht in den Store (siehe `UI_STATE_CONCEPT.MD`).

## Wer schreibt

| Quelle | Weg |
|---|---|
| Alle Bedienelemente | Aktionen in `src/diagram/diagramActions.ts` |
| React Flow selbst (Ziehen, Auswählen, Messen) | `onNodesChange`/`onEdgesChange` in `App.tsx` → `applyNodesChange`/`applyEdgesChange` |

`setNodes`, `setEdges`, `addEdges`, `updateNodeData`, `deleteElements` der React-Flow-Instanz und ähnliche Wege werden nicht benutzt. `tests/unit/diagramWriteGuard.test.ts` prüft das im Syntaxbaum aller Quellen. Direktänderungen an Objekten (`node.data.x = …`) erkennt der Test nicht; sie sind trotzdem verboten.

Jede Aktion liest den aktuellen Stand aus dem Store und kann deshalb im selben Takt auf eine andere folgen. Undo-Schritte legt der Aufrufer an, bevor er die Aktion ausführt. Ohne eigenen Schritt schreiben: das Entfernen von Eckpunkten auf einer Geraden, die automatische Größe der Info-Felder und der Vermerk „Komponenten-Update überspringen“.

## Reine Funktionen

| Datei | Aufgabe |
|---|---|
| `src/diagram/wireSplit.ts` | Leitung an einem neuen Lötpunkt teilen, Abzweig erzeugen |
| `src/diagram/physLengths.ts` | Streifen an Mittelabgriffen teilen, Abschnitte beim Löschen zusammenlegen |
| `src/diagram/cornerPoints.ts` | Eckpunkte einer Leitung ändern |

## Löschen

`deleteElements` ist eine Aktion für Bauteile und Leitungen samt allem, was davon abhängt (Leitungen gelöschter Bauteile, Info-Felder, überflüssige Lötpunkte, Streifenabschnitte). Die Entf-Taste läuft über `onBeforeDelete` in `App.tsx` in dieselbe Aktion, je Löschvorgang ein Undo-Schritt.

## Undo/Redo

`src/utils/historyStack.ts` hält die Knoten- und Leitungslisten des Stores als Referenzen, ohne Kopie und Signatur (der Komponenten-Editor übergibt weiterhin Kopien). Eingaben in einem Feld und in einem geöffneten Farbwähler ergeben je Bearbeitung einen Schritt ab der ersten Änderung (`recordEdit`/`endEdit`). Bloßer Fokus erzeugt keinen Schritt und erhält Redo.

## „Geändert?“

`src/diagram/savedDiagram.ts` vergleicht den zuletzt gespeicherten oder geladenen Stand mit dem aktuellen: zuerst per Referenz, nur ersetzte Objekte nach Wert. Ein zurückgesetzter Wert gilt deshalb als gespeichert. Auswahl, Messwerte, Stapelreihenfolge und `startXY`/`endXY` zählen nicht.

## Tests

- `tests/unit/diagramStore.test.ts`, `diagramActions.test.ts`, `wr7.test.ts` (eingefrorene Eingaben), `historyStack.test.ts`, `savedDiagram.test.ts`, `diagramWriteGuard.test.ts`
- `tests/e2e/actions.spec.ts`: Aktionen in der Oberfläche gegen Referenzen (`tests/e2e/golden/actions.*.json`), mit vollständigem Undo/Redo und Speicherstatus
