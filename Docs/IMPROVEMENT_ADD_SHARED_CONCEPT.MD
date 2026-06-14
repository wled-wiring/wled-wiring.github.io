# Verbesserung 2: Geteilte Komponente über Link hinzufügen

## Ziel

In der Sidebar unter **Benutzerdefinierte Komponenten** soll ein Button **Geteilte Komponente hinzufügen** ermöglichen, dass ein Nutzer einen Komponentenlink oder eine Store-ID einfügt und die Komponente importiert, ohne den Link im Browser öffnen zu müssen.

Das Basis-Sharing ist bereits vorhanden:

- lokale Komponenten können über `LocalComponentPage.tsx` geteilt werden
- geteilte Komponenten werden als `?component=<id>` in `App.tsx` geladen
- Wrapper-Erkennung liegt in `src/components/catalog/sharedComponentPackage.ts`
- Store-Helfer liegen in `src/utils/shareStore.ts`

Diese Verbesserung ergänzt einen manuellen Import-Einstieg in der Sidebar und soll dieselbe Import-, Validierungs- und Konfliktlogik wie der URL-Import verwenden.

---

## UX-Flow

### Button

```text
[Neu] [Import JSON] [Aus Diagramm übernehmen] [Geteilte Komponente hinzufügen]
```

- Icon: `CloudDownloadOutlined` aus `@ant-design/icons`
- Position: In der Button-Leiste unter **Benutzerdefinierte Komponenten**
- Button-Text: `sidebar.localComponents.addShared`

### Klick-Verhalten

#### Schritt 1: Modal öffnen

```text
┌─────────────────────────────────────────────────────────┐
│  Geteilte Komponente hinzufügen                         │
│                                                         │
│  Link oder ID einfügen                                  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │ https://wled-wiring.github.io/?component=AbC...   │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  [Abbrechen]  [Hinzufügen]                              │
└─────────────────────────────────────────────────────────┘
```

Die Eingabe akzeptiert:

1. vollständige URL mit `?component=<24-Zeichen-ID>`
2. vollständige URL mit `?link=<24-Zeichen-ID>` als Fallback
3. nackte 24-Zeichen-ID

Beispiel-ID für Dokumentation und Tests:

```text
abc123DEF456ghi789JKL012
```

#### Schritt 2: Link parsen

1. Eingabe trimmen.
2. Wenn Eingabe eine URL ist:
   - `component`-Parameter lesen
   - falls nicht vorhanden: `link`-Parameter lesen
3. Wenn Eingabe keine URL ist:
   - Eingabe direkt als mögliche ID behandeln
4. ID mit `isShareStoreId(id)` validieren.
5. Bei ungültiger Eingabe: `sidebar.localComponents.addSharedInvalidLink` anzeigen.

#### Schritt 3: Laden und Typ erkennen

1. JSON über `getShareStoreRawUrl(id)` laden.
2. Wenn `isSharedComponentPackagePayload(data)`:
   - Komponenten-Importdialog öffnen.
3. Wenn Daten als Diagramm erkennbar sind:
   - Info-Meldung `sidebar.localComponents.addSharedIsDiagram` anzeigen.
   - Kein automatischer Diagrammimport aus der Komponenten-Sidebar.
4. Sonst:
   - Fehlermeldung `sidebar.localComponents.addSharedInvalidComponent` anzeigen.

#### Schritt 4: Importieren

Der eigentliche Komponentenimport muss identisch zum `?component=`-Flow sein:

1. Importdialog mit Komponenten-ID und Name anzeigen.
2. Beim Bestätigen `validateComponentPackage(pkg)` ausführen.
3. Konfliktprüfung gegen vorhandene lokale `component.id`.
4. Kein Konflikt: speichern.
5. Konflikt: Kopie anbieten.
6. Nach Speichern lokale Komponentenliste/Registry aktualisieren.

---

## Technische Implementierung

### Betroffene Dateien

| Datei | Änderung |
|-------|----------|
| `src/sidebar/LocalComponentPage.tsx` | Neuer Button, Eingabe-Modal, Link-Parser, Start des gemeinsamen Importflows |
| `src/App.tsx` | Importlogik nach Möglichkeit in wiederverwendbaren Helfer auslagern oder bewusst synchron halten |
| `src/utils/shareStore.ts` | Vorhandene `isShareStoreId` und `getShareStoreRawUrl` wiederverwenden |
| `src/components/catalog/sharedComponentPackage.ts` | Vorhandenen `isSharedComponentPackagePayload` wiederverwenden |
| `src/components/catalog/localComponentStorage.ts` | Vorhandenes Same-Tab-Update-Event weiter nutzen |
| `src/translations/de.json` | Neue Keys ergänzen |
| `src/translations/en.json` | Neue Keys ergänzen |
| `src/translations/zh.json` | Neue Keys ergänzen |

