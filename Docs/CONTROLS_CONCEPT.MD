# Bedienkomponenten (WR8)

Darstellung und Bedienung sind getrennt: Was nur das ausgewählte Element braucht, wird nur für dieses aufgebaut.

## Leitung (`src/wires/`)

| Datei | Inhalt | Wann vorhanden |
|---|---|---|
| `EditableWire.tsx` | liest Geometrie und Markierungen, merkt sich die angeklickte Stelle | jede Leitung |
| `WirePath.tsx` (`memo`) | Linie, Sprungbögen, Ecken, Klickfläche | jede Leitung |
| `WireEditor.tsx` | Griffe für Segmente, Mittelpunkte und Eckpunkte | einzige ausgewählte Leitung |
| `WireToolbar.tsx` | Werkzeugleiste (`EdgeToolbar`, feste Bildschirmgröße) | einzige ausgewählte Leitung, bis ein Griff benutzt wird |
| `wireToolbarPlacement.ts`, `cornerSnap.ts` | reine Funktionen für Platzierung und Einrasten | – |

Die Werkzeugleiste wird beim Auswählen und beim Zoomen neu platziert. Beim Verschieben der Ansicht wandert sie mit ihrer Leitung.

## Ziehen (`src/utils/pointerDrag.ts`)

- Ein Zug zur selben Zeit. Die Listener (`pointermove`, `pointerup`, `pointercancel`, `blur`) liegen nur während des Zugs am Fenster; der Griff erhält zusätzlich Pointer-Capture.
- Jede Bewegung schreibt die gezogene Leitung in den Diagramm-Speicher (nur dieses Objekt wird ersetzt). So zeigen Linie, Sprungbögen und Lötpunkte sofort den neuen Stand.
- Rückgängig: ein Schritt je Griff (Eckpunkt und Mittelpunkt beim Drücken, Segment ab 4 px Bewegung).

## Bauteil (`src/components/`)

| Datei | Inhalt | Wann vorhanden |
|---|---|---|
| `GeneralComponent.tsx` | entscheidet, ob das Bauteil bearbeitet wird | jedes Bauteil |
| `general/ComponentBody.tsx` (`memo`) | Bilder, Pins, Texte, Felder | jedes Bauteil; Verschieben zeichnet es nicht neu |
| `general/ComponentToolbar.tsx` | Werkzeugleiste mit allen Fenstern | einziges ausgewähltes, nicht gezogenes Bauteil |
| `general/ResizeHandle.tsx` | Ziehgriff für die Streifenlänge | wie oben, nur bei Streifen |

Meldungen laufen über eine gemeinsame Instanz je Seite (`general/componentMessage.ts`).
