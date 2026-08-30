import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bell, Menu, Search } from 'lucide-react-native';
import { useAuth } from '../../auth/AuthContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useUiStore } from '../../store/uiStore';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { initials } from '../../utils/format';

export function TopBar({ navigation, showSearch = false }) {
  const { user } = useAuth();
  const { isPhone, showInlineSearch } = useResponsive();
  const pageTitle = useUiStore((s) => s.pageTitle);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {isPhone && navigation?.openDrawer ? (
          <Pressable onPress={() => navigation.openDrawer()} hitSlop={8} style={styles.menuBtn}>
            <Menu size={24} color={colors.onSurfaceVariant} />
          </Pressable>
        ) : null}
        {!isPhone ? <Text style={styles.title} numberOfLines={1}>{pageTitle}</Text> : null}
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
        <Pressable style={styles.bell}>
          <Bell size={20} color={colors.onSurfaceVariant} />
        </Pressable>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user?.display_name, user?.email)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: 'rgba(26,29,35,0.95)',
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minWidth: 0,
  },
  menuBtn: {
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.onSurface,
    flexShrink: 1,
  },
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
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.onSurface,
    padding: 0,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    paddingLeft: 12,
  },
  bell: {
    padding: 8,
    borderRadius: 999,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(91,140,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
});
