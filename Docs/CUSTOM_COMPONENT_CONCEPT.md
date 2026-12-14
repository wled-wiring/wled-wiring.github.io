# Konzept: Benutzerdefinierte Komponenten (Custom Components)

Stand: 2026-06-09, implementiert, ggf mit Abweichungen

## Ziel

Benutzer sollen eigene Komponenten in der Anwendung erstellen, speichern und in Diagrammen verwenden koennen, ohne eine `.component.ts`-Datei schreiben zu muessen.

Das Konzept muss zum aktuellen Komponentenmodell passen:

- Komponenten sind fachlich `ComponentPackage`-Daten, siehe `Docs/new_component_concept.MD`.
- Der Editor bearbeitet `ComponentPackage`, nicht beliebigen TypeScript-Code.
- Runtime, Vorschau, Diagramm-Checks und Simulation verwenden weiter normalisierte `ComponentDataType`-Daten.
- Es werden keine heuristischen Korrekturen oder Ableitungen eingefuehrt. Fehlende oder widerspruechliche Angaben bleiben Validierungsfehler.

## Aktueller Code-Anschluss

Der relevante Ist-Stand im Code:

- `src/components/catalog/componentSchema.ts` definiert `ComponentPackage`, `ComponentSource`, `ComponentDefinition` und `NormalizedComponentDefinition`.
- `ComponentSource` kennt bereits `core`, `local` und `store`.
- `src/components/catalog/validateComponent.ts` prueft bekannte Gruppen, Handle-Funktionen, interne Verbindungen, Simulationselemente, Referenzen und Asset-Grenzen.
- `src/components/catalog/normalizeComponent.ts` erzeugt aus einem Paket die runtime-faehige `ComponentDataType` inklusive `componentRef`.
- `src/components/catalog/componentRegistry.ts` laedt aktuell Core-Komponenten und hat leere Listen fuer `local` und `store`.
- `src/components/ComponentList.ts` ist nur noch eine Kompatibilitaetsschicht aus der Registry.
- `src/editor/EditorApp.tsx` ist bereits in die Haupt-App integriert und speichert lokale Editor-Drafts unter `wled-wiring-component-editor-drafts-v1`.

Custom Components sollen daher nicht als Sonderformat neben dem Katalog entstehen, sondern als `source: {type: "local", packageId}`-Pakete in den bestehenden Registry-/Editor-/Normalizer-Pfad eingehangen werden.

## Benutzerfluss

### 1. Einstieg im Bereich Lokale Komponenten

Im separaten Bereich `Lokale Komponenten` sollte es einen klaren Einstieg fuer lokale Komponenten geben, z.B.:

- Button `Neue eigene Komponente`
- Bereich `Meine Komponenten`
- Import von `.component.json`

Ein dauerhaft sichtbarer Platzhalter als lokale Katalogkarte ist optional, aber nicht der bevorzugte Kernpfad. Wenn ein Platzhalter verwendet wird, muss er ebenfalls ein gueltiges `ComponentPackage` sein und ueber die lokale Registry kommen. Er soll nicht als manuell angehaengter Spezialfall in der normalen Komponentenliste gepflegt werden.

Empfohlene technische ID fuer eine neue lokale Komponente:

```ts
component: {
  id: "local_<uuid>",
  version: 1,
  display: {
    name: {default: "Custom component"},
    descriptionShort: {default: "User-defined component"},
    group: "others",
  },
  geometry: {
    image: {assetId: "main-image", width: 120, height: 80},
    rotation: 0,
    rotatable: true,
    resizableX: false,
    resizableY: false,
    borderWidth: 2,
  },
  handles: [],
}
```

Das zugehoerige Platzhalter- oder Benutzerbild liegt fuer lokale Komponenten bevorzugt in `assets` als eingebettetes `dataUrl`, damit die Komponente ohne externe Datei funktioniert. Die ID muss eindeutig sein. Fuer Benutzerkomponenten sind Inline-Texte (`LocalizedText`) die Quelle, nicht neue feste App-Translation-Keys pro Komponente.

### 2. Erstellen und Bearbeiten

Der bestehende Komponenten-Editor bleibt die fachliche Quelle fuer lokale Komponenten.

Empfohlener Ablauf:

1. Benutzer waehlt `Neue eigene Komponente`.
2. Die App erzeugt ein leeres lokales `ComponentPackage` mit `source: {type: "local", packageId}`.
3. Der Editor oeffnet dieses Paket.
4. Der Benutzer pflegt Stammdaten, Geometrie, Handles, Felder, interne Verbindungen und optional Simulation.
5. Beim Speichern wird das Paket validiert und als lokaler Draft bzw. lokale Komponente gespeichert.
6. Nur valide Pakete werden in den lokalen Katalog aufgenommen.

