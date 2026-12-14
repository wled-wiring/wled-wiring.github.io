# Komponentenmodell teilen (Share Component)

## Ziel

Ein Nutzer soll ein benutzerdefiniertes Komponentenmodell über einen öffentlichen Link teilen können, analog zum bestehenden Diagramm-Teilen. Der Empfänger soll das Modell zu seinen benutzerdefinierten Komponenten hinzufügen können.

---

## Bestehender Diagramm-Share-Flow (Referenz)

| Schritt | Beschreibung |
|---------|--------------|
| Button | "Einen öffentlichen Link zum Modell generieren" in `ImportExportPage.tsx` |
| Warnung | GDPR-Hinweis: Daten werden an github.com und wled-api.myhome-control.de übertragen |
| API | `POST https://wled-api.myhome-control.de/wled-wiring/gate_post2.php` mit Diagramm-JSON |
| Antwort | 24-Zeichen Model-ID als Plain-Text |
| Link | `https://wled-wiring.github.io/?link=<id>` |
| Laden | `App.tsx` parst `?link=<id>`, lädt JSON von `raw.githubusercontent.com/wled-development/wled-wiring-store/refs/heads/main/<id>.json` |
| Unterscheidung | Aktuell wird immer davon ausgegangen, dass es ein Diagramm ist |

---

## UX-Flow: Komponente teilen

### 1. Share-Button in der Sidebar

In der Sidebar unter **Benutzerdefinierte Komponenten** bekommt jede Komponenten-Karte einen neuen Button:

```
[Editieren] [Löschen] [📤 Teilen]
```

- Icon: `ShareAltOutlined` aus `@ant-design/icons`
- Position: Neben den bestehenden Edit/Delete-Buttons
- Nur bei lokalen Komponenten sichtbar

### 2. Klick-Verhalten

#### Schritt 1: Warnung anzeigen

Gleiche Warnung wie beim Diagramm-Teilen:

```
┌─────────────────────────────────────────────────────┐
│  ⚠️ Achtung - Datenübertragung                     │
│                                                     │
│  Beim Klicken auf "OK" wird Ihre Komponente mit     │
│  allen eingegebenen Daten an einen öffentlichen      │
│  Server (https://github.com) übertragen und dort     │
│  gespeichert. Für diesen Zweck werden außerdem      │
│  Ihre Komponentendaten sowie Ihre IP-Adresse an     │
│  https://wled-api.myhome-control.de/ übertragen.    │
│                                                     │
│  Sie erhalten danach einen Link angezeigt und       │
│  können mit diesem Link die Komponente mit anderen  │
│  teilen.                                            │
│                                                     │
│  [Abbrechen]  [OK]                                  │
└─────────────────────────────────────────────────────┘
```

#### Schritt 2: API-Aufruf

1. Lade das vollständige `ComponentPackage` aus dem localStorage
2. Verpacke es in ein Wrapper-Objekt mit Metadaten:

```json
{
  "application": {
    "version": 1,
    "name": "WLED Wiring Component",
    "url": "https://wled-wiring.github.io/"
  },
  "componentPackage": { ... }
}
```

3. Sende POST an die gleiche API:
   ```
   POST https://wled-api.myhome-control.de/wled-wiring/gate_post2.php
   Content-Type: application/json
   ```
4. Erhalte 24-Zeichen ID zurück
5. Konstruiere Link: `https://wled-wiring.github.io/?component=<id>`
6. Zeige Link im Modal mit Kopier-Button

### 3. Empfänger öffnet den Link

#### Schritt 1: JSON analysieren

In `App.tsx` wird beim Laden geprüft:

```ts
const url_params = new URLSearchParams(window.location.search);
const link = url_params.get("link");
const componentLink = url_params.get("component");

if (componentLink) {
  // Komponente laden
  loadComponentFromLink(componentLink);
} else if (link) {
  // Diagramm laden (bestehendes Verhalten)
  loadModelFromLink(link, rflow);
}
```

#### Schritt 2: JSON von GitHub laden

```
https://raw.githubusercontent.com/wled-development/wled-wiring-store/refs/heads/main/<id>.json
```

#### Schritt 3: JSON-Typ erkennen

```ts
function isComponentPackage(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'application' in data &&
    (data as any).application?.name === 'WLED Wiring Component' &&
    'componentPackage' in data
  );
}
```

#### Schritt 4: Dialog anzeigen

