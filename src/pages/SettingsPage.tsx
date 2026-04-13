import { useSettingsStore } from '../stores/settingsStore';
import { Input, Select } from '../components/ui';

export const SettingsPage = () => {
  const { settings, updateSettings } = useSettingsStore();
  return (
    <div className="space-y-3 p-4">
      <h2 className="text-xl font-semibold">Settings</h2>
      <label className="block text-sm">Translation Provider
        <Select value={settings.translationProvider} onChange={(e) => void updateSettings({ translationProvider: e.target.value as never })}>
          <option value="mock">Mock</option>
          <option value="openai">OpenAI</option>
          <option value="deepl">DeepL</option>
        </Select>
      </label>
      <label className="block text-sm">Explanation Provider
        <Select value={settings.explanationProvider} onChange={(e) => void updateSettings({ explanationProvider: e.target.value as never })}>
          <option value="mock">Mock</option>
          <option value="openai">OpenAI</option>
        </Select>
      </label>
      <label className="block text-sm">Debounce ms<Input type="number" value={settings.debounceMs} onChange={(e) => void updateSettings({ debounceMs: Number(e.target.value) })} /></label>
      <label className="block text-sm">Tone
        <Select value={settings.tone} onChange={(e) => void updateSettings({ tone: e.target.value as never })}>
          <option value="neutral">neutral</option><option value="concise">concise</option><option value="business">business</option><option value="formal">formal</option>
        </Select>
      </label>
      <label className="block text-sm">OpenAI API Key<Input type="password" value={settings.apiKeys.openai ?? ''} onChange={(e) => void updateSettings({ apiKeys: { ...settings.apiKeys, openai: e.target.value } })} /></label>
      <label className="block text-sm">DeepL API Key<Input type="password" value={settings.apiKeys.deepl ?? ''} onChange={(e) => void updateSettings({ apiKeys: { ...settings.apiKeys, deepl: e.target.value } })} /></label>
    </div>
  );
};