### Gemeinsame Importlogik

Der aktuelle URL-Import in `App.tsx` enthält bereits:

- Pending-State für Shared Component Payload
- Import-Bestätigungsmodal
- Validierung
- Konfliktdialog
- Kopie-Erstellung
- Speichern über `saveLocalPackage`
- Registry-/Sidebar-Aktualisierung

Für diese Verbesserung gibt es zwei mögliche Umsetzungen:

1. **Bevorzugt:** Wiederverwendbare Hilfsfunktionen extrahieren.
   - Konfliktsuche nach `component.id`
   - Kopie-Erstellung für `ComponentPackage`
   - Anzeigename um `(Kopie)` ergänzen
   - Speichern und Refresh
2. **Akzeptabel für kleinen Scope:** Logik in `LocalComponentPage.tsx` parallel zur `App.tsx`-Logik implementieren, aber mit denselben Funktionen (`loadLocalPackage`, `saveLocalPackage`, `generateUniqueComponentId`, `generateUniquePackageId`) und ohne direkten `localStorage`-Zugriff, wenn `loadLocalPackage` genügt.

Nicht akzeptabel:

- konfliktfrei direkt speichern, ohne Import-Bestätigung
- bestehende Komponente überschreiben
- ungültige Komponentenpackages reparieren oder heuristisch importieren

### State in `LocalComponentPage.tsx`

```ts
const [addSharedModalOpen, setAddSharedModalOpen] = useState(false);
const [addSharedInput, setAddSharedInput] = useState('');
const [addSharedLoading, setAddSharedLoading] = useState(false);
const [pendingSharedPackage, setPendingSharedPackage] = useState<SharedComponentPackagePayload | null>(null);
const [sharedImportModalOpen, setSharedImportModalOpen] = useState(false);
const [sharedConflictModalOpen, setSharedConflictModalOpen] = useState(false);
const [sharedConflictPackage, setSharedConflictPackage] = useState<SharedComponentPackagePayload | null>(null);
const [sharedConflictId, setSharedConflictId] = useState('');
```

Wenn Import- und Konfliktmodal aus `App.tsx` in eine gemeinsame Komponente oder Hook extrahiert werden, können diese States dort liegen.

### Link-Parsing

```ts
const parseSharedComponentInput = (input: string): string | null => {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const id = url.searchParams.get('component') ?? url.searchParams.get('link');
    return id && isShareStoreId(id) ? id : null;
  } catch {
    return isShareStoreId(trimmed) ? trimmed : null;
  }
};
```

### Diagramm-Erkennung

Der Sidebar-Import soll Diagramm-Links erkennen und gezielt ablehnen.

Empfohlene Variante:

```ts
const isLikelyDiagramPayload = (data: unknown): boolean => {
  if (typeof data !== 'object' || data === null) return false;
  const obj = data as Record<string, unknown>;
  return Array.isArray(obj.nodes) && Array.isArray(obj.edges);
};
```

Falls Diagramm-Exports nicht immer top-level `nodes`/`edges` enthalten, soll stattdessen ein sicherer Parse-Versuch mit `parseImportedFlowObject(data)` verwendet werden. Fehler dabei werden nur zur Typ-Erkennung genutzt und nicht als Nutzerfehler angezeigt.

### Handler: Laden

```ts
const handleLoadSharedComponentInput = useCallback(async () => {
  const id = parseSharedComponentInput(addSharedInput);
  if (!id) {
    messageApi.error(t('sidebar.localComponents.addSharedInvalidLink'));
    return;
  }

  setAddSharedLoading(true);
  try {
    const response = await fetch(getShareStoreRawUrl(id));
    if (!response.ok) throw new Error('Shared component could not be loaded');

    const data = await response.json();

    if (isSharedComponentPackagePayload(data)) {
      setPendingSharedPackage(data);
      setSharedImportModalOpen(true);
      setAddSharedModalOpen(false);
      setAddSharedInput('');
      return;
    }

    if (isLikelyDiagramPayload(data)) {
      messageApi.info(t('sidebar.localComponents.addSharedIsDiagram'));
      return;
    }

    messageApi.error(t('sidebar.localComponents.addSharedInvalidComponent'));
  } catch {
    messageApi.error(t('sidebar.localComponents.addSharedLoadFailed'));
  } finally {
    setAddSharedLoading(false);
  }
}, [addSharedInput, messageApi, t]);
```