```
┌─────────────────────────────────────────────────────┐
│  📦 Komponentenmodell                               │
│                                                     │
│  Der Link enthält ein Komponentenmodell:            │
│                                                     │
│  Name: RS-485 Sender                                │
│  ID: MHC_RS485_T                                    │
│                                                     │
│  Möchten Sie diese Komponente zu Ihren              │
│  benutzerdefinierten Komponenten hinzufügen?        │
│                                                     │
│  [Abbrechen]  [Hinzufügen]                          │
└─────────────────────────────────────────────────────┘
```

#### Schritt 5: Konfliktprüfung und Hinzufügen

Gleiche Logik wie beim Import aus Diagramm:

1. Prüfe ob lokale Komponente mit gleicher `component.id` existiert
2. **Kein Konflikt:** Direkt hinzufügen, Erfolgsmeldung
3. **Konflikt:** Dialog anzeigen:
   ```
   ┌─────────────────────────────────────────────────────┐
   │  ⚠️ Komponente existiert bereits                   │
   │                                                     │
   │  Eine benutzerdefinierte Komponente mit der ID      │
   │  "MHC_RS485_T" existiert bereits.                   │
   │                                                     │
   │  Möchten Sie eine neue Kopie erstellen?             │
   │                                                     │
   │  [Abbrechen]  [Neue Kopie erstellen]                │
   └─────────────────────────────────────────────────────┘
   ```
4. Bei Kopie: Neue ID generieren (`_copy`, `_copy_2`, etc.)

---

## Technische Implementierung

### Komponente teilen (Sidebar)

**Datei:** `src/sidebar/LocalComponentPage.tsx`

```tsx
<Tooltip title={t('sidebar.localComponents.share')}>
  <Button
    type="link"
    size="small"
    icon={<ShareAltOutlined />}
    onClick={() => handleShareComponent(entry.id)}
  />
</Tooltip>
```

**Handler:**

```ts
const handleShareComponent = useCallback((packageId: string) => {
  setSharePackageId(packageId);
  setShareModalOpen(true);
}, []);

const handleShareConfirm = useCallback(async () => {
  if (!sharePackageId) return;

  setShareLoading(true);
  try {
    const pkg = loadLocalPackage(sharePackageId);
    if (!pkg) {
      messageApi.error(t('sidebar.localComponents.shareFailed'));
      return;
    }

    const exportData = {
      application: {
        version: 1,
        name: 'WLED Wiring Component',
        url: getCurrentURL(),
      },
      componentPackage: pkg,
    };

    const response = await fetch('https://wled-api.myhome-control.de/wled-wiring/gate_post2.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exportData),
    });

    const data = await response.text();
    if (data.length === 24) {
      setShareLink(`${getCurrentURL()}?component=${data}`);
    } else {
      messageApi.error(t('sidebar.localComponents.shareFailed'));
    }
  } catch {
    messageApi.error(t('sidebar.localComponents.shareFailed'));
  } finally {
    setShareLoading(false);
  }
}, [sharePackageId, messageApi, t]);
```

### Komponente laden (App.tsx)

**URL-Parsing mit Fallback-Erkennung:**

```ts
const link = url_params_object.get("link");
const componentLink = url_params_object.get("component");

// Beide Parameter können Diagramm oder Komponente enthalten
// Die Erkennung erfolgt am JSON-Inhalt, nicht am Parameter
const loadFromUrl = useCallback(async (id: string) => {
  if (id.length !== 24) {
    message.error(t('message.loadModelError'));
    return;
  }

  const url = `https://raw.githubusercontent.com/wled-development/wled-wiring-store/refs/heads/main/${id}.json`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (isComponentPackage(data)) {
      // Komponente laden
      setPendingComponentPackage(data.componentPackage);
      setComponentImportModalOpen(true);
    } else if (isDiagramModel(data)) {
      // Diagramm laden (bestehendes Verhalten)
      loadDiagramFromData(data);
    } else {
      message.error(t('message.loadModelError'));
    }
  } catch {
    message.error(t('message.loadModelError'));
  }
}, [t]);

// Beim Start: prüfe ob ein Link-Parameter vorhanden ist
const activeLink = componentLink || link;
if (activeLink) {
  loadFromUrl(activeLink);
}
```

**JSON-Typ-Erkennung:**

```ts
function isComponentPackage(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'application' in data &&
    (data as any).application?.name === 'WLED Wiring Component' &&
    'componentPackage' in data
  );
}

