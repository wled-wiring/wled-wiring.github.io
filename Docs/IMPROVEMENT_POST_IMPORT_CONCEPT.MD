# Verbesserung 1: Nach Komponentenimport via Link

## Ziel

Nach dem erfolgreichen Import einer Komponente über einen `?component=`-Link soll:
1. Die Sidebar automatisch den Bereich "Benutzerdefinierte Komponenten" öffnen
2. Der `?component=`-Parameter aus der Browser-URL entfernt werden

---

## Problem

Aktuell bleibt nach dem Import:
- Die Sidebar auf dem aktuellen Bereich stehen
- Die URL unverändert (`?component=<id>`), was bei Reload zu einem erneuten Importversuch führt

---

## Lösung

### 1. Sidebar-Bereich wechseln

**Problem:** Die Sidebar-Tab-Steuerung ist aktuell nicht von `App.tsx` aus steuerbar.

**Optionen:**

| Option | Beschreibung | Aufwand |
|--------|--------------|---------|
| A | Zustand (z.B. Zustand-Store) für aktiven Sidebar-Tab einführen | Mittel |
| B | Custom Event dispatchen, den die Sidebar abhört | Gering |
| C | URL-Parameter für Sidebar-Tab nutzen (z.B. `?tab=local`) | Gering |

**Empfehlung:** Option B (Custom Event), da keine neue Abhängigkeit und einfach umsetzbar.

**Umsetzung:**

1. In `src/utils/sidebarEvents.ts`:
```ts
export const OPEN_LOCAL_COMPONENTS_EVENT = 'wled-wiring-open-local-components';

export const dispatchOpenLocalComponents = () => {
  window.dispatchEvent(new Event(OPEN_LOCAL_COMPONENTS_EVENT));
};
```

2. In `src/sidebar/Sidebar.tsx`:
   - Auf das Event hören
   - Aktiven Tab auf "local" setzen

3. In `src/App.tsx` nach erfolgreichem Import:
```ts
import { dispatchOpenLocalComponents } from './utils/sidebarEvents';

// Nach erfolgreichem saveLocalPackage:
dispatchOpenLocalComponents();
```

### 2. URL-Parameter entfernen

**Umsetzung:**

```ts
// Nach erfolgreichem Import:
const url = new URL(window.location.href);
url.searchParams.delete('component');
window.history.replaceState({}, '', url.toString());
```

**Wichtig:**
- `replaceState` statt `pushState` verwenden, damit kein History-Eintrag entsteht
- Erst nach erfolgreichem Speichern entfernen, nicht bei Abbruch

---

## Betroffene Dateien

| Datei | Änderung | Status |
|-------|----------|--------|
| `src/utils/sidebarEvents.ts` | Neue Datei: Event-Konstanten und Dispatch-Funktion | Erledigt |
| `src/sidebar/Sidebar.tsx` | Event-Listener für Tab-Wechsel | Erledigt |
| `src/App.tsx` | URL bereinigen + Event dispatchen nach Import | Erledigt |

---

## Offene Punkte

1. Soll der Tab-Wechsel auch bei Konflikt-Kopie erfolgen? → **Ja**
2. Soll die URL auch bei Abbruch (Cancel) bereinigt werden? → **Ja, damit kein Reload den Dialog erneut öffnet**

---

## Entscheidungen

1. **Event-basiert:** Custom Event für Sidebar-Tab-Wechsel
2. **URL-Bereinigung:** Immer nach Abschluss (Import, Abbruch, Fehler)
3. **History:** `replaceState` verwenden, kein neuer History-Eintrag
