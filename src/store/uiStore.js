import { create } from 'zustand';
import { persistActiveUploads, clearPersistedUpload } from '../utils/uploadPersistence';
import { persistActiveDownloads, clearPersistedDownload } from '../utils/downloadPersistence';

function syncPersistUploads(uploads) {
  persistActiveUploads(uploads);
}

function syncPersistDownloads(downloads) {
  persistActiveDownloads(downloads);
}

export const useUiStore = create((set) => ({
  pageTitle: 'My Servers',
  searchQuery: '',
  reconnect: { open: false, serverId: null },
  uploads: [],
  downloads: [],
  uploadTrayMinimized: false,
  downloadTrayMinimized: false,
  drawerOpen: false,

  setPageTitle: (pageTitle) => set({ pageTitle }),

  /** P2 #14: wipe account-scoped UI/transfer state on logout/account switch. */
  resetAccountState: () =>
    set({
      pageTitle: 'My Servers',
      searchQuery: '',
      reconnect: { open: false, serverId: null },
      uploads: [],
      downloads: [],
      uploadTrayMinimized: false,
      downloadTrayMinimized: false,
      drawerOpen: false,
    }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  promptReconnect: (serverId) => set({ reconnect: { open: true, serverId } }),
  closeReconnect: () => set({ reconnect: { open: false, serverId: null } }),

  expandUploadTray: () => set({ uploadTrayMinimized: false }),
  minimizeUploadTray: () => set({ uploadTrayMinimized: true }),
  expandDownloadTray: () => set({ downloadTrayMinimized: false }),
  minimizeDownloadTray: () => set({ downloadTrayMinimized: true }),
  showTransferTray: () => set({ uploadTrayMinimized: false, downloadTrayMinimized: false }),

  removeUpload: (id) =>
    set((state) => {
      clearPersistedUpload(id);
      return { uploads: state.uploads.filter((item) => item.id !== id) };
    }),
  removeDownload: (id) =>
    set((state) => {
      clearPersistedDownload(id);
      return { downloads: state.downloads.filter((item) => item.id !== id) };
    }),

  addUploads: (files, serverId = null) =>
    set((state) => {
      const uploads = [
        ...state.uploads,
        ...files.map((file) => ({
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
          uploadId: null,
          serverId,
          name: file.name,
          size: file.size,
          mimeType: file.mimeType || 'application/octet-stream',
          localUri: file.uri,
          uploadedBytes: 0,
          progress: 0,
          status: 'pending',
          error: null,
        })),
      ];
      syncPersistUploads(uploads);
      return { uploads, uploadTrayMinimized: false };
    }),
  updateUpload: (id, patch) =>
    set((state) => {
      const uploads = state.uploads.map((item) => (item.id === id ? { ...item, ...patch } : item));
      if (patch.status === 'done' || patch.status === 'error') {
        clearPersistedUpload(id);
      } else {
        syncPersistUploads(uploads);
      }
      return { uploads };
    }),
  clearFinishedUploads: () =>
    set((state) => {
      const uploads = state.uploads.filter(
        (item) =>
          item.status === 'uploading' ||
          item.status === 'pending' ||
          item.status === 'processing' ||
          item.status === 'paused'
      );
      syncPersistUploads(uploads);
      return { uploads };
    }),

  addDownload: (item) =>
    set((state) => {
      const downloads = [...state.downloads, item];
      syncPersistDownloads(downloads);
      return { downloads, downloadTrayMinimized: false };
    }),
  updateDownload: (id, patch) =>
    set((state) => {
      const downloads = state.downloads.map((item) => (item.id === id ? { ...item, ...patch } : item));
      if (patch.status === 'done' || patch.status === 'error') {
        clearPersistedDownload(id);
      } else {
        syncPersistDownloads(downloads);
      }
      return { downloads };
    }),
  clearFinishedDownloads: () =>
    set((state) => {
      const downloads = state.downloads.filter(
        (item) => item.status === 'downloading' || item.status === 'paused'
      );
      syncPersistDownloads(downloads);
      return { downloads };
    }),
}));
