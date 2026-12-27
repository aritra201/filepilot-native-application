import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

/** Shimmering placeholder block (native loading pattern, web-token colors). */
export function Skeleton({ width = '100%', height = 16, radius = 8, style }) {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.75, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.35, duration: 650, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.surfaceHigh, opacity },
        style,
      ]}
    />
  );
}

/** Card-list skeleton used while servers / dashboard / files load. */
export function CardListSkeleton({ count = 3 }) {
  return (
    <View style={styles.wrap} accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.row}>
            <Skeleton width={44} height={44} radius={layout.radiusMd} />
            <View style={styles.lines}>
              <Skeleton width="55%" height={16} />
              <Skeleton width="35%" height={12} />
            </View>
          </View>
          <Skeleton height={10} radius={5} />
          <Skeleton width="70%" height={12} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16, paddingVertical: 8 },
  card: {
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 20,
    gap: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  lines: { flex: 1, gap: 8 },
});
