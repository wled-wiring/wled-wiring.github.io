# Konzept: Automatisierte Testumgebung fuer WLED Wiring

Datum: 2026-06-21

## Ziel

Das Projekt braucht eine Testumgebung, die nicht nur einzelne Solver- oder Check-Faelle prueft, sondern auch echte Nutzerhandlungen im Browser automatisiert:

- Komponenten aus der Sidebar auf die Diagrammflaeche ziehen
- Handles verbinden und Wires bearbeiten
- Diagramm speichern, laden, importieren und exportieren
- Diagramm-Checks ausfuehren und Issues pruefen
- Simulation starten und Ergebnis-Overlays pruefen
- Autosave und Wiederherstellung pruefen
- Komponenteneditor-Workflows pruefen

Wichtig ist: Codex-, OpenCode- und VS-Code-Agenten sollen diese Tests vollautomatisch starten, auswerten und fuer Debugging nutzen koennen. Der Entwickler soll nicht manuell im Browser klicken muessen.

## Aktueller Stand im Projekt

### Vorhanden

`package.json` enthaelt aktuell:

- `build`: TypeScript + Vite Build
- `lint`: ESLint
- `test:diagram-check`: headless Regression fuer Diagramm-Checks
- `test:ltspice`: headless Simulation-/Solver-Regression gegen analytische bzw. LTspice-nahe Fixtures

Vorhandene Regressionen:

- `simulation_test/diagram_checks/*`
- `simulation_test/ltspice/*`

Die bestehenden Skripte `scripts/diagramCheckRegression.ts` und `scripts/ltspiceRegression.ts` sind wertvoll und sollten erhalten bleiben. Sie pruefen direkt die Kernlogik ohne Browser und sind dadurch schnell, deterministisch und agentenfreundlich.

### Fehlend

Es gibt aktuell kein umfassendes Setup fuer:

- Browser-E2E-Tests
- reproduzierbare Drag-and-drop-Workflows
- Import-/Export-Workflows ueber die UI
- Autosave- und localStorage-Szenarien im Browser
- visuelle/DOM-basierte Simulationsergebnispruefung
- Playwright-Trace-/Screenshot-Artefakte fuer Agenten-Debugging
- stabile Test-IDs fuer komplexe Canvas-/ReactFlow-/AntD-Interaktionen

## Empfehlung in einem Satz

**Playwright Test wird der verbindliche automatisierte Browser-Test-Harness. Playwright MCP wird optional als interaktives Agenten-Werkzeug fuer Exploration und Debugging genutzt, ersetzt aber keine eingecheckten `.spec.ts`-Regressionstests. Fuer reine Logiktests wird Vitest oder eine kompatible leichte Node-Testschicht ergaenzt.**

## Warum Playwright Test

Playwright Test passt gut zum Projekt, weil:

- es echte Browser automatisiert
- es headless in CLI/CI laeuft
- es Drag, Maus, Tastatur, File Upload, Downloads und localStorage abdeckt
- es mit `webServer` den Vite-Dev-Server automatisch starten kann
- es Traces, Screenshots und Videos fuer Debugging erzeugen kann
- es fuer Agenten einfach per CLI nutzbar ist

Offizielle Playwright-Dokumentation beschreibt Playwright Test als E2E-Testframework mit Test Runner, Assertions, Isolation, Parallelisierung und Tooling. Die CLI laeuft headless und kann einzelne Dateien, Projekte oder grep-Filter ausfuehren. Der `webServer`-Block kann einen lokalen Dev-Server vor Tests starten. Traces koennen bei Fehlschlaegen aufgezeichnet und spaeter inspiziert werden.

Quellen:

- https://playwright.dev/docs/intro
- https://playwright.dev/docs/test-cli
- https://playwright.dev/docs/test-webserver
- https://playwright.dev/docs/trace-viewer

## Rolle von Playwright MCP

Playwright MCP ist sinnvoll fuer Agenten, aber mit anderer Rolle:

