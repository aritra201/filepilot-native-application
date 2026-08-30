import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { basename, joinPath, MNT_ROOT, pathSegments } from '../../utils/paths';
import { colors } from '../../theme/colors';

export function Breadcrumbs({ serverLabel, path, onNavigate }) {
  const segs = pathSegments(path);
  const crumbs = segs.map((seg, i) => ({
    label: i === 0 ? serverLabel || 'mnt' : seg,
    path: `/${segs.slice(0, i + 1).join('/')}`,
  }));

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.nav}
    >
      <Pressable onPress={() => onNavigate(MNT_ROOT)} hitSlop={4}>
        <Text style={styles.link}>{serverLabel || 'Server'}</Text>
      </Pressable>
      {crumbs.slice(1).map((crumb, i) => {
        const last = i === crumbs.slice(1).length - 1;
        return (
          <View key={crumb.path} style={styles.crumb}>
            <ChevronRight size={14} color={colors.onSurfaceVariant} />
            {last ? (
              <Text style={styles.current}>{crumb.label}</Text>
            ) : (
              <Pressable onPress={() => onNavigate(crumb.path)}>
                <Text style={styles.link}>{crumb.label}</Text>
              </Pressable>
            )}
          </View>
        );
      })}
      {path === MNT_ROOT && (
        <View style={styles.crumb}>
          <ChevronRight size={14} color={colors.onSurfaceVariant} />
          <Text style={styles.current}>{basename(joinPath(MNT_ROOT))}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
    marginBottom: 4,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    minHeight: 28,
  },
  crumb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  link: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.onSurfaceVariant,
  },
  current: {
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
    color: colors.onSurface,
  },
});
