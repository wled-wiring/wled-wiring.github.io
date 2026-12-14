# Konzept: Interaktives Canvas-Handling (Direct Manipulation)

> Seit WR8 liegt das Handle-Rendering, das unten `GeneralComponent.tsx` heißt, in `src/components/general/ComponentBody.tsx`.

**Bezug:** `Docs/COMPONENT_EDITOR_UI_IMPROVEMENTS.MD` – Nr. 1
**Betroffene Dateien:**
- `src/editor/EditorApp.tsx` (Preview-Setup, State-Management)
- `src/components/general/ComponentBody.tsx` (Handle-Rendering, Maus-Events)

---

## Ausgangslage

Die Vorschau im Komponenteneditor rendert eine einzelne Komponente als ReactFlow-Node. Die Anschlüsse (Handles) werden als `<Handle>`-Elemente mit absoluter CSS-Positionierung dargestellt:

```tsx
// GeneralComponent.tsx, Zeile ~2198
<Handle
  style={{
    position: "absolute",
    top: rotated_top,
    left: rotated_left,
    width: rotated_width,
    height: rotated_height,
    // ... border, background etc.
  }}
  onClick={(event) => {
    if (compData.editorOnHandleSelect) {
      event.stopPropagation();
      compData.editorOnHandleSelect(hid);
    }
  }}
/>
```

Die Koordinatenberechnung folgt einer Pipeline:

```
handle.x, handle.y, handle.xalign, handle.yalign
        │
        ▼
original_left = (xalign=="start") ? x : nodeLength*nodeBasicSizeX - x
original_top  = (yalign=="start") ? y : imageHeight - y
        │
        ▼  Rotation anwenden
rotated_left / rotated_top
        │
        ▼  CSS: position:absolute, top, left
```

Die Vorschau ist aktuell komplett statisch:
```tsx
<ReactFlow
  nodesDraggable={false}
  nodesConnectable={false}
  elementsSelectable={false}
/>
```

Handles haben bereits einen `onClick`-Handler, der `editorOnHandleSelect(hid)` aufruft, um einen Anschluss im Formular auszuwählen.

---

## Problem

Um einen Anschluss zu positionieren, muss der Benutzer:
1. X/Y-Werte im Formular raten oder schätzen
2. Auf die Vorschau schauen
3. Zurück ins Formular wechseln und korrigieren
4. Diesen Zyklus mehrfach wiederholen

Für Komponenten mit Rotation (90°/180°/270°) ist die mentale Umrechnung besonders schwierig.

---

## Lösungskonzept

### Kernidee

Wenn der **Handles-Tab aktiv** ist, werden Handles auf dem Canvas **ziehbar**. Der Benutzer klickt auf einen Handle, hält die Maustaste gedrückt und zieht den Anschluss an die gewünschte Position. Beim Loslassen werden die neuen X/Y-Koordinaten in den Formular-State zurückgeschrieben.

### Architekturübersicht

```
Maus-Event auf Handle
        │
        ▼
onMouseDown → Drag-Zustand aktivieren
  - handleId merken
  - Startposition merken
        │
        ▼
onMouseMove (auf ReactFlow-Wrapper)
  - Screen-Koordinaten → Flow-Koordinaten (screenToFlowPosition)
  - Flow-Koordinaten → Lokale Koordinaten (Node-Position abziehen)
  - Lokale Koordinaten → Handle x/y (Rotation + Alignment umkehren)
  - Handle-State aktualisieren (live Vorschau)
        │
        ▼
onMouseUp
  - Drag-Zustand deaktivieren
  - Finale Koordinaten übernehmen
```

---

### Schritt 1: Koordinatenkonvertierung (Screen → Handle x/y)

Die zentrale Herausforderung ist die Umrechnung von Bildschirmkoordinaten in den lokalen Koordinatenraum des Handles.

#### 1a. Screen → Flow-Koordinaten

ReactFlow bietet `reactFlowInstance.screenToFlowPosition({x, y})`, das Bildschirmkoordinaten unter Berücksichtigung von Zoom und Pan in Flow-Koordinaten umrechnet.

