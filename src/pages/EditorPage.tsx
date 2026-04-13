import { Toolbar } from '../components/Toolbar';
import { EditorView } from '../components/EditorView';
import { AutoSave } from '../components/AutoSave';

export const EditorPage = () => (
  <div className="h-screen overflow-auto">
    <Toolbar />
    <AutoSave />
    <EditorView />
  </div>
);
