import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

const variants = {
  primary: {
    bg: colors.primaryContainer,
    text: '#fff',
    border: 'transparent',
  },
  secondary: {
    bg: 'transparent',
    text: colors.onSurface,
    border: colors.border,
  },
  ghost: {
    bg: 'transparent',
    text: colors.onSurfaceVariant,
    border: 'transparent',
  },
  danger: {
    bg: colors.destructive,
    text: '#fff',
    border: 'transparent',
  },
};

export function Button({
  variant = 'primary',
  disabled,
  loading,
  onPress,
  style,
  textStyle,
  children,
}) {
  const v = variants[variant] || variants.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          opacity: disabled || loading ? 0.5 : pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {loading && <ActivityIndicator size="small" color={v.text} style={styles.spinner} />}
      <Text style={[styles.text, { color: v.text }, textStyle]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    overflow: 'hidden',
    borderRadius: layout.radiusMd,
    borderWidth: 1,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
  },
  spinner: {
    marginRight: 4,
  },
});