- gut fuer Exploration einer laufenden App
- gut fuer Accessibility-Snapshots, Screenshots und schnelles Debugging
- gut, damit ein Agent interaktiv sieht, welche Rolle/Labels/Bounding-Boxes die UI hat
- gut zum Erzeugen oder Verfeinern von Testideen

Es sollte aber **nicht** die primaere Regression ersetzen:

- MCP-Interaktionen sind agentengesteuert und weniger reproduzierbar als eingecheckte Tests.
- Ein erfolgreicher MCP-Lauf ist kein dauerhaftes Testartefakt.
- Regressionen muessen als `tests/e2e/*.spec.ts` versioniert werden.

Praktisches Modell:

1. Agent nutzt Playwright MCP, um einen Workflow zu erkunden.
2. Agent schreibt oder aktualisiert daraus eine Playwright-Testdatei.
3. Agent fuehrt `npm.cmd run test:e2e -- --project=chromium` aus.
4. Bei Fehlschlag liest Agent Trace/Screenshot/Console-Output und repariert Code oder Test.

Offizielle Playwright-MCP-Dokumentation zeigt u.a. Tools fuer Drag-and-drop, JS-Auswertung, Netzwerklisten, Accessibility-Snapshots, Screenshots, Texteingabe und Sichtbarkeitspruefungen.

Quelle:

- https://github.com/microsoft/playwright-mcp

## Rolle von Vitest bzw. Logiktests

Fuer Logik, Parser, Stores und kleine Utilities ist ein Browser zu schwer. Dafuer sollte eine schnelle Unit-/Integrationsebene eingefuehrt werden.

Geeignete Ziele:

- `validationNavigation.ts`
- `diagramFingerprint.ts`
- `componentTemplateUpdates.ts`
- `autosaveStorage.ts`
- `diagramModel.ts`
- Parser-/Resolver-Funktionen in Check und Simulation
- reine Normalisierung in `components/catalog/*`

Empfehlung:

- Wenn das Projekt bei Vite 5 bleibt: nicht blind Vitest 4 installieren, weil die aktuelle Vitest-Dokumentation fuer v4 Vite >= 6 und Node >= 20 nennt.
- Entweder Vite vorher bewusst auf eine kompatible Version anheben, oder eine zu Vite 5 passende Vitest-Version pinnen, oder fuer reine Node-Tests zunaechst die vorhandene esbuild-Harness-Struktur aus `scripts/run*Regression.mjs` ausbauen.

Quelle:

- https://vitest.dev/guide/

## Vorgeschlagene Testpyramide

### Ebene 1: Schnelle statische Checks

Ziel: Fehler finden, bevor Browser oder Solver laufen.

Kommandos:

```bash
npm.cmd run typecheck
npm.cmd run lint
```

Aktuell gibt es `build`, aber keinen separaten `typecheck`. Empfehlung:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

### Ebene 2: Headless Kernlogik-Regressionen

Vorhandene Skripte bleiben:

```bash
npm.cmd run test:diagram-check
npm.cmd run test:ltspice
```

Empfehlung:

- Unter `test:logic` zusammenfassen.
- JSON-Ausgabe optional ergaenzen, damit Agenten Fehler leichter parsen koennen.
- Temp-Verzeichnisse wie `diagram-check-regression-tmp` und `ltspice-regression-tmp` nach Lauf optional bereinigen oder in `.gitignore` sichern.

Beispiel:

```json
{
  "scripts": {
    "test:logic": "npm.cmd run test:diagram-check && npm.cmd run test:ltspice"
  }
}
```

Unter Windows kann `&&` in npm-Scripts funktionieren, fuer maximale Agentenrobustheit ist ein Node-Orchestrator besser:

```txt
scripts/runAllLogicTests.mjs
  - startet diagram-check
  - startet ltspice
  - aggregiert Exitcodes
  - schreibt optional test-results/logic-summary.json
```

### Ebene 3: Unit-/Integrationstests fuer Utilities

Ordner:

```txt
tests/unit/
  validationNavigation.spec.ts
  autosaveStorage.spec.ts
  componentTemplateUpdates.spec.ts
```

