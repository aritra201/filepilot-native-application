import { useEffect, useState } from 'react';
import { restorePersistedUploads } from '../services/uploadManager';
import { useUiStore } from '../store/uiStore';
import { loadActiveUploads } from '../utils/uploadPersistence';

export function useResumeUploads() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const persisted = await loadActiveUploads();
      if (!persisted.length) {
        setReady(true);
        return;
      }

      const { uploads } = useUiStore.getState();
      const merged = [...uploads];

      for (const item of persisted) {
        if (!merged.some((u) => u.id === item.id)) {
          merged.push({ ...item, error: null });
        }
      }

      useUiStore.setState({ uploads: merged });
      await restorePersistedUploads();
      setReady(true);
    })();
  }, []);

  return ready;
}
