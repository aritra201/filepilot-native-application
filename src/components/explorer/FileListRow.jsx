import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, MoreVertical } from 'lucide-react-native';
import { formatBytes, formatDate } from '../../utils/format';
import { isMountDeviceEntry } from '../../utils/storageDevice';
import { colors } from '../../theme/colors';
import { FileTypeIcon } from './fileIcons';

export function FileListRow({ entry, selected, selectable = true, onSelect, onOpen, onMenu }) {
  return (
    <Pressable
      onPress={() => onOpen(entry)}
      onLongPress={(e) => onMenu?.(e, entry)}
      delayLongPress={400}
      style={[styles.row, selectable && selected && styles.rowSelected]}
    >
      {selectable ? (
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onSelect(entry, { multi: true });
          }}
          style={[styles.checkbox, selected && styles.checkboxSelected]}
          hitSlop={8}
        >
          {selected && <Check size={14} color={colors.onPrimary} />}
        </Pressable>
      ) : (
        <View style={styles.checkboxSpacer} />
      )}
      <FileTypeIcon entry={entry} size={20} filled={entry.type === 'directory' && !entry.isRoot} />
      <Text style={styles.name} numberOfLines={1}>
        {entry.name}
      </Text>
      <Text style={styles.size}>
        {isMountDeviceEntry(entry) ? 'Storage' : entry.type === 'directory' ? '—' : formatBytes(entry.size)}
      </Text>
      <Text style={styles.date}>{formatDate(entry.mtime)}</Text>
      <Pressable
        onPress={(e) => {
          e.stopPropagation?.();
          onMenu?.(e, entry);
        }}
        hitSlop={8}
      >
        <MoreVertical size={16} color={colors.onSurfaceVariant} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    borderLeftWidth: 2,
    borderLeftColor: 'transparent',
    backgroundColor: colors.surface,
  },
  rowSelected: {
    borderLeftColor: colors.primaryContainer,
    backgroundColor: 'rgba(91,140,255,0.08)',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    borderColor: colors.primaryContainer,
    backgroundColor: colors.primaryContainer,
  },
  checkboxSpacer: { width: 20, height: 20 },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
  },
  size: {
    width: 72,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
  },
  date: {
    width: 100,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
  },
});