Der Editor darf weiterhin Import/Export von `.component.json` anbieten. Eine Funktion `Aus bestehender Komponente kopieren` ist sinnvoll: Sie sollte ein Core- oder Store-Paket per `structuredClone` in ein neues lokales Paket kopieren und dabei `source`, `packageId`, `component.id` und ggf. Namen anpassen.

### 3. Auf das Diagramm ziehen

Beim Einfuegen wird wie bei Core-Komponenten eine normale `general-component-type`-Node erzeugt. Die Node bekommt eine normalisierte Snapshot-Kopie:

```ts
data: {
  technicalID: "local_<uuid>",
  technicalVersion: 1,
  componentRef: {
    source: "local",
    packageId: "cc_<uuid>",
    componentId: "local_<uuid>",
    version: 1,
  },
  handles: [...],
  inputFields: [...],
  selectFields: [...],
  internalConnections: [...],
  simdata: ...,
}
```

Das Diagramm bleibt dadurch auch dann nutzbar, wenn das lokale Paket spaeter fehlt. `componentRef` dient nur zur Herkunfts- und Update-Erkennung; die normalisierten Node-Daten bleiben der reproduzierbare Snapshot.

### 4. Bereits platzierte Custom Component bearbeiten

Fuer eine Node mit `data.componentRef?.source === "local"` soll ein Bearbeiten-Einstieg angeboten werden, z.B. in der Node-Toolbar oder in den Tools fuer die selektierte Komponente.

Nicht-lokale Komponenten bleiben standardmaessig nicht direkt editierbar. Fuer Core- oder Store-Komponenten sollte stattdessen `Als eigene Komponente kopieren` angeboten werden.

Beim Bearbeiten einer platzierten lokalen Komponente wird immer die lokale Vorlage bearbeitet. Es gibt keinen Modus "nur diese Node aktualisieren".

Der Ablauf ist:

1. Die Node liefert ueber `componentRef.packageId` die lokale Vorlage.
2. Der Editor oeffnet genau dieses lokale Paket.
3. Beim Speichern ersetzt das Editor-Ergebnis die lokale Vorlage.
4. Die lokale Komponentenliste aktualisiert sich, so dass neu eingefuegte Komponenten die geaenderte Vorlage verwenden.
5. Bereits platzierte Instanzen werden als updatefaehig markiert und koennen nach Nutzerbestaetigung aktualisiert werden.

Automatische Massenupdates ohne Bestaetigung sind nicht vorgesehen. Updates duerfen nur nach expliziter Nutzeraktion passieren, analog zu Template-Updates bei anderen Komponenten.

## Datenmodell

### Paket

Lokale Komponenten verwenden das bestehende Schema:

```ts
type ComponentPackage = {
  schemaVersion: 1;
  source: {type: "local"; packageId?: string};
  component: ComponentDefinition;
  assets?: ComponentAsset[];
  translations?: ComponentTranslations;
  store?: ComponentStoreMetadata;
};
```

Ein zusaetzliches `_customComponent`-Feld in `ComponentDataType` ist nicht notwendig und sollte vermieden werden. Die vorhandene Herkunft steht bereits in:

```ts
componentRef: {
  source: "local",
  packageId: string,
  componentId: string,
  version: number,
}
```

Falls UI-Zustand fuer "neu und noch nicht sinnvoll bearbeitet" gebraucht wird, sollte er nicht als fachliche elektrische Komponenteneigenschaft modelliert werden. Besser ist ein Editor-/Katalogzustand im lokalen Komponenten-Store, z.B. `draft`, `valid`, `invalid`.

### Bilder und Assets

Custom-Component-Bilder sollen ohne externe Abhaengigkeit speicherbar sein. Der bevorzugte Weg fuer lokale Komponenten ist deshalb:

1. Das Bild wird im `ComponentPackage.assets` als `dataUrl` gespeichert.
2. `component.geometry.image.assetId` verweist auf dieses Asset.
3. Beim Einfuegen ins Diagramm wird das verwendete Asset im Diagramm-Snapshot mitgespeichert oder in eine runtime-faehige, eingebettete Bild-URL aufgeloest.

Beispiel:

```ts
{
  schemaVersion: 1,
  source: {type: "local", packageId: "cc_123"},
  assets: [
    {
      id: "main-image",
      kind: "image",
      mimeType: "image/webp",
      fileName: "my-board.webp",
      dataUrl: "data:image/webp;base64,...",
      width: 120,
      height: 80,
    },
  ],
  component: {
    id: "local_123",
    version: 1,
    display: {
      name: {default: "My board"},
      descriptionShort: {default: "User-defined board"},
      group: "others",
    },
    geometry: {
      image: {assetId: "main-image", width: 120, height: 80},
      borderWidth: 2,
    },
    handles: [],
  },
}
```

