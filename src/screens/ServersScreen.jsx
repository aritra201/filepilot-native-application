import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Plus, Server } from 'lucide-react-native';
import { apiErrorMessage } from '../api/client';
import { ServerCard } from '../components/servers/ServerCard';
import { ConnectServerModal } from '../components/servers/ConnectServerModal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { useDeleteServer, useDisconnectServer, useRenameServer, useServers } from '../hooks/useServers';
import { useResponsive } from '../hooks/useResponsive';
import { useUiStore } from '../store/uiStore';
import { colors } from '../theme/colors';
import { layout } from '../theme/spacing';
import { AppModal } from '../components/ui/AppModal';
import { Input } from '../components/ui/Input';

export function ServersScreen({ navigation }) {
  const setPageTitle = useUiStore((s) => s.setPageTitle);
  const promptReconnect = useUiStore((s) => s.promptReconnect);
  const { contentPadding, serverColumns, isPhone } = useResponsive();
  const { data: servers = [], isLoading, isError, error, refetch, isRefetching } = useServers();
  const rename = useRenameServer();
  const disconnect = useDisconnectServer();
  const remove = useDeleteServer();

  const [connectOpen, setConnectOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [label, setLabel] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    setPageTitle('My Servers');
  }, [setPageTitle]);

  const connectButton = (
    <Button onPress={() => setConnectOpen(true)}>
      Connect New Server
    </Button>
  );

  if (isLoading) {
    return (
      <View style={[styles.root, { paddingHorizontal: contentPadding }]}>
        <CardListSkeleton count={3} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingHorizontal: contentPadding }]}>
      {isPhone && (
        <View style={styles.mobileHeader}>
          <Text style={styles.heading}>My Servers</Text>
          <Text style={styles.sub}>Manage your connected infrastructure.</Text>
          <View style={styles.mobileAction}>{connectButton}</View>
        </View>
      )}

      {!isPhone && (
        <View style={styles.desktopAction}>{connectButton}</View>
      )}

      {isError && (
        <Text style={styles.error}>{apiErrorMessage(error, 'Failed to load servers')}</Text>
      )}

      {servers.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No servers yet"
          description="Connect your Debian home server over SSH to browse /mnt and manage files."
          action={connectButton}
        />
      ) : (
        <FlatList
          data={[...servers, { id: '__add__' }]}
          key={serverColumns}
          numColumns={serverColumns}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={serverColumns > 1 ? styles.row : undefined}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primaryContainer}
              colors={[colors.primaryContainer]}
              progressBackgroundColor={colors.surface}
            />
          }
          renderItem={({ item }) => {
            if (item.id === '__add__') {
              return (
                <Pressable
                  style={[styles.addCard, { flex: 1 / serverColumns }]}
                  onPress={() => setConnectOpen(true)}
                >
                  <View style={styles.addIcon}>
                    <Plus size={24} color={colors.textMuted} />
                  </View>
                  <Text style={styles.addTitle}>Connect New Server</Text>
                  <Text style={styles.addDesc}>Add another server to your cluster.</Text>
                </Pressable>
              );
            }
            return (
              <View style={{ flex: 1 / serverColumns, padding: 8 }}>
                <ServerCard
                  server={item}
                  onOpenExplorer={(s) =>
                    navigation.navigate('Explorer', { serverId: s.id, path: '/mnt' })
                  }
                  onOpenDashboard={(s) =>
                    navigation.navigate('Dashboard', { serverId: s.id })
                  }
                  onRename={(s) => {
                    setRenameTarget(s);
                    setLabel(s.label);
                  }}
                  onDisconnect={async (s) => {
                    try {
                      await disconnect.mutateAsync(s.id);
                    } catch (err) {
                      Alert.alert('Error', apiErrorMessage(err, 'Disconnect failed'));
                    }
                  }}
                  onDelete={setDeleteTarget}
                  onReconnect={(s) => promptReconnect(s.id)}
                />
              </View>
            );
          }}
        />
      )}

      <ConnectServerModal
        visible={connectOpen}
        onClose={() => setConnectOpen(false)}
        onConnected={(data) => {
          setConnectOpen(false);
          navigation.navigate('Explorer', {
            serverId: data.savedServerId,
            path: data.rootPath || '/mnt',
          });
        }}
      />

      <AppModal
        visible={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename server"
        footer={
          <>
            <Button variant="secondary" onPress={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={rename.isPending}
              onPress={async () => {
                try {
                  await rename.mutateAsync({ id: renameTarget.id, label });
                  setRenameTarget(null);
                } catch (err) {
                  Alert.alert('Error', apiErrorMessage(err, 'Rename failed'));
                }
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Input label="Label" value={label} onChangeText={setLabel} />
      </AppModal>

      <AppModal
        visible={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Forget this server?"
        footer={
          <>
            <Button variant="secondary" onPress={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onPress={async () => {
                try {
                  await remove.mutateAsync(deleteTarget.id);
                  setDeleteTarget(null);
                } catch (err) {
                  Alert.alert('Error', apiErrorMessage(err, 'Delete failed'));
                }
              }}
            >
              Forget
            </Button>
          </>
        }
      >
        <Text style={styles.modalText}>
          Remove “{deleteTarget?.label}” from your saved servers. You can connect again later.
        </Text>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: 16,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  mobileHeader: { marginBottom: 24 },
  heading: { fontSize: 24, fontWeight: '600', color: colors.onSurface },
  sub: { marginTop: 4, fontSize: 14, color: colors.textMuted },
  mobileAction: { marginTop: 16, alignSelf: 'flex-start' },
  desktopAction: { alignItems: 'flex-end', marginBottom: 16 },
  error: { color: colors.destructive, marginBottom: 12, fontSize: 14 },
  list: { paddingBottom: 24 },
  row: { gap: 0 },
  addCard: {
    minHeight: 220,
    margin: 8,
    borderRadius: layout.radiusXl,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  addIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  addTitle: { fontSize: 18, fontWeight: '600', color: colors.onSurface, marginBottom: 8 },
  addDesc: { fontSize: 14, color: colors.textMuted, textAlign: 'center', maxWidth: 200 },
  modalText: { fontSize: 14, color: colors.onSurfaceVariant, lineHeight: 20 },
});