Moegliche Scripts:

```json
{
  "scripts": {
    "test:unit": "vitest run",
    "test:unit:watch": "vitest"
  }
}
```

Wenn Vitest wegen Vite-Version nicht sofort eingefuehrt werden soll:

- kurzfristig kleine esbuild-basierte Runner wie bei den bestehenden Regressionen
- mittelfristig Vite/Vitest sauber gemeinsam aktualisieren

### Ebene 4: Playwright E2E-Tests

Ordner:

```txt
tests/e2e/
  smoke.spec.ts
  diagram-editor.spec.ts
  import-export.spec.ts
  diagram-checks.spec.ts
  simulation.spec.ts
  autosave.spec.ts
  component-editor.spec.ts
  visual.spec.ts
  fixtures/
  pages/
  helpers/
```

Scripts:

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:chromium": "playwright test --project=chromium",
    "test:e2e:headed": "playwright test --headed --project=chromium",
    "test:e2e:debug": "playwright test --debug --project=chromium",
    "test:e2e:update": "playwright test --update-snapshots",
    "test:e2e:report": "playwright show-report"
  }
}
```

Empfohlene Default-Konfiguration:

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1440, height: 1000 },
  },
  webServer: {
    command: 'npm.cmd run dev -- --host 127.0.0.1 --port 5173',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});
```

Fuer Agenten sollte `chromium` der schnelle Standard sein. Firefox/WebKit/mobile koennen als nightly oder manuell getriggerte Matrix laufen.

## Installation

### Minimaler erster Schritt

```bash
npm.cmd install -D @playwright/test
npx.cmd playwright install chromium
```

Wenn Cross-Browser-Tests gewuenscht sind:

```bash
npx.cmd playwright install
```

Optional fuer Accessibility:

```bash
npm.cmd install -D @axe-core/playwright
```

Optional fuer Unit-Tests:

```bash
npm.cmd install -D vitest
```

Aber: Bei aktuellem Projektstand mit Vite 5 vorher kompatible Vitest-Version pruefen oder Vite bewusst aktualisieren.

## Testbarkeit der App verbessern

Die groesste technische Voraussetzung ist stabile Selektierbarkeit. Agenten und Playwright-Tests duerfen nicht von zufaelligen AntD-Klassen oder uebersetzten Texten abhaengen.

### Data-Test-IDs

Empfohlenes Attribut:

```tsx
data-testid="canvas"
data-testid="sidebar-component-ESP32D1mini"
data-testid="diagram-check-run"
data-testid="simulation-run"
data-testid="export-json"
data-testid="import-json"
data-testid="autosave-restore-continue"
```

Wichtige Ziele:

- App-Root
- ReactFlow-Canvas
- Sidebar-Tabs
- einzelne Sidebar-Komponenten
- Toolbar-Buttons
- Handle-Elemente
- Wire-/Edge-Elemente, soweit sinnvoll
- Diagramm-Check-Panel
- Simulation-Panel
- Save/Load/Export/Import
- Modals und Toasts
- Komponenteneditor-Tabs und Controls

### Test-Harness-Hooks nur in Testmodus

Komplexe Canvas-/ReactFlow-Interaktionen sind per Maus testbar, aber fuer stabile Agententests sollte es zusaetzlich kontrollierte Test-Hooks geben.

Beispiel:

```ts
if (import.meta.env.MODE === 'test' || import.meta.env.VITE_E2E === '1') {
  window.__WLED_E2E__ = {
    getDiagram: () => reactFlow.toObject(),
    loadDiagram: (diagram) => applyImportedFlow(diagram),
    runChecks: () => runDiagramCheck(...),
    runSimulation: () => ...,
  };
}
```

Regeln:

- Nur in Test-Build/Dev-Testmodus aktivieren.
- Keine Produktionsfunktionalitaet veraendern.
- Keine Heuristiken verwenden.
- Tests fuer Nutzerhandlungen sollen weiter echte UI-Wege pruefen; Hooks dienen fuer Setup, Assertions und Debugging.

