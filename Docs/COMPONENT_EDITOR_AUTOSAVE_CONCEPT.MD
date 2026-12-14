# Konzept: Autosave & Crash-Wiederherstellung fuer den Komponenteneditor

**Bezug:** `Docs/COMPONENT_EDITOR_UI_IMPROVEMENTS.MD` – Nr. 8
**Analog zu:** `Docs/AUTOSAVE_WIEDERHERSTELLUNG_CONCEPT.MD` (Diagramm-Editor)
**Betroffene Dateien:**
- `src/editor/EditorApp.tsx` (Autosave-Trigger, Restore-Flow)
- `src/utils/autosaveFeatureFlags.ts` (Feature-Flag)
- Neue Datei: `src/editor/componentAutosaveStorage.ts`

---

## Ziel

Der Komponenteneditor soll die aktuelle Komponente automatisch lokal im Browser zwischenspeichern, damit Benutzer nach einem versehentlichen Tab-/Browser-Schliessen, Reload oder Absturz weiterarbeiten koennen. Beim naechsten Oeffnen des Editors erscheint ein Dialog, wenn ein automatisch gespeicherter Entwurf vorhanden ist:

- `Automatisch gespeicherten Entwurf fortsetzen`
- `Neue Komponente starten`

Das Autosave ersetzt nicht das bewusste Speichern (Lokale Komponente, Lokaler Entwurf, Export). Es ist eine Crash-/Sitzungsrettung.

---

## Empfohlene technische Richtung

Autosave nutzt `localStorage`, analog zum Diagramm-Editor.

Gruende:
- Die `ComponentPackage`-Struktur ist textbasiertes JSON.
- `localStorage` ist einfach, synchron und ohne zusaetzliche Browser-API-Abstraktion nutzbar.
- Fuer typische Komponentenpakete (inkl. eingebetteter Bilder als DataURL) sollte die Groesse unter dem Browser-Limit liegen.

Spaetere Erweiterung: `IndexedDB`, falls Komponenten mit vielen eingebetteten Bildern das Limit ueberschreiten. Die Architektur kapselt den Speicherzugriff hinter einem `componentAutosaveStorage`-Modul.

---

## Feature-Flag

In `src/utils/autosaveFeatureFlags.ts` wird ein neues Flag ergaenzt:

```ts
export const ENABLE_DIAGRAM_AUTOSAVE = true;
export const ENABLE_COMPONENT_EDITOR_AUTOSAVE = true; // NEU
```

Wenn `false`: kein Restore-Check, kein Autosave-Schreiben, keine UI.

---

## Speicherinhalt

```ts
type ComponentEditorAutosaveSnapshot = {
  version: 1;
  savedAt: string;              // ISO timestamp
  lastManualSaveAt?: string;    // ISO timestamp
  componentPackage: ComponentPackage;
};
```

`lastManualSaveAt` wird gesetzt, wenn der Benutzer:
- Als lokale Komponente speichert (`saveLocalPackage`)
- Als lokalen Entwurf speichert (`saveDraft`)
- Als JSON-Datei exportiert (`downloadPackage`)

Nicht speichern:
- UI-State: aktiver Tab, ausgewaehlter Handle/Field/Connection, Editor-Modus, Select-Key-States.
- Vorschau-Viewport.
- Validierungsergebnisse.

---

## Speicherschluessel

```ts
const COMPONENT_AUTOSAVE_KEY = 'wled-wiring.component-editor.autosave';
```

Nicht identisch mit dem Diagramm-Autosave-Key (`wled-wiring.diagram.autosave`) oder dem Draft-Key (`wled-wiring-component-editor-drafts-v1`).

---

## Autosave-Trigger

Autosave ist zusaetzlich durch `ENABLE_COMPONENT_EDITOR_AUTOSAVE` abgesichert. Wenn `false`:
- kein Restore-Check beim Editor-Start,
- kein gedrosselter Schreib-Timer,
- keine `pagehide`/`visibilitychange`-Listener,
- keine `localStorage`-Zugriffe.

Autosave wird gedrosselt:
- Bei Aenderungen an `componentPackage` einen Dirty-Status setzen.
- Nach 1500 ms ohne weitere Aenderung speichern.
- Zusaetzlich bei `visibilitychange` nach `hidden` und bei `pagehide` sofort speichern.