Damit ein exportiertes Diagramm auf einem anderen Rechner gleich aussieht, reicht es nicht, nur `componentRef` auf ein lokales Paket zu speichern. Der Diagrammexport muss die tatsaechlich verwendeten lokalen Assets ebenfalls enthalten oder die normalisierte Node muss eine eingebettete `dataUrl` im `data.image.url` enthalten.

Empfohlene Grenzen:

- Lokale Komponenten und Diagramm-Snapshots duerfen eingebettete Bilder bis ca. `256 kB` pro Asset enthalten.
- Der Editor soll hochgeladene Bilder vor dem Speichern auf die benoetigte Darstellungslaenge skalieren und bevorzugt als `webp` oder komprimiertes `png/jpeg` speichern.
- Sehr grosse Bilder sollen abgelehnt oder vor dem Speichern verkleinert werden.
- Externe Bild-URLs bleiben optional, sollen fuer lokale Custom Components aber nicht der Standard sein.

Die kleine `1 kB`-Grenze aus dem Store-Kontext ist fuer echte lokale Komponentenbilder nicht ausreichend. Sie eignet sich nur fuer sehr kleine Icons oder Store-Metadaten, nicht fuer reproduzierbare Diagramm-Snapshots.

### Lokale Speicherung

Der aktuelle Editor nutzt bereits:

```text
wled-wiring-component-editor-drafts-v1
```

Fuer produktiv nutzbare lokale Komponenten sollte dieser Speicher entweder erweitert oder durch einen klar getrennten Key ergaenzt werden, z.B.:

```text
wled-wiring-local-components-v1
```

Empfohlene Struktur:

```ts
type LocalComponentEntry = {
  packageId: string;
  updatedAt: string;
  status: "draft" | "valid" | "invalid";
  componentPackage: ComponentPackage;
};
```

Nur `status: "valid"` wird in `componentCatalog.local` aufgenommen. Drafts und invalid gespeicherte Pakete duerfen im Editor existieren und wieder geoeffnet werden, erscheinen aber nicht als elektrische Bauteile in der Sidebar. Die UI muss diesen Unterschied klar benennen, z.B. "Lokaler Entwurf: nicht im Komponentenbereich verfuegbar, solange ungueltig".

## Registry-Integration

`componentRegistry.ts` muss langfristig nicht nur Core-Komponenten normalisieren, sondern auch lokale Pakete laden:

```ts
export const componentCatalog: ComponentCatalog = {
  core: normalizePackages(corePackages),
  local: normalizePackages(readLocalComponentPackages()),
  store: [],
};
```

Wichtig:

- Pakete werden vor der Aufnahme mit `validateComponentPackage` geprueft.
- Bei Validierungsfehlern wird das Paket nicht als normale Komponente angeboten.
- Doppelte IDs zwischen Quellen duerfen nicht still zusammenfallen. Fuer lokale Komponenten muss deshalb ein stabiler Namespace oder eine eindeutige lokale ID verwendet werden.
- `ComponentList.ts` bleibt eine Kompatibilitaetsschicht und sollte nicht wieder zur manuellen Quelle werden.
- Lokale Komponenten erscheinen ausschliesslich im Bereich `Lokale Komponenten` / `Meine Komponenten`, nicht in der normalen Komponentenliste.

## Checks und Simulation

Diagramm-Checks und Simulation brauchen fuer Custom Components keinen Sonderpfad. Sie werten weiter die normalisierten `ComponentDataType`-Daten aus.

Fuer Checks relevant:

- `handles`
- `functions`
- `internalConnections`
- Spannungsdaten (`Vout`, `VoutDependency`, `tolVmin`, `tolVmax`)
- `Imax`, `maxCrossSectionAbsolute`, `maxCrossSectionWarning`, `relatedToHandle`
- `controllableBy`, `mustBeConnected`, `hideConditions`

Fuer Simulation relevant:

- `simdata`
- sichtbare Handles
- Felder und Selects, auf die `simdata.parameters` verweist
- explizite Ports wie `usbPowerPair`

Eine Custom Component ohne `simdata` ist erlaubt, aber nicht automatisch simulierbar. Wenn sie in einem relevanten Strompfad liegt, gelten die Regeln aus `Docs/SIMUL_CONCEPT.MD`: Der Modellaufbau kann mit einem Simulationsfehler abbrechen. Es darf nicht aus Handle-Namen, `technicalID` oder Komponentennamen geraten werden.