### Warum Hooks sinnvoll sind

Ein Test wie "Simulation zeigt erwartete Spannung" muss nicht jedes Mal alle Komponenten manuell zusammenziehen. Es kann zwei Arten von Tests geben:

1. **Workflow-Test:** Nutzer zieht Komponenten, verbindet Handles, klickt Simulation.
2. **Resultat-Test:** Fixture wird ueber Test-Hook geladen, Simulation wird ueber UI gestartet, Overlay/Issue-Liste wird geprueft.

So bleiben Tests schnell und trotzdem realistisch.

## Konkrete E2E-Testfaelle

### Smoke

Datei: `tests/e2e/smoke.spec.ts`

- App startet ohne Console-Errors
- Sidebar ist sichtbar
- Canvas ist sichtbar
- mindestens eine bekannte Komponente ist auffindbar

### Diagramm erstellen

Datei: `tests/e2e/diagram-editor.spec.ts`

- ESP32 und LED-Streifen aus Sidebar auf Canvas ziehen
- Komponente verschieben
- Verbindung zwischen zwei Handles erstellen
- Wire-Eigenschaften oeffnen und Farbe/Querschnitt setzen
- Undo/Redo pruefen

### Import/Export

Datei: `tests/e2e/import-export.spec.ts`

- Fixture laden
- Export ausloesen und Download pruefen
- exportiertes JSON einlesen
- App neu laden und importiertes Diagramm vergleichen

### Diagramm-Checks

Datei: `tests/e2e/diagram-checks.spec.ts`

- fehlerhaftes Fixture laden
- Diagramm-Checks ueber UI ausfuehren
- erwartete Issue-Texte/Regel-IDs sichtbar
- Klick auf Issue hebt Ziel im Diagramm hervor, sofern UI das unterstuetzt

### Simulation

Datei: `tests/e2e/simulation.spec.ts`

- simulierbares Fixture laden
- Simulation ueber UI starten
- Erfolgsmeldung pruefen
- mindestens ein Pin-/Wire-/LED-Overlay pruefen
- Simulation-Check-Issue pruefen
- Ergebnis wird bei Diagrammaenderung invalidiert

### Autosave/Wiederherstellung

Datei: `tests/e2e/autosave.spec.ts`

- Autosave einschalten
- Diagramm aendern
- warten bis Autosave geschrieben wurde
- Seite neu laden
- Restore-Modal erscheint
- Fortsetzen stellt Diagramm wieder her
- Neues Diagramm verwirft Autosave

Playwright kann `localStorage` direkt pruefen:

```ts
const autosave = await page.evaluate(() => localStorage.getItem('...'));
expect(autosave).toBeTruthy();
```

### Komponenteneditor

Datei: `tests/e2e/component-editor.spec.ts`

- Editor per `?componentEditor=1` oeffnen
- neue lokale Komponente erstellen
- Pflichtfeld leeren
- Validierungsfehler erscheint
- UI-/JSON-Navigation der Validierungszeile pruefen
- lokale Komponente speichern
- zur Hauptapp zurueck
- lokale Komponente erscheint in lokaler Komponentenliste

## Testdaten und Fixtures

Empfohlene Struktur:

```txt
tests/fixtures/
  diagrams/
    minimal-empty.json
    controller-led-valid.json
    controller-led-check-error.json
    simulation-basic.json
    autosave-dirty.json
  components/
    local-component-valid.component.json
    local-component-invalid.component.json
```

Regeln:

- Fixtures klein halten.
- IDs stabil und sprechend vergeben.
- Erwartete Resultate separat speichern, wenn sie groesser werden.
- Bestehende `simulation_test`-Fixtures nicht duplizieren, sondern bei Bedarf wiederverwenden.

## Agenten-Workflows

### Standardcheck nach Codeaenderung

