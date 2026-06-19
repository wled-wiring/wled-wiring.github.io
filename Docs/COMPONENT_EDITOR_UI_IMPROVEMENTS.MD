# Konzept zur UI/UX-Optimierung des Komponenteneditors

Dieses Dokument analysiert die Benutzeroberfläche (UI) und das Nutzungserlebnis (UX) des Komponenteneditors in `src/editor/EditorApp.tsx`. Es stellt 10 konkrete, sofort umsetzbare Verbesserungsvorschläge vor, um die Effizienz beim Entwerfen von WLED-Verkabelungskomponenten zu steigern, das Layout zu harmonisieren und Fehlerquellen zu minimieren.

---

## 1. Interaktives Canvas-Handling (Direct Manipulation)
### Problem
Das Vorschaufenster (`ReactFlow`) auf der rechten Seite ist komplett statisch. Um Anschlüsse (Handles) zu positionieren, müssen Benutzer Koordinatenwerte (X, Y) schätzen, manuell eingeben oder über ein Nudge-Pad inkrementell verändern, während sie ständig auf die Vorschau schauen. Dieser "Guess-and-Test"-Arbeitsablauf ist ineffizient und ermüdend.

### Lösung
Die Anschlüsse sollten direkt auf dem Canvas ziehbar (draggable) gemacht werden:
1. Wenn der Benutzer den Tab **Handles** aktiv hat, wird die Draggable-Eigenschaft des Vorschaubezugs auf `true` gesetzt.
2. Der Benutzer kann einen Pin direkt mit der Maus an die gewünschte Position auf der Komponentengrafik ziehen.
3. Beim Loslassen (`onNodeDragStop` oder ein handle-spezifisches Event) werden die neuen X- und Y-Koordinaten direkt in den Formular-State zurückgeschrieben.
4. Ein aktiver (ausgewählter) Anschluss wird auf dem Canvas visuell hervorgehoben (z. B. durch einen pulsierenden Rahmen oder ein Fadenkreuz).

### Code-Konzept & Auswirkung
```tsx
// Im ReactFlow-Vorschauelement
<ReactFlow
  nodes={previewNodes}
  nodesDraggable={activeEditorTab === 'handles'} // Nur im Handles-Tab ziehbar
  onNodeDrag={(_, node) => {
    // Wenn es ein verschiebbarer Handle-Knoten ist, aktualisiere x und y im State
  }}
/>
```
* **Auswirkung:** Drastische Reduzierung der Bearbeitungszeit für neue Komponenten. Die Pin-Ausrichtung wird intuitiv und visuell.

---

## 2. Optimierung der Verwaltung lokaler Entwürfe (Drafts UX)
### Problem
Die Steuerung zum Laden lokaler Entwürfe (`componentEditor.actions.openLocal`) verwendet eine AntD `<Select>`-Komponente auf eine nicht standardmäßige und fehleranfällige Weise. Das Dropdown-Menü wird über `popupRender` komplett überschrieben, um eine Liste von Entwürfen mit einem integrierten Mülleimer-Icon für Löschbestätigungen (`Popconfirm`) darzustellen. Dies führt zu Usability-Problemen:
- Klicks auf Löschbestätigungen schließen oft unabsichtlich das Dropdown-Menü.
- Fokusverlust und CSS-Überlagerungen stören den Fluss.
- Der Platz im Dropdown ist stark begrenzt, wodurch lange Paket-IDs und Änderungsdaten abgeschnitten werden.

### Lösung
Ersetzen des Select-Dropdowns durch eine dedizierte **"Entwurfsverwaltung"** (z. B. mittels AntD `<Drawer>` oder `<Modal>`):
- Ein Button "Entwürfe verwalten" im Header öffnet ein modales Fenster oder ein seitliches Drawer-Panel.
- Dieses Panel zeigt eine tabellarische Liste aller lokalen Entwürfe mit Details: Name, ID, Änderungsdatum und einer deutlichen Unterscheidung zwischen Core-Kopien und neuen Entwürfen.
- Such- und Filterfunktionen erleichtern das Finden älterer Entwürfe.
- Klare, getrennte Buttons für "Laden" (primär) und "Entwurf löschen" (sekundär, rot) verhindern Fehlbedienungen.

### Auswirkung
* **Auswirkung:** Ein stabiler, visuell ansprechender und fehlerfreier Workflow zur Verwaltung lokaler Entwurfsdaten.

---

## 3. Fehleranalyse mit Click-to-Jump (Validation Navigation)
### Problem
Die Validierungsanzeige unten rechts listet alle Probleme (Fehler/Warnungen) in einer Tabelle auf. Die Pfade werden technisch angegeben (z. B. `component.handles[2].id`). Findet die Validierung einen Fehler tief in den Feldern, Verbindungen oder Simulationselementen, muss der Benutzer:
1. Den technischen Pfad lesen und interpretieren.
2. Den richtigen Tab (z. B. "Fields") manuell anklicken.
3. Das betroffene Element (z. B. das 3. Feld) in der Dropdown-Liste suchen.
4. Das fehlerhafte Feld ausfindig machen.

