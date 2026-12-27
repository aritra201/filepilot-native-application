import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { FolderPlus, Grid3x3, List, Search } from 'lucide-react-native';
import { apiErrorMessage } from '../api/client';
import { startDownload } from '../services/downloadManager';
import { startUploads } from '../services/uploadManager';
import { useFileMutations, useFiles } from '../hooks/useFiles';
import { useServers } from '../hooks/useServers';
import { useResponsive } from '../hooks/useResponsive';
import { useUiStore } from '../store/uiStore';
import { previewKind } from '../utils/fileTypes';
import { normalizePickedFileName } from '../utils/fileNames';
import { basename, isRootPath, joinPath, MNT_ROOT, normalizePath } from '../utils/paths';
import { useTransferTrayInset } from '../hooks/useTransferTrayInset';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { AppModal } from '../components/ui/AppModal';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { Breadcrumbs } from '../components/explorer/Breadcrumbs';
import { ContextMenu } from '../components/explorer/ContextMenu';
import { CopyMoveModal } from '../components/explorer/CopyMoveModal';
import { FileGridItem } from '../components/explorer/FileGridItem';
import { FileInfoDrawer } from '../components/explorer/FileInfoDrawer';
import { FileListRow } from '../components/explorer/FileListRow';
import { PreviewModal } from '../components/explorer/PreviewModal';
import { colors } from '../theme/colors';
import { layout } from '../theme/spacing';