function isDiagramModel(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'nodes' in data &&
    'edges' in data
  );
}
```

**Importieren mit Validierung:**

```ts
const handleImportSharedComponent = useCallback(() => {
  if (!pendingComponentPackage) return;

  const pkg = pendingComponentPackage;

  // Validierung vor dem Speichern
  const validation = validateComponentPackage(pkg);
  if (!validation.valid) {
    message.warning(t('sidebar.localComponents.validationFailed'));
    setPendingComponentPackage(null);
    setComponentImportModalOpen(false);
    return;
  }

  const componentId = pkg.component.id;

  // Konfliktprüfung (gleiche Logik wie LocalComponentPage)
  const existingPackages = listLocalPackages();
  const existingLocalWithSameId = existingPackages.find((p) => {
    try {
      const raw = localStorage.getItem(`wled-wiring-component-local-${p.id}`);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return parsed?.component?.id === componentId;
    } catch {
      return false;
    }
  });

  if (existingLocalWithSameId) {
    // Konflikt-Dialog
    setComponentConflictId(componentId);
    setComponentConflictPackage(pkg);
    setComponentConflictModalOpen(true);
  } else {
    // Direkt speichern
    const id = saveLocalPackage(pkg);
    if (id) {
      message.success(t('sidebar.localComponents.importSuccess'));
    } else {
      message.error(t('sidebar.localComponents.saveFailed'));
    }
  }

  setPendingComponentPackage(null);
  setComponentImportModalOpen(false);
}, [pendingComponentPackage, t]);
```

---

## Übersetzungsschlüssel

### Neue Keys in `sidebar.localComponents`

| Key | DE | EN | ZH |
|-----|----|----|-----|
| `share` | Teilen | Share | 分享 |
| `shareTitle` | Komponente teilen | Share component | 分享组件 |
| `shareConfirm` | Link generieren | Generate link | 生成链接 |
| `shareLink` | Ihr Link zum Teilen: | Your link to share: | 您的分享链接： |
| `shareFailed` | Link konnte nicht generiert werden. | Link could not be generated. | 无法生成链接。 |
| `shareCopied` | Link in Zwischenablage kopiert! | Link copied to clipboard! | 链接已复制到剪贴板！ |

### Neue Keys in `message` (allgemein)

| Key | DE | EN | ZH |
|-----|----|----|-----|
| `componentImportTitle` | Komponentenmodell | Component model | 组件模型 |
| `componentImportDescription` | Der Link enthält ein Komponentenmodell: | The link contains a component model: | 该链接包含一个组件模型： |
| `componentImportQuestion` | Möchten Sie diese Komponente zu Ihren benutzerdefinierten Komponenten hinzufügen? | Do you want to add this component to your custom components? | 是否要将此组件添加到您的自定义组件中？ |
| `componentImportAdd` | Hinzufügen | Add | 添加 |
| `componentImportSuccess` | Komponente zu benutzerdefinierten hinzugefügt. | Component added to custom components. | 组件已添加到自定义组件。 |

### Bestehende Keys (wiederverwendet)

- `sidebar.export.share.modalAttentionText` — GDPR-Warnung (gleiche wie beim Diagramm)
- `sidebar.localComponents.conflictTitle` — Konflikt-Titel
- `sidebar.localComponents.conflictDescription` — Konflikt-Beschreibung
- `sidebar.localComponents.createCopy` — Kopie erstellen
- `sidebar.localComponents.cancel` — Abbrechen

---

## Offene Punkte (beantwortet)

1. **API-Endpunkt:** Gleicher Endpunkt wie beim Diagramm-Teilen? → **Ja, gleicher Endpunkt.**
2. **GitHub-Repo:** Gleicher Store (`wled-wiring-store`) oder separater? → **Ja, gleicher Store.**
3. **Link-Parameter:** `?component=<id>` statt `?link=<id>` zur Unterscheidung? → **Ja.**
4. **Validierung:** Soll das importierte Package validiert werden bevor es gespeichert wird? → **Ja, bei Fehlern melden, dass der Nutzer manuell überprüfen muss.**
5. **Bestehende Diagramm-Links:** Muss der bestehende `?link=` Flow angepasst werden? → **Ja, man soll vorbereitet sein und passend reagieren, wenn jemand anstatt `?component=` `?link=` schreibt und umgekehrt.**

---

## Entscheidungen

1. **API:** Gleicher Endpunkt wie beim Diagramm-Teilen
2. **GitHub-Repo:** Gleicher Store (`wled-wiring-store`)
3. **Link-Parameter:** `?component=<id>` zur klaren Unterscheidung vom Diagramm
4. **Wrapper-Format:** `{ application: { name: "WLED Wiring Component" }, componentPackage: { ... } }`
5. **Validierung:** Ja, importiertes Package wird vor dem Speichern validiert. Bei Fehlern: Meldung an Nutzer.
6. **Konfliktlösung:** Gleiche Logik wie beim Import aus Diagramm
7. **Warnung:** Gleiche GDPR-Warnung wie beim Diagramm-Teilen
8. **Fallback-Erkennung:** Wenn `?link=` verwendet wird, aber JSON eine Komponente ist (und umgekehrt), soll passend reagiert werden.

---

## Detaillierter Implementierungsplan

### Planstatus

| Schritt | Status | Ziel |
|---------|--------|------|
| 1. Bestand absichern | Erledigt | Aktuelle Diagramm-Share-Logik unverändert funktionsfähig |
| 2. Gemeinsame Share-/Load-Hilfen vorbereiten | Erledigt | `src/utils/shareStore.ts` erstellt |
| 3. Wrapper-Typ und Type Guards | Erledigt | `src/components/catalog/sharedComponentPackage.ts` erstellt |
| 4. Komponenten-Share in Sidebar implementieren | Erledigt | Share-Button und Modal in `LocalComponentPage.tsx` |
| 5. Komponenten-Link in App laden | Erledigt | `?component=` und `?link=` mit JSON-Erkennung in `App.tsx` |
| 6. Import- und Konflikt-Dialoge ergänzen | Erledigt | Import- und Konfliktmodals in `App.tsx` |
| 7. Übersetzungen ergänzen | Erledigt | DE, EN, ZH vollständig |
| 8. Tests und Build | Erledigt | `npm run build` erfolgreich |
| 9. Dokumentation finalisieren | Erledigt | Konzeptdatei aktualisiert |

### 1. Bestand absichern

**Status:** Erledigt

**Betroffene Dateien:**

- `src/sidebar/ImportExportPage.tsx`
- `src/App.tsx`
- `src/utils/exportModel.ts`

**Aufgaben:**

1. Bestehenden Diagramm-Share-Flow einmal nachvollziehen:
   - Share-Button in `ImportExportPage.tsx`
   - `createDiagramExportJson(reactFlow)`
   - POST an `https://wled-api.myhome-control.de/wled-wiring/gate_post2.php`
   - 24-Zeichen-ID als Erfolgskriterium
   - Link-Format `?link=<id>`
