import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { webcrypto } from 'node:crypto';
import { Categorizer } from '../../../extension/features/ai/categorizer.js';
import * as keyStore from '../../../extension/lib/providers/keyStore.js';

await import('../../../extension/features/core/background.js');
const onMessage = chrome.runtime.onMessage.addListener.mock.calls[0][0];
const onStartup = chrome.runtime.onStartup.addListener.mock.calls[0][0];
let sync;
let local;
const readStore = (store, keys) => Promise.resolve(Object.fromEntries(
  (keys === null ? Object.keys(store) : [].concat(keys)).filter(k => k in store).map(k => [k, store[k]])
));
const request = (action, data = {}) => new Promise(resolve => onMessage({ action, data }, {}, resolve));

beforeEach(() => {
  jest.restoreAllMocks();
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  sync = { bookmarkMindSettings: { autoSnapshot: false, batchSize: 1 } };
  local = {};
  chrome.storage.sync.get.mockImplementation(keys => readStore(sync, keys));
  chrome.storage.sync.set.mockImplementation(async value => Object.assign(sync, value));
  chrome.storage.local.get.mockImplementation(keys => readStore(local, keys));
  chrome.storage.local.set.mockImplementation(async value => Object.assign(local, JSON.parse(JSON.stringify(value))));
  chrome.storage.local.remove.mockImplementation(async key => { delete local[key]; });
  chrome.runtime.sendMessage.mockResolvedValue({ success: true });
  chrome.alarms.create.mockResolvedValue();
  chrome.alarms.clear.mockResolvedValue();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(Categorizer.prototype, 'categorizeAllBookmarks').mockResolvedValue({ started: true });
});

describe('provider migration callers', () => {
  it.each(['groq', 'gemini'])('starts sorting with only a %s provider key', async id => {
    await keyStore.set(id, 'synthetic-key');
    expect(await request('startCategorization')).toMatchObject({ success: true, data: { started: true } });
  });
  it('starts sorting and awaits legacy migration', async () => {
    sync.bookmarkMindSettings.apiKey = 'synthetic-legacy-key';
    expect(await request('startCategorization')).toMatchObject({ success: true });
    expect(await keyStore.get('gemini')).toBe('synthetic-legacy-key');
  });
  it('rejects sorting without a configured provider', async () => {
    expect(await request('startCategorization')).toMatchObject({ success: false });
    expect(Categorizer.prototype.categorizeAllBookmarks).not.toHaveBeenCalled();
  });
  it('initialization waits for provider setup even without legacy settings', async () => {
    await keyStore.set('groq', 'synthetic-key');
    let release;
    const ai = { setApiKey: jest.fn(() => new Promise(resolve => { release = resolve; })) };
    const categorizer = new Categorizer(ai);
    let completed = false;
    const initialization = categorizer.initialize({}).then(() => { completed = true; });
    await Promise.resolve();
    expect(ai.setApiKey).toHaveBeenCalled();
    expect(completed).toBe(false);
    release();
    await initialization;
    expect(completed).toBe(true);
  });
  it('bulk dispatch queues only selected IDs using the real categorizer', async () => {
    Categorizer.prototype.categorizeAllBookmarks.mockRestore();
    await keyStore.set('groq', 'synthetic-key');
    const bookmarks = [
      { id: 'selected', title: 'Selected', url: 'https://example.invalid/selected', parentId: '9' },
      { id: 'other', title: 'Other', url: 'https://example.invalid/other', parentId: '1' }
    ];
    chrome.bookmarks.getTree.mockResolvedValue([{ id: '0', children: [{ id: '1', children: bookmarks }] }]);
    const response = await request('startBulkCategorization', { bookmarks, selectedIds: ['selected'] });
    expect(response).toMatchObject({ success: true, data: { started: true } });
    expect(local.categorizationState.bookmarks.map(b => b.id)).toEqual(['selected']);
  });
});

describe('startup persistence recovery', () => {
  it('resumes canonical persisted state once', async () => {
    const resume = jest.spyOn(Categorizer.prototype, 'processNextBatch').mockResolvedValue();
    local.categorizationState = { currentIndex: 0, totalBookmarks: 1 };
    await onStartup();
    expect(resume).toHaveBeenCalledTimes(1);
  });
  it('does not resume an empty store', async () => {
    const resume = jest.spyOn(Categorizer.prototype, 'processNextBatch').mockResolvedValue();
    await onStartup();
    expect(resume).not.toHaveBeenCalled();
  });
});