Dirty-Status wird per Fingerprint ermittelt (analog zum Diagramm-Editor):
- Beim Laden, Restore und manuellen Speichern wird ein Fingerprint als Baseline gesetzt.
- Nur wenn der aktuelle Fingerprint von der Baseline abweicht, wird Autosave ausgeloest.
- Der Fingerprint enthaelt `JSON.stringify(componentPackage)`, ignoriert aber UI-interne Felder.

```ts
const buildFingerprint = (pkg: ComponentPackage): string =>
  JSON.stringify({
    id: pkg.component.id,
    version: pkg.component.version,
    display: pkg.component.display,
    geometry: pkg.component.geometry,
    handles: pkg.component.handles,
    fields: pkg.component.fields,
    internalConnections: pkg.component.internalConnections,
    simulation: pkg.component.simulation,
    runtime: pkg.component.runtime,
    assets: pkg.assets,
  });
```

---

## Restore-Flow beim Editor-Start

1. Editor startet mit dem normalen Initialzustand (aus URL-Parametern oder leer).
2. Einmalig wird geprueft, ob ein gueltiger Autosave-Eintrag existiert.
3. Falls kein Autosave existiert: nichts anzeigen.
4. Falls Autosave existiert und identisch zum geladenen Paket ist: automatisch verwerfen.
5. Falls Autosave existiert und vom geladenen Paket abweicht: AntD-Modal anzeigen.
6. Modal-Inhalt:
   - Zeitpunkt des Autosaves (`savedAt`)
   - Komponenten-ID
   - Hinweis, ob seit dem letzten manuellen Speichern Aenderungen vorhanden sind
   - Zwei Buttons: `Fortsetzen` / `Neue Komponente starten`
7. Bei `Fortsetzen`:
   - `componentPackage` aus dem Autosave setzen.
   - UI-State zuruecksetzen (Handle-Selektion, Tab, etc.).
8. Bei `Neue Komponente starten`:
   - Autosave loeschen.
   - Normalen Initialzustand behalten.

```
┌─────────────────────────────────────────────────────────┐
│ Automatisch gespeicherter Entwurf gefunden              │
│                                                         │
│ Komponente: MHC_V43                                     │
│ Gespeichert: 18.06.2026, 14:32                          │
│                                                         │
│ [Fortsetzen]  [Neue Komponente starten]                 │
└─────────────────────────────────────────────────────────┘
```

---

## Wann Autosave geloescht oder ersetzt wird

- Nach erfolgreichem Restore nicht sofort loeschen, sondern weiter als aktueller Autosave-Slot verwenden.
- Bei `Neue Komponente starten` im Restore-Dialog loeschen.
- Beim Oeffnen einer eingebauten oder lokalen Komponente wird der Autosave ersetzt (damit kein alter Entwurf spaeter wieder angeboten wird).
- Nach erfolgreichem manuellem Speichern bleibt der Autosave bestehen; `lastManualSaveAt` wird aktualisiert.
- Beim Klick auf "Neu" wird der Autosave geloescht.

---

## beforeunload-Warnung

Zusaetzlich zum Autosave soll der Editor bei aktivem Tab-/Browser-Schliessen warnen, wenn seit dem letzten manuellen Speichern, Laden oder Restore ungesicherte Aenderungen vorhanden sind.

Dafuer:
- Dirty-Status per Fingerprint fuehren.
- `window.addEventListener('beforeunload', ...)` registrieren, wenn `hasUnsavedChanges === true`.
- Bei `beforeunload` `event.preventDefault()` aufrufen (Browser zeigt Standard-Dialog).

---

## Konflikte mit bestehenden Features

### Lokale Entwuerfe (Drafts)

Der Draft-Mechanismus (`LOCAL_STORAGE_KEY = 'wled-wiring-component-editor-drafts-v1'`) bleibt unveraendert. Autosave ist ein zusaetzlicher, automatischer Mechanismus. Der Benutzer kann weiterhin manuell Entwuerfe speichern und loeschen.

### Lokale Komponenten (`saveLocalPackage`)