Wichtig: Das Eingabe-Modal soll bei Ladefehlern offen bleiben, damit der Nutzer die Eingabe korrigieren kann. Es wird nur nach erfolgreichem Erkennen eines Komponentenpayloads geschlossen.

### Handler: Import bestätigen

```ts
const handleConfirmSharedImport = useCallback(() => {
  if (!pendingSharedPackage) return;

  const pkg = pendingSharedPackage.componentPackage;
  const validation = validateComponentPackage(pkg);
  if (!validation.valid) {
    messageApi.warning(t('sidebar.localComponents.validationFailed'));
    setPendingSharedPackage(null);
    setSharedImportModalOpen(false);
    return;
  }

  const existingPackages = listLocalPackages();
  const existingLocalWithSameId = existingPackages
    .map((entry) => loadLocalPackage(entry.id))
    .some((existing) => existing?.component.id === pkg.component.id);

  if (existingLocalWithSameId) {
    setSharedConflictId(pkg.component.id);
    setSharedConflictPackage(pendingSharedPackage);
    setSharedImportModalOpen(false);
    setSharedConflictModalOpen(true);
    return;
  }

  const savedId = saveLocalPackage(pkg);
  if (savedId) {
    refreshList();
    messageApi.success(t('sidebar.localComponents.importSuccess'));
  } else {
    messageApi.error(t('sidebar.localComponents.saveFailed'));
  }

  setPendingSharedPackage(null);
  setSharedImportModalOpen(false);
}, [pendingSharedPackage, refreshList, messageApi, t]);
```

### Handler: Konflikt als Kopie speichern

```ts
const handleCreateSharedCopy = useCallback(() => {
  if (!sharedConflictPackage) return;

  const pkg = structuredClone(sharedConflictPackage.componentPackage);
  const existingPackages = listLocalPackages();
  const existingPackageIds = new Set(existingPackages.map((entry) => entry.id));
  const existingComponentIds = new Set(
    existingPackages
      .map((entry) => loadLocalPackage(entry.id)?.component.id)
      .filter((id): id is string => Boolean(id)),
  );

  const newComponentId = generateUniqueComponentId(pkg.component.id, existingComponentIds);
  const newPackageId = generateUniquePackageId(`local-${newComponentId}`, existingPackageIds);

  pkg.component.id = newComponentId;
  pkg.source = { type: 'local', packageId: newPackageId };

  if (pkg.component.display.name && typeof pkg.component.display.name === 'object') {
    const currentDefault = pkg.component.display.name.default || sharedConflictId;
    pkg.component.display.name = {
      ...pkg.component.display.name,
      default: `${currentDefault} (Kopie)`,
    };
  }

  const savedId = saveLocalPackage(pkg);
  if (savedId) {
    refreshList();
    messageApi.success(t('sidebar.localComponents.copySuccess'));
  } else {
    messageApi.error(t('sidebar.localComponents.saveFailed'));
  }

  setSharedConflictPackage(null);
  setSharedConflictModalOpen(false);
}, [sharedConflictPackage, sharedConflictId, refreshList, messageApi, t]);
```

---

## Übersetzungsschlüssel

### Neue Keys in `sidebar.localComponents`

| Key | DE | EN | ZH |
|-----|----|----|----|
| `addShared` | Geteilte Komponente hinzufügen | Add shared component | 添加共享组件 |
| `addSharedTitle` | Geteilte Komponente hinzufügen | Add shared component | 添加共享组件 |
| `addSharedInput` | Link oder ID einfügen | Paste link or ID | 粘贴链接或 ID |
| `addSharedConfirm` | Hinzufügen | Add | 添加 |
| `addSharedInvalidLink` | Ungültiger Link oder ID. Bitte prüfen Sie die Eingabe. | Invalid link or ID. Please check your input. | 链接或 ID 无效。请检查输入。 |
| `addSharedInvalidComponent` | Der Link enthält keine gültige Komponente. | The link does not contain a valid component. | 该链接不包含有效组件。 |
| `addSharedLoadFailed` | Komponente konnte nicht geladen werden. | Component could not be loaded. | 无法加载组件。 |
| `addSharedIsDiagram` | Der Link enthält ein Diagramm, keine Komponente. | The link contains a diagram, not a component. | 该链接包含图表，而非组件。 |

### Wiederzuverwenden

