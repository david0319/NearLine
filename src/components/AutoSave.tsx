import { useEffect } from 'react';
import { useDocumentStore } from '../stores/documentStore';

/**
 * Auto save current document when content changes.
 */
export const AutoSave = () => {
  const document = useDocumentStore((s) => s.document);
  const filePath = useDocumentStore((s) => s.filePath);
  const saveDocument = useDocumentStore((s) => s.saveDocument);

  useEffect(() => {
    if (!filePath) return;
    const t = setTimeout(() => {
      void saveDocument();
    }, 1200);
    return () => clearTimeout(t);
  }, [document, filePath, saveDocument]);

  return null;
};
