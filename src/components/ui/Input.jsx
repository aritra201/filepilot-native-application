import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

export function Input({
  label,
  hint,
  error,
  secureTextEntry,
  style,
  containerStyle,
  ...props
}) {
  const [show, setShow] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputWrap}>
        <TextInput
          placeholderTextColor="rgba(139,147,167,0.6)"
          secureTextEntry={isPassword && !show}
          style={[styles.input, error && styles.inputError, isPassword && styles.inputPassword, style]}
          {...props}
        />
        {isPassword && (
          <Pressable onPress={() => setShow((v) => !v)} style={styles.eyeBtn} hitSlop={8}>
            {show ? (
              <Eye size={20} color={colors.onSurfaceVariant} />
            ) : (
              <EyeOff size={20} color={colors.onSurfaceVariant} />
            )}
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  label: {
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '500',
    color: colors.onSurfaceVariant,
  },
  inputWrap: {
    position: 'relative',
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: layout.radiusMd,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.onSurface,
  },
  inputPassword: {
    paddingRight: 44,
  },
  inputError: {
    borderColor: colors.destructive,
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    top: 10,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: colors.destructive,
  },
  hint: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
  },
});
