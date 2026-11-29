export interface SavedStrip {
  id: string;
  createdAt: number;
  blob: Blob;
  thumb: string;
}

const DB = 'photobooth';
const STORE = 'strips';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = run(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveStrip(blob: Blob, thumb: string): Promise<SavedStrip> {
  const item: SavedStrip = { id: crypto.randomUUID(), createdAt: Date.now(), blob, thumb };
  await tx('readwrite', s => s.put(item));
  return item;
}

export async function listStrips(): Promise<SavedStrip[]> {
  const all = await tx<SavedStrip[]>('readonly', s => s.getAll());
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export const deleteStrip = (id: string) => tx('readwrite', s => s.delete(id));
