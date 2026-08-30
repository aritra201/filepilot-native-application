import { useEffect } from 'react';
import { useDrawerStatus } from '@react-navigation/drawer';
import { useUiStore } from '../../store/uiStore';

export function DrawerStatusSync() {
  const status = useDrawerStatus();
  const setDrawerOpen = useUiStore((s) => s.setDrawerOpen);

  useEffect(() => {
    setDrawerOpen(status === 'open');
  }, [status, setDrawerOpen]);

  useEffect(() => () => setDrawerOpen(false), [setDrawerOpen]);

  return null;
}
