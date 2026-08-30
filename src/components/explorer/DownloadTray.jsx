import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  X,
  XCircle,
} from 'lucide-react-native';
import { cancelDownload, pauseDownload, resumeDownload } from '../../services/downloadManager';
import { useUiStore } from '../../store/uiStore';
import { formatBytes } from '../../utils/format';
import { formatEta, formatSpeed, formatTransferStatus } from '../../utils/transferSpeed';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

function progressLabel(item) {
  return formatTransferStatus(item, {
    bytesKey: 'downloadedBytes',
    doneMessage: `${formatBytes(item.downloadedBytes || item.size)} downloaded`,
    errorFallback: 'Download failed',
  });
}

function isActive(item) {
  return item.status === 'downloading' || item.status === 'paused';
}

function traySummary(downloads) {
  const active = downloads.filter(isActive);
  if (active.length === 1 && active[0].status === 'downloading') {
    const item = active[0];
    const pct =
      item.size > 0
        ? Math.round(((item.downloadedBytes || 0) / item.size) * 100)
        : item.downloadedBytes > 0
          ? 100
          : 0;
    const eta = formatEta(item.etaSeconds);
    if (eta) return `${pct}% · ${eta}`;
    const speed = formatSpeed(item.speedBps);
    if (speed) return `${pct}% · ${speed}`;
    return `${pct}%`;
  }
  if (active.length) {
    const total = active.reduce((sum, item) => sum + (item.size || 0), 0);
    const done = active.reduce((sum, item) => sum + (item.downloadedBytes || 0), 0);
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `${active.length} active · ${pct}%`;
  }
  const failed = downloads.filter((item) => item.status === 'error').length;
  if (failed) return `${downloads.length} finished · ${failed} failed`;
  return `${downloads.length} complete`;
}

export function DownloadTray() {
  const downloads = useUiStore((s) => s.downloads);
  const minimized = useUiStore((s) => s.downloadTrayMinimized);
  const minimizeDownloadTray = useUiStore((s) => s.minimizeDownloadTray);
  const expandDownloadTray = useUiStore((s) => s.expandDownloadTray);
  const clearFinishedDownloads = useUiStore((s) => s.clearFinishedDownloads);
  const [cancelTarget, setCancelTarget] = useState(null);

  const hasActive = downloads.some(isActive);

  if (minimized) {
    return (
      <Pressable style={styles.minimized} onPress={expandDownloadTray}>
        <View style={styles.minimizedText}>
          <Text style={styles.trayTitle}>Downloads</Text>
          <Text style={styles.traySummary} numberOfLines={1}>
            {traySummary(downloads)}
          </Text>
        </View>
        <ChevronUp size={16} color={colors.textMuted} />
      </Pressable>
    );
  }

  return (
    <>
      <View style={styles.tray}>
        <View style={styles.trayHeader}>
          <Text style={styles.trayTitle}>Downloads</Text>
          {hasActive ? (
            <Pressable onPress={minimizeDownloadTray} hitSlop={8}>
              <ChevronDown size={16} color={colors.textMuted} />
            </Pressable>
          ) : (
            <Pressable onPress={clearFinishedDownloads} hitSlop={8}>
              <X size={16} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
        <ScrollView style={styles.list} nestedScrollEnabled>
          {downloads.map((item) => (
            <View key={item.id} style={styles.item}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.itemActions}>
                  {item.status === 'downloading' && (
                    <>
                      <Pressable onPress={() => pauseDownload(item.id)} hitSlop={8}>
                        <Pause size={14} color={colors.textMuted} />
                      </Pressable>
                      <ActivityIndicator size="small" color={colors.primaryContainer} />
                    </>
                  )}
                  {item.status === 'paused' && (
                    <Pressable onPress={() => resumeDownload(item)} hitSlop={8}>
                      <Play size={14} color={colors.primary} />
                    </Pressable>
                  )}
                  {item.status === 'done' && <CheckCircle2 size={16} color={colors.photos} />}
                  {item.status === 'error' && <XCircle size={16} color={colors.destructive} />}
                  {isActive(item) && (
                    <Pressable onPress={() => setCancelTarget(item)}>
                      <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>
                  )}
                </View>
              </View>
              <Text style={styles.itemStatus}>{progressLabel(item)}</Text>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    item.status === 'error' && styles.progressError,
                    item.status === 'done' && styles.progressDone,
                    item.status === 'paused' && styles.progressPaused,
                    {
                      width: `${
                        item.status === 'done'
                          ? 100
                          : item.size > 0
                            ? item.progress
                            : item.downloadedBytes > 0
                              ? 100
                              : 0
                      }%`,
                    },
                  ]}
                />
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      <ConfirmDialog
        visible={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel download?"
        message={
          cancelTarget
            ? `Stop downloading "${cancelTarget.name}"? Any progress will be lost and cannot be resumed.`
            : ''
        }
        confirmLabel="Stop download"
        danger
        onConfirm={() => {
          if (cancelTarget) cancelDownload(cancelTarget.id);
          setCancelTarget(null);
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  tray: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    maxHeight: 280,
  },
  minimized: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  minimizedText: { flex: 1, marginRight: 8 },
  trayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  trayTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurface,
  },
  traySummary: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
  },
  list: {
    maxHeight: 220,
    padding: 16,
  },
  item: {
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    flex: 1,
    fontSize: 12,
    color: colors.onSurface,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cancelText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.destructive,
  },
  itemStatus: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 4,
    marginBottom: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceHighest,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primaryContainer,
  },
  progressError: { backgroundColor: colors.destructive },
  progressDone: { backgroundColor: colors.photos },
  progressPaused: { backgroundColor: colors.textMuted },
});
