(function (global) {
  'use strict';

  const DB_NAME = 'myMuseum';
  const DB_VERSION = 1;
  const STORE_NAME = 'appState';
  const RECORD_KEY = 'current';
  const FALLBACK_KEY = 'myMuseum.appState.v1';

  let databasePromise = null;
  let lastBackend = 'none';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function canUseIndexedDB() {
    return !!(global.indexedDB && typeof global.indexedDB.open === 'function');
  }

  function openDatabase() {
    if (!canUseIndexedDB()) return Promise.reject(new Error('IndexedDB unavailable'));
    if (databasePromise) return databasePromise;

    databasePromise = new Promise((resolve, reject) => {
      const request = global.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => database.close();
        resolve(database);
      };
      request.onerror = () => {
        databasePromise = null;
        reject(request.error || new Error('Unable to open IndexedDB'));
      };
      request.onblocked = () => {
        databasePromise = null;
        reject(new Error('IndexedDB upgrade blocked'));
      };
    });

    return databasePromise;
  }

  async function readFromIndexedDB() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly');
      const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('IndexedDB read failed'));
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB read aborted'));
    });
  }

  async function writeToIndexedDB(snapshot) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(clone(snapshot), RECORD_KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('IndexedDB write failed'));
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB write aborted'));
    });
  }

  function readFallback() {
    const raw = global.localStorage && global.localStorage.getItem(FALLBACK_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  function writeFallback(snapshot) {
    if (!global.localStorage) throw new Error('localStorage unavailable');
    global.localStorage.setItem(FALLBACK_KEY, JSON.stringify(snapshot));
  }

  async function loadAppState() {
    if (canUseIndexedDB()) {
      try {
        const value = await readFromIndexedDB();
        if (value) {
          lastBackend = 'indexedDB';
          return value;
        }
      } catch (error) {
        console.warn('IndexedDB read unavailable; using localStorage fallback', error);
      }
    }

    const fallback = readFallback();
    lastBackend = 'localStorage';
    return fallback;
  }

  async function saveAppState(snapshot) {
    if (canUseIndexedDB()) {
      try {
        await writeToIndexedDB(snapshot);
        lastBackend = 'indexedDB';
        return;
      } catch (error) {
        console.warn('IndexedDB write unavailable; using localStorage fallback', error);
      }
    }

    writeFallback(snapshot);
    lastBackend = 'localStorage';
  }

  async function requestPersistentStorage() {
    const storage = global.navigator && global.navigator.storage;
    if (!storage) return false;
    try {
      if (storage.persisted && await storage.persisted()) return true;
      return storage.persist ? !!(await storage.persist()) : false;
    } catch {
      return false;
    }
  }

  function getLastBackend() {
    return lastBackend;
  }

  global.MuseumStorage = {
    loadAppState,
    saveAppState,
    requestPersistentStorage,
    getLastBackend
  };
}(typeof window !== 'undefined' ? window : globalThis));
