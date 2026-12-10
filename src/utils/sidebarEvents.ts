export const OPEN_LOCAL_COMPONENTS_EVENT = 'wled-wiring-open-local-components';

export const dispatchOpenLocalComponents = () => {
  window.dispatchEvent(new Event(OPEN_LOCAL_COMPONENTS_EVENT));
};

export const cleanupComponentLinkFromUrl = () => {
  const url = new URL(window.location.href);
  if (url.searchParams.has('component')) {
    url.searchParams.delete('component');
    window.history.replaceState({}, '', url.toString());
  }
};