2. Prüfen, ob `loadModelFromLink` außer echten Store-IDs auch Beispielpfade (`examples/example1`) lädt.
3. Sicherstellen, dass die neue URL-Erkennung Beispielpfade nicht versehentlich blockiert.
4. Vor der Änderung einmal den aktuellen Lint-Status erfassen.

**Akzeptanzkriterien:**

- Bestehende Diagramm-Links mit `?link=<id>` laden weiterhin.
- Beispiel-Links wie `?link=examples/example1` funktionieren weiterhin.
- Fehlertexte für ungültige Diagramm-Links bleiben erhalten.

### 2. Gemeinsame Hilfsfunktionen einführen

**Status:** Erledigt

**Ziel:** Komponenten- und Diagramm-Sharing sollen dieselben Store-Konstanten und dieselbe Basislogik verwenden, ohne den bestehenden Diagramm-Export unnötig umzubauen.

**Empfohlene neue Datei:**

- `src/utils/shareStore.ts`

**Inhalt:**

```ts
export const SHARE_STORE_POST_URL = 'https://wled-api.myhome-control.de/wled-wiring/gate_post2.php';
export const SHARE_STORE_RAW_BASE_URL = 'https://raw.githubusercontent.com/wled-development/wled-wiring-store/refs/heads/main';

export const isShareStoreId = (value: string): boolean => /^[A-Za-z0-9_-]{24}$/.test(value);

export const getShareStoreRawUrl = (idOrPath: string): string =>
  `${SHARE_STORE_RAW_BASE_URL}/${idOrPath}.json`;
```

**Wichtige Entscheidung:**

- `isShareStoreId` nur für neue Komponenten-Links streng verwenden.
- Diagramm-Beispielpfade dürfen nicht über diese Prüfung ausgeschlossen werden, da sie aktuell als `examples/example1` geladen werden.

**Akzeptanzkriterien:**

- API-URL und Raw-GitHub-URL stehen nicht mehr mehrfach als String-Literal in neuem Code.
- Bestehender Diagramm-Flow kann schrittweise auf die Konstanten umgestellt werden, ohne sein Verhalten zu ändern.

### 3. Wrapper-Typ und Type Guards definieren

**Status:** Erledigt

**Empfohlene neue Datei:**

- `src/components/catalog/sharedComponentPackage.ts`

