import * as FileSystem from 'expo-file-system/legacy';

const DOWNLOADS_DIR = `${FileSystem.documentDirectory}fp-downloads/`;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(DOWNLOADS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOADS_DIR, { intermediates: true });
  }
}

function partPath(id) {
  return `${DOWNLOADS_DIR}${id}.part`;
}

function safeName(name) {
  return (name || 'download').replace(/[^a-zA-Z0-9._-]/g, '_');
}

export async function getDownloadLocalPath(id, name) {
  await ensureDir();
  return `${DOWNLOADS_DIR}${id}-${safeName(name)}`;
}

export function buildDownloadPath(id) {
  return partPath(id);
}

export async function getStoredBytes(id, name) {
  const finalPath = name ? await getDownloadLocalPath(id, name) : partPath(id);
  const info = await FileSystem.getInfoAsync(finalPath);
  if (info.exists && typeof info.size === 'number') return info.size;
  const partInfo = await FileSystem.getInfoAsync(partPath(id));
  if (partInfo.exists && typeof partInfo.size === 'number') return partInfo.size;
  return 0;
}

export async function clearDownloadStorage(id, name) {
  await ensureDir();
  const paths = [partPath(id)];
  if (name) paths.push(await getDownloadLocalPath(id, name));
  for (const p of paths) {
    const info = await FileSystem.getInfoAsync(p);
    if (info.exists) await FileSystem.deleteAsync(p, { idempotent: true });
  }
}

export async function clearAllDownloadStorage() {
  const info = await FileSystem.getInfoAsync(DOWNLOADS_DIR);
  if (info.exists) {
    await FileSystem.deleteAsync(DOWNLOADS_DIR, { idempotent: true });
  }
}
