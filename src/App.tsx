import { Link, Route, Routes } from 'react-router-dom';
import { EditorPage } from './pages/EditorPage';
import { SettingsPage } from './pages/SettingsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { useEffect } from 'react';
import { useSettingsStore } from './stores/settingsStore';
import { useGlossaryStore } from './stores/glossaryStore';

export const App = () => {
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateGlossary = useGlossaryStore((s) => s.hydrate);

  useEffect(() => {
    void hydrateSettings();
    void hydrateGlossary();
  }, [hydrateSettings, hydrateGlossary]);

  return (
    <div className="h-screen">
      <nav className="flex gap-3 border-b p-2 text-sm">
        <Link to="/">Editor</Link>
        <Link to="/glossary">Glossary</Link>
        <Link to="/settings">Settings</Link>
      </nav>
      <Routes>
        <Route path="/" element={<EditorPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/glossary" element={<GlossaryPage />} />
      </Routes>
    </div>
  );
};
