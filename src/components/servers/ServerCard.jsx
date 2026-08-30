import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  FolderOpen,
  LayoutDashboard,
  MoreVertical,
  Pencil,
  PlugZap,
  Server,
  Trash2,
  Unplug,
} from 'lucide-react-native';
import { formatRelative } from '../../utils/format';
import { getServerNetworkTag } from '../../utils/serverNetwork';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

export function ServerCard({
  server,
  onOpenExplorer,
  onOpenDashboard,
  onRename,
  onDisconnect,
  onDelete,
  onReconnect,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const connected = Boolean(server.connected);
  const network = getServerNetworkTag(server.host);

  const openExplorer = () => {
    if (!connected) {
      onReconnect(server);
      return;
    }
    onOpenExplorer(server);
  };

  return (
    <View style={[styles.card, !connected && styles.cardOffline]}>
      <View style={styles.top}>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: network.iconBg, borderColor: network.iconBorder },
          ]}
        >
          <Server size={24} color={network.iconColor} />
        </View>
        <View>
          <Pressable onPress={() => setMenuOpen((v) => !v)} hitSlop={8}>
            <MoreVertical size={20} color={colors.textMuted} />
          </Pressable>
          {menuOpen && (
            <View style={styles.menu}>
              <MenuItem icon={FolderOpen} label="Open files" onPress={() => { setMenuOpen(false); openExplorer(); }} />
              <MenuItem
                icon={LayoutDashboard}
                label="Dashboard"
                onPress={() => {
                  setMenuOpen(false);
                  if (!connected) onReconnect(server);
                  else onOpenDashboard(server);
                }}
              />
              <MenuItem icon={Pencil} label="Rename" onPress={() => { setMenuOpen(false); onRename(server); }} />
              {connected ? (
                <MenuItem icon={Unplug} label="Disconnect" onPress={() => { setMenuOpen(false); onDisconnect(server); }} />
              ) : (
                <MenuItem icon={PlugZap} label="Reconnect" onPress={() => { setMenuOpen(false); onReconnect(server); }} />
              )}
              <MenuItem icon={Trash2} label="Forget server" danger onPress={() => { setMenuOpen(false); onDelete(server); }} />
            </View>
          )}
        </View>
      </View>

      <Pressable onPress={openExplorer} style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, !connected && styles.titleMuted]} numberOfLines={1}>
            {server.label}
          </Text>
          <View style={[styles.badge, { backgroundColor: network.badgeBg, borderColor: network.badgeBorder }]}>
            <Text style={[styles.badgeText, { color: network.badgeColor }]}>{network.label}</Text>
          </View>
        </View>
        <Text style={styles.host}>
          {server.host}:{server.port}
        </Text>
      </Pressable>

      <View style={styles.footer}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: connected ? colors.photos : colors.destructive }]} />
          <Text style={[styles.status, !connected && styles.statusMuted]}>
            {connected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
        <Text style={styles.lastSeen}>
          {connected ? 'Active now' : `Last seen: ${formatRelative(server.last_connected_at)}`}
        </Text>
      </View>
    </View>
  );
}

function MenuItem({ icon: Icon, label, onPress, danger }) {
  return (
    <Pressable onPress={onPress} style={styles.menuItem}>
      <Icon size={16} color={danger ? colors.destructive : colors.onSurface} />
      <Text style={[styles.menuText, danger && styles.menuDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 24,
    minHeight: 220,
  },
  cardOffline: { opacity: 0.85 },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menu: {
    position: 'absolute',
    top: 28,
    right: 0,
    minWidth: 176,
    backgroundColor: colors.surfaceHigh,
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 20,
    overflow: 'hidden',
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  menuText: { fontSize: 14, color: colors.onSurface },
  menuDanger: { color: colors.destructive },
  body: { flex: 1, marginBottom: 24 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 },
  title: { fontSize: 18, fontWeight: '600', color: colors.onSurface, flexShrink: 1 },
  titleMuted: { color: colors.textMuted },
  badge: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  host: {
    alignSelf: 'flex-start',
    fontFamily: 'monospace',
    fontSize: 13,
    color: colors.textMuted,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLow,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  status: { fontSize: 12, fontWeight: '500', color: colors.onSurface },
  statusMuted: { color: colors.textMuted },
  lastSeen: { fontSize: 12, color: colors.textMuted },
});