```tsx
const flowPos = reactFlowInstance.screenToFlowPosition({
  x: event.clientX,
  y: event.clientY,
});
```

#### 1b. Flow → Lokale Koordinaten

Die Node steht an Position `{x: 40, y: 40}` auf dem Canvas. Lokale Koordinaten sind:

```tsx
const localX = flowPos.x - nodePosition.x;
const localY = flowPos.y - nodePosition.y;
```

#### 1c. Lokale → Handle x/y (Rotation umkehren)

Die Handle-Rendering-Pipeline wendet Rotation auf `original_left`/`original_top` an. Die Umkehrung:

```tsx
// Rotation ist 0, 90, 180 oder 270
const unrotated = reverseRotation(localX, localY, rotation, nodeBasicSizeX, nodeBasicSizeY, nodeLength);

function reverseRotation(
  rotatedLeft: number,
  rotatedTop: number,
  rotation: number,
  nodeBasicSizeX: number,
  nodeBasicSizeY: number,
  nodeLength: number,
): { originalLeft: number; originalTop: number } {
  const maxX = nodeLength * nodeBasicSizeX;
  const maxY = nodeBasicSizeY;

  switch (rotation) {
    case 0:
      return { originalLeft: rotatedLeft, originalTop: rotatedTop };
    case 90:
      return { originalLeft: rotatedTop, originalTop: maxY - rotatedLeft };
    case 180:
      return { originalLeft: maxX - rotatedLeft, originalTop: maxY - rotatedTop };
    case 270:
      return { originalLeft: maxX - rotatedTop, originalTop: rotatedLeft };
    default:
      return { originalLeft: rotatedLeft, originalTop: rotatedTop };
  }
}
```

#### 1d. Original → Handle x/y (Alignment umkehren)

```tsx
// Aus GeneralComponent.tsx:
// original_left = (xalign=="start") ? x : nodeLength*nodeBasicSizeX - x
// original_top  = (yalign=="start") ? y : imageHeight - y

function reverseAlignment(
  originalLeft: number,
  originalTop: number,
  xalign: string,
  yalign: string,
  nodeBasicSizeX: number,
  nodeBasicSizeY: number,
  nodeLength: number,
): { x: number; y: number } {
  const maxX = nodeLength * nodeBasicSizeX;
  const maxY = nodeBasicSizeY;

  const x = xalign === 'start' ? originalLeft : maxX - originalLeft;
  const y = yalign === 'start' ? originalTop : maxY - originalTop;

  return { x, y };
}
```

#### Gesamtpipeline

```tsx
const handleScreenToHandleXY = (
  clientX: number,
  clientY: number,
  nodePosition: { x: number; y: number },
  handle: ComponentHandleDefinition,
  nodeBasicSizeX: number,
  nodeBasicSizeY: number,
  nodeLength: number,
  rotation: number,
  reactFlowInstance: ReactFlowInstance,
): { x: number; y: number } => {
  // 1. Screen → Flow
  const flowPos = reactFlowInstance.screenToFlowPosition({ x: clientX, y: clientY });

  // 2. Flow → Local
  const localX = flowPos.x - nodePosition.x;
  const localY = flowPos.y - nodePosition.y;

  // 3. Local → Original (Rotation umkehren)
  const { originalLeft, originalTop } = reverseRotation(
    localX, localY, rotation, nodeBasicSizeX, nodeBasicSizeY, nodeLength,
  );

  // 4. Original → Handle x/y (Alignment umkehren)
  return reverseAlignment(
    originalLeft, originalTop,
    handle.xalign ?? 'start', handle.yalign ?? 'start',
    nodeBasicSizeX, nodeBasicSizeY, nodeLength,
  );
};
```

---

### Schritt 2: Drag-Zustand in `ComponentEditorContent`

```tsx
type HandleDragState = {
  handleId: string;
  startClientX: number;
  startClientY: number;
  startHandleX: number;
  startHandleY: number;
  pointerId: number;
};

const [handleDragState, setHandleDragState] = useState<HandleDragState | null>(null);
```

### Schritt 3: Maus-Events

#### onMouseDown (auf Handle-Element)

