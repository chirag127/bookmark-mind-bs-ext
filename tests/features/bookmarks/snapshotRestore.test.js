import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import fs from 'node:fs';
import vm from 'node:vm';
import { SnapshotManager } from '../../../extension/features/bookmarks/snapshotManager.js';

// Isolate the restore message handler from unrelated background services.
for (const [path, name] of [
  ['ai/aiProcessor', 'AIProcessor'],
  ['ai/categorizer', 'Categorizer'],
  ['ai/categoryGrouper', 'CategoryGrouper'],
  ['ai/learningService', 'LearningService'],
  ['ai/modelComparisonService', 'ModelComparisonService'],
  ['analytics/analyticsService', 'AnalyticsService'],
  ['analytics/benchmarkService', 'BenchmarkService'],
  ['analytics/performanceMonitor', 'PerformanceMonitor'],
  ['bookmarks/bookmarkService', 'BookmarkService'],
  ['bookmarks/folderInsights', 'FolderInsights'],
  ['bookmarks/folderManager', 'FolderManager']
]) {
  jest.unstable_mockModule(`../../../extension/features/${path}.js`, () => ({
    [name]: class {}
  }));
}
await import('../../../extension/features/core/background.js');
const backgroundListener = chrome.runtime.onMessage.addListener.mock.calls[0][0];

const dashboardSource = fs.readFileSync(
  new URL('../../../extension/features/dashboard/dashboard.js', import.meta.url),
  'utf8'
);
const dashboardConfirm = jest.fn(() => true);
const PopupController = vm.runInNewContext(`${dashboardSource}\nPopupController;`, {
  chrome,
  console,
  document: { addEventListener: jest.fn() },
  confirm: dashboardConfirm,
  setTimeout: (...args) => setTimeout(...args),
  clearTimeout: (...args) => clearTimeout(...args)
});

function bookmark(id, parentId = '1') {
  return { id, parentId, title: `Bookmark ${id}`, url: `https://${id}.example.invalid/` };
}

function tree(children) {
  return { id: '0', children: [{ id: '1', parentId: '0', children }] };
}

