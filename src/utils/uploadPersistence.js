import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'fp_active_uploads';

export async function loadActiveUploads() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function persistActiveUploads(uploads) {
  const active = uploads.filter((item) =>
    ['pending', 'uploading', 'processing', 'paused'].includes(item.status)
  );
  if (!active.length) {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return;
  }
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(
      active.map((item) => ({
        id: item.id,
        uploadId: item.uploadId,
        serverId: item.serverId,
        name: item.name,
        size: item.size,
        status: item.status,
        progress: item.progress,
        uploadedBytes: item.uploadedBytes,
        targetPath: item.targetPath,
        localUri: item.localUri,
        mimeType: item.mimeType,
      }))
    )
  );
}

export async function clearPersistedUpload(id) {
  const next = (await loadActiveUploads()).filter((item) => item.id !== id);
  if (!next.length) await AsyncStorage.removeItem(STORAGE_KEY);
  else await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export async function clearAllPersistedUploads() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
