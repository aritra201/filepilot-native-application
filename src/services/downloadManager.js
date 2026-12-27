import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import Toast from 'react-native-toast-message';
import { filesApi } from '../api/files';
import { getAccessToken } from '../api/client';
import { useUiStore } from '../store/uiStore';
import {
  clearDownloadResumeState,
  clearPersistedDownload,
  loadDownloadResumeState,
  persistActiveDownloads,
  saveDownloadResumeState,
} from '../utils/downloadPersistence';
import { clearDownloadStorage, getDownloadLocalPath, getStoredBytes } from '../utils/downloadStorage';
import { TransferSpeedTracker } from '../utils/transferSpeed';
import { validateDownloadResult } from '../utils/downloadValidation';

const activeResumables = new Map();
const abortReasons = new Map();
const runningIds = new Set();
/** @type {Map<string, TransferSpeedTracker>} */
const speedTrackers = new Map();

function getSpeedTracker(id, startBytes = 0) {
  let tracker = speedTrackers.get(id);
  if (!tracker) {
    tracker = new TransferSpeedTracker();
    speedTrackers.set(id, tracker);
  }
  tracker.reset(startBytes);
  return tracker;
}

function sampleSpeed(id, bytes, total) {
  let tracker = speedTrackers.get(id);
  if (!tracker) {
    tracker = new TransferSpeedTracker();
    speedTrackers.set(id, tracker);
  }
  tracker.sample(bytes);
  return tracker.metrics(bytes, total);
}

function clearSpeedTracker(id) {
  speedTrackers.delete(id);
}

function syncDownloads() {
  persistActiveDownloads(useUiStore.getState().downloads);
}

function parseFilename(uri, fallback) {
  try {
    const name = decodeURIComponent(uri.split('/').pop() || fallback);
    return name || fallback;
  } catch {
    return fallback;
  }
}

export function cancelDownload(id) {
  abortReasons.set(id, 'cancelled');
  const item = useUiStore.getState().downloads.find((d) => d.id === id);
  activeResumables.get(id)?.pauseAsync?.().catch(() => {});
  activeResumables.delete(id);
  runningIds.delete(id);
  if (item) clearDownloadStorage(id, item.name);
  clearPersistedDownload(id);
  clearDownloadResumeState(id).catch(() => {});
  clearSpeedTracker(id);
  useUiStore.getState().removeDownload(id);
}

export function pauseDownload(id) {
  if (!runningIds.has(id)) return;
  abortReasons.set(id, 'paused');
  const resumable = activeResumables.get(id);
  resumable
    ?.pauseAsync?.()
    .then((savable) => saveDownloadResumeState(id, savable || resumable.savable?.()))
    .catch(() => {});
}

/** P2 #14: stop every download (logout / account switch). */
export function cancelAllDownloads() {
  for (const id of [...activeResumables.keys()]) {
    abortReasons.set(id, 'cancelled');
    activeResumables.get(id)?.pauseAsync?.().catch(() => {});
  }
  activeResumables.clear();
  runningIds.clear();
  speedTrackers.clear();
}

