import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResumeDownloads } from '../../hooks/useResumeDownloads';
import { useResumeUploads } from '../../hooks/useResumeUploads';
import { useUiStore } from '../../store/uiStore';
import { colors } from '../../theme/colors';
import { DownloadTray } from './DownloadTray';
import { UploadTray } from './UploadTray';

export function TransferTrayStack() {
  useResumeUploads();
  useResumeDownloads();

  const uploads = useUiStore((s) => s.uploads);
  const downloads = useUiStore((s) => s.downloads);
  const drawerOpen = useUiStore((s) => s.drawerOpen);
  const insets = useSafeAreaInsets();

  if (drawerOpen || (!uploads.length && !downloads.length)) return null;

  return (
    <View
      style={[styles.stack, { paddingBottom: Math.max(insets.bottom, 8) }]}
      pointerEvents="box-none"
    >
      <View style={styles.scrim} pointerEvents="none" />
      {downloads.length > 0 && <DownloadTray />}
      {uploads.length > 0 && <UploadTray />}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    position: 'absolute',
    right: 16,
    bottom: 0,
    left: 16,
    gap: 12,
    zIndex: 60,
  },
  scrim: {
    position: 'absolute',
    left: -16,
    right: -16,
    bottom: 0,
    height: 120,
    backgroundColor: colors.background,
    opacity: 0.92,
  },
});
