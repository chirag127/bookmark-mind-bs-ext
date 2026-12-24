import { beforeEach, afterEach, describe, expect, it, jest } from '@jest/globals';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../../../extension/features/dashboard/dashboard.html', import.meta.url), 'utf8');
const listeners = jest.spyOn(document, 'addEventListener');
await import('../../../extension/features/dashboard/dashboard.js');
const start = listeners.mock.calls.find(([name]) => name === 'DOMContentLoaded')[1];
listeners.mockRestore();
let store;
beforeEach(() => {
  document.documentElement.innerHTML = html;
  store = { bookmarkMindSettings: {} };
  chrome.storage.sync.get.mockImplementation(async keys => Object.fromEntries([].concat(keys).filter(k => k in store).map(k => [k, store[k]])));
  chrome.runtime.sendMessage.mockResolvedValue({ success: true, data: { totalBookmarks: 2, uncategorized: 2 } });
  jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());
const load = async () => { start(); await new Promise(resolve => setTimeout(resolve, 0)); };
describe('popup provider readiness', () => {
  it('enables sorting and bulk actions for a keyed provider without legacy settings', async () => {
    store.providerKeys = { groq: { iv: 'synthetic', ct: 'synthetic' } };
    await load();
    expect(document.getElementById('sortBtn').disabled).toBe(false);
    expect(document.getElementById('bulkCategorizeBtn').disabled).toBe(false);
    expect(document.getElementById('apiKeyWarning').classList.contains('hidden')).toBe(true);
    expect(document.querySelector('.status-text').textContent).toBe('Ready to organize 2 bookmarks');
  });
  it('keeps both actions disabled without any provider despite uncategorized bookmarks', async () => {
    await load();
    expect(document.getElementById('sortBtn').disabled).toBe(true);
    expect(document.getElementById('bulkCategorizeBtn').disabled).toBe(true);
  });
  it('does not report queued bulk bookmarks as already categorized', async () => {
    store.providerKeys = { groq: { iv: 'synthetic', ct: 'synthetic' } };
    chrome.bookmarks.getTree.mockResolvedValue([{ id: '1', title: 'Bookmarks Bar', children: [
      { id: 'selected', title: 'Selected', url: 'https://example.invalid/selected', parentId: '1' }
    ] }]);
    chrome.runtime.sendMessage.mockImplementation(async message => message.action === 'startBulkCategorization'
      ? { success: true, data: { started: true, message: 'Categorization started in background' } }
      : { success: true, data: { totalBookmarks: 2, uncategorized: 2 } });
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    await load();
    document.getElementById('bulkCategorizeBtn').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    document.getElementById('selectAllBtn').click();
    document.getElementById('categorizeBulkBtn').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(document.getElementById('resultsTitle').textContent).toBe('Categorization Started');
    expect(document.getElementById('processedCount').textContent).toBe('0');
    expect(document.getElementById('categorizedCount').textContent).toBe('0');
  });
  it('preserves legacy migration readiness', async () => {
    store.bookmarkMindSettings.apiKey = 'synthetic-key';
    await load();
    expect(document.getElementById('sortBtn').disabled).toBe(false);
    expect(document.getElementById('bulkCategorizeBtn').disabled).toBe(false);
  });
});
