import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'fp_active_downloads';
const RESUME_KEY = 'fp_download_resume';

export async function loadActiveDownloads() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function persistActiveDownloads(downloads) {
  const active = downloads.filter((item) => ['downloading', 'paused'].includes(item.status));
  if (!active.length) {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return;
  }
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      active.map((item) => ({
        id: item.id,
        serverId: item.serverId,
        path: item.path,
        name: item.name,
        size: item.size,
        status: item.status,
        progress: item.progress,
        downloadedBytes: item.downloadedBytes,
        startedAt: item.startedAt,
        localPath: item.localPath,
      }))
    )
  );
}

export async function clearPersistedDownload(id) {
  const next = (await loadActiveDownloads()).filter((item) => item.id !== id);
  if (!next.length) await AsyncStorage.removeItem(STORAGE_KEY);
  else await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export async function clearAllPersistedDownloads() {
  await AsyncStorage.removeItem(STORAGE_KEY);
  await AsyncStorage.removeItem(RESUME_KEY);
}

/** Persist DownloadResumable.savable() state so resume is a real resume (P2 #17). */
export async function saveDownloadResumeState(id, savable) {
  try {
    const raw = await AsyncStorage.getItem(RESUME_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (savable) map[id] = savable;
    else delete map[id];
    await AsyncStorage.setItem(RESUME_KEY, JSON.stringify(map));
  } catch {}
}

export async function loadDownloadResumeState(id) {
  try {
    const raw = await AsyncStorage.getItem(RESUME_KEY);
    return raw ? JSON.parse(raw)[id] || null : null;
  } catch {
    return null;
  }
}

export async function clearDownloadResumeState(id) {
  await saveDownloadResumeState(id, null);
}