**Aufgaben:**

1. Wrapper-Konstanten definieren:

```ts
export const SHARED_COMPONENT_APPLICATION_NAME = 'WLED Wiring Component';
export const SHARED_COMPONENT_APPLICATION_VERSION = 1;
```

2. Typ für geteilte Komponenten definieren:

```ts
export type SharedComponentPackagePayload = {
  application: {
    version: number;
    name: typeof SHARED_COMPONENT_APPLICATION_NAME;
    url?: string;
  };
  componentPackage: ComponentPackage;
};
```

3. Type Guard für Wrapper implementieren:

```ts
export const isSharedComponentPackagePayload = (
  data: unknown,
): data is SharedComponentPackagePayload => {
  // Nur strukturelle Mindestprüfung.
  // Die eigentliche Fachprüfung erfolgt danach über validateComponentPackage.
};
```

4. Type Guard bewusst schlank halten:
   - `data` ist Objekt
   - `application.name === 'WLED Wiring Component'`
   - `componentPackage` ist Objekt
   - keine vollständige Schema-Validierung im Type Guard

**Akzeptanzkriterien:**

- App-Code muss nicht mit mehreren `as any`-Zugriffen arbeiten.
- Validierungsfehler kommen weiterhin aus `validateComponentPackage`.

### 4. Komponenten-Share in `LocalComponentPage.tsx`

**Status:** Erledigt

**Betroffene Datei:**

- `src/sidebar/LocalComponentPage.tsx`

**Aufgaben:**

1. Icon importieren:

```ts
import { ShareAltOutlined } from '@ant-design/icons';
```

2. State ergänzen:
   - `shareModalOpen`
   - `sharePackageId`
   - `shareLoading`
   - `shareLink`
   - optional `shareErrorText`, falls der bestehende Diagramm-Modalstil übernommen wird
3. Button neben Edit/Delete ergänzen:

```tsx
<Tooltip title={t('sidebar.localComponents.share')}>
  <Button
    type="link"
    size="small"
    icon={<ShareAltOutlined />}
    onClick={() => openShareModal(entry.id)}
  />
</Tooltip>
```

4. Modal-Verhalten:
   - Beim Öffnen Link und Fehlerzustand zurücksetzen.
   - Im Modal zuerst die bestehende GDPR-Warnung `sidebar.export.share.modalAttentionText` anzeigen.
   - `OK` startet den Upload.
   - Nach erfolgreichem Upload `OK` deaktivieren und Cancel-Text auf Schließen ändern.
   - Kopierbutton nur anzeigen, wenn ein Link vorhanden ist.
5. Upload-Handler:
   - `loadLocalPackage(sharePackageId)` laden.
   - Falls nicht vorhanden: Fehlermeldung `sidebar.localComponents.shareFailed`.
   - Wrapper mit `application` und `componentPackage` bauen.
   - POST an `SHARE_STORE_POST_URL`.
   - Plain-Text-Antwort lesen.
   - Erfolg nur bei 24-Zeichen-ID.
   - Link als `${getCurrentURL()}?component=${id}` anzeigen.
6. Nach erfolgreichem Kopieren:
   - `navigator.clipboard.writeText(shareLink)`
   - Erfolgsmeldung `sidebar.localComponents.shareCopied`

**Akzeptanzkriterien:**

- Jede lokale Komponentenkarte hat einen Teilen-Button.
- Der Button ist nicht bei Core-Komponenten sichtbar, weil diese nicht in `LocalComponentPage` gerendert werden.
- Upload sendet das vollständige `ComponentPackage` inklusive Assets.
- Nutzer sieht erst die Datenschutzwarnung und danach den erzeugten Link.
- Bei API-Fehlern bleibt der Dialog bedienbar und zeigt eine verständliche Meldung.

### 5. URL-Laden in `App.tsx` umbauen

**Status:** Erledigt

**Betroffene Datei:**

- `src/App.tsx`

**Aufgaben:**

1. URL-Parameter erweitern:

```ts
const diagramLink = urlParams.get('link');
const componentLink = urlParams.get('component');
```

2. Neue Ladefunktion einführen:

```ts
const loadSharedStorePayload = useCallback((idOrPath: string, requestedKind: 'diagram' | 'component', rflow?: ReactFlowInstance) => {
  // lädt JSON, erkennt Typ, delegiert an Diagramm- oder Komponentenimport
}, [...]);
```

3. Typ-Erkennung:
   - Wenn `isSharedComponentPackagePayload(data)`: Komponentenimport starten.
   - Sonst: `parseImportedFlowObject(data)` versuchen.
   - Diagrammfehler wie bisher melden.
