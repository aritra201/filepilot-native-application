import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'fp_active_downloads';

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
