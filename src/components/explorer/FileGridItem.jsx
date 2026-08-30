import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, MoreVertical } from 'lucide-react-native';
import { formatBytes } from '../../utils/format';
import { getStorageDeviceLabel, isMountDeviceEntry } from '../../utils/storageDevice';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { FileTypeIcon } from './fileIcons';

export function FileGridItem({ entry, selected, selectable = true, onSelect, onOpen, onMenu }) {
  return (
    <Pressable
      onPress={() => onOpen(entry)}
      onLongPress={(e) => onMenu?.(e, entry)}
      delayLongPress={400}
      style={[
        styles.card,
        selectable && selected && styles.cardSelected,
      ]}
    >
      {selectable && selected && <View style={styles.selectedBar} />}
      <View style={styles.topRow}>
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
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onMenu?.(e, entry);
          }}
          hitSlop={8}
        >
          <MoreVertical size={20} color={colors.onSurfaceVariant} />
        </Pressable>
      </View>
      <View style={styles.iconWrap}>
        <FileTypeIcon entry={entry} size={48} filled={entry.type === 'directory' && !entry.isRoot} />
      </View>
      <View style={styles.footer}>
        <Text style={[styles.name, selectable && selected && styles.nameSelected]} numberOfLines={1}>
          {entry.name}
        </Text>
        <Text style={styles.meta}>
          {isMountDeviceEntry(entry) ? getStorageDeviceLabel() : entry.type === 'directory' ? 'Folder' : formatBytes(entry.size)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surface,
    padding: 16,
    minHeight: 160,
    overflow: 'hidden',
  },
  cardSelected: {
    borderColor: 'rgba(91,140,255,0.4)',
    backgroundColor: 'rgba(91,140,255,0.08)',
  },
  selectedBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: colors.primaryContainer,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    borderColor: colors.primaryContainer,
    backgroundColor: colors.primaryContainer,
  },
  checkboxSpacer: { width: 20, height: 20 },
  iconWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 8,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
  },
  nameSelected: {
    color: colors.primary,
  },
  meta: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
});
