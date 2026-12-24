import { ICON_SIZE, measureIcon } from "./iconImage";

const DAY = 86_400_000;
const FAVICON_DB_NAME = "animal-cross-newtab-favicons";
const FAVICON_DB_VERSION = 1;
const FAVICON_STORE_NAME = "favicons";

export type IconImage = {
  blob: Blob;
  size: number;
};

export type CacheEntry = {
  url: string;
  blob?: Blob;
  size?: number;
  updatedAt: number;
  retryAt?: number;
};

let faviconDatabasePromise: Promise<IDBDatabase> | null = null;

function openFaviconDatabase() {
  if (faviconDatabasePromise) {
    return faviconDatabasePromise;
  }

  faviconDatabasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(FAVICON_DB_NAME, FAVICON_DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(FAVICON_STORE_NAME)) {
        database.createObjectStore(FAVICON_STORE_NAME, { keyPath: "url" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      faviconDatabasePromise = null;
      reject(request.error);
    };
  });

  return faviconDatabasePromise;
}

// Version 1 used the entire shortcut URL as the key. Read that record lazily,
// but write new records by host so different paths share one image.
export async function readIcon(
  host: string | undefined,
  url: string,
): Promise<CacheEntry | undefined> {
  try {
    const db = await openFaviconDatabase();
    const store = db
      .transaction(FAVICON_STORE_NAME)
      .objectStore(FAVICON_STORE_NAME);
    function get(key: string) {
      return new Promise<CacheEntry | undefined>((resolve, reject) => {
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    const [shared, legacy] = await Promise.all([
      host ? get(host) : undefined,
      get(url),
    ]);
    if (!legacy?.blob || shared?.size === Number.MAX_SAFE_INTEGER)
      return shared;
    const size = await measureIcon(legacy.blob).catch(() => 0);
    if (size <= (shared?.size ?? 0)) return shared;
    const image = { blob: legacy.blob, size };
    const retryAt = size >= ICON_SIZE ? legacy.updatedAt + 7 * DAY : 0;
    // Migrate the best legacy image; keep private URL records local.
    if (host) await saveIcon(host, image, retryAt, url);
    return { url, ...image, updatedAt: legacy.updatedAt, retryAt };
  } catch {
    return undefined;
  }
}

export async function saveIcon(
  host: string,
  image: IconImage | undefined,
  retryAt: number,
  migratedUrl?: string,
) {
  try {
    const db = await openFaviconDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(FAVICON_STORE_NAME, "readwrite");
      const store = tx.objectStore(FAVICON_STORE_NAME);
      // Recheck inside the write transaction; another tab may have finished first.
      const request = store.get(host);
      request.onsuccess = () => {
        const current = request.result as CacheEntry | undefined;
        if ((current?.size ?? 0) > (image?.size ?? 0)) return;
        if (migratedUrl) store.delete(migratedUrl);
        store.put({
          url: host,
          ...image,
          updatedAt: Date.now(),
          retryAt,
        } satisfies CacheEntry);
      };
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  } catch {
    // Browsing with IndexedDB disabled should still display the fetched icon.
  }
}

export function nextCheck(image: IconImage | undefined) {
  const ttl = !image ? 15 * 60_000 : image.size >= ICON_SIZE ? 7 * DAY : DAY;
  return Date.now() + ttl;
}