Agenten sollen diesen schnellen Pfad nutzen:

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test:diagram-check
npm.cmd run test:ltspice
npm.cmd run test:e2e:chromium -- --grep @smoke
```

### Feature-spezifischer Check

Beispiele:

```bash
npm.cmd run test:e2e:chromium -- --grep @autosave
npm.cmd run test:e2e:chromium -- --grep @simulation
npm.cmd run test:e2e:chromium -- tests/e2e/component-editor.spec.ts
```

### Debugging bei Fehlschlag

Agenten sollen automatisch nutzen:

- `test-results/e2e-results.json`
- `playwright-report/`
- `test-results/e2e/**/trace.zip`
- Screenshots/Videos bei Fehlschlag

Kommandos:

```bash
npx.cmd playwright show-report
npx.cmd playwright show-trace test-results/e2e/<case>/trace.zip
```

In rein automatisierten Agentenlaeufen muss nicht zwingend eine GUI geoeffnet werden. Der Agent kann JSON-Report, Screenshots und Trace-Dateien auswerten bzw. gezielt mit Playwright MCP nachstellen.

## MCP-Konfiguration fuer Agenten

Playwright MCP sollte optional in den Agent-Tools verfuegbar sein.

Beispielhafte MCP-Server-Konfiguration:

```json
{
  "servers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--browser", "chromium"]
    }
  }
}
```

Je nach Host kann die Syntax abweichen. Wichtig ist die Rollenverteilung:

- MCP fuer interaktives Nachstellen, Snapshots, Screenshots und Debugging
- Playwright Test CLI fuer reproduzierbare Regression

Agenten-Regel:

> Wenn ein Agent per MCP einen Fehler reproduziert, muss daraus nach Moeglichkeit ein Playwright-Test entstehen oder ein vorhandener Test erweitert werden.

## CI-Vorschlag

GitHub Actions oder ein anderer CI-Runner sollte mindestens ausfuehren:

```bash
npm ci
npm run typecheck
npm run lint
npm run test:diagram-check
npm run test:ltspice
npm run test:e2e -- --project=chromium
```

Optional:

- Firefox/WebKit nur nightly oder vor Releases
- mobile Viewport nightly
- visuelle Snapshot-Tests nur fuer stabile Screens

CI-Artefakte:

- `playwright-report`
- `test-results`
- JSON-Reports der Logiktests

## Umgang mit Visual Tests

Visuelle Tests sind nuetzlich fuer:

- Simulation-Overlay-Positionen
- Handle-/Wire-Rendering
- Komponenteneditor-Layout
- mobile Sidebar/Canvas-Layouts

Sie duerfen aber nicht die erste Verteidigungslinie sein, weil kleine Rendering-Unterschiede schnell falsche Fehlschlaege erzeugen.

Empfehlung:

- Zuerst DOM-/State-/Resultat-Assertions.
- Danach gezielte Screenshots fuer stabile Bereiche.
- Keine grossflaechigen Full-Page-Snapshots als Pflichtcheck in jeder Aenderung.

## Implementierungsreihenfolge

### Phase 1: Fundament

1. `typecheck`-Script ergaenzen.
2. Playwright installieren.
3. `playwright.config.ts` mit Chromium-Projekt, `webServer`, HTML-/JSON-Reporter und Trace-on-failure anlegen.
4. `tests/e2e/smoke.spec.ts` anlegen.
5. Grundlegende `data-testid`-Attribute fuer App, Sidebar und Canvas ergaenzen.
6. `npm.cmd run test:e2e:chromium` erfolgreich machen.

### Phase 2: Agentenfreundliche E2E-Basis

1. `tests/e2e/helpers` und Page Objects fuer App, Sidebar, Canvas, Checks, Simulation anlegen.
2. Fixture-Loader fuer Diagramm-JSON ergaenzen.
3. Test-Hook `window.__WLED_E2E__` im Testmodus entwerfen.
4. Import/Export-, Checks- und Simulation-Smoke-Tests bauen.
5. Report-/Trace-Artefakte dokumentieren.

### Phase 3: Kritische Nutzer-Regressionen

1. Drag-and-drop-Komponente auf Canvas.
2. Handle-zu-Handle-Verbindung.
3. Wire-Eigenschaften.
4. Autosave/Restore.
5. Komponenteneditor: lokale Komponente erstellen, speichern, wiederverwenden.
6. Validierungsnavigation im Komponenteneditor.

### Phase 4: Logiktests ausbauen

1. Vitest-Version oder Alternative entscheiden.
2. Unit-Tests fuer neue Parser/Utilities.
3. Bestehende Regression-Runner optional in gemeinsamen Test-Orchestrator integrieren.
4. JSON-Reports fuer Agenten ausgeben.

### Phase 5: CI und Nightly

1. CI fuer schnelle Checks + Chromium-E2E.
2. Nightly fuer Firefox/WebKit/mobile/visual.
3. Artefakte hochladen.
4. Flaky-Test-Policy dokumentieren.

## Empfohlene `package.json`-Scripts

Zielzustand:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "test:diagram-check": "node scripts/runDiagramCheckRegression.mjs",
    "test:ltspice": "node scripts/runLtspiceRegression.mjs",
    "test:logic": "node scripts/runAllLogicTests.mjs",
    "test:unit": "vitest run",
    "test:e2e": "playwright test",
    "test:e2e:chromium": "playwright test --project=chromium",
    "test:e2e:headed": "playwright test --headed --project=chromium",
    "test:e2e:debug": "playwright test --debug --project=chromium",
    "test:e2e:report": "playwright show-report",
    "test:all": "npm.cmd run typecheck && npm.cmd run lint && npm.cmd run test:logic && npm.cmd run test:e2e:chromium"
  }
}
```

