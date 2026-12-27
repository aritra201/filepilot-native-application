import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ChevronLeft, Search } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useUiStore } from '../../store/uiStore';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { initials } from '../../utils/format';
import { Logo } from '../ui/Logo';

export function TopBar({ navigation, showSearch = false, showBack = false }) {
  const { user } = useAuth();
  const { isPhone, showInlineSearch } = useResponsive();
  const pageTitle = useUiStore((s) => s.pageTitle);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);

  const canGoBack = showBack && navigation?.canGoBack?.();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {canGoBack ? (
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={8}
            style={styles.iconBtn}
            android_ripple={{ color: 'rgba(255,255,255,0.12)', borderless: true }}
            accessibilityLabel="Go back"
          >
            <ChevronLeft size={26} color={colors.onSurface} />
          </Pressable>
        ) : isPhone ? (
          <Logo size={30} />
        ) : null}
        <Text style={[styles.title, isPhone && styles.titlePhone]} numberOfLines={1}>
          {pageTitle}
        </Text>
        {showSearch && showInlineSearch && (
          <View style={styles.search}>
            <Search size={16} color={colors.onSurfaceVariant} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search files, folders..."
              placeholderTextColor="rgba(195,198,214,0.5)"
              style={styles.searchInput}
            />
          </View>
        )}
      </View>
      <View style={styles.right}>
        <Pressable
          onPress={() => navigation?.navigate?.('Settings')}
          hitSlop={8}
          android_ripple={{ color: 'rgba(255,255,255,0.12)', borderless: true }}
          accessibilityLabel="Open settings"
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user?.display_name, user?.email)}</Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 6 : 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: 'rgba(26,29,35,0.95)',
  },
  left: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 },
  iconBtn: { padding: 2, marginLeft: -6 },
  title: { fontSize: 22, fontWeight: '600', color: colors.onSurface, flexShrink: 1 },
  titlePhone: { fontSize: 19, fontWeight: '700' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    maxWidth: 384,
    marginLeft: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLow,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.onSurface, padding: 0 },
  right: { marginLeft: 12 },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(91,140,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 11, fontWeight: '700', color: colors.primary },
});
