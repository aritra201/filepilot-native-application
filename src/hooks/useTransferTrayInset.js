import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '../store/uiStore';

const TRAY_MARGIN = 16;
const TRAY_GAP = 12;
const TRAY_EXPANDED_HEIGHT = 280;
const TRAY_MINIMIZED_HEIGHT = 52;

export function useTransferTrayInset() {
  const uploads = useUiStore((s) => s.uploads);
  const downloads = useUiStore((s) => s.downloads);
  const uploadTrayMinimized = useUiStore((s) => s.uploadTrayMinimized);
  const downloadTrayMinimized = useUiStore((s) => s.downloadTrayMinimized);
  const insets = useSafeAreaInsets();

  if (!uploads.length && !downloads.length) {
    return 0;
  }

  let height = TRAY_MARGIN + Math.max(insets.bottom, 8);

  if (downloads.length) {
    height += downloadTrayMinimized ? TRAY_MINIMIZED_HEIGHT : TRAY_EXPANDED_HEIGHT;
  }

  if (uploads.length) {
    if (downloads.length) height += TRAY_GAP;
    height += uploadTrayMinimized ? TRAY_MINIMIZED_HEIGHT : TRAY_EXPANDED_HEIGHT;
  }

  return height;
}