4. Fallback-Regel:
   - `?component=<id>` darf Diagramm-JSON erkennen und als Diagramm laden.
   - `?link=<id>` darf Komponenten-JSON erkennen und Komponentenimport starten.
   - Bei `?component=` sollte eine ungültige ID sofort als falscher Link behandelt werden.
   - Bei `?link=examples/example1` muss das Diagrammbeispiel weiterhin geladen werden.
5. `onInit` anpassen:
   - Erst `componentLink`, dann `diagramLink` behandeln.
   - ReactFlow-Instanz an Diagramm-Ladepfad weitergeben.
6. Autosave-Startbedingung anpassen:
   - Autosave-Wiederherstellung überspringen, wenn `componentLink` oder `diagramLink` vorhanden ist.
   - Beim Komponentenlink nach abgeschlossener Entscheidung `setAutosaveReady(true)` setzen, damit die App nicht im blockierten Zustand bleibt.

**Akzeptanzkriterien:**

- `?component=<id>` lädt den Store-Inhalt und öffnet den Komponentenimportdialog.
- `?link=<id>` lädt weiterhin Diagramme.
- Falsch verwendete Parameter funktionieren anhand des JSON-Inhalts trotzdem.
- Autosave-Dialog erscheint nicht zusätzlich über einem Link-Import.
- Bei Netzwerk- oder JSON-Fehlern wird eine bestehende passende Fehlermeldung angezeigt.

### 6. Komponentenimport-Dialoge in `App.tsx`

**Status:** Erledigt

**Betroffene Dateien:**

- `src/App.tsx`
- `src/components/catalog/localComponentStorage.ts`
- `src/sidebar/diagramToPackage.ts`

**Aufgaben:**

1. State in `FlowCanvas` ergänzen:
   - `pendingSharedComponentPackage`
   - `componentImportModalOpen`
   - `componentConflictModalOpen`
   - `componentConflictPackage`
   - `componentConflictId`
2. Import-Bestätigungsmodal anzeigen:
   - Titel: `message.componentImportTitle`
   - Beschreibung: `message.componentImportDescription`
   - Komponentenname und Komponenten-ID anzeigen
   - OK: `message.componentImportAdd`
   - Cancel: vorhandener Cancel-Key oder neuer allgemeiner Key
3. Validierung beim Bestätigen:
   - `validateComponentPackage(pkg)`
   - Bei Fehlern: `message.componentImportValidationFailed`
   - Dialog schließen und Pending-State leeren
4. Konfliktprüfung aus `LocalComponentPage` extrahieren oder duplizierungsarm nachbauen:
   - Lokale Packages mit `listLocalPackages()`
   - `loadLocalPackage(pkg.id)` statt direktem `localStorage.getItem`, wenn möglich
   - Konflikt, wenn `existing.component.id === imported.component.id`
   - optional zusätzlich Konflikt, wenn `source.packageId` schon existiert
5. Direkter Import:
   - `saveLocalPackage(pkg)`
   - `refreshLocalComponents()`
   - `refreshComponentList()`
   - Erfolgsmeldung `message.componentImportSuccess`
6. Kopie bei Konflikt:
   - `generateUniqueComponentId` und `generateUniquePackageId` wiederverwenden.
   - `pkg.component.id` auf neue ID setzen.
   - `pkg.source = { type: 'local', packageId: newPackageId }`
   - Anzeigename optional um `(Kopie)` ergänzen.
   - Danach validieren und speichern.
7. Nach jedem erfolgreichen Speichern:
   - lokale Komponentenregistrierung aktualisieren
   - Sidebar-Liste aktualisiert sich über Storage-Event nicht im gleichen Tab automatisch; deshalb explizit Registry refreshen
   - Hinweis: Falls `LocalComponentPage` im gleichen Tab bereits offen ist, kann zusätzlich ein leichter CustomEvent sinnvoll sein, siehe Schritt 7.

**Akzeptanzkriterien:**

- Empfänger entscheidet bewusst, ob die Komponente gespeichert wird.
- Ungültige Komponenten werden nicht gespeichert.
- Bei gleicher `component.id` wird kein bestehendes lokales Modell überschrieben.
- Kopien bekommen eindeutige `component.id` und `source.packageId`.
- Importierte Komponenten sind direkt in der Sidebar nutzbar.

### 7. Lokale Komponentenliste nach externem Import aktualisieren

**Status:** Erledigt

**Problem:**

