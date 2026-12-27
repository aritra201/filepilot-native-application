import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const UPLOADS_DIR = `${FileSystem.documentDirectory}fp-uploads/`;
const META_KEY = 'fp_upload_file_meta';

async function loadMetaMap() {
  try {
    const raw = await AsyncStorage.getItem(META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveMetaMap(map) {
  await AsyncStorage.setItem(META_KEY, JSON.stringify(map));
}

async function ensureUploadsDir() {
  const info = await FileSystem.getInfoAsync(UPLOADS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(UPLOADS_DIR, { intermediates: true });
  }
}

function fileDestPath(id) {
  return `${UPLOADS_DIR}${id}`;
}

export async function saveUploadFile(id, file) {
  await ensureUploadsDir();
  const dest = fileDestPath(id);
  await FileSystem.copyAsync({ from: file.uri, to: dest });
  const meta = {
    id,
    name: file.name,
    mimeType: file.mimeType || file.type || 'application/octet-stream',
    size: file.size,
  };
  const all = await loadMetaMap();
  all[id] = meta;
  await saveMetaMap(all);
}

export async function loadUploadFile(id) {
  const all = await loadMetaMap();
  const meta = all[id];
  if (!meta) return null;

  const uri = fileDestPath(id);
  const info = await FileSystem.getInfoAsync(uri);
  if (!info.exists) return null;

  return {
    uri,
    name: meta.name,
    size: meta.size,
    mimeType: meta.mimeType,
  };
}

export async function hasStoredUploadFile(id) {
  const file = await loadUploadFile(id);
  return Boolean(file);
}

export async function clearUploadFile(id) {
  const uri = fileDestPath(id);
  const info = await FileSystem.getInfoAsync(uri);
  if (info.exists) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
  const all = await loadMetaMap();
  delete all[id];
  await saveMetaMap(all);
}

export async function clearAllUploadFiles() {
  const info = await FileSystem.getInfoAsync(UPLOADS_DIR);
  if (info.exists) {
    await FileSystem.deleteAsync(UPLOADS_DIR, { idempotent: true });
  }
  await AsyncStorage.removeItem(META_KEY);
}
