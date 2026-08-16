import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);

async function read(relativePath) {
  return readFile(new URL(relativePath, root), 'utf8');
}

test('the deployed root page uses the full viewport instead of a phone mockup', async () => {
  const html = await read('index.html');

  assert.doesNotMatch(html, /class="phone-shell"/);
  assert.doesNotMatch(html, /class="status-bar"/);
  assert.doesNotMatch(html, /class="notch"/);
  assert.match(html, /class="app-shell"/);
  assert.match(html, /env\(safe-area-inset-top\)/);
  assert.match(html, /env\(safe-area-inset-bottom\)/);
});

test('the page declares installable PWA resources', async () => {
  const html = await read('index.html');

  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon"/);
  assert.match(html, /src="\.\/storage\.js"/);
  assert.match(html, /navigator\.serviceWorker\.register\('\.\/sw\.js'\)/);
});

test('the manifest launches the root app in standalone portrait mode', async () => {
  const manifest = JSON.parse(await read('manifest.webmanifest'));

  assert.equal(manifest.id, './');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.orientation, 'portrait-primary');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512'));
});

test('the storage module saves and restores through its localStorage fallback', async () => {
  const source = await read('storage.js');
  const values = new Map();
  const context = {
    console,
    indexedDB: undefined,
    navigator: {},
    localStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, String(value)); },
      removeItem(key) { values.delete(key); }
    }
  };
  context.window = context;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'storage.js' });

  const snapshot = {
    version: 1,
    collections: { movie: { entries: [{ id: 'saved-entry', title: '离线收藏' }] } },
    preferences: { lang: 'zh', theme: 'teal' }
  };

  await context.MuseumStorage.saveAppState(snapshot);
  const restored = await context.MuseumStorage.loadAppState();

  assert.equal(JSON.stringify(restored), JSON.stringify(snapshot));
  assert.equal(context.MuseumStorage.getLastBackend(), 'localStorage');
});

test('the service worker precaches every local runtime asset', async () => {
  const worker = await read('sw.js');

  for (const asset of [
    './index.html',
    './storage.js',
    './manifest.webmanifest',
    './icons/icon-192.png',
    './icons/icon-512.png'
  ]) {
    assert.match(worker, new RegExp(asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.doesNotMatch(worker, /\.\/preview\.html/);
});