Wird in `GeneralComponent.tsx` ergänzt. Wenn `editorOnHandleDragStart` existiert und der Handles-Tab aktiv ist:

```tsx
<Handle
  onMouseDown={(event) => {
    if (!compData.editorOnHandleDragStart) return;
    event.stopPropagation();
    event.preventDefault();
    compData.editorOnHandleDragStart(hid, event.clientX, event.clientY);
  }}
  // ...existing onClick, style etc.
/>
```

#### onMouseMove (auf ReactFlow-Wrapper)

In `EditorApp.tsx` auf dem ReactFlow-Container registriert:

```tsx
const handleCanvasMouseMove = useCallback((event: MouseEvent) => {
  if (!handleDragState || !previewFlowRef.current) return;

  const handle = componentPackage.component.handles.find((h) => h.id === handleDragState.handleId);
  if (!handle) return;

  const { x, y } = handleScreenToHandleXY(
    event.clientX, event.clientY,
    { x: 40, y: 40 }, // Node-Position
    handle,
    componentPackage.component.geometry.image?.width ?? 120,
    componentPackage.component.geometry.image?.height ?? 80,
    1, // nodeLength
    componentPackage.component.geometry.rotation ?? 0,
    previewFlowRef.current,
  );

  updateHandlePosition(handleDragState.handleId, x, y);
}, [handleDragState, componentPackage]);
```

#### onMouseUp

```tsx
const handleCanvasMouseUp = useCallback(() => {
  if (!handleDragState) return;
  setHandleDragState(null);
}, [handleDragState]);
```

Beide Listener werden am `document` oder am ReactFlow-Wrapper registriert, nur wenn `handleDragState !== null`:

```tsx
useEffect(() => {
  if (!handleDragState) return;
  const onMove = (e: MouseEvent) => handleCanvasMouseMove(e);
  const onUp = () => handleCanvasMouseUp();
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  return () => {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  };
}, [handleDragState, handleCanvasMouseMove, handleCanvasMouseUp]);
```

---

### Schritt 4: Daten-Interface erweitern

Die `previewNodes`-Konstruktion (Zeile ~2937) erweitert `data` um Editor-Callbacks:

```tsx
const previewNodes = previewTemplate
  ? [{
      ...previewTemplate,
      id: 'preview',
      position: {x: 40, y: 40},
      data: {
        ...previewTemplate.data,
        editorSelectedHandleId: handlesTabActive ? selectedHandleId : undefined,
        editorOnHandleSelect: handlesTabActive ? setSelectedHandleId : undefined,
        editorOnHandleDragStart: handlesTabActive ? handleDragStart : undefined, // NEU
      },
    }]
  : [];
```

`handleDragStart` ist eine neue Funktion in `ComponentEditorContent`:

```tsx
const handleDragStart = useCallback((handleId: string, clientX: number, clientY: number) => {
  const handle = componentPackage.component.handles.find((h) => h.id === handleId);
  if (!handle) return;
  setSelectedHandleId(handleId); // Handle auch im Formular auswählen
  setHandleDragState({
    handleId,
    startClientX: clientX,
    startClientY: clientY,
    startHandleX: handle.x,
    startHandleY: handle.y,
    pointerId: -1,
  });
}, [componentPackage.component.handles]);
```

`updateHandlePosition` aktualisiert die Handle-Koordinaten im State:

```tsx
const updateHandlePosition = useCallback((handleId: string, x: number, y: number) => {
  updateComponent((component) => ({
    ...component,
    handles: component.handles.map((h) =>
      h.id === handleId ? { ...h, x: Math.round(x), y: Math.round(y) } : h,
    ),
  }));
}, [updateComponent]);
```

---

### Schritt 5: Visuelles Feedback während des Drags

Während eines aktiven Drags sollte der Handle visuell hervorgehoben werden:

1. **Cursor-Änderung:** `cursor: grabbing` auf dem ReactFlow-Wrapper
2. **Handle-Hervorhebung:** Der gezogene Handle behält den goldenen Rahmen (`editorSelected`)
3. **Koordinatenanzeige (optional):** Ein kleines Tooltip neben dem Cursor zeigt die aktuellen X/Y-Werte

