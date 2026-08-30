import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Copy, Download, FolderInput, Info, Pencil, Trash2 } from 'lucide-react-native';
import { isMountDeviceEntry } from '../../utils/storageDevice';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

export function ContextMenu({ visible, x, y, entry, isRoot, onClose, onAction }) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const storageEntry = isMountDeviceEntry(entry) || isRoot;

  const items = [
    { id: 'info', label: storageEntry ? 'Storage info' : 'File info', icon: Info },
    entry?.type === 'file' && { id: 'download', label: 'Download', icon: Download },
    !isRoot && { id: 'rename', label: 'Rename', icon: Pencil },
    !isRoot && { id: 'copy', label: 'Copy to…', icon: Copy },
    !isRoot && { id: 'move', label: 'Move to…', icon: FolderInput },
    !isRoot && { id: 'delete', label: 'Delete', icon: Trash2, danger: true },
  ].filter(Boolean);

  const menuW = 180;
  const menuH = items.length * 44 + 8;
  const left = Math.min(Math.max(8, x), screenW - menuW - 8);
  const top = Math.min(Math.max(8, y), screenH - menuH - 8);

  useEffect(() => {
    if (!visible) return undefined;
    return undefined;
  }, [visible]);

  if (!visible || !entry) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <View style={[styles.menu, { top, left, width: menuW }]}>
          {items.map((item) => (
            <Pressable
              key={item.id}
              style={styles.item}
              onPress={() => {
                onAction(item.id, entry);
                onClose();
              }}
            >
              <item.icon size={16} color={item.danger ? colors.destructive : colors.onSurface} />
              <Text style={[styles.itemText, item.danger && styles.dangerText]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  menu: {
    position: 'absolute',
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  itemText: {
    fontSize: 14,
    color: colors.onSurface,
  },
  dangerText: {
    color: colors.destructive,
  },
});