- `message.componentImportTitle`
- `message.componentImportDescription`
- `message.componentImportQuestion`
- `message.componentImportAdd`
- `sidebar.localComponents.cancel`
- `sidebar.localComponents.conflictTitle`
- `sidebar.localComponents.conflictDescription`
- `sidebar.localComponents.createCopy`
- `sidebar.localComponents.importSuccess`
- `sidebar.localComponents.copySuccess`
- `sidebar.localComponents.validationFailed`
- `sidebar.localComponents.saveFailed`

---

## Offene Punkte (beantwortet)

1. **Konfliktlösung:** Bei direktem Link-Import gibt es keinen Diagramm-Node.  
   **Lösung:** Konfliktlösung muss `ComponentPackage` verarbeiten. Entweder separater Shared-Conflict-Handler oder gemeinsamer Package-basierter Helper.

2. **Diagramm-Erkennung:** Wenn der Link ein Diagramm enthält.  
   **Lösung:** Info-Meldung `addSharedIsDiagram`; kein automatischer Diagrammimport aus der Komponenten-Sidebar.

3. **Bestätigungsdialog:** Soll man direkt speichern?  
   **Lösung:** Nein. Gleicher bewusster Importdialog wie beim `?component=`-Link.

4. **Fehler im Ladeprozess:** Soll das Eingabemodal schließen?  
   **Lösung:** Nein. Bei ungültiger Eingabe, Netzwerkfehler oder falschem Payload bleibt es offen.

---

## Entscheidungen

1. Eingabe akzeptiert vollständige URL oder nackte 24-Zeichen-ID.
2. `?link=` wird als Fallback akzeptiert, aber nur für Store-IDs.
3. Diagramm-Links werden erkannt und mit Info-Meldung abgelehnt.
4. Import erfolgt nicht automatisch, sondern über Bestätigungsdialog.
5. Konflikte überschreiben nie vorhandene Komponenten.
6. Kopien verwenden `generateUniqueComponentId` und `generateUniquePackageId`.
7. Icon: `CloudDownloadOutlined`.

---

## Implementierungsplan

| Schritt | Status | Beschreibung |
|---------|--------|--------------|
| 1 | Erledigt | `CloudDownloadOutlined` importieren und Button in `LocalComponentPage.tsx` ergänzen |
| 2 | Erledigt | Add-Shared-Eingabemodal mit `Input` und Loading-State ergänzen |
| 3 | Erledigt | `parseSharedComponentInput` implementieren |
| 4 | Erledigt | Store-JSON über `getShareStoreRawUrl` laden |
| 5 | Erledigt | Komponentenpayload, Diagrammpayload und ungültigen Payload unterscheiden |
| 6 | Erledigt | Shared-Komponenten-Importdialog aus URL-Flow wiederverwenden oder lokal äquivalent implementieren |
| 7 | Erledigt | Konfliktlösung für `ComponentPackage` statt `Node` ergänzen |
| 8 | Erledigt | Übersetzungen in DE/EN/ZH ergänzen |
| 9 | Erledigt | Manuelle Tests durchführen und Konzeptstatus aktualisieren |

---

## Manuelle Prüfmatrix

| Fall | Erwartung |
|------|-----------|
| Gültige `?component=<id>` URL einfügen | Komponenten-Importdialog erscheint |
| Gültige `?link=<id>` URL mit Komponentenpayload einfügen | Komponenten-Importdialog erscheint |
| Nackte gültige ID einfügen | Komponenten-Importdialog erscheint |
| Ungültige ID einfügen | `addSharedInvalidLink`, Modal bleibt offen |
| ID existiert nicht im Store | `addSharedLoadFailed`, Modal bleibt offen |
| ID zeigt auf Diagramm | `addSharedIsDiagram`, kein Import |
| ID zeigt auf ungültiges JSON/Payload | `addSharedInvalidComponent` oder `addSharedLoadFailed` |
| Komponente ohne Konflikt bestätigen | Komponente wird gespeichert und Sidebar aktualisiert |
| Komponente mit gleicher `component.id` bestätigen | Konfliktdialog erscheint |
| Konflikt als Kopie speichern | Neue eindeutige Komponente wird gespeichert |

---

## Abschlusskriterien

Die Verbesserung gilt als abgeschlossen, wenn:

1. Der neue Button in der lokalen Komponenten-Sidebar sichtbar ist.
2. URL und nackte ID korrekt geparst werden.
3. Nur gültige Shared-Component-Payloads importiert werden.
4. Diagramm-Links gezielt abgelehnt werden.
5. Import- und Konfliktverhalten dem `?component=`-Flow entspricht.
6. DE/EN/ZH Übersetzungen vollständig sind.
7. `npm run lint` und `npm run build` erfolgreich laufen.
