import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Folder } from 'lucide-react-native';
import { useFiles } from '../../hooks/useFiles';
import { joinPath, MNT_ROOT, parentPath } from '../../utils/paths';
import { Button } from '../ui/Button';
import { AppModal } from '../ui/AppModal';
import { PageSpinner } from '../ui/Spinner';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

export function CopyMoveModal({ visible, mode, serverId, sources, onClose, onConfirm, loading }) {
  const [dest, setDest] = useState(MNT_ROOT);
  const listing = useFiles(visible ? serverId : null, dest);
  const folders = (listing.data?.entries || []).filter((e) => e.type === 'directory');

  useEffect(() => {
    if (visible) setDest(MNT_ROOT);
  }, [visible]);

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={mode === 'move' ? 'Move to…' : 'Copy to…'}
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancel
          </Button>
          <Button loading={loading} onPress={() => onConfirm(dest)} disabled={dest === MNT_ROOT}>
            {mode === 'move' ? 'Move here' : 'Copy here'}
          </Button>
        </>
      }
    >
      <Text style={styles.path}>{dest}</Text>
      <View style={styles.navRow}>
        <Button variant="ghost" onPress={() => setDest(MNT_ROOT)} style={styles.navBtn}>
          /mnt
        </Button>
        {dest !== MNT_ROOT && (
          <Button variant="ghost" onPress={() => setDest(parentPath(dest))} style={styles.navBtn}>
            Up one level
          </Button>
        )}
      </View>
      <ScrollView style={styles.folderList}>
        {listing.isLoading && <PageSpinner />}
        {folders.map((folder) => (
          <Pressable
            key={folder.path}
            style={styles.folderRow}
            onPress={() => setDest(joinPath(dest, folder.name))}
          >
            <Folder size={16} color={colors.onSurfaceVariant} />
            <Text style={styles.folderName} numberOfLines={1}>
              {folder.name}
            </Text>
            <ChevronRight size={16} color={colors.textMuted} />
          </Pressable>
        ))}
        {!listing.isLoading && folders.length === 0 && (
          <Text style={styles.empty}>
            No folders here. You can still {mode} into this path.
          </Text>
        )}
      </ScrollView>
      <Text style={styles.hint}>
        {sources.length} item{sources.length === 1 ? '' : 's'} selected. Destination cannot be /mnt root.
      </Text>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  path: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 12,
  },
  navRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  navBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  folderList: {
    maxHeight: 240,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
  },
  folderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  folderName: {
    flex: 1,
    fontSize: 14,
    color: colors.onSurface,
  },
  empty: {
    padding: 16,
    fontSize: 14,
    color: colors.textMuted,
  },
  hint: {
    marginTop: 12,
    fontSize: 12,
    color: colors.textMuted,
  },
});