### Lösung
Einführung einer **Click-to-Jump**-Interaktion für alle Validierungszeilen:
- Jede Zeile in der Validierungstabelle wird interaktiv gestaltet (Cursor: Pointer).
- Beim Anklicken einer Zeile analysiert ein Parser den Fehlerpfad (z. B. `component.handles[2].id`).
- Der Editor führt automatisch folgende Schritte aus:
  - Wechselt den aktiven Haupt-Tab auf "Handles".
  - Wählt im Handle-Picker automatisch das Handle mit dem Index `2` (bzw. die entsprechende ID) aus.
  - Fokussiert das Eingabefeld für die ID und markiert es visuell (z. B. durch kurzes gelbes Aufleuchten).

### Code-Konzept & Auswirkung
```tsx
const handleValidationRowClick = (record: ComponentValidationIssue) => {
  const path = record.path; // z.B. "component.handles[1].id"
  if (path.includes('handles')) {
    setActiveEditorTab('handles');
    const index = parseInt(path.match(/\[(\d+)\]/)?.[1] ?? '0', 10);
    const targetHandle = componentPackage.component.handles[index];
    if (targetHandle) setSelectedHandleId(targetHandle.id);
  }
  // Analog für Fields, Connections, Simulation etc.
};
```
* **Auswirkung:** Extrem schnelles Beheben von Fehlern. Der Editor führt den Benutzer an die Hand, anstatt ihn raten zu lassen.

---

## 4. Standardisierung der Spalten- und Elementbreiten (Metrics Guard)
### Problem
Wie in der vorangegangenen Analyse (`Docs/EDITOR_TABS_IMPROVEMENTS.MD`) aufgedeckt, verwendet der aktuelle Code mindestens **12 verschiedene Breiten-Spezifikationen** (z. B. 80, 100, 108, 112, 120, 128, 132, 140, 160, 180, 200, 220, sowie unterschiedliche Flex-Basen). Dies führt zu einem unruhigen, asymmetrischen Formularlayout, bei dem Eingabefelder willkürlich verspringen.

### Lösung
Einführung eines standardisierten Satzes von Breiten-Klassen (Metrics Guard), die konsistent über alle Tabs hinweg verwendet werden:

| Klasse | Breite (CSS) | Typischer Einsatzzweck | Beispiele |
|---|---|---|---|
| **Tiny** | `width: 80px` | Koordinaten, kurze Indizes | X, Y |
| **Narrow** | `width: 120px` | Numerische Werte, Einheiten, kurze Dropdowns | Wert, Min, Max, Step, Einheit, Rand-Typ |
| **Medium** | `width: 160px` | Eindeutige Bezeichner (IDs), typische Selects | Handle-ID, Feld-ID, Sicherungs-ID |
| **Wide** | `width: 200px` | Selektoren mit längeren Texten, Ports | Terminal-Selects, Port-Typ, Element-Typ |
| **Expandable** | `flex: '1 1 200px'` | Fließtexte, längere Eingaben, URLs | Name, Kurzbeschreibung, Bild-URL |

### Auswirkung
* **Auswirkung:** Ein vollkommen harmonisches, ruhiges und professionell aussehendes Formularlayout, das sich an gängigen Design-Systemen (wie Ant Design) orientiert.

---

## 5. Strukturierte Sektions-Überschriften & Visuelles Grouping
### Problem
Einige Tabs (wie *Basics*, *Geometry*, *Handles* im Vollmodus oder *Fields*) sind überladen mit Einstellungen. Im Handles-Tab befinden sich über 25 Felder in einem flachen Formularlayout. Ohne visuelle Hierarchie und logische Gruppierung fällt es schwer, sich schnell zurechtzufinden.

### Lösung
Systematische Strukturierung aller Tabs durch einheitliche, übersetzte Sektionsüberschriften und visuelle Begrenzungen:
- Jede logische Gruppe erhält eine Überschrift im Format:
  ```tsx
  <Typography.Text strong style={{ display: 'block', marginBottom: 8, marginTop: 12 }}>
    {t('componentEditor.labels.groupName')}
  </Typography.Text>
  ```
- Komplexe, zusammengehörige Felder (wie die elektrischen Limits im Handles-Tab) sollten in kleine, visuell abgegrenzte Boxen oder feine Trennlinien (`<Divider style={{ margin: '12px 0' }} />`) gefasst werden.

### Vorgeschlagene Strukturierung der Tabs

