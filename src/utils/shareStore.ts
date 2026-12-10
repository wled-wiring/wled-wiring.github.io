export const SHARE_STORE_POST_URL = 'https://wled-api.myhome-control.de/wled-wiring/gate_post2.php';
export const SHARE_STORE_RAW_BASE_URL = 'https://raw.githubusercontent.com/wled-development/wled-wiring-store/refs/heads/main';

export const isShareStoreId = (value: string): boolean => /^[A-Za-z0-9_-]{24}$/.test(value);

export const getShareStoreRawUrl = (idOrPath: string): string =>
  `${SHARE_STORE_RAW_BASE_URL}/${idOrPath}.json`;
