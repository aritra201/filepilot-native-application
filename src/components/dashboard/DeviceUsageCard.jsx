import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { ArrowRight, HardDrive, Usb } from 'lucide-react-native';
import { formatBytes, formatRelative } from '../../utils/format';
import { CATEGORY_COLORS } from '../../utils/fileTypes';
import { basename } from '../../utils/paths';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

const LEGEND = [
  { key: 'video', label: 'Video', color: CATEGORY_COLORS.video },
  { key: 'image', label: 'Photos', color: CATEGORY_COLORS.photos },
  { key: 'docs', label: 'Docs', color: CATEGORY_COLORS.docs },
  { key: 'audio', label: 'Audio', color: CATEGORY_COLORS.audio },
  { key: 'other', label: 'Other', color: CATEGORY_COLORS.other },
];

export function DeviceUsageCard({ device, onViewFiles }) {
  const total = Number(device.total_bytes) || 0;
  const used = Number(device.used_bytes) || 0;
  const free = Number(device.free_bytes) || Math.max(total - used, 0);
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const warning = pct >= 90;
  const breakdown = device.category_breakdown || {};

  const slices = LEGEND.map((item) => ({
    value: Number(breakdown[item.key] || breakdown[item.key === 'image' ? 'photos' : item.key] || 0),
    color: item.color,
    text: item.label,
  })).filter((s) => s.value > 0);

  const chartData = [...slices, { value: free, color: '#282a2e', text: 'Free' }];
  const name = basename(device.device_path);
  const Icon = name.toLowerCase().includes('usb') || name.toLowerCase().includes('pendrive')
    ? Usb
    : HardDrive;

  return (
    <View style={[styles.card, warning && styles.cardWarning]}>
      <View style={styles.left}>
        <View style={styles.cardHeader}>
          <View style={styles.titleRow}>
            <Icon size={20} color={warning ? colors.error : colors.primary} />
            <Text style={styles.deviceName}>{name}</Text>
          </View>
          <Text style={styles.devicePath}>{device.device_path}</Text>
        </View>
        <View style={styles.chartWrap}>
          <PieChart
            data={chartData}
            donut
            radius={76}
            innerRadius={58}
            innerCircleColor={colors.surface}
            centerLabelComponent={() => (
              <View style={styles.centerLabel}>
                <Text style={[styles.pct, warning && styles.pctWarning]}>{pct}%</Text>
                <Text style={[styles.usedLabel, warning && styles.pctWarning]}>Used</Text>
              </View>
            )}
          />
        </View>
        <View style={styles.usageRow}>
          <Text style={styles.usedText}>Used {formatBytes(used)}</Text>
          <Text style={styles.totalText}>{formatBytes(total)} Total</Text>
        </View>
        {device.scanned_at ? (
          <Text style={styles.scanned}>Updated {formatRelative(device.scanned_at)}</Text>
        ) : null}
      </View>

      <View style={styles.right}>
        {LEGEND.map((item) => (
          <View key={item.key} style={styles.legendRow}>
            <View style={styles.legendLeft}>
              <View style={[styles.dot, { backgroundColor: item.color }]} />
              <Text style={styles.legendLabel}>{item.label}</Text>
            </View>
            <Text style={styles.legendValue}>{formatBytes(breakdown[item.key] || 0)}</Text>
          </View>
        ))}
        <View style={styles.legendRow}>
          <View style={styles.legendLeft}>
            <View style={[styles.dot, styles.dotFree]} />
            <Text style={styles.legendLabel}>Free</Text>
          </View>
          <Text style={[styles.legendValue, warning && styles.freeWarning]}>{formatBytes(free)}</Text>
        </View>
        <Pressable onPress={() => onViewFiles(device.device_path)} style={styles.viewFiles}>
          <Text style={styles.viewFilesText}>View Files</Text>
          <ArrowRight size={16} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surface,
    padding: 20,
    gap: 20,
  },
  cardWarning: {
    borderColor: 'rgba(255,180,171,0.3)',
  },
  left: {
    alignItems: 'center',
  },
  cardHeader: {
    width: '100%',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  deviceName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.onSurface,
  },
  devicePath: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: colors.textMuted,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceHigh,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  chartWrap: {
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    alignItems: 'center',
  },
  pct: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.onSurface,
  },
  pctWarning: {
    color: colors.error,
  },
  usedLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  usageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 12,
  },
  usedText: {
    fontSize: 14,
    color: colors.onSurface,
  },
  totalText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  scanned: {
    marginTop: 8,
    fontSize: 12,
    color: colors.textMuted,
  },
  right: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
    gap: 12,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotFree: {
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  legendLabel: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  legendValue: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: colors.onSurface,
  },
  freeWarning: {
    color: colors.error,
  },
  viewFiles: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  viewFilesText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
});
