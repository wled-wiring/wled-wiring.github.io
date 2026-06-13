# Komponente aus Diagramm als Custom Component übernehmen

## Ziel

Der Nutzer soll eine gewählte Komponente aus dem Diagramm direkt als benutzerdefinierte Komponente (Local Component) übernehmen können, um sie zu bearbeiten oder als Vorlage zu nutzen.

---

## UX-Flow

### 1. Button in der Sidebar

In der Sidebar unter **Benutzerdefinierte Komponenten** wird ein neuer Button hinzugefügt:

```
[📋 Aus Diagramm übernehmen]
```

- Icon: `ImportOutlined` aus `@ant-design/icons`
- Position: Oben im Abschnitt "Benutzerdefinierte Komponenten", vor der Liste der vorhandenen lokalen Komponenten
- Der Button ist immer sichtbar (nicht nur wenn Komponenten ausgewählt sind)

### 2. Klick-Verhalten

#### Fall A: Keine oder mehrere Komponenten im Diagramm ausgewählt

```
┌─────────────────────────────────────────────────────┐
│  ⚠️ Bitte wählen Sie genau eine Komponente im      │
│     Diagramm aus und klicken Sie dann erneut auf    │
│     diesen Button.                                  │
└─────────────────────────────────────────────────────┘`
```

- Zeige eine Info-Message (AntD `message.info` oder `Modal.info`)
- Keine weiteren Aktionen

#### Fall B: Genau eine Komponente ausgewählt → Übernahme

**Schritt 1: Prüfung auf Konflikte**

Prüfe ob bereits eine Custom Component mit:
- Gleichem `component.id` ODER
- Gleichem `componentRef.packageId`

existiert.

**Schritt 2a: Kein Konflikt → Direkt übernehmen**

1. Erstelle ein `ComponentPackage` aus der ausgewählten Komponente
2. Setze `source.type` auf `'local'`
3. Generiere eine eindeutige `packageId` (z.B. `local-${componentId}`)
4. Speichere die Komponente mit `saveLocalPackage()`
5. **Validiere die Komponente automatisch**
6. Bei Validierungsfehlern: Warnung anzeigen, dass Nutzer manuell korrigieren muss
7. Zeige Erfolgsmeldung: "Komponente als benutzerdefinierte Komponente gespeichert."
8. Aktualisiere die Komponentenliste

**Schritt 2b: Konflikt vorhanden → Nachfragen**

```
┌─────────────────────────────────────────────────────┐
│  ⚠️ Eine benutzerdefinierte Komponente mit der ID   │
│     "MHC_V43" existiert bereits.                    │
│                                                     │
│     Möchten Sie eine neue Kopie erstellen?          │
│                                                     │
│     [Abbrechen]  [Neue Kopie erstellen]             │
└─────────────────────────────────────────────────────┘
```

- Bei "Abbrechen": Keine Aktion
- Bei "Neue Kopie erstellen":
  1. Generiere neue ID: `${componentId}_copy` oder `${componentId}_copy_2`, etc.
  2. Setze neuen `name` mit Suffix "(Kopie)"
  3. Speichere als neue Custom Component
  4. **Validiere die Komponente automatisch**
  5. Bei Validierungsfehlern: Warnung anzeigen, dass Nutzer manuell korrigieren muss
  6. Zeige Erfolgsmeldung

---

## Konzeptprüfung gegen aktuellen Code

Das Konzept passt grundsätzlich zur bestehenden Local-Component-Architektur. Die Umsetzung sollte aber an einigen Stellen vom bisherigen Pseudocode abweichen, weil Diagramm-Knoten (`ComponentDataType`) und `ComponentPackage` unterschiedliche Feldnamen verwenden.

### Bestätigte Anknüpfungspunkte

- Die Sidebar-Seite existiert als `src/sidebar/LocalComponentPage.tsx`.
- Die Seite nutzt bereits `useReactFlow()`, `message.useMessage()`, `saveLocalPackage()`, `listLocalPackages()`, `loadLocalPackage()`, `refreshLocalComponents()` und `refreshComponentList()`.
- Lokale Komponenten werden in `src/components/catalog/localComponentStorage.ts` gespeichert.
- `saveLocalPackage()` validiert bereits mit `validateComponentPackage()` und gibt bei Fehlern `null` zurück.
- Die Normalisierung von `ComponentPackage` zu Diagramm-Knoten existiert in `src/components/catalog/normalizeComponent.ts`.
- Ausgewählte Diagramm-Knoten können über `reactFlowInstance.getNodes().filter((node) => node.selected)` gelesen werden.

### Korrekturen am Pseudocode

- Der Button soll laut UX `ImportOutlined` verwenden. Der spätere JSX-Abschnitt darf nicht `CopyOutlined` verwenden.
- Die Integration erfolgt in `LocalComponentPage.tsx`, nicht in einer neuen oder anders benannten Datei.
- Die Rückkonvertierung darf nicht `handle.id`, `handle.border`, `handle.voltage` usw. direkt verwenden. Runtime-Handles nutzen unter anderem:
  - `hid` statt `id`
  - `borderType`, `borderColor`, `borderLineWidth`, `borderRadius` statt `border.*`
  - `Vout`, `VoutDependency`, `tolVmin`, `tolVmax` statt `voltage.*`
  - `prefferedLineWidth` und `prefferedLineDirection` mit bestehender Schreibweise im Runtime-Typ
  - `hideConditions: {selectHID, values}[]`, im Schema aber `{fieldId, values}[]`
- Felder liegen im Diagramm als `inputFields` und `selectFields`; im Package-Schema müssen sie wieder in `component.fields` zusammengeführt werden.
- `simdata` muss in `component.simulation` übernommen werden.
- `physLengthStep` muss in `component.physical.lengthStep` übernommen werden.
- Runtime-Felder wie `applyNodeResizer`, `ledSimulationOptions`, `inputFieldsBox`, `wireInfoForNodeId` usw. gehören in `component.runtime`.
- `componentRef.packageId` ist nur bei Local/Store zuverlässig vorhanden. Für Core-Komponenten muss der Konflikt primär über `component.id` erkannt werden.
- Weil `saveLocalPackage()` bei Validierungsfehlern nicht speichert, muss die automatische Validierung vor dem Speichern ausgeführt werden. Bei Fehlern wird nicht gespeichert und eine Warnung/Fehlermeldung angezeigt. Eine Speicherung ungültiger Komponenten wäre nur mit Änderung an `localComponentStorage.ts` möglich und ist für diesen Plan nicht vorgesehen.
- `ComponentDataType` enthält aktuell kein `assets`-Feld. Eingebettete Bilder liegen nach der Normalisierung praktisch als `image.url`/Data-URL im Diagramm. Eine echte `assets`-Kopie ist nur möglich, wenn die ursprüngliche Package-Quelle erneut geladen werden kann oder Runtime-Daten künftig Asset-Metadaten behalten.

---

## Technische Implementierung

### Datenquelle: Ausgewählte Komponente im Diagramm

Die ausgewählte Komponente ist über den ReactFlow-Store verfügbar:
```ts
const selectedNodes = reactFlowInstance.getNodes().filter((node) => node.selected);
```

### Konvertierung: Diagramm-Knoten → ComponentPackage

Die Komponente im Diagramm (`ComponentDataType`) enthält bereits alle relevanten Daten. Die Konvertierung erfolgt über:

```ts
function diagramNodeToComponentPackage(node: Node<ComponentDataType>): ComponentPackage {
  const data = node.data;
  return {
    schemaVersion: 1,
    source: { type: 'local', packageId: `local-${data.technicalID}` },
    component: {
      id: data.technicalID,
      version: data.technicalVersion,
      display: {
        name: data.name ? { default: data.name } : { default: data.technicalID },
        descriptionShort: data.description ? { default: data.description } : { default: data.technicalID },
        group: data.group,
      },
      geometry: {
        image: data.image,
        noBackgroundImage: data.noBackgroundImage,
        rotation: data.rotation,
        rotatable: data.rotatable,
        resizableX: data.resizableX,
        resizableY: data.resizableY,
        borderWidth: data.borderWidth,
      },
      physical: data.physLengthStep === undefined ? undefined : {
        lengthStep: data.physLengthStep,
      },
      handles: data.handles.map((handle) => ({
        id: handle.hid,
        name: handle.name,
        type: handle.type,
        x: handle.x,
        y: handle.y,
        xalign: handle.xalign,
        yalign: handle.yalign,
        width: handle.width,
        height: handle.height,
        postype: handle.postype,
        position: reactFlowPositionToSchemaPosition(handle.position),
        border: {
          type: handle.borderType,
          color: handle.borderColor,
          lineWidth: handle.borderLineWidth,
          radius: handle.borderRadius,
        },
        functions: handle.functions,
        voltage: {
          out: handle.Vout,
          outDependency: handle.VoutDependency,
          toleranceMin: handle.tolVmin,
          toleranceMax: handle.tolVmax,
        },
        Imax: handle.Imax,
        maxCrossSectionAbsolute: handle.maxCrossSectionAbsolute,
        maxCrossSectionWarning: handle.maxCrossSectionWarning,
        relatedToHandle: handle.relatedToHandle,
        behavior: {
          repeated: handle.repeated === undefined ? undefined : handle.repeated === 'yes',
          repeatAtFirst: handle.repeatAtFirst === undefined ? undefined : handle.repeatAtFirst === 'yes',
          mustBeConnected: handle.mustBeConnected,
          changeColorAutomatically: handle.changeColorAutomatically,
          controllableBy: handle.controllableBy,
          internallyProtected: handle.internallyProtected,
          preferredLineWidth: handle.prefferedLineWidth,
          preferredLineDirection: handle.prefferedLineDirection,
          hideConditions: handle.hideConditions?.map((condition) => ({
            fieldId: condition.selectHID,
            values: condition.values,
          })),
        },
      })),
      fields: convertRuntimeFields(data),
      internalConnections: data.internalConnections,
      simulation: data.simdata,
      runtime: extractRuntimeDefinition(data),
    },
    assets: resolveAssetsIfAvailable(data),
  };
}
```

### ID-Konflikte lösen

```ts
function generateUniqueComponentId(baseId: string, existingIds: Set<string>): string {
  if (!existingIds.has(baseId)) return baseId;
  
  let counter = 1;
  let candidateId = `${baseId}_copy`;
  while (existingIds.has(candidateId)) {
    counter++;
    candidateId = `${baseId}_copy_${counter}`;
  }
  return candidateId;
}
```

### Integration in LocalComponentPage.tsx

Der Button wird in `LocalComponentPage.tsx` eingefügt:

```tsx
<Button
  icon={<ImportOutlined />}
  onClick={handleImportFromDiagram}