| Tab-Name | Neue Sektions-Strukturierung (Vorschlag) |
|---|---|
| **Basics** | **Metadaten** (ID, Version) <Divider /> **Beschreibung** (Name, Kurzbeschreibung, Langbeschreibung, Gruppe) |
| **Geometry** | **Grafik-Ressource** (Bild-URL, Upload, Maße) <Divider /> **Layout-Verhalten** (Rotation, Drehbar, Skalierbarkeit) |
| **Handles** | **Anschluss-Identität** (ID, Name, Typ, Beschreibung) <Divider /> **Geometrie** (Position X/Y, Nudge-Pad, Größe, Ausrichtung) <Divider /> **Visueller Rand** (Rahmenfarbe, Typ, Linienbreite, Radius) <Divider /> **Elektrische Limits** (Spannung, Toleranz, Imax, Querschnitt) <Divider /> **Routenverhalten** (Preferred direction, Controllable by, Hide-conditions) |
| **Fields** | **Feld-Identität** (ID, Name, Typ, Einheit) <Divider /> **Wertebereich** (Value, Min, Max, Step) ODER **Optionen** (Select-Optionstabelle) |

---

## 6. Überarbeitung des Optionen-Editors im Fields-Tab [IMPLEMENTED]
### Problem
Im Fields-Tab werden bei Feldern vom Typ `select` die Optionen in einem manuellen Grid aus `<Flex>`-Zeilen dargestellt (Zeile 1576–1662). Die Tabellenköpfe sind starr über CSS-Breiten deklariert, die nicht exakt mit den Breiten der darunterliegenden Formularfelder übereinstimmen. Dies führt zu unschönen Verschiebungen, unleserlichen Beschriftungen auf kleineren Bildschirmen und schlechter Code-Wartbarkeit.

### Lösung
Nutzung einer echten tabellarischen Struktur über die AntD-Komponente `<Table>` im Editable-Modus oder eine standardisierte `<List>`:
- Ersetzen der Flex-Zeilen durch eine saubere `<Table>` mit festen Spaltendefinitionen.
- Integration der Eingabefelder direkt in die Tabellenzellen (`render`-Funktion der Spalten).
- Dies garantiert perfekte Ausrichtung der Header, automatische Responsivität und bietet native Unterstützung für Scrollbars bei sehr vielen Optionen.

### Auswirkung
* **Auswirkung:** Deutlich aufgeräumtere Optik im Fields-Tab und saubere Tabellenausrichtung bei jeder Bildschirmgröße.

---

## 7. Inline-Übersetzungen (LocalizedTextEditor UX)
### Problem
Der `LocalizedTextEditor` ist ein tolles Feature, um mehrsprachige Komponenten anzulegen. Aktuell müssen Benutzer jedoch für jeden Text (Name, Beschreibung, Handle-Name etc.) ein separates modales Fenster öffnen, um die Übersetzungen für Deutsch, Englisch und Chinesisch einzugeben. Dies unterbricht den Workflow massiv, da man ständig Popups öffnen und schließen muss.

### Lösung
Einführung einer **Inline-Umschaltung** direkt im Formularelement:
- Neben oder über dem Eingabefeld wird eine kleine Flaggen- oder Sprachauswahl (z. B. ein kompaktes Segmented Control: `EN`, `DE`, `ZH`) platziert.
- Klickt der Benutzer auf `DE`, schaltet das Textfeld inline auf den deutschen Text um.
- Alternativ können Übersetzungen als ausklappbares Akkordeon (AntD `<Collapse borderless>`) direkt unter dem Haupt-Eingabefeld dargestellt werden, sodass alle aktiven Sprachen auf einen Blick editierbar sind, ohne ein Modal zu öffnen.

### Auswirkung
* **Auswirkung:** Fließender Übersetzungs-Workflow ohne störende Unterbrechungen durch modale Popups.

---

## 8. Autosave & Crash-Wiederherstellung für den Editor [IMPLEMETED]
### Problem
Die App verfügt bereits über ein exzellentes Autosave-System für den Diagrammeditor (`Docs/AUTOSAVE_WIEDERHERSTELLUNG_CONCEPT.MD`). Der Komponenteneditor besitzt dieses Sicherheitsnetz jedoch noch nicht. Schließt ein Benutzer versehentlich das Browserfenster oder lädt die Seite neu, gehen alle ungespeicherten Änderungen an der aktuellen Komponente unwiederbringlich verloren.

### Lösung
Portierung des Autosave-Konzepts auf den Komponenteneditor:
- Automatisches Speichern des aktuellen `componentPackage` im `localStorage` unter einem separaten Schlüssel (z. B. `wled-wiring-component-editor-autosave-v1`) bei jeder Änderung (gedrosselt auf alle 2–3 Sekunden).
- Beim Laden des Editors wird geprüft, ob ein Autosave existiert, das neuer ist als die geladene Komponente.
- Wenn ja, erscheint ein eleganter Dialog: *"Ungespeicherter Entwurf gefunden. Möchten Sie die Arbeit an [Komponenten-ID] vom [Datum] fortsetzen?"*