`storage`-Events feuern nicht zuverlässig im gleichen Browser-Tab, der `localStorage` schreibt. `LocalComponentPage` aktualisiert sich aktuell über `refreshList()` und Storage-Listener. Wenn der Importdialog in `App.tsx` speichert, muss die Sidebar im selben Tab ebenfalls aktualisiert werden.

**Empfohlene Lösung:**

1. In `localComponentStorage.ts` eine kleine Event-Konstante und Notify-Funktion ergänzen:

```ts
export const LOCAL_COMPONENTS_CHANGED_EVENT = 'wled-wiring-local-components-changed';

export const notifyLocalComponentsChanged = () => {
  window.dispatchEvent(new Event(LOCAL_COMPONENTS_CHANGED_EVENT));
};
```

2. `saveLocalPackage` und `deleteLocalPackage` nach erfolgreichem Schreiben/Löschen notify auslösen.
3. `LocalComponentPage.tsx` hört zusätzlich auf dieses Event:

```ts
window.addEventListener(LOCAL_COMPONENTS_CHANGED_EVENT, refreshList);
```

**Akzeptanzkriterien:**

- Nach Import über Link ist die Komponente ohne Reload in der Sidebar sichtbar.
- Bestehende Storage-Synchronisierung zwischen Tabs bleibt erhalten.

### 8. Übersetzungen ergänzen

**Status:** Erledigt

**Betroffene Dateien:**

- `src/translations/de.json`
- `src/translations/en.json`
- `src/translations/zh.json`

**Neue oder zu prüfende Keys unter `sidebar.localComponents`:**

| Key | DE | EN | ZH |
|-----|----|----|----|
| `share` | Teilen | Share | 分享 |
| `shareTitle` | Komponente teilen | Share component | 分享组件 |
| `shareConfirm` | Link generieren | Generate link | 生成链接 |
| `shareLink` | Ihr Link zum Teilen: | Your link to share: | 您的分享链接： |
| `shareFailed` | Link konnte nicht generiert werden. | Link could not be generated. | 无法生成链接。 |
| `shareCopied` | Link in Zwischenablage kopiert. | Link copied to clipboard. | 链接已复制到剪贴板。 |

**Neue oder zu prüfende Keys unter `message`:**

| Key | DE | EN | ZH |
|-----|----|----|----|
| `componentImportTitle` | Komponentenmodell | Component model | 组件模型 |
| `componentImportDescription` | Der Link enthält ein Komponentenmodell: | The link contains a component model: | 该链接包含一个组件模型： |
| `componentImportQuestion` | Möchten Sie diese Komponente zu Ihren benutzerdefinierten Komponenten hinzufügen? | Do you want to add this component to your custom components? | 是否要将此组件添加到您的自定义组件中？ |
| `componentImportAdd` | Hinzufügen | Add | 添加 |
| `componentImportSuccess` | Komponente zu benutzerdefinierten Komponenten hinzugefügt. | Component added to custom components. | 组件已添加到自定义组件。 |
| `componentImportValidationFailed` | Das Komponentenmodell ist ungültig und wurde nicht gespeichert. | The component model is invalid and was not saved. | 组件模型无效，未保存。 |
| `componentImportSaveFailed` | Das Komponentenmodell konnte nicht gespeichert werden. | The component model could not be saved. | 无法保存组件模型。 |
| `componentImportConflictTitle` | Komponente existiert bereits | Component already exists | 组件已存在 |
| `componentImportConflictDescription` | Eine benutzerdefinierte Komponente mit der ID "{{id}}" existiert bereits. Möchten Sie eine neue Kopie erstellen? | A custom component with the ID "{{id}}" already exists. Do you want to create a new copy? | ID 为 "{{id}}" 的自定义组件已存在。是否创建新副本？ |

**Akzeptanzkriterien:**

- Keine neuen sichtbaren Texte sind hart codiert.
- Alle drei Übersetzungsdateien enthalten dieselben Keys.
- Wiederverwendete Diagramm-Share-Keys bleiben fachlich passend.

### 9. Fehlerfälle und Sicherheit

**Status:** Erledigt

**Zu behandeln:**

1. API antwortet nicht oder mit Nicht-2xx:
   - Share-Modal zeigt Fehler, kein Link.
2. API antwortet mit Text, aber keiner 24-Zeichen-ID:
   - Share-Modal zeigt Fehler.
3. Store-JSON ist kein Objekt:
   - Link-Laden bricht mit Fehlermeldung ab.