Wenn Cross-Platform-Scripts ohne Windows-`cmd` gewuenscht sind, sollte `test:all` als Node-Orchestrator implementiert werden statt als Shell-Kette.

## Risiken und Gegenmassnahmen

### Drag-and-drop ist oft flaky

Gegenmassnahmen:

- stabile `data-testid`s
- feste Viewports
- Koordinaten aus Bounding-Boxes berechnen
- nach Drop auf echte Modell-/DOM-Aenderung warten, nicht auf Timeout
- fuer reine Ergebnis-Tests Fixture-Import/Test-Hooks nutzen

### ReactFlow und Canvas-artige UI ist schwer zu selektieren

Gegenmassnahmen:

- eigene Test-IDs an Nodes/Handles
- Test-Hook fuer Diagramm-State
- Assertions gegen Modellzustand plus sichtbare UI

### AntD erzeugt komplexe DOM-Strukturen

Gegenmassnahmen:

- bevorzugt `getByRole` mit stabilen Labels
- fuer schwer erreichbare Controls eigene Test-IDs
- keine Tests gegen AntD-interne Klassennamen

### Browser-Tests koennen langsam werden

Gegenmassnahmen:

- Chromium-Smoke als Default
- schwerere Cross-Browser-Tests nur nightly
- Fixtures statt immer manueller Vollaufbau
- E2E-Tests nach Tags filtern

### Agenten brauchen maschinenlesbare Ergebnisse

Gegenmassnahmen:

- JSON-Reporter fuer Playwright
- JSON-Summary fuer bestehende Regressionen
- feste Artefaktpfade
- klare Befehle in `Docs/` und ggf. `AGENTS.md`

## Entscheidungsempfehlung

1. Playwright Test installieren und als offiziellen E2E-Harness verwenden.
2. Playwright MCP optional fuer Agenten aktivieren, aber nicht als Ersatz fuer Tests behandeln.
3. Bestehende `simulation_test`-Regressionen behalten und in einen gemeinsamen `test:logic`-Pfad integrieren.
4. Fuer Logiktests Vitest nur kompatibel mit der aktuellen Vite-Version einfuehren oder Vite bewusst vorher aktualisieren.
5. Als erste E2E-Regressionen Smoke, Import/Export, Diagramm-Check, Simulation und Autosave bauen.
6. Testbarkeit der UI mit `data-testid` und optionalem `window.__WLED_E2E__`-Harness verbessern.

