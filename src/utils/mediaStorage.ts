const DATABASE_NAME = 'autocad_learning_media';
const STORE_NAME = 'tutorial_media';

const openMediaDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open the media library.'));
  });

const runRequest = async <T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) => {
  const database = await openMediaDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const request = action(transaction.objectStore(STORE_NAME));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Media library request failed.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Media library transaction failed.'));
    };
  });
};

export const saveTutorialVideo = async (file: File) => {
  if (navigator.storage?.persist) await navigator.storage.persist();
  const key = `video-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  await runRequest('readwrite', (store) => store.put(file, key));
  return key;
};

export const getTutorialVideo = (key: string) => runRequest<Blob | undefined>('readonly', (store) => store.get(key));

export const deleteTutorialVideo = (key: string) => runRequest<undefined>('readwrite', (store) => store.delete(key));