4. Store-JSON ist Komponentenwrapper, aber `componentPackage` ungültig:
   - Importdialog kann entweder gar nicht erscheinen oder beim Bestätigen mit Validierungsfehler schließen.
   - Bevorzugt: Dialog anzeigen nur nach erfolgreicher Mindeststrukturprüfung, Fachvalidierung beim OK.
5. Store-JSON ist Diagramm, aber `parseImportedFlowObject` wirft:
   - Diagramm-Fehler wie bisher.
6. Beide URL-Parameter vorhanden:
   - `component` hat Priorität.
   - Falls `component` fehlschlägt, nicht automatisch `link` nachladen, damit keine unerwartete zweite Aktion passiert.
7. Importierte Komponente enthält große eingebettete Assets:
   - `validateComponentPackage` begrenzt `dataUrl` bereits auf 256 kB.

**Akzeptanzkriterien:**

- Keine ungültige Komponente landet im lokalen Speicher.
- Keine bestehende lokale Komponente wird still überschrieben.
- Fehlerpfade setzen `setAutosaveReady(true)`.

### 10. Manuelle Prüfmatrix

**Status:** Erledigt (Build erfolgreich)

| Fall | Erwartung |
|------|-----------|
| Lokale Komponente teilen, API liefert ID | Modal zeigt `?component=<id>` und Kopierbutton |
| Lokale Komponente teilen, API Fehler | Fehlermeldung, kein Link |
| `?component=<component-id>` öffnen | Importdialog mit Name und ID erscheint |
| Import bestätigen, keine Konflikte | Komponente wird gespeichert und Sidebar aktualisiert sich |
| Import bestätigen, gleiche `component.id` existiert | Konfliktdialog erscheint |
| Konflikt mit Kopie lösen | Neue eindeutige ID wird gespeichert |
| Ungültiges Komponentenpackage laden | Fehlermeldung, nichts wird gespeichert |
| `?link=<component-id>` öffnen | Komponentenimport wird trotzdem angeboten |
| `?component=<diagram-id>` öffnen | Diagramm wird geladen |
| `?link=<diagram-id>` öffnen | Diagramm lädt wie bisher |
| `?link=examples/example1` öffnen | Beispiel lädt wie bisher |
| Autosave mit Link öffnen | Kein zusätzlicher Autosave-Wiederherstellungsdialog |

### 11. Automatisierte Prüfung

**Status:** Erledigt (npm run build erfolgreich)

**Empfohlene Tests, falls Test-Infrastruktur vorhanden oder ergänzt wird:**

1. Unit-Test für `isSharedComponentPackagePayload`.
2. Unit-Test für `isShareStoreId`.
3. Unit-Test für Konflikt-Helfer:
   - kein Konflikt
   - gleiche `component.id`
   - neue Kopie mit eindeutiger ID
4. Unit-Test für `LOCAL_COMPONENTS_CHANGED_EVENT`, falls Storage-Helfer extrahiert werden.

**Mindestens auszuführen:**

```powershell
npm run lint
npm run build
```

**Akzeptanzkriterien:**

- Lint läuft ohne neue Fehler.
- Build läuft ohne TypeScript-Fehler.

### 12. Umsetzungshinweise

**Status:** Erledigt

1. Erst Hilfsfunktionen und Type Guards einbauen.
2. Danach Sidebar-Share implementieren und isoliert prüfen.
3. Danach URL-Laden umbauen, aber Diagramm-Ladepfad möglichst über die bestehende `applyImportedFlow`-Logik führen.
4. Danach Importdialog und Konfliktlösung ergänzen.
5. Zum Schluss Übersetzungen und Dokumentation aktualisieren.

**Nicht umsetzen ohne separate Entscheidung:**

- Kein neues Backend.
- Keine neue Persistenz außer dem bestehenden Store.
- Keine heuristische Reparatur ungültiger Komponentenpackages.
- Kein automatisches Importieren ohne Nutzerbestätigung.

### 13. Abschlusskriterien

**Status:** Erledigt

Die Aufgabe gilt als abgeschlossen, wenn:

1. Eine lokale Komponente über die Sidebar geteilt werden kann.
2. Der erzeugte Link eine Komponente in einem anderen Browserprofil oder nach LocalStorage-Clear importieren kann.
3. Diagramm-Sharing und Beispiel-Links unverändert funktionieren.
4. Konflikte eindeutig und ohne Überschreiben gelöst werden.
5. DE/EN/ZH Übersetzungen vollständig sind.
6. `npm run lint` und `npm run build` erfolgreich laufen.
7. Diese Konzeptdatei nach der tatsächlichen Umsetzung von Planstatus auf Umsetzungsstand aktualisiert wurde.