>
  {t('sidebar.localComponents.importFromDiagram')}
</Button>
```

### Validierung vor Speicherung

Vor dem Speichern wird die Komponente automatisch validiert:

```ts
const validation = validateComponentPackage(componentPackage);
if (!validation.valid) {
  messageApi.warning(t('sidebar.localComponents.validationFailed'));
  // Optional: Validierungsprobleme anzeigen
} else {
  const id = saveLocalPackage(componentPackage);
  if (id) {
    messageApi.success(t('sidebar.localComponents.importSuccess'));
  }
}
```

### Assets-Behandlung

- **Aktueller Runtime-Stand:** `ComponentDataType` hat kein `assets`-Feld. Eingebettete Bilder bleiben daher zunächst als Data-URL in `geometry.image.url`.
- **Wenn Ursprungspackage auffindbar ist:** Assets können aus dem geladenen Package übernommen werden.
- **URL-Bilder:** Bleiben als URL im `image.url` Feld.

---

## Übersetzungsschlüssel

### Neue Keys in `sidebar.localComponents`

| Key | DE | EN | ZH |
|-----|----|----|-----|
| `importFromDiagram` | Aus Diagramm übernehmen | Import from diagram | 从图表导入 |
| `selectComponentFirst` | Bitte wählen Sie genau eine Komponente im Diagramm aus und klicken Sie dann erneut auf diesen Button. | Please select exactly one component in the diagram and then click this button again. | 请在图表中选择一个组件，然后再次点击此按钮。 |
| `conflictTitle` | Komponente existiert bereits | Component already exists | 组件已存在 |
| `conflictDescription` | Eine benutzerdefinierte Komponente mit der ID "{{id}}" existiert bereits. Möchten Sie eine neue Kopie erstellen? | A custom component with the ID "{{id}}" already exists. Do you want to create a new copy? | ID 为 "{{id}}" 的自定义组件已存在。是否要创建新副本？ |
| `createCopy` | Neue Kopie erstellen | Create new copy | 创建新副本 |
| `cancel` | Abbrechen | Cancel | 取消 |
| `importSuccess` | Komponente als benutzerdefinierte Komponente gespeichert. | Component saved as custom component. | 组件已保存为自定义组件。 |
| `copySuccess` | Kopie als benutzerdefinierte Komponente gespeichert. | Copy saved as custom component. | 副本已保存为自定义组件。 |
| `validationFailed` | Die Komponente hat Validierungsfehler. Bitte korrigieren Sie diese manuell im Komponenten-Editor. | The component has validation errors. Please correct them manually in the component editor. | 组件存在验证错误。请在组件编辑器中手动修正。 |
| `saveFailed` | Komponente konnte nicht gespeichert werden. | Component could not be saved. | 组件无法保存。 |

---

## Detaillierter Implementierungsplan

### Status

- [ ] Phase 1: Hilfsfunktionen für Diagramm-zu-Package-Konvertierung
- [ ] Phase 2: Import-Button und Auswahlprüfung in der Sidebar
- [ ] Phase 3: Konflikterkennung und Kopie-Erstellung
- [ ] Phase 4: Validierung, Speicherung und Aktualisierung
- [ ] Phase 5: Übersetzungen ergänzen
- [ ] Phase 6: Tests, Build und Dokumentationsabgleich

### Phase 1: Hilfsfunktionen für Diagramm-zu-Package-Konvertierung

- [ ] In `src/sidebar/LocalComponentPage.tsx` oder einer neuen nahen Hilfsdatei eine Funktion `diagramNodeToComponentPackage(node)` ergänzen.
- [ ] `ComponentDataType` nach `ComponentPackage` mappen:
  - `technicalID` -> `component.id`
  - `technicalVersion` -> `component.version`
  - `name` -> `component.display.name`
  - `description` -> `component.display.descriptionShort`
  - `group` -> `component.display.group`
  - `image`, `rotation`, `rotatable`, `resizableX`, `resizableY`, `borderWidth`, `noBackgroundImage` -> `component.geometry`
  - `physLengthStep` -> `component.physical.lengthStep`
  - `handles` -> `component.handles`
  - `inputFields` und `selectFields` -> `component.fields`
  - `internalConnections` -> `component.internalConnections`
  - `simdata` -> `component.simulation`
  - Runtime-only Felder -> `component.runtime`
- [ ] Asset-Behandlung realistisch implementieren:
  - Wenn das Ursprungspackage über `componentRef.packageId` lokal geladen werden kann, passende `assets` übernehmen.
  - Wenn keine Package-Assets verfügbar sind, `data.image.url` unverändert in `geometry.image.url` speichern.
  - Keine künstliche Asset-Struktur aus einer unbekannten URL erraten.
- [ ] Handle-Konvertierung explizit implementieren:
  - `hid` -> `id`
  - `borderType`, `borderColor`, `borderLineWidth`, `borderRadius` -> `border`
  - `Vout`, `VoutDependency`, `tolVmin`, `tolVmax` -> `voltage`
  - `repeated`, `repeatAtFirst`, `mustBeConnected`, `changeColorAutomatically`, `controllableBy`, `internallyProtected`, `prefferedLineWidth`, `prefferedLineDirection` -> `behavior`
  - `hideConditions[].selectHID` -> `behavior.hideConditions[].fieldId`
- [ ] Feld-Konvertierung ergänzen:
  - `inputFields` werden zu `type: 'number'`.
  - `selectFields` werden zu `type: 'select'`.
  - Vorhandene UI-Informationen wie `unit`, `color`, `fieldWidth`, `hide`, `showNameIfSelected`, `customImage` werden übernommen.
- [ ] Keine heuristische Rekonstruktion fehlender Daten einbauen. Nur vorhandene Runtime-Daten und sichere Defaults mappen.

### Phase 2: Import-Button und Auswahlprüfung in der Sidebar

- [ ] In `src/sidebar/LocalComponentPage.tsx` `ImportOutlined` aus `@ant-design/icons` importieren.
- [ ] Im bestehenden Button-Bereich unter "Benutzerdefinierte Komponenten" einen kleinen Button `sidebar.localComponents.importFromDiagram` ergänzen.
- [ ] `handleImportFromDiagram` mit `useCallback` ergänzen.
- [ ] Auswahl über `reactFlowInstance.getNodes().filter((node) => node.selected)` ermitteln.
- [ ] Wenn nicht genau ein Knoten ausgewählt ist, `messageApi.info(t('sidebar.localComponents.selectComponentFirst'))` anzeigen und abbrechen.
- [ ] Den ausgewählten Knoten als `Node<ComponentDataType>` behandeln und nur fortfahren, wenn `node.data?.technicalID` vorhanden ist.

### Phase 3: Konflikterkennung und Kopie-Erstellung

- [ ] Bestehende lokale Packages über `listLocalPackages()` und `loadLocalPackage(id)` laden.
- [ ] Konflikt erkennen, wenn:
  - ein lokales Package dieselbe `component.id` hat, oder
  - die ausgewählte Diagramm-Komponente ein `componentRef.packageId` hat und ein lokales Package dieselbe Local-`packageId` besitzt.
- [ ] Für konfliktfreie Übernahme `source: {type: 'local', packageId: uniquePackageId}` setzen.
- [ ] Für Konflikte `Modal.confirm` verwenden:
  - Titel: `sidebar.localComponents.conflictTitle`
  - Beschreibung mit betroffener ID oder Package-ID
  - OK: `sidebar.localComponents.createCopy`
  - Cancel: `sidebar.localComponents.cancel`
- [ ] Bei "Neue Kopie erstellen" eine eindeutige Component-ID erzeugen:
  - Erst `${componentId}_copy`
  - Danach `${componentId}_copy_2`, `${componentId}_copy_3`, usw.
- [ ] Für Kopien auch eine eindeutige `packageId` erzeugen, z. B. `local-${newComponentId}` mit Kollisionsprüfung.
- [ ] Den Anzeigenamen mit "(Kopie)" ergänzen. Falls `display.name` lokalisiert ist, mindestens `default` anpassen.

### Phase 4: Validierung, Speicherung und Aktualisierung

- [ ] Vor dem Speichern `validateComponentPackage(componentPackage)` ausführen.
- [ ] Bei Validierungsfehlern nicht speichern, sondern `messageApi.warning(t('sidebar.localComponents.validationFailed'))` anzeigen.
- [ ] Optional die ersten Validierungsfehler in der Browser-Konsole oder in einer kurzen Meldung ausgeben, ohne die UI zu überladen.
- [ ] Bei gültigem Package `saveLocalPackage(componentPackage)` aufrufen.
- [ ] Wenn `saveLocalPackage()` `null` zurückgibt, `messageApi.error(t('sidebar.localComponents.saveFailed'))` anzeigen.
- [ ] Nach erfolgreichem Speichern `refreshList()` ausführen.
- [ ] Erfolgsmeldung anzeigen:
  - konfliktfrei: `sidebar.localComponents.importSuccess`
  - Kopie: `sidebar.localComponents.copySuccess`
- [ ] Sicherstellen, dass `refreshList()` weiterhin `refreshLocalComponents()` und `refreshComponentList()` triggert.

### Phase 5: Übersetzungen ergänzen

- [ ] In `src/translations/de.json`, `src/translations/en.json`, `src/translations/zh.json` unter `sidebar.localComponents` ergänzen:
  - `importFromDiagram`
  - `selectComponentFirst`
  - `conflictTitle`
  - `conflictDescription`
  - `createCopy`
  - `cancel`
  - `importSuccess`
  - `copySuccess`
  - `validationFailed`
  - `saveFailed`
- [ ] Bestehenden Übersetzungsstil beachten. In den deutschen Dateien werden aktuell teilweise ASCII-Umschreibungen wie `geloescht` genutzt; neue Texte sollten konsistent mit dem umgebenden Abschnitt sein.

### Phase 6: Tests, Build und Dokumentationsabgleich

- [ ] TypeScript/Lint prüfen, mindestens `npm run lint`.
- [ ] Falls vorhanden und sinnvoll, Build ausführen.
- [ ] Manuell testen:
  - Kein Knoten ausgewählt -> Info-Meldung.
  - Mehrere Knoten ausgewählt -> Info-Meldung.
  - Core-Komponente ausgewählt -> lokale Komponente wird erstellt.
  - Bereits lokale Komponente ausgewählt -> Konflikt-Dialog erscheint.
  - Kopie-Erstellung erzeugt neue Component-ID und neue Package-ID.
  - Komponente mit Handles, Feldern und Simulation bleibt nach Import im Local-Component-Bereich nutzbar.
  - Ungültige Komponente wird nicht gespeichert und zeigt Warnung.
- [ ] Diese Konzeptdatei nach Umsetzung aktualisieren:
  - Status abhaken.
  - Abweichungen dokumentieren.
  - Neu gefundene Bugs oder dringende Verbesserungen in `Docs/TODO.MD` eintragen.

---

## Offene Punkte (beantwortet)

1. **Assets (Bilder):** Wenn die Komponente eingebettete Bilder hat (`assets`), müssen diese ebenfalls kopiert werden. → **Ja. Wenn Bild als URL ist, bleibt es als URL.**
2. **Core-Komponenten:** Soll auch eine Core-Komponente als Custom Component übernommen werden können? → **Ja.**
3. **Undo/Redo:** Soll die Aktion undo/redo-fähig sein? → **Nein, man kann immer löschen.**
4. **Validierung:** Soll die übernommene Komponente automatisch validiert werden? → **Ja. Bei Fehlschlagen Meldung geben, dass Nutzer sie manuell korrigieren muss.**

---

## Entscheidungen

1. **ID-Generierung:** Bei Konflikt wird `_copy` angehängt, bei weiteren Konflikten `_copy_2`, `_copy_3`, etc.
2. **Name:** Bei Konflikt wird "(Kopie)" an den Namen angehängt.
3. **Core-Komponenten:** Können übernommen werden (als Kopie).
4. **Speicherung:** Direkt als Local Component, nicht als Draft.
5. **Assets:** Eingebettete Bilder werden kopiert, URL-Bilder bleiben als URL.
6. **Undo/Redo:** Nicht unterstützt, da immer gelöscht werden kann.
7. **Validierung:** Automatisch nach Übernahme. Bei Fehlschlagen: Meldung an Nutzer.