Nach erfolgreichem `saveLocalPackage` wird `lastManualSaveAt` im Autosave aktualisiert.

### Export/Import

Nach erfolgreichem Export (`downloadPackage`) wird `lastManualSaveAt` aktualisiert. Beim Import wird der Autosave ersetzt.

### URL-Parameter

Wenn der Editor ueber `?mode=editLocalTemplate&localPackageId=...` geoeffnet wird und ein Autosave fuer eine andere Komponente existiert, wird der Restore-Dialog angezeigt. Der Benutzer kann dann entscheiden, ob er den Autosave fortsetzen oder die URL-Komponente oeffnen moechte.

---

## Sicherheits- und Datenschutzaspekte

Die Komponente bleibt lokal im Browser des Benuters. Es wird nichts an den Server gesendet.

Fuer gemeinsam genutzte Rechner ist der Button `Neue Komponente starten` (der den Autosave loescht) wichtig.

---

## Fehlerfaelle

- Ungueltiges JSON oder inkompatible Version: Autosave ignorieren und loeschen.
- `localStorage` voll: Autosave deaktivieren und einmalig eine Warnung anzeigen.
- Private-Browsing-Modus blockiert Storage: Editor bleibt normal nutzbar, nur ohne Autosave.
- Mehrere Tabs: erste Version nutzt genau einen Autosave-Slot und darf "last writer wins" verwenden.

---

## Modul-Architektur: `componentAutosaveStorage.ts`

```ts
// src/editor/componentAutosaveStorage.ts

import type { ComponentPackage } from '../components/catalog/componentSchema';
import { ENABLE_COMPONENT_EDITOR_AUTOSAVE } from '../utils/autosaveFeatureFlags';

const COMPONENT_AUTOSAVE_KEY = 'wled-wiring.component-editor.autosave';
const AUTOSAVE_VERSION = 1;

type ComponentEditorAutosaveSnapshot = {
  version: 1;
  savedAt: string;
  lastManualSaveAt?: string;
  componentPackage: ComponentPackage;
};

export const readComponentAutosave = (): ComponentEditorAutosaveSnapshot | null => { ... };
export const writeComponentAutosave = (pkg: ComponentPackage, options?: { lastManualSaveAt?: string }) => { ... };
export const clearComponentAutosave = () => { ... };
export const isComponentAutosaveAvailable = () => readComponentAutosave() !== null;
export const markComponentAutosaveManuallySaved = (pkg: ComponentPackage) => { ... };
```

---

## Integration in `EditorApp.tsx`

### 1. Autosave-Effect (gedrosselt)

```tsx
const [autosaveFingerprint, setAutosaveFingerprint] = useState<string>(() =>
  buildFingerprint(componentPackage)
);

useEffect(() => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

  const currentFingerprint = buildFingerprint(componentPackage);
  if (currentFingerprint === autosaveFingerprint) return;

  const timer = setTimeout(() => {
    writeComponentAutosave(componentPackage);
    setAutosaveFingerprint(currentFingerprint);
  }, 1500);

  return () => clearTimeout(timer);
}, [componentPackage, autosaveFingerprint]);
```

### 2. pagehide / visibilitychange

```tsx
useEffect(() => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

  const handlePageHide = () => {
    const currentFingerprint = buildFingerprint(componentPackage);
    if (currentFingerprint !== autosaveFingerprint) {
      writeComponentAutosave(componentPackage);
    }
  };

  window.addEventListener('pagehide', handlePageHide);
  return () => window.removeEventListener('pagehide', handlePageHide);
}, [componentPackage, autosaveFingerprint]);
```

### 3. beforeunload

```tsx
useEffect(() => {
  const hasUnsavedChanges = buildFingerprint(componentPackage) !== autosaveFingerprint;
  if (!hasUnsavedChanges) return;

  const handler = (event: BeforeUnloadEvent) => {
    event.preventDefault();
  };
  window.addEventListener('beforeunload', handler);
  return () => window.removeEventListener('beforeunload', handler);
}, [componentPackage, autosaveFingerprint]);
```

### 4. Restore-Check beim Start