function dispatchRestore() {
  return new Promise((resolve) => {
    expect(backgroundListener(
      { action: 'restoreSnapshot', data: { snapshotId: 'test-snapshot' } },
      {},
      resolve
    )).toBe(true);
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  chrome.runtime.sendMessage.mockReset().mockResolvedValue({ success: true });
  chrome.bookmarks.getTree.mockReset().mockResolvedValue([tree([bookmark('old')])]);
  chrome.bookmarks.removeTree = jest.fn().mockResolvedValue();
  chrome.bookmarks.create.mockReset().mockImplementation(async (node) => ({
    ...node, id: `created-${node.title}`
  }));
  jest.spyOn(SnapshotManager.prototype, 'getSnapshot').mockResolvedValue({
    bookmarkTree: tree([bookmark('saved')])
  });
  jest.spyOn(SnapshotManager.prototype, '_logDetailedError').mockResolvedValue();
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
  document.body.innerHTML = '';
});

describe('snapshot restore outcome', () => {
  test('reports rejected creation as incomplete while preserving successful work and cleanup', async () => {
    SnapshotManager.prototype.getSnapshot.mockResolvedValue({
      bookmarkTree: tree([bookmark('rejected'), bookmark('saved')])
    });
    chrome.bookmarks.create.mockRejectedValueOnce(new Error('Creation denied'));
    const progress = jest.fn();

    const result = await new SnapshotManager().restoreSnapshot('test-snapshot', progress);

    expect(result).toEqual({
      success: false,
      foldersCreated: 0,
      foldersDeleted: 0,
      bookmarksRestored: 1,
      bookmarksRemoved: 1,
      errors: ['Failed to restore: Bookmark rejected']
    });
    expect(progress.mock.calls.at(-1)[0]).toMatchObject({ stage: 'incomplete', progress: 100 });
    expect(progress.mock.calls.some(([event]) => event.stage === 'complete')).toBe(false);
    expect(chrome.bookmarks.create).toHaveBeenCalledTimes(2);
    expect(chrome.bookmarks.removeTree).toHaveBeenCalledTimes(1);
    expect(chrome.runtime.sendMessage.mock.calls.filter(([message]) =>
      message.action === 'endSnapshotRestore')).toHaveLength(1);
  });

  test('records a missing-parent skip instead of silently completing', async () => {
    SnapshotManager.prototype.getSnapshot.mockResolvedValue({
      bookmarkTree: tree([bookmark('orphan', 'missing-folder')])
    });
    const progress = jest.fn();

    const result = await new SnapshotManager().restoreSnapshot('test-snapshot', progress);

    expect(result.success).toBe(false);
    expect(result.bookmarksRestored).toBe(0);
    expect(result.errors).toEqual(['Parent not found for: Bookmark orphan (missing-folder)']);
    expect(chrome.bookmarks.create).not.toHaveBeenCalled();
    expect(progress.mock.calls.at(-1)[0].stage).toBe('incomplete');
  });

  test('records both a rejected folder and its skipped child', async () => {
    SnapshotManager.prototype.getSnapshot.mockResolvedValue({
      bookmarkTree: tree([{ id: 'folder', parentId: '1', title: 'Folder',
        children: [bookmark('child', 'folder')] }])
    });
    chrome.bookmarks.create.mockRejectedValueOnce(new Error('Creation denied'));

    const result = await new SnapshotManager().restoreSnapshot('test-snapshot');

    expect(result.success).toBe(false);
    expect(result.foldersCreated).toBe(0);
    expect(result.bookmarksRestored).toBe(0);
    expect(result.errors).toEqual([
      'Failed to restore: Folder', 'Parent not found for: Bookmark child (folder)'
    ]);
    expect(chrome.bookmarks.create).toHaveBeenCalledTimes(1);
  });

  test('reports a rejected deletion as incomplete without retrying it', async () => {
    chrome.bookmarks.removeTree.mockRejectedValueOnce(new Error('Deletion denied'));
    const result = await new SnapshotManager().restoreSnapshot('test-snapshot');

    expect(result.success).toBe(false);
    expect(result.bookmarksRemoved).toBe(0);
    expect(result.bookmarksRestored).toBe(1);
    expect(result.errors).toEqual(['Failed to remove: Bookmark old']);
    expect(chrome.bookmarks.removeTree).toHaveBeenCalledTimes(1);
  });

  test('keeps successful restoration counts and completion', async () => {
    SnapshotManager.prototype.getSnapshot.mockResolvedValue({
      bookmarkTree: tree([{ id: 'folder', parentId: '1', title: 'Folder',
        children: [bookmark('child', 'folder')] }])
    });
    const progress = jest.fn();
    const result = await new SnapshotManager().restoreSnapshot('test-snapshot', progress);

    expect(result).toEqual({ success: true, foldersCreated: 1, foldersDeleted: 0,
      bookmarksRestored: 1, bookmarksRemoved: 1, errors: [] });
    expect(chrome.bookmarks.create.mock.calls[1][0].parentId).toBe('created-Folder');
    expect(progress.mock.calls.at(-1)[0]).toMatchObject({ stage: 'complete', progress: 100 });
    expect(chrome.runtime.sendMessage.mock.calls.filter(([message]) =>
      message.action === 'endSnapshotRestore')).toHaveLength(1);
  });

  test('re-enables listeners on a fatal failure and retains partial counts', async () => {
    jest.spyOn(SnapshotManager.prototype, '_restoreBookmarkTree')
      .mockRejectedValueOnce(new Error('Unreadable tree'));

    await expect(new SnapshotManager().restoreSnapshot('test-snapshot')).rejects.toMatchObject({
      message: 'Failed to restore snapshot: Unreadable tree',
      results: { success: false, bookmarksRemoved: 1, errors: ['Unreadable tree'] }
    });
    expect(chrome.runtime.sendMessage.mock.calls.filter(([message]) =>
      message.action === 'endSnapshotRestore')).toHaveLength(1);
  });
});

describe('background restore response', () => {
  test('returns failure plus counts and errors for an incomplete restore', async () => {
    chrome.bookmarks.create.mockRejectedValueOnce(new Error('Creation denied'));
    const response = await dispatchRestore();

    expect(response.success).toBe(false);
    expect(response.error).toContain('Restoration incomplete');
    expect(response.data).toMatchObject({ success: false, bookmarksRemoved: 1,
      bookmarksRestored: 0, errors: ['Failed to restore: Bookmark saved'] });
    expect(chrome.runtime.sendMessage.mock.calls.find(([message]) =>
      message.action === 'restoreProgress' && message.data.stage === 'incomplete')).toBeDefined();
  });

  test('returns success and the complete result only when all operations succeed', async () => {
    const response = await dispatchRestore();
    expect(response).toMatchObject({ success: true,
      data: { success: true, bookmarksRestored: 1, bookmarksRemoved: 1, errors: [] } });
    expect(response.error).toBeUndefined();
  });

  test('preserves partial results on a fatal restore failure', async () => {
    jest.spyOn(SnapshotManager.prototype, '_restoreBookmarkTree')
      .mockRejectedValueOnce(new Error('Unreadable tree'));
    const response = await dispatchRestore();
    expect(response).toMatchObject({ success: false,
      error: 'Failed to restore snapshot: Unreadable tree',
      data: { success: false, bookmarksRemoved: 1, errors: ['Unreadable tree'] } });
  });
});

describe('dashboard restore output', () => {
  let popup;
  beforeEach(() => {
    jest.useFakeTimers();
    popup = Object.create(PopupController.prototype);
    for (const key of ['actionSection', 'resultsSection', 'progressSection', 'snapshotsSection',
      'resultsTitle', 'resultsMessage', 'processedCount', 'categorizedCount',
      'progressText', 'progressPercent', 'progressFill']) {
      popup[key] = document.createElement('div');
      document.body.appendChild(popup[key]);
    }
    popup.resultsSection.innerHTML = '<div class="result-icon success"></div>';
    popup.loadStats = jest.fn().mockResolvedValue();
    popup.updateUI = jest.fn();
    dashboardConfirm.mockReturnValue(true);
  });

  test('shows an incomplete result, actual counts and errors instead of success', async () => {
    chrome.runtime.sendMessage.mockResolvedValue({ success: false,
      error: 'Restoration incomplete: 1 error.',
      data: { success: false, bookmarksRestored: 2, bookmarksRemoved: 3,
        foldersCreated: 1, foldersDeleted: 1, errors: ['Failed to restore: <img src=x>'] } });

    await popup.restoreSnapshot('test-snapshot');

    expect(popup.resultsTitle.textContent).toBe('Snapshot Restore Incomplete');
    expect(popup.resultsMessage.textContent).toContain('2 bookmarks restored');
    expect(popup.resultsMessage.textContent).toContain('3 bookmarks removed');
    expect(popup.resultsMessage.textContent).toContain('1 folders created');
    expect(popup.resultsMessage.textContent).toContain('1 folders deleted');
    expect(popup.resultsMessage.textContent).toContain('Failed to restore: <img src=x>');
    expect(popup.resultsMessage.querySelector('img')).toBeNull();
    expect(popup.processedCount.textContent).toBe('5');
    expect(popup.categorizedCount.textContent).toBe('2');
    expect(popup.resultsSection.querySelector('.result-icon').classList.contains('success')).toBe(false);
    expect(popup.progressSection.classList.contains('hidden')).toBe(true);
    expect(popup.loadStats).toHaveBeenCalledTimes(1);
    expect(popup.updateUI).toHaveBeenCalledTimes(1);
    expect(popup.isProcessing).toBe(false);
  });

  test('shows the snapshot success message rather than an AI categorization message', async () => {
    chrome.runtime.sendMessage.mockResolvedValue({ success: true,
      data: { success: true, bookmarksRestored: 2, bookmarksRemoved: 3,
        foldersCreated: 1, foldersDeleted: 1, errors: [] } });

    await popup.restoreSnapshot('test-snapshot');

    expect(popup.resultsTitle.textContent).toBe('Snapshot Restored');
    expect(popup.resultsMessage.textContent).toContain('Snapshot restored successfully!');
    expect(popup.resultsMessage.textContent).not.toContain('AI-generated categories');
    expect(popup.processedCount.textContent).toBe('5');
    expect(popup.isProcessing).toBe(false);
  });

  test('replaces an incomplete icon immediately and keeps success visible until its own timeout', async () => {
    chrome.runtime.sendMessage.mockResolvedValueOnce({ success: false,
      error: 'Restoration incomplete: 1 error.',
      data: { success: false, bookmarksRestored: 0, bookmarksRemoved: 1,
        foldersCreated: 0, foldersDeleted: 0, errors: ['Failed to restore: saved'] } });
    await popup.restoreSnapshot('test-snapshot');
    const icon = popup.resultsSection.querySelector('.result-icon');
    expect(icon.classList.contains('error')).toBe(true);

    jest.advanceTimersByTime(1000);
    chrome.runtime.sendMessage.mockResolvedValueOnce({ success: true,
      data: { success: true, bookmarksRestored: 1, bookmarksRemoved: 1,
        foldersCreated: 0, foldersDeleted: 0, errors: [] } });
    await popup.restoreSnapshot('test-snapshot');

    expect(popup.resultsTitle.textContent).toBe('Snapshot Restored');
    expect(icon.classList.contains('success')).toBe(true);
    expect(icon.classList.contains('error')).toBe(false);
    expect(icon.querySelector('path').getAttribute('fill')).toBe('#4caf50');
    jest.advanceTimersByTime(4000);
    expect(popup.resultsSection.classList.contains('hidden')).toBe(false);
    expect(icon.classList.contains('success')).toBe(true);
    jest.advanceTimersByTime(1000);
    expect(popup.resultsSection.classList.contains('hidden')).toBe(true);
  });

  test('keeps a later incomplete result visible past an earlier success timeout', async () => {
    chrome.runtime.sendMessage.mockResolvedValueOnce({ success: true,
      data: { success: true, bookmarksRestored: 1, bookmarksRemoved: 1,
        foldersCreated: 0, foldersDeleted: 0, errors: [] } });
    await popup.restoreSnapshot('test-snapshot');
    jest.advanceTimersByTime(1000);
    chrome.runtime.sendMessage.mockResolvedValueOnce({ success: false,
      error: 'Restoration incomplete: 1 error.',
      data: { success: false, bookmarksRestored: 0, bookmarksRemoved: 1,
        foldersCreated: 0, foldersDeleted: 0, errors: ['Failed to restore: saved'] } });
    await popup.restoreSnapshot('test-snapshot');

    jest.advanceTimersByTime(4000);
    expect(popup.resultsSection.classList.contains('hidden')).toBe(false);
    expect(popup.resultsTitle.textContent).toBe('Snapshot Restore Incomplete');
    const icon = popup.resultsSection.querySelector('.result-icon');
    expect(icon.classList.contains('error')).toBe(true);
    expect(icon.querySelector('path').getAttribute('fill')).toBe('#f44336');
    jest.advanceTimersByTime(1000);
    expect(popup.resultsSection.classList.contains('hidden')).toBe(true);
  });

  test('shows the restore progress message for an incomplete outcome', () => {
    popup.updateProgress({ stage: 'incomplete', progress: 100,
      message: 'Restoration incomplete: 1 error.' });
    expect(popup.progressText.textContent).toBe('Restoration incomplete: 1 error.');
  });
});
