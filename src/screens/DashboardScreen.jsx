import { useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { HardDrive } from 'lucide-react-native';
import { apiErrorMessage } from '../api/client';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { DeviceUsageCard } from '../components/dashboard/DeviceUsageCard';
import { useDashboard, useRefreshDashboard } from '../hooks/useDashboard';
import { useServers } from '../hooks/useServers';
import { useResponsive } from '../hooks/useResponsive';
import { useUiStore } from '../store/uiStore';
import { colors } from '../theme/colors';
import { layout } from '../theme/spacing';

export function DashboardScreen({ route, navigation }) {
  const setPageTitle = useUiStore((s) => s.setPageTitle);
  const promptReconnect = useUiStore((s) => s.promptReconnect);
  const { contentPadding, isDesktop } = useResponsive();
  const { data: servers = [], isLoading: serversLoading } = useServers();
  const connected = servers.filter((s) => s.connected);
  const [serverId, setServerId] = useState(route.params?.serverId || connected[0]?.id || servers[0]?.id);
  const server = servers.find((s) => s.id === serverId);
  const stats = useDashboard(server?.connected ? serverId : null);
  const refresh = useRefreshDashboard(serverId);

  useEffect(() => {
    setPageTitle('Storage Dashboard');
  }, [setPageTitle]);

  useEffect(() => {
    if (!serverId && connected[0]?.id) setServerId(connected[0].id);
    else if (!serverId && servers[0]?.id) setServerId(servers[0].id);
  }, [serverId, connected, servers]);

  const onRefresh = async () => {
    if (!server?.connected) {
      promptReconnect(serverId);
      return;
    }
    try {
      const result = await refresh.mutateAsync();
      if (result?.queued) {
        Toast.show({ type: 'success', text1: 'Storage scan started — loading results…' });
      } else {
        Toast.show({ type: 'success', text1: result?.message || 'Storage scan completed' });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Refresh failed') });
    }
  };

  if (serversLoading) {
    return (
      <View style={[styles.root, { paddingHorizontal: contentPadding }]}>
        <CardListSkeleton count={2} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingHorizontal: contentPadding }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Connected Devices</Text>
          <Text style={styles.sub}>
            {server
              ? `Manage and monitor storage volumes for ${server.label}.`
              : 'Connect a server to see storage stats.'}
          </Text>
        </View>
        <Button variant="ghost" onPress={onRefresh} loading={refresh.isPending} disabled={!serverId}>
          Refresh
        </Button>
      </View>

      {servers.length > 0 && (
        <View style={styles.pickerRow}>
          {servers.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => setServerId(s.id)}
              style={[styles.pickerChip, serverId === s.id && styles.pickerChipActive]}
            >
              <Text style={[styles.pickerText, serverId === s.id && styles.pickerTextActive]}>
                {s.label}
                {s.connected ? '' : ' (offline)'}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {!server && (
        <EmptyState
          icon={HardDrive}
          title="No servers saved"
          description="Connect a server first, then open the storage dashboard."
          action={<Button onPress={() => navigation.navigate('Servers')}>Go to My Servers</Button>}
        />
      )}

      {server && !server.connected && (
        <EmptyState
          icon={HardDrive}
          title="Server is disconnected"
          description="Reconnect to load cached stats or run a new storage scan."
          action={<Button onPress={() => promptReconnect(server.id)}>Reconnect</Button>}
        />
      )}

      {server?.connected && (stats.isLoading || refresh.isPending) && (
        <View style={styles.loadingBox}>
          <CardListSkeleton count={2} />
          <Text style={styles.loadingText}>
            {refresh.isPending ? 'Scanning mounted devices under /mnt…' : 'Loading storage stats…'}
          </Text>
        </View>
      )}

      {server?.connected && !stats.isLoading && !refresh.isPending && (
        <FlatList
          data={stats.data?.devices || []}
          key={isDesktop ? 2 : 1}
          numColumns={isDesktop ? 2 : 1}
          keyExtractor={(item) => item.id || item.device_path}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={stats.isRefetching}
              onRefresh={() => stats.refetch()}
              tintColor={colors.primaryContainer}
              colors={[colors.primaryContainer]}
              progressBackgroundColor={colors.surface}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={HardDrive}
              title="No scan results yet"
              description="Trigger a refresh to scan mounted devices under /mnt."
              action={<Button onPress={onRefresh}>Scan now</Button>}
            />
          }
          renderItem={({ item }) => (
            <View style={{ flex: isDesktop ? 0.5 : 1, padding: 8 }}>
              <DeviceUsageCard
                device={item}
                onViewFiles={(devicePath) =>
                  navigation.navigate('Explorer', { serverId, path: devicePath })
                }
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: 16, maxWidth: layout.maxContentWidth, alignSelf: 'center', width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20, gap: 12 },
  headerText: { flex: 1 },
  title: { fontSize: 18, fontWeight: '600', color: colors.onSurface },
  sub: { marginTop: 4, fontSize: 14, color: colors.textMuted },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pickerChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radiusMd,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.surfaceLow,
  },
  pickerChipActive: { borderColor: colors.primary, backgroundColor: 'rgba(91,140,255,0.1)' },
  pickerText: { fontSize: 13, color: colors.onSurfaceVariant },
  pickerTextActive: { color: colors.primary },
  loadingBox: { alignItems: 'center', paddingVertical: 48 },
  loadingText: { marginTop: 16, fontSize: 14, color: colors.textMuted },
  list: { paddingBottom: 24 },
});