```tsx
useEffect(() => {
  if (!ENABLE_COMPONENT_EDITOR_AUTOSAVE) return;

  const autosave = readComponentAutosave();
  if (!autosave) return;

  const currentFingerprint = buildFingerprint(componentPackage);
  const autosaveFingerprint = buildFingerprint(autosave.componentPackage);

  if (currentFingerprint === autosaveFingerprint) {
    clearComponentAutosave();
    return;
  }

  Modal.confirm({
    title: t('componentEditor.autosave.title'),
    content: /* Zeitpunkt, Komponenten-ID */,
    okText: t('componentEditor.autosave.restore'),
    cancelText: t('componentEditor.autosave.discard'),
    onOk: () => {
      replacePackage(autosave.componentPackage);
      setAutosaveFingerprint(autosaveFingerprint);
    },
    onCancel: () => {
      clearComponentAutosave();
    },
  });
}, []); // Nur einmal beim Mount
```

### 5. lastManualSaveAt aktualisieren

In `saveDraft`, `saveLocalPackage`-Erfolg und `downloadPackage` jeweils aufrufen:

```tsx
markComponentAutosaveManuallySaved(componentPackage);
```

---

## Uebersetzungsschluessel

| Schluessel | EN | DE | ZH |
|---|---|---|---|
| `componentEditor.autosave.title` | Autosave found | Automatisch gespeicherter Entwurf gefunden | 找到自动保存的草稿 |
| `componentEditor.autosave.restore` | Continue | Fortsetzen | 继续 |
| `componentEditor.autosave.discard` | New component | Neue Komponente starten | 新建组件 |
| `componentEditor.autosave.componentLabel` | Component | Komponente | 组件 |
| `componentEditor.autosave.savedAt` | Saved at | Gespeichert am | 保存时间 |

---

## Offene Fragen

1. **Soll der Restore-Dialog auch bei `?mode=new` erscheinen?** Ja — wenn ein Autosave existiert, sollte er immer angeboten werden, auch wenn der Editor ohne URL-Parameter geoeffnet wird.
2. **Soll der Restore-Dialog bei `?mode=editLocalTemplate` erscheinen?** Ja — aber mit deutlichem Hinweis, dass der Autosave eine andere Komponente betreffen kann.
3. **Maximale Autosave-Groesse?** `localStorage` hat typisch 5-10 MB. Komponenten mit vielen eingebetteten Bildern (DataURLs) koennten das Limit erreichen. Fuer die erste Version: Fehlerfall abfangen und Autosave deaktivieren.
4. **Soll Autosave auch fuer den Editor gelten, wenn `ENABLE_EDITOR_MODE_SWITCH = false`?** Ja — Autosave ist unabhaengig vom Editor-Modus.

---

## Minimaler Implementierungsplan

1. `ENABLE_COMPONENT_EDITOR_AUTOSAVE` in `src/utils/autosaveFeatureFlags.ts` ergaenzen.
2. `src/editor/componentAutosaveStorage.ts` anlegen mit `readComponentAutosave`, `writeComponentAutosave`, `clearComponentAutosave`, `markComponentAutosaveManuallySaved`.
3. In `EditorApp.tsx`:
   - Autosave-Effect (gedrosselt, 1500 ms) fuer `componentPackage`.
   - `pagehide`-Listener fuer sofortiges Speichern.
   - `beforeunload`-Listener fuer Warnung bei ungesicherten Aenderungen.
   - Restore-Modal beim ersten Rendern, wenn Autosave existiert.
4. `lastManualSaveAt` setzen bei: `saveDraft`, `saveLocalPackage`-Erfolg, `downloadPackage`.
5. Autosave loeschen bei: "Neu"-Button, Restore-Dialog "Neue Komponente starten".
6. Autosave ersetzen bei: Oeffnen einer eingebauten/lokalen Komponente, Import.
7. Uebersetzungen fuer EN/DE/ZH ergaenzen.
8. Manuell pruefen:
   - Komponente aendern, Tab schliessen, Editor neu oeffnen → Restore funktioniert.
   - "Neue Komponente starten" loescht Autosave.
   - Import ersetzt Autosave.
   - Manuelles Speichern aktualisiert `lastManualSaveAt`.
   - Defekter Autosave blockiert den Editor-Start nicht.