In `GeneralComponent.tsx` kann der Drag-Zustand über ein zusätzliches Data-Flag kommuniziert werden:

```tsx
// In previewNodes data:
editorDraggingHandleId: handleDragState?.handleId,

// In GeneralComponent:
const isDragging = compData.editorDraggingHandleId === hid;
```

Style-Anpassung während Drag:
```tsx
<Handle
  style={{
    cursor: isDragging ? 'grabbing' : (compData.editorOnHandleSelect ? 'grab' : undefined),
    // ...existing styles
  }}
/>
```

---

### Schritt 6: Bounds-Clamping

Damit Handles nicht außerhalb des Komponentenbildes gezogen werden, werden die Koordinaten geclampt:

```tsx
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

// In updateHandlePosition:
const clampedX = clamp(Math.round(x), 0, nodeLength * imageWidth);
const clampedY = clamp(Math.round(y), 0, imageHeight);
```

Die genauen Grenzen hängen von `xalign`/`yalign` ab:
- `xalign: 'start'`: `x` ∈ `[0, nodeLength * imageWidth]`
- `xalign: 'end'`: `x` ∈ `[0, nodeLength * imageWidth]` (gemessen von rechts)
- `yalign: 'start'`: `y` ∈ `[0, imageHeight]`
- `yalign: 'end'`: `y` ∈ `[0, imageHeight]` (gemessen von unten)

---

## Zusammenfassung der Code-Änderungen

### `EditorApp.tsx`

1. **Neuer State:** `handleDragState: HandleDragState | null`
2. **Neue Funktionen:**
   - `handleDragStart(handleId, clientX, clientY)` — startet den Drag
   - `updateHandlePosition(handleId, x, y)` — aktualisiert Handle-Koordinaten
   - `handleScreenToHandleXY(...)` — Koordinatenkonvertierung
   - `reverseRotation(...)` — Rotation umkehren
   - `reverseAlignment(...)` — Alignment umkehren
3. **Neuer `useEffect`:** Registriert `mousemove`/`mouseup`-Listener nur während aktiven Drags
4. **`previewNodes`-Erweiterung:** `editorOnHandleDragStart` und `editorDraggingHandleId` in `data`
5. **ReactFlow:** `nodesDraggable` bleibt `false` (einzelne Handles werden über Custom-Events gesteuert, nicht über Node-Drag)

### `GeneralComponent.tsx`

1. **`onMouseDown` am Handle:** Ruft `compData.editorOnHandleDragStart(hid, clientX, clientY)` auf, wenn definiert
2. **Cursor-Feedback:** `cursor: grabbing` während aktivem Drag

### `GeneralComponent` Data-Type (in `componentSchema.ts` oder `normalizeComponent.ts`)

Neue optionale Felder im Data-Typ:
```ts
editorOnHandleDragStart?: (handleId: string, clientX: number, clientY: number) => void;
editorDraggingHandleId?: string;
```

---

## Offene Fragen

1. **Soll der Drag auch für wiederholte Handles (repeated) funktionieren?** In der ersten Umsetzung: Nur für nicht-wiederholte Handles. Wiederholte Handles haben spezielle Positionierungslogik.
2. **Soll während des Drags ein Raster (Grid-Snap) unterstützt werden?** Nicht in der ersten Umsetzung. Grid-Snap kann später als optionales Feature ergänzt werden.
3. **Wie wird mit `nodeLength > 1` umgegangen?** Die X-Koordinate muss den gesamten Bereich `0 … nodeLength * imageWidth` abdecken. Die Clamping-Logik berücksichtigt dies.
4. **Soll der Drag bei Rotation > 0 funktionieren?** Ja — die `reverseRotation`-Pipeline deckt alle 4 Rotationen (0°/90°/180°/270°) ab.
5. **Performance bei vielen Handles?** `updateComponent` pro Mouse-Frame. Da maximal ~20 Handles pro Komponente existieren und React Batching nutzt, ist dies unkritisch. Optional kann `requestAnimationFrame` für Throttling sorgen.
