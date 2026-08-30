import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  X,
  XCircle,
} from 'lucide-react-native';
import {
  pauseUpload,
  resumeUpload,
  cancelUpload,
  hasUploadSession,
  canResumeUpload,
} from '../../services/uploadManager';
import { useUiStore } from '../../store/uiStore';
import { formatBytes } from '../../utils/format';
import { formatEta, formatSpeed, formatTransferStatus } from '../../utils/transferSpeed';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { colors } from '../../theme/colors';
import { transferTrayStyles as styles } from './transferTrayStyles';

function progressLabel(item) {
  if (item.status === 'pending') return 'Waiting to start…';
  if (item.status === 'processing') {
    const detail = formatTransferStatus(
      { ...item, status: 'uploading' },
      { bytesKey: 'uploadedBytes', doneMessage: '', errorFallback: 'Upload failed' }
    );
    return detail ? `Preparing file · ${detail}` : 'Preparing file…';
  }
  return formatTransferStatus(item, {
    bytesKey: 'uploadedBytes',
    doneMessage: `${formatBytes(item.size)} uploaded`,
    errorFallback: 'Upload failed',
  });
}

function isActive(item) {
  return ['uploading', 'paused', 'processing', 'pending'].includes(item.status);
}

function traySummary(uploads) {
  const active = uploads.filter(isActive);
  if (active.length === 1) {
    const item = active[0];
    if (item.status === 'processing' || item.status === 'pending') {
      return 'Preparing…';
    }
    const pct = item.size ? Math.round(((item.uploadedBytes || 0) / item.size) * 100) : 0;
    const eta = formatEta(item.etaSeconds);
    if (eta) return `${pct}% · ${eta}`;
    const speed = formatSpeed(item.speedBps);
    if (speed) return `${pct}% · ${speed}`;
    return `${pct}%`;
  }
  if (active.length) {
    const total = active.reduce((sum, item) => sum + (item.size || 0), 0);
    const done = active.reduce((sum, item) => sum + (item.uploadedBytes || 0), 0);
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `${active.length} active · ${pct}%`;
  }
  const failed = uploads.filter((item) => item.status === 'error').length;
  if (failed) return `${uploads.length} finished · ${failed} failed`;
  return `${uploads.length} complete`;
}

export function UploadTray() {
  const uploads = useUiStore((s) => s.uploads);
  const minimized = useUiStore((s) => s.uploadTrayMinimized);
  const minimizeUploadTray = useUiStore((s) => s.minimizeUploadTray);
  const expandUploadTray = useUiStore((s) => s.expandUploadTray);
  const clearFinishedUploads = useUiStore((s) => s.clearFinishedUploads);
  const [cancelTarget, setCancelTarget] = useState(null);

  const hasActive = uploads.some(isActive);

  if (minimized) {
    return (
      <Pressable style={styles.minimized} onPress={expandUploadTray}>
        <View style={styles.minimizedText}>
          <Text style={styles.trayTitle}>Uploads</Text>
          <Text style={styles.traySummary} numberOfLines={1}>
            {traySummary(uploads)}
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
          <Text style={styles.trayTitle}>Uploads</Text>
          {hasActive ? (
            <Pressable onPress={minimizeUploadTray} hitSlop={8}>
              <ChevronDown size={16} color={colors.textMuted} />
            </Pressable>
          ) : (
            <Pressable onPress={clearFinishedUploads} hitSlop={8}>
              <X size={16} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
        <ScrollView style={styles.list} nestedScrollEnabled>
          {uploads.map((item) => {
            const live = hasUploadSession(item.id);
            const showPause = item.status === 'uploading' && live;
            const showResume = canResumeUpload(item);
            const showSpinner =
              ['uploading', 'processing', 'pending'].includes(item.status) && !item.error;

            return (
              <View key={item.id} style={styles.item}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.itemMetaRow}>
                  <Text style={styles.itemStatus} numberOfLines={2}>
                    {progressLabel(item)}
                  </Text>
                  <View style={styles.itemActions}>
                    {showPause && (
                      <Pressable onPress={() => pauseUpload(item.id)} hitSlop={8} style={styles.iconBtn}>
                        <Pause size={14} color={colors.textMuted} />
                      </Pressable>
                    )}
                    {showResume && (
                      <Pressable onPress={() => resumeUpload(item.id)} hitSlop={8} style={styles.iconBtn}>
                        <Play size={14} color={colors.primary} />
                      </Pressable>
                    )}
                    {showSpinner && <ActivityIndicator size="small" color={colors.primaryContainer} />}
                    {item.status === 'done' && <CheckCircle2 size={16} color={colors.photos} />}
                    {item.status === 'error' && <XCircle size={16} color={colors.destructive} />}
                    {isActive(item) && (
                      <Pressable onPress={() => setCancelTarget(item)} style={styles.cancelBtn} hitSlop={4}>
                        <Text style={styles.cancelText}>Cancel</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      item.status === 'error' && styles.progressError,
                      item.status === 'done' && styles.progressDone,
                      item.status === 'paused' && styles.progressPaused,
                      { width: `${item.progress}%` },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <ConfirmDialog
        visible={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel upload?"
        message={
          cancelTarget
            ? `Stop uploading "${cancelTarget.name}"? Any progress will be lost and cannot be resumed.`
            : ''
        }
        confirmLabel="Stop upload"
        danger
        onConfirm={() => {
          if (cancelTarget) cancelUpload(cancelTarget.id);
          setCancelTarget(null);
        }}
      />
    </>
  );
}
