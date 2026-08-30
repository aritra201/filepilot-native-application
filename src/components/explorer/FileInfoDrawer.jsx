import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useFileInfo } from '../../hooks/useFiles';
import { formatBytes, formatDate } from '../../utils/format';
import { getFileCategory } from '../../utils/fileTypes';
import {
  getStorageDeviceLabel,
  isMountDeviceEntry,
  isStorageInfo,
} from '../../utils/storageDevice';
import { FileTypeIcon } from './fileIcons';
import { PageSpinner } from '../ui/Spinner';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

function Row({ label, value, mono }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, mono && styles.mono]}>{value}</Text>
    </View>
  );
}

export function FileInfoDrawer({ visible, serverId, path, entry, onClose }) {
  const info = useFileInfo(serverId, path, visible);
  const data = info.data;
  const displayEntry = entry || { name: data?.path, type: data?.type, path: data?.path };
  const storageView = isStorageInfo(entry, data);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.backdrop} />
        <View style={styles.drawer}>
          <View style={styles.header}>
            <Text style={styles.title}>{storageView ? 'Storage info' : 'File info'}</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <X size={22} color={colors.textMuted} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.content}>
            {info.isLoading && <PageSpinner />}
            {(data || entry) && (
              <View>
                <View style={styles.hero}>
                  <FileTypeIcon
                    entry={
                      isMountDeviceEntry(displayEntry) || data?.storage
                        ? { ...displayEntry, isRoot: true }
                        : displayEntry
                    }
                    size={56}
                    filled={displayEntry.type === 'directory' && !isMountDeviceEntry(displayEntry)}
                  />
                  <Text style={styles.heroName}>{entry?.name || data?.path}</Text>
                  <Text style={styles.heroType}>
                    {storageView
                      ? getStorageDeviceLabel()
                      : getFileCategory(entry?.name || data?.path, data?.type || entry?.type)}
                  </Text>
                </View>
                <Row label="Path" value={data?.path || path} mono />
                <Row label="Type" value={data?.type || entry?.type} />
                {data?.storage ? (
                  <>
                    <Row label="Used" value={formatBytes(data.storage.used_bytes)} />
                    <Row label="Total" value={formatBytes(data.storage.total_bytes)} />
                    <Row label="Free" value={formatBytes(data.storage.free_bytes)} />
                  </>
                ) : (
                  <Row label="Size" value={formatBytes(data?.size ?? entry?.size)} />
                )}
                <Row label="Modified" value={formatDate(data?.mtime || entry?.mtime)} />
                {data?.permissions != null && (
                  <Row label="Permissions" value={String(data.permissions)} mono />
                )}
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    width: '88%',
    maxWidth: 400,
    height: '100%',
    backgroundColor: colors.surface,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.onSurface,
  },
  content: {
    paddingBottom: 32,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  heroName: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
    textAlign: 'center',
  },
  heroType: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
    textTransform: 'capitalize',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  rowValue: {
    flex: 1,
    fontSize: 14,
    color: colors.onSurface,
    textAlign: 'right',
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
});