export function ExplorerScreen({ route, navigation }) {
  const serverId = route.params?.serverId;
  const [path, setPath] = useState(normalizePath(route.params?.path || MNT_ROOT));
  const isRoot = isRootPath(path);

  const setPageTitle = useUiStore((s) => s.setPageTitle);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);
  const promptReconnect = useUiStore((s) => s.promptReconnect);
  const { contentPadding, fileGridColumns, isPhone } = useResponsive();
  const trayInset = useTransferTrayInset();

  const { data: servers = [] } = useServers();
  const server = servers.find((s) => s.id === serverId);
  const listing = useFiles(serverId, path);
  const mutations = useFileMutations(serverId, path);

  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(() => new Set());
  const [menu, setMenu] = useState(null);
  const [mkdirOpen, setMkdirOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [renameTarget, setRenameTarget] = useState(null);
  const [newName, setNewName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [copyMove, setCopyMove] = useState(null);
  const [infoEntry, setInfoEntry] = useState(null);
  const [previewEntry, setPreviewEntry] = useState(null);

  useEffect(() => {
    setPageTitle(basename(path));
  }, [path, setPageTitle]);

  useEffect(() => {
    setSelected(new Set());
  }, [path, serverId]);

  useEffect(() => {
    if (!serverId) navigation.navigate('Servers');
  }, [serverId, navigation]);

  const entries = useMemo(() => {
    const list = listing.data?.entries || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((e) => e.name.toLowerCase().includes(q));
  }, [listing.data, searchQuery]);

  const toggleSelect = (entry, opts) => {
    setSelected((prev) => {
      const next = new Set(opts?.multi ? prev : []);
      if (next.has(entry.path)) next.delete(entry.path);
      else next.add(entry.path);
      return next;
    });
  };

  const openEntry = (entry) => {
    if (entry.type === 'directory') {
      setPath(entry.path);
      return;
    }
    if (previewKind(entry.name, entry.type)) {
      setPreviewEntry(entry);
      return;
    }
    downloadEntry(entry);
  };

  const downloadEntry = (entry) => {
    try {
      startDownload({
        serverId,
        path: entry.path,
        name: entry.name,
        size: entry.size || 0,
      });
    } catch (err) {
      Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Download failed') });
    }
  };

  const handleMenuAction = (action, entry) => {
    if (action === 'info') setInfoEntry(entry);
    if (action === 'download') downloadEntry(entry);
    if (action === 'rename') {
      setRenameTarget(entry);
      setNewName(entry.name);
    }
    if (action === 'copy') setCopyMove({ mode: 'copy', sources: [entry] });
    if (action === 'move') setCopyMove({ mode: 'move', sources: [entry] });
    if (action === 'delete') setDeleteTarget(entry);
  };

  const selectedEntries = entries.filter((e) => selected.has(e.path));

  const runUploads = async (picked) => {
    if (isRoot) {
      Toast.show({ type: 'error', text1: 'Uploads are disabled at /mnt root.' });
      return;
    }
    const files = picked.map((asset) => ({
      uri: asset.uri,
      name: normalizePickedFileName(asset),
      size: asset.size,
      mimeType: asset.mimeType || 'application/octet-stream',
    }));
    await startUploads(files, serverId, path, {
      onSaved: () => mutations.invalidate(),
    });
  };

  const pickAndUpload = async () => {
    const result = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
    if (!result.canceled && result.assets?.length) {
      await runUploads(result.assets);
    }
  };

  const openMenu = (event, item) => {
    const { pageX, pageY } = event.nativeEvent || {};
    setMenu({ x: pageX || 120, y: pageY || 200, entry: item });
  };

  if (!serverId) return null;

  const renderGridItem = ({ item: entry }) => (
    <View style={{ width: `${100 / fileGridColumns}%`, padding: 6 }}>
      <FileGridItem
        entry={entry}
        selectable={!isRoot}
        selected={selected.has(entry.path)}
        onSelect={toggleSelect}
        onOpen={openEntry}
        onMenu={openMenu}
      />
    </View>
  );

  const renderListItem = ({ item: entry }) => (
    <FileListRow
      entry={entry}
      selectable={!isRoot}
      selected={selected.has(entry.path)}
      onSelect={toggleSelect}
      onOpen={openEntry}
      onMenu={openMenu}
    />
  );

  return (
    <View style={[styles.root, { paddingHorizontal: contentPadding }]}>
      <Breadcrumbs serverLabel={server?.label} path={path} onNavigate={setPath} />

      {isPhone && (
        <View style={styles.mobileSearch}>
          <Search size={16} color={colors.onSurfaceVariant} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search files..."
            placeholderTextColor="rgba(195,198,214,0.5)"
            style={styles.searchInput}
          />
        </View>
      )}

      <View style={styles.toolbar}>
        <Text style={styles.heading}>{basename(path)}</Text>
        <View style={styles.toolbarActions}>
          {!isRoot && selectedEntries.length === 0 && (
            <>
              <Button variant="secondary" onPress={() => setMkdirOpen(true)} style={styles.actionBtn}>
                New Folder
              </Button>
              <Button onPress={pickAndUpload} style={styles.actionBtn}>
                Upload
              </Button>
            </>
          )}
          {selectedEntries.length > 0 && !isRoot && (
            <>
              <Button
                variant="ghost"
                onPress={() => setCopyMove({ mode: 'copy', sources: selectedEntries })}
                style={styles.actionBtn}
              >
                Copy
              </Button>
              <Button
                variant="ghost"
                onPress={() => setCopyMove({ mode: 'move', sources: selectedEntries })}
                style={styles.actionBtn}
              >
                Move
              </Button>
              <Button
                variant="ghost"
                onPress={() =>
                  setDeleteTarget({
                    paths: selectedEntries.map((e) => e.path),
                    name: `${selectedEntries.length} items`,
                  })
                }
                style={styles.actionBtn}
              >
                Delete
              </Button>
            </>
          )}
          <View style={styles.viewToggle}>
            <Pressable onPress={() => setView('grid')} style={[styles.toggleBtn, view === 'grid' && styles.toggleActive]}>
              <Grid3x3 size={20} color={view === 'grid' ? colors.primary : colors.onSurfaceVariant} />
            </Pressable>
            <Pressable onPress={() => setView('list')} style={[styles.toggleBtn, view === 'list' && styles.toggleActive]}>
              <List size={20} color={view === 'list' ? colors.primary : colors.onSurfaceVariant} />
            </Pressable>
          </View>
        </View>
      </View>

      {listing.isLoading && <CardListSkeleton count={4} />}
      {listing.isError && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{apiErrorMessage(listing.error, 'Failed to load files')}</Text>
          <Button variant="secondary" onPress={() => promptReconnect(serverId)}>
            Reconnect
          </Button>
        </View>
      )}

      {!listing.isLoading && !listing.isError && entries.length === 0 && (
        <View style={[styles.emptyWrap, { paddingBottom: trayInset }]}>
          <EmptyState
            icon={FolderPlus}
            title={searchQuery ? 'No matching files' : 'This folder is empty'}
            description={
              isRoot ? 'Connect a server and mount devices under /mnt.' : 'Upload files or create a folder.'
            }
          />
        </View>
      )}

      {!listing.isLoading && !listing.isError && entries.length > 0 && (
        <FlatList
          data={entries}
          key={view === 'grid' ? `grid-${fileGridColumns}` : 'list'}
          numColumns={view === 'grid' ? fileGridColumns : 1}
          keyExtractor={(item) => item.path}
          renderItem={view === 'grid' ? renderGridItem : renderListItem}
          contentContainerStyle={[styles.list, { paddingBottom: 24 + trayInset }]}
          refreshControl={
            <RefreshControl
              refreshing={listing.isRefetching}
              onRefresh={() => listing.refetch()}
              tintColor={colors.primaryContainer}
              colors={[colors.primaryContainer]}
              progressBackgroundColor={colors.surface}
            />
          }
        />
      )}

      <ContextMenu
        visible={Boolean(menu)}
        x={menu?.x ?? 0}
        y={menu?.y ?? 0}
        entry={menu?.entry}
        isRoot={isRoot || menu?.entry?.isRoot}
        onClose={() => setMenu(null)}
        onAction={handleMenuAction}
      />

      <AppModal
        visible={mkdirOpen}
        onClose={() => setMkdirOpen(false)}
        title="New folder"
        footer={
          <>
            <Button variant="secondary" onPress={() => setMkdirOpen(false)}>
              Cancel
            </Button>
            <Button
              loading={mutations.mkdir.isPending}
              onPress={async () => {
                try {
                  await mutations.mkdir.mutateAsync(joinPath(path, folderName.trim()));
                  Toast.show({ type: 'success', text1: 'Folder created' });
                  setFolderName('');
                  setMkdirOpen(false);
                } catch (err) {
                  Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Could not create folder') });
                }
              }}
            >
              Create
            </Button>
          </>
        }
      >
        <Input label="Folder name" value={folderName} onChangeText={setFolderName} />
      </AppModal>

      <AppModal
        visible={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename"
        footer={
          <>
            <Button variant="secondary" onPress={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={mutations.rename.isPending}
              onPress={async () => {
                try {
                  await mutations.rename.mutateAsync({ targetPath: renameTarget.path, newName });
                  Toast.show({ type: 'success', text1: 'Renamed' });
                  setRenameTarget(null);
                } catch (err) {
                  Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Rename failed') });
                }
              }}
            >
              Rename
            </Button>
          </>
        }
      >
        <Input label="New name" value={newName} onChangeText={setNewName} />
      </AppModal>

      <ConfirmDialog
        visible={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete permanently?"
        message={`This will delete ${deleteTarget?.name || deleteTarget?.path}. This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={mutations.remove.isPending}
        onConfirm={async () => {
          try {
            const paths = deleteTarget.paths || [deleteTarget.path];
            for (const p of paths) {
              await mutations.remove.mutateAsync(p);
            }
            Toast.show({ type: 'success', text1: 'Deleted' });
            setDeleteTarget(null);
            setSelected(new Set());
          } catch (err) {
            Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Delete failed') });
          }
        }}
      />

      <CopyMoveModal
        visible={Boolean(copyMove)}
        mode={copyMove?.mode}
        serverId={serverId}
        sources={copyMove?.sources || []}
        loading={mutations.copy.isPending || mutations.move.isPending}
        onClose={() => setCopyMove(null)}
        onConfirm={async (dest) => {
          try {
            for (const src of copyMove.sources) {
              const destPath = joinPath(dest, src.name);
              if (copyMove.mode === 'move') {
                await mutations.move.mutateAsync({ srcPath: src.path, destPath });
              } else {
                await mutations.copy.mutateAsync({ srcPath: src.path, destPath });
              }
            }
            Toast.show({
              type: 'success',
              text1: copyMove.mode === 'move' ? 'Moved' : 'Copied',
            });
            setCopyMove(null);
            setSelected(new Set());
          } catch (err) {
            Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Operation failed') });
          }
        }}
      />

      <FileInfoDrawer
        visible={Boolean(infoEntry)}
        serverId={serverId}
        path={infoEntry?.path}
        entry={infoEntry}
        onClose={() => setInfoEntry(null)}
      />

      <PreviewModal
        visible={Boolean(previewEntry)}
        serverId={serverId}
        entry={previewEntry}
        onClose={() => setPreviewEntry(null)}
        onDownload={downloadEntry}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 12 },
  mobileSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
    marginTop: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.onSurface, padding: 0 },
  toolbar: { marginBottom: 12, gap: 12 },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    color: colors.onSurface,
  },
  toolbarActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  viewToggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusMd,
    padding: 4,
    backgroundColor: colors.surfaceLow,
    marginLeft: 'auto',
  },
  toggleBtn: { padding: 6, borderRadius: 6 },
  toggleActive: { backgroundColor: colors.surfaceHigh },
  errorBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusXl,
    backgroundColor: colors.surface,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  error: { color: colors.destructive, fontSize: 14, textAlign: 'center' },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  list: { paddingBottom: 120 },
});