Interne Verbindungen fuer Checks (`internalConnections`) werden weiterhin nicht automatisch zu Simulationselementen. Wenn eine Bruecke, Sicherung, Diode oder ein Widerstand simuliert werden soll, muss dies explizit in `simdata.elements` stehen.

## UI-Aenderungen

Moegliche Dateien und Aufgaben:

| Datei | Aenderung |
| --- | --- |
| `src/components/catalog/componentRegistry.ts` | Lokale Komponenten aus Browser-Speicher laden und validiert in `componentCatalog.local` aufnehmen |
| `src/components/catalog/localComponentStorage.ts` (neu) | Lesen, Schreiben, Validieren und Migrieren lokaler Komponenten |
| `src/sidebar/ComponentPage.tsx` | Normale Komponentenliste bleibt ohne lokale Komponenten |
| `src/sidebar/LocalComponentPage.tsx` | Bereich fuer `Meine Komponenten`, `Neue eigene Komponente`, Import, Loeschen und Bearbeiten lokaler Komponenten |
| `src/sidebar/ToolsPage.tsx` | Bearbeiten/Kopieren fuer selektierte lokale bzw. nicht-lokale Komponenten |
| `src/editor/EditorApp.tsx` | Gezieltes Oeffnen eines vorhandenen lokalen Pakets; Bearbeiten einer platzierten Node fuehrt immer zur lokalen Vorlage |
| `src/components/GeneralComponent.tsx` | Optionaler Bearbeiten-Hinweis fuer lokale Draft-/Platzhalter-Nodes |
| `src/translations/de.json` | Neue allgemeine UI-Texte |
| `src/translations/en.json` | Neue allgemeine UI-Texte |
| `src/translations/zh.json` | Neue allgemeine UI-Texte |

Die i18n-Keys sollten allgemein fuer die UI sein, nicht pro erstellter Komponente:

```text
componentCustom.new
componentCustom.myComponents
componentCustom.edit
componentCustom.copyAsLocal
componentCustom.importJson
componentCustom.exportJson
componentCustom.invalidPackage
componentCustom.draftNotInCatalog
```

Die eigentlichen Namen und Beschreibungen lokaler Komponenten bleiben im `ComponentPackage.display` als `LocalizedText`.

## Einschraenkungen / Nicht-Ziele

- Kein Store-Mechanismus in dieser Phase. Store-Anbindung bleibt Phase 5 aus `Docs/new_component_concept.MD`.
- Keine automatische Konvertierung lokaler Komponenten in Core-Komponenten.
- Keine Heuristiken fuer Handle-Funktionen, Simulation, Spannungen oder interne Verbindungen.
- Keine automatische Aktualisierung aller bestehenden Node-Instanzen ohne Nutzerbestaetigung.
- Kein Speicherweg "nur diese platzierte Node bearbeiten" fuer lokale Komponenten; der Editor bearbeitet immer die lokale Vorlage.
- Keine neuen Handle-Funktionen oder Simulationselemente ohne Anpassung von Schema, Validator, Checks, Simulation und Docs.
- Runtime-Sonderfeatures wie LED-Resize, wiederholte Handles oder spezielle Simulationen sind nur nutzbar, wenn der Editor die dafuer notwendigen schema-konformen Daten explizit speichert.

## Empfohlene Implementierungsreihenfolge

1. Lokalen Komponenten-Speicher definieren (`LocalComponentEntry`) und vorhandene Editor-Drafts bewusst davon abgrenzen.
2. Registry um lokale, valide Pakete erweitern.
3. Bereich `Lokale Komponenten` um `Meine Komponenten`, `Neue eigene Komponente` und Import ergaenzen.
4. Editor gezielt mit lokalem Paket oder kopierter Vorlage oeffnen.
5. Einfuegen lokaler Komponenten aus der Registry verifizieren: Snapshot plus `componentRef`.
6. Node-/Tools-Bearbeiten fuer `componentRef.source === "local"` ergaenzen und immer per `packageId` die lokale Vorlage oeffnen.
7. Nach Speichern einer lokalen Vorlage neue Sidebar-Eintraege aktualisieren und bereits platzierte Instanzen als updatefaehig markieren.
8. Nutzerbestaetigte Aktualisierung bereits platzierter Instanzen umsetzen.
9. i18n-Texte in `de`, `en`, `zh` pflegen.
10. Regression pruefen: Drag/Add, Persistenz, Export/Import, Diagramm-Checks, Simulation mit und ohne `simdata`.
