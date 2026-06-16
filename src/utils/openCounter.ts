const COUNTER_URL = 'https://wled-api.myhome-control.de/counter-api/counter.php';

let counterTriggered = false;

const isInitialPageNavigation = () => {
  const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if(navigationEntry) {
    return navigationEntry.type === 'navigate';
  }

  const legacyNavigation = performance.navigation;
  return legacyNavigation.type === PerformanceNavigation.TYPE_NAVIGATE;
};

export const triggerWiringDesignerOpenCounter = () => {
  if(counterTriggered) return;
  if(!isInitialPageNavigation()) return;

  counterTriggered = true;

  try {
    void fetch(`${COUNTER_URL}?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'omit',
      method: 'GET',
      mode: 'cors',
    }).catch(() => undefined);
  } catch {
    // Counter availability must never affect the application.
  }
};
