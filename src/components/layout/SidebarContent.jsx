import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Cloud, LayoutDashboard, LogOut, Server, Settings, X } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { useResponsive } from '../../hooks/useResponsive';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { DrawerStatusSync } from './DrawerStatusSync';

const links = [
  { name: 'Servers', label: 'My Servers', icon: Server },
  { name: 'Dashboard', label: 'Storage Dashboard', icon: LayoutDashboard },
  { name: 'Settings', label: 'Settings', icon: Settings },
];

export function SidebarContent({ navigation, state }) {
  const { logout } = useAuth();
  const { isPhone } = useResponsive();
  const insets = useSafeAreaInsets();
  const activeRoute = state?.routes[state.index]?.name;

  const goTo = (name) => {
    navigation.navigate(name);
    if (isPhone) navigation.closeDrawer();
  };

  return (
    <View style={[styles.root, { paddingTop: Math.max(insets.top, 16), paddingBottom: Math.max(insets.bottom, 16) }]}>
      <DrawerStatusSync />

      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Cloud size={20} color={colors.primary} />
          </View>
          <View style={styles.brandText}>
            <Text style={styles.brandTitle}>FilePilot</Text>
            <Text style={styles.brandSub}>Remote Manager</Text>
          </View>
        </View>
        {isPhone ? (
          <Pressable onPress={() => navigation.closeDrawer()} hitSlop={8} style={styles.closeBtn}>
            <X size={22} color={colors.onSurfaceVariant} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView style={styles.nav} contentContainerStyle={styles.navContent}>
        {links.map(({ name, label, icon: Icon }) => {
          const active = activeRoute === name;
          return (
            <Pressable
              key={name}
              onPress={() => goTo(name)}
              style={[styles.link, active && styles.linkActive]}
            >
              {active ? <View style={styles.activeBar} /> : null}
              <Icon size={20} color={active ? colors.primary : colors.onSurfaceVariant} />
              <Text style={[styles.linkText, active && styles.linkTextActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={logout} style={styles.logout}>
        <LogOut size={20} color={colors.destructive} />
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  brandText: {
    flex: 1,
    minWidth: 0,
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: layout.radiusMd,
    backgroundColor: 'rgba(91,140,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  brandSub: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textMuted,
    letterSpacing: 0.5,
  },
  closeBtn: {
    padding: 4,
    marginTop: 4,
  },
  nav: {
    flex: 1,
  },
  navContent: {
    paddingHorizontal: 8,
    gap: 4,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: layout.radiusMd,
    position: 'relative',
  },
  linkActive: {
    backgroundColor: 'rgba(79,49,156,0.1)',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 4,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    backgroundColor: colors.primary,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  linkTextActive: {
    color: colors.primary,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.destructive,
  },
});
