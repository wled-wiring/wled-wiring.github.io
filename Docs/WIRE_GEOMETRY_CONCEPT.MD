# Geometrie der Leitungen

Stand: 2026-12-12 (Stufe WR6, Review-Befunde I-10, I-02)

## Grundsatz

Wo eine Leitung verläuft, wird aus dem Diagramm berechnet und nie beim Zeichnen gespeichert. Die Endpunkte ergeben sich aus den Komponentendaten der beiden verbundenen Knoten (`getRenderedWireEndpoint`: Pin-Position, Drehung, Rahmen), die Eckpunkte aus `edge.data.edgePoints`. `EditableWire` liest das Ergebnis nur und schreibt nichts in `edge.data`. Erzwungene Neuzeichnungen (`triggerState`, `setEdges(getEdges())`) gibt es nicht mehr: Eine Leitung wird neu gezeichnet, wenn sich ihre Geometrie, ihre Daten oder ihre Kreuzungen ändern.

## Bausteine

| Datei | Aufgabe |
|---|---|
| `src/wires/wireGeometry.ts` | `getWireGeometry`: Endpunkte, gezeichnete Eckpunkte, Segmente, Begrenzungsrechteck einer Leitung. `computeWireGeometry` für alle Leitungen. `withComputedWireEndpoints` setzt `startXY`/`endXY` berechnet, `withoutCollinearCornerPoints` entfernt Eckpunkte auf einer Geraden. |
| `src/wires/wireJumps.ts` | Brücken an Kreuzungen. Jedes Leitungspaar wird einmal geprüft (nur bei überlappenden Rechtecken). Die Brücke zeichnet die obere Leitung (größerer `zIndex`, bei Gleichstand späterer Listenplatz), weiß hinterlegt bei gleicher Farbe. |
| `src/wires/useWireLayout.ts` | `useWireGeometry(id)`, `useWireDrawing(id)`: Die Berechnung läuft einmal je Änderung von Knoten oder Kanten (React-Flow-13-Stores `nodesStore`, `edgesStore`) und gilt für alle Leitungen; jede Leitung liest per `useSyncExternalStore` nur ihren Eintrag. |

## Zwischenspeicher

- Geometrie je Kantenobjekt, gültig solange Quell- und Zielknoten dieselben Objekte sind (React Flow ersetzt geänderte Objekte). Kein Speicher wächst: `WeakMap` je Kante.
- Kreuzungen je Leitungspaar und Zeichnung je Leitung bleiben, solange Geometrie- und Datenobjekte beider Leitungen gleich sind. Eine unveränderte Leitung behält ihr Zeichnungsobjekt und wird von React nicht neu gerendert.
- Ein einziger Speicherplatz für das Gesamtergebnis: Die App hat eine Zeichenfläche mit Leitungen (der Komponenten-Editor zeigt keine Leitungen).
- Knoten und Kanten werden nur über `diagram/diagramActions.ts` geschrieben (`DIAGRAM_STATE_CONCEPT.MD`). Die Aktionen nehmen die Arrays aus dem Store, nicht `reactFlow.getNodes()`/`getEdges()`: Diese liefern Kopien aller Elemente, und das Setzen von Kopien zeichnet alles neu.

## Eckpunkte auf einer Geraden

Bei einer nicht ausgewählten Leitung lässt die Zeichnung Eckpunkte weg, die zwischen ihren Nachbarn auf einer Geraden liegen. Ein Effekt in `App.tsx` entfernt sie danach auch aus den Daten (als Zustandsänderung, nur auf dem Stand, zu dem der Effekt gehört). Ausgewählte Leitungen behalten alle Punkte, weil die Griffe über den Index der Punkte arbeiten. Früher geschah das beim Rendern und verglich mit dem zuletzt gespeicherten Endpunkt statt mit dem Pin (siehe TODO 93).

Der Fangpunkt beim Verbinden mit einer Leitung (`getNearestEdgePoint`, auf einem Abschnitt oder an einem Eckpunkt) liegt auf ganzen Pixeln wie die Pins. Die beim Ziehen berechnete Route und der neue Lötpunkt nutzen so denselben Punkt, und die neue Leitung behält keinen Eckpunkt auf einer Geraden (TODO 93). Liegt die bestehende Leitung auf einer halben Koordinate (z. B. y = 452,5), wird auch die Querkoordinate gerundet; die beiden Hälften behalten dann einen Versatz von 0,5 px (offener Punkt, TODO 94 der Projektliste).

## `startXY` und `endXY`

- Export und Autosave schreiben sie berechnet (nur `{x, y}`, damit der bisherige Live-Stand die Dateien lesen kann). In den Zustand gelangen sie außerdem über Routing-Ergebnisse, das Teilen einer Leitung beim Verbinden (`diagram/wireSplit.ts`) und die Rückgaben der Hilfsfunktionen unten. Im Zustand können sie veraltet sein; gelesen wird nur über die Geometrie.
- Hilfsfunktionen, die einen Leitungszug aus `startXY`/`endXY` bilden (Lötpunkte zusammenführen, Segment mit Lötpunkt ziehen, orthogonales Nachführen beim Ziehen, Drehen, Neu-Verlegen, Pfadfinder, Fangen an Leitungen), bekommen die Kanten über `withComputedWireEndpoints`. Beim Drehen gelten die Knoten vor der Drehung.
- Rückfall, wenn ein Pin unbekannt ist: gespeicherter Wert, sonst Knotenposition.
- Der Diagramm-Fingerprint und der Vergleich „geändert?“ (`diagram/savedDiagram.ts`) ignorieren `startXY`/`endXY`.
- Ein Quelltext-Wächter (`tests/unit/wr6.test.ts`) begrenzt die Dateien, die `startXY`/`endXY` lesen.

## Messung

`npm run perf` misst unter anderem vier Kopien von Beispiel 1 (`example1x4.json`, erzeugt in `tests/e2e/helpers.ts`). Ziehen eines Bauteils je Mausschritt vor und nach WR6: Beispiel 1 26,9 → 8,3 ms, vierfach 106,6 → 14,3 ms (Rechner des Inhabers, Werte schwanken).