### Auswirkung
* **Auswirkung:** 100%ige Sicherheit vor Datenverlust durch Abstürze, versehentliche Reloads oder leere Akkus.

---

## 9. Ergonomisches Nudge-Pad & Tastatursteuerung [IMPLEMETED PARTIALLY]
### Problem
Die Pfeiltasten im Handles-Tab zum feinen Verschieben eines Anschlusses (Nudging) sind eine hervorragende Idee. Allerdings sind sie aktuell schwer zu bedienen:
- Sie unterstützen keine Tastatursteuerung (man muss mühsam mit der Maus auf die winzigen Knöpfe klicken).
- Es gibt keine Möglichkeit zur Skalierung (jeder Klick bewegt den Pin immer exakt um 1 Pixel).

### Lösung
Aufwertung des Nudge-Pads zu einem professionellen Positionierungswerkzeug:
1. **Modifier-Tasten unterstützen:** Wenn der Benutzer beim Klick auf einen Nudge-Button die **Shift-Taste** gedrückt hält, verschiebt sich der Pin um **10 Pixel** statt 1 Pixel.
2. **Tastatur-Events abfangen:** Wenn ein Handle ausgewählt ist und der Fokus auf dem Nudge-Pad oder dem Handle-Formular liegt, können die normalen Pfeiltasten der Tastatur (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) verwendet werden, um den Pin direkt zu bewegen.

### Auswirkung
* **Auswirkung:** Extrem schnelles und präzises Ausrichten von Anschlüssen ohne Maus-Klick-Marathons.

---

## 10. Integration des "Input Fields Box" in den Runtime-Tab [NOT NEEDED]
### Problem
Die "Input Fields Box" (Eingabebox für benutzerdefinierte Komponenten-Felder) befindet sich derzeit am unteren Ende des **Fields**-Tabs. Dies ist aus zwei Gründen unstrukturiert:
- Die Box steuert visuelle Eigenschaften (Position X/Y, Rahmenfarbe, Hintergrundfarbe des Gehäuses). Funktional gehört sie damit zur Laufzeitdarstellung (Runtime) der Komponente, nicht zur Strukturierung einzelner Datenfelder.
- Sie bricht die Tab-Symmetrie, da sie globale Stilwerte am Fuß einer Feld-Detailansicht anzeigt.

### Lösung
1. Verschieben der Konfiguration der "Input Fields Box" in den **Runtime**-Tab. Sie sollte dort als eigener, klar beschrifteter Sektionsblock untergebracht werden (z. B. unter der Überschrift "Laufzeit-Anzeige & Gehäuse").
2. Konsistente Verwendung der neuen `ColorPicker`-Presets für Rahmen- und Hintergrundfarbe (bereits implementiert, sollte aber beibehalten werden).

### Auswirkung
* **Auswirkung:** Höhere semantische Klarheit. Einstellungen zum Gehäusestil befinden sich gesammelt im Runtime-Tab, während der Fields-Tab sich rein auf die Deklaration von Datenfeldern konzentriert.

---

## Zusammenfassung & Priorisierung der Umsetzung

Um den Editor schrittweise zu modernisieren, wird folgende Reihenfolge zur Umsetzung der Vorschläge empfohlen:

1. **Priorität 1 (Kritisch & Hoher Nutzen):**
   - **Vorschlag 8 (Autosave):** Schutz vor Datenverlust hat oberste Priorität.
   - **Vorschlag 4 & 5 (Standardbreiten & Sektionsüberschriften):** Verleiht dem Editor sofort eine professionelle, strukturierte Optik.
   - **Vorschlag 2 (Drafts Drawer):** Behebt das fehleranfällige Select-Hack-Verhalten im Header.

2. **Priorität 2 (Workflow-Beschleuniger):**
   - **Vorschlag 3 (Validation Click-to-Jump):** Extrem nützlich für das schnelle Beheben von Fehlern.
   - **Vorschlag 10 (Input Fields Box verschieben):** Bringt Ordnung und logische Trennung in die Tabs.
   - **Vorschlag 9 (Shift-Nudge & Pfeiltasten):** Macht die Pin-Feinjustierung ergonomisch.

3. **Priorität 3 (Premium UX):**
   - **Vorschlag 1 (Drag-and-Drop auf dem Canvas):** Macht den Editor zu einem modernen WYSIWYG-Werkzeug.
   - **Vorschlag 6 (Options-Table):** Verschönert die Darstellung komplexer Select-Felder.
   - **Vorschlag 7 (Inline-Übersetzungen):** Komfort-Feature für mehrsprachige Erfassung.
