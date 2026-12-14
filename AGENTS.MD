## Project knowledge
- **Tech Stack:** React, TypeScript, Vite, @xyflow/react, AntD
- **File Structure:**
  - `src\` – Application source code
  - `dist\` – Build files for distribution (you dont need them)

## Tests (before every commit)
- `npm run check` – TypeScript (app and tests) and ESLint
- `npm test` – unit tests (Vitest, `tests/unit`), diagram-check regression and LTspice regression (fixtures in `simulation_test/`)
- `npm run build`, then `npm run e2e` – headless browser test (Playwright, `tests/e2e`): all `test_examples/` through load, drag, rotate, select, delete, connect and undo, compared with `tests/e2e/golden`. Refresh the references only for intended changes: `npm run e2e:update`, and explain the change in the commit.
- `npm run perf` – timing report (drag, click, zoom), no limits
- CI (`.github/workflows/ci.yml`) runs the same scripts.
- Staging preview: `.github/workflows/deploy-preview.yml` builds and deploys https://wled-develop.github.io/wled-wiring.github.io/ on every push to `main` of `wled-develop/wled-wiring.github.io` (Pages source "GitHub Actions"). In production it is skipped; production is still published from the `gh-pages` branch.
- On Windows, start the tests from PowerShell or Git Bash. From `cmd` with a lowercase drive letter (`cd /d c:\...`), Vitest fails with "Cannot read properties of undefined (reading 'config')" and "no tests"; `cd /d C:\...` works.

## Project scope
- web application that allow users create wiring diagrams
- user can check the diagram using Diagram Checks (Concept description: Docs/DIAGRAMM_CHECKS_CONCEPT.MD)
- user can simulate diagramm electrically (Concept description: Docs/SIMUL_CONCEPT.MD, Solver in particular: Docs/SOLVER.MD)

## Documentation practices
- When working on diagram checks, keep Docs/DIAGRAMM_CHECKS_CONCEPT.MD up to date
- When working on simulation, keep Docs/SIMUL_CONCEPT.MD up to date
- When working on solver for simulation, keep Docs/SOLVER.MD up to date
- When working on concept and possible improvements of the concept, keep Docs/SUGGESTIONS.MD up to date
- When bug, issues or urgent improvements are found, use Docs/TODO.MD as todo list

## Boundaries
- **Never do:** Implement heuristic techniques if not explecitely asked
- **Never do:** read or write anything outside of wled-wiring.github.io directory
- **Always do:** Keep concept files up to date
- **Take care of:** Correct translations in src/translations/
- **Always do:** For bigger task setup a detailed plan and after single step/substep is implemented, mark it as completed. Also mark what are you currently working on.
- Files in src/translations have UTF-8 coding. Take care of that.

## Farbschema / Wire Colors
- Wire-Farben und Handle-Randfarben sind auf einen kanonischen Satz von Presets beschränkt.
- Single source of truth: `src/utils/wireColors.tsx` exportiert `WIRE_COLOR_PICKER_PRESETS` (für AntD ColorPicker) und `customColorPanelRender` (blendet Farbverlauf aus, zeigt nur Presets).
- `WIRE_COLOR_FLAT` enthält alle Farb-Hex-Werte als flaches Array.
- Alle ColorPicker für Wire-Farbe und Handle-Randfarbe verwenden die shared Presets + panelRender → Benutzer können nur noch aus Presets wählen, nicht frei Farben mischen.
- Editor für Handle-Randfarbe (EditorApp.tsx) verwendet ebenfalls ColorPicker mit Presets statt `<Input type="color">`.