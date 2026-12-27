import { api, transferTimeoutMs, unwrap, getAccessToken, API_BASE } from './client';

const CHUNK_FALLBACK_BYTES = 2 * 1024 * 1024;

export const filesApi = {
  list: (serverId, path) =>
    api.get(`/servers/${serverId}/files`, { params: { path } }).then(unwrap),
  mkdir: (serverId, path) =>
    api.post(`/servers/${serverId}/files/mkdir`, { path }).then(unwrap),
  rename: (serverId, path, newName) =>
    api.patch(`/servers/${serverId}/files/rename`, { path, newName }).then(unwrap),
  remove: (serverId, path) =>
    api.delete(`/servers/${serverId}/files`, { data: { path } }).then(unwrap),
  copy: (serverId, srcPath, destPath) =>
    api.post(`/servers/${serverId}/files/copy`, { srcPath, destPath }).then(unwrap),
  move: (serverId, srcPath, destPath) =>
    api.post(`/servers/${serverId}/files/move`, { srcPath, destPath }).then(unwrap),
  info: (serverId, path) =>
    api.get(`/servers/${serverId}/files/info`, { params: { path } }).then(unwrap),
  upload: (serverId, path, files, { onUploadProgress, uploadId } = {}) => {
    const form = new FormData();
    form.append('path', path);
    let totalSize = 0;
    for (const file of files) {
      form.append('files', {
        uri: file.uri,
        type: file.mimeType || 'application/octet-stream',
        name: file.name,
      });
      totalSize += file.size || 0;
    }
    form.append('totalSize', String(totalSize));
    return api
      .post(`/servers/${serverId}/files/upload`, form, {
        onUploadProgress,
        timeout: transferTimeoutMs(totalSize),
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(uploadId ? { 'X-Upload-Id': uploadId } : {}),
        },
      })
      .then(unwrap);
  },
  uploadChunk: (serverId, meta, chunkUri, signal, onUploadProgress) => {
    const form = new FormData();
    form.append('path', meta.path);
    form.append('uploadId', meta.uploadId);
    form.append('fileName', meta.fileName);
    form.append('totalSize', String(meta.totalSize));
    form.append('offset', String(meta.offset));
    form.append('chunk', {
      uri: chunkUri,
      type: 'application/octet-stream',
      name: `chunk-${meta.offset}.bin`,
    });
    return api
      .post(`/servers/${serverId}/files/upload-chunk`, form, {
        signal,
        onUploadProgress: onUploadProgress
          ? (e) => onUploadProgress(e.loaded ?? 0)
          : undefined,
        timeout: transferTimeoutMs(CHUNK_FALLBACK_BYTES),
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(unwrap);
  },
  getChunkUploadStatus: (serverId, { path, uploadId }) =>
    api
      .get(`/servers/${serverId}/files/upload-chunk/status`, {
        params: { path, uploadId },
      })
      .then(unwrap),
  async downloadUrl(serverId, path) {
    // Auth travels in the Authorization header (downloadManager sets it);
    // keep the bearer token out of the URL/logs (P2 #23).
    const params = new URLSearchParams({ path });
    return `${API_BASE}/servers/${serverId}/files/download?${params.toString()}`;
  },
  async buildStreamUrl(serverId, path) {
    const token = await getAccessToken();
    const params = new URLSearchParams({ path });
    if (token) params.set('access_token', token);
    return `${API_BASE}/servers/${serverId}/files/stream?${params.toString()}`;
  },
  async buildStreamSource(serverId, path, name = '') {
    const token = await getAccessToken();
    // Header auth only for audio; token stays out of the URL (P2 #23).
    const uri = `${API_BASE}/servers/${serverId}/files/stream?${new URLSearchParams({ path }).toString()}`;
    const ext = (name || path).split('.').pop()?.toLowerCase() || '';
    const source = {
      uri,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    };
    if (ext === 'mp4' || ext === 'm4v') {
      source.overrideFileExtensionAndroid = 'mp4';
    } else if (ext === 'm4a') {
      source.overrideFileExtensionAndroid = 'm4a';
    } else if (ext === 'mp3') {
      source.overrideFileExtensionAndroid = 'mp3';
    }
    return source;
  },
  async streamPreviewUrl(serverId, path) {
    return this.buildStreamUrl(serverId, path);
  },
};
