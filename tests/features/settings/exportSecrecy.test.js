import { expect, it, jest } from '@jest/globals';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../../extension/features/settings/settings.js', import.meta.url), 'utf8');
const OptionsController = new Function(`${source}\nreturn OptionsController;`)();
it('exports no legacy provider credentials and does not mutate settings', async () => {
  const settings = { apiKey: 'synthetic-gemini', cerebrasApiKey: 'synthetic-cerebras', groqApiKey: 'synthetic-groq', batchSize: 12 };
  chrome.storage.sync.get.mockResolvedValue({ bookmarkMindSettings: settings, providerKeys: { groq: { ct: 'synthetic-encrypted' } } });
  chrome.runtime.sendMessage.mockResolvedValue({ success: true, data: {} });
  let blob;
  URL.createObjectURL = jest.fn(value => { blob = value; return 'blob:synthetic'; });
  URL.revokeObjectURL = jest.fn();
  const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const controller = Object.create(OptionsController.prototype);
  controller.showToast = jest.fn();
  await controller.exportAllData();
  const text = await new Promise(resolve => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsText(blob); });
  expect(text).not.toContain('synthetic-');
  expect(JSON.parse(text).settings.batchSize).toBe(12);
  expect(settings.apiKey).toBe('synthetic-gemini');
  expect(settings.cerebrasApiKey).toBe('synthetic-cerebras');
  expect(settings.groqApiKey).toBe('synthetic-groq');
  click.mockRestore();
});