export function startDownload({ serverId, path, name, size = 0 }) {
  const id = `${name}-${size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const { addDownload } = useUiStore.getState();

  addDownload({
    id,
    serverId,
    path,
    name,
    size,
    downloadedBytes: 0,
    progress: 0,
    status: 'downloading',
    error: null,
    speedBps: 0,
    etaSeconds: null,
    startedAt: Date.now(),
  });

  getSpeedTracker(id, 0);
  syncDownloads();
  launchDownload(id, serverId, path, name, size);
  return id;
}

export function resumeDownload(item) {
  if (runningIds.has(item.id)) return;
  abortReasons.delete(item.id);
  getSpeedTracker(item.id, item.downloadedBytes ?? 0);
  useUiStore.getState().updateDownload(item.id, {
    status: 'downloading',
    error: null,
    speedBps: 0,
    etaSeconds: null,
  });
  launchDownload(item.id, item.serverId, item.path, item.name, item.size);
}

function launchDownload(id, serverId, path, name, size) {
  runningIds.add(id);
  runDownload(id, serverId, path, name, size).finally(() => {
    activeResumables.delete(id);
    runningIds.delete(id);
  });
}

async function runDownload(id, serverId, path, name, size) {
  const { updateDownload } = useUiStore.getState();
  const url = await filesApi.downloadUrl(serverId, path);
  const token = await getAccessToken();
  const localPath = await getDownloadLocalPath(id, name);
  const startByte = await getStoredBytes(id, name);
  getSpeedTracker(id, startByte);

  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  try {
    // P2 #17: restore persisted resume state instead of restarting.
    const saved = startByte > 0 ? await loadDownloadResumeState(id) : null;
    const resumeData = saved?.fileUri === localPath ? saved.resumeData : undefined;
    const resumable = FileSystem.createDownloadResumable(
      url,
      localPath,
      { headers },
      (progress) => {
        const total = progress.totalBytesExpectedToWrite || size;
        const written = progress.totalBytesWritten || 0;
        const displayBytes = Math.max(written, Math.min(startByte + written, size || startByte + written));
        const totalBytes = total > 0 ? startByte + total : size;
        const pct = totalBytes > 0 ? Math.min(100, Math.round((displayBytes / totalBytes) * 100)) : 0;
        const { speedBps, etaSeconds } = sampleSpeed(id, displayBytes, totalBytes);
        updateDownload(id, {
          downloadedBytes: displayBytes,
          progress: pct,
          status: 'downloading',
          speedBps,
          etaSeconds,
          error: null,
          localPath,
        });
        syncDownloads();
      },
      resumeData
    );

    activeResumables.set(id, resumable);

    const result = await resumable.downloadAsync();

    // P1 #12: a local URI does not mean success — HTTP error bodies are
    // written to the destination file too. Validate status (and size when
    // known) and discard error-body files instead of marking them done.
    const info = result?.uri
      ? await FileSystem.getInfoAsync(result.uri).catch(() => null)
      : null;
    const validation = validateDownloadResult(result, {
      expectedSize: size,
      actualSize: info?.size ?? null,
    });
    if (!validation.ok) {
      if (result?.uri) {
        await FileSystem.deleteAsync(result.uri, { idempotent: true }).catch(
          () => {}
        );
      }
      const err = new Error(validation.message);
      err.status = validation.status;
      throw err;
    }

    clearSpeedTracker(id);
    abortReasons.delete(id);

    const finalSize = info?.size || size;

    updateDownload(id, {
      status: 'done',
      progress: 100,
      downloadedBytes: finalSize,
      speedBps: 0,
      etaSeconds: null,
      error: null,
      localPath: result.uri,
      name: parseFilename(result.uri, name),
    });

    Toast.show({ type: 'success', text1: `${name} downloaded` });
    useUiStore.getState().expandDownloadTray();

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(result.uri).catch(() => {});
    }
  } catch (err) {
    const reason = abortReasons.get(id);
    abortReasons.delete(id);

    if (reason === 'paused') {
      const stored = await getStoredBytes(id, name);
      const progress = size > 0 ? Math.min(100, Math.round((stored / size) * 100)) : 0;
      clearSpeedTracker(id);
      updateDownload(id, {
        downloadedBytes: stored,
        progress,
        status: 'paused',
        speedBps: 0,
        etaSeconds: null,
        error: null,
        localPath,
      });
      syncDownloads();
      return;
    }

    if (reason === 'cancelled') return;

    const stillTracked = useUiStore.getState().downloads.some((item) => item.id === id);
    if (!stillTracked) return;

    const stored = err?.status ? 0 : await getStoredBytes(id, name);
    if (stored > 0) {
      const progress = size > 0 ? Math.min(100, Math.round((stored / size) * 100)) : 0;
      updateDownload(id, {
        downloadedBytes: stored,
        progress,
        status: 'paused',
        error: 'Connection lost — tap resume to continue',
        localPath,
      });
      syncDownloads();
      return;
    }

    const message = err?.message || 'Download failed';
    await clearDownloadStorage(id, name);
    clearPersistedDownload(id);
    clearSpeedTracker(id);
    updateDownload(id, {
      status: 'error',
      error: message,
      speedBps: 0,
      etaSeconds: null,
    });
    Toast.show({ type: 'error', text1: message });
  }
}
