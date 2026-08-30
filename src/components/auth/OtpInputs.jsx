import { useRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

export function OtpInputs({ value, onChange, disabled }) {
  const digits = value.padEnd(6, ' ').slice(0, 6).split('');
  const refs = useRef([]);

  const focusAt = (i) => refs.current[i]?.focus();

  const setDigit = (index, char) => {
    const next = value.split('');
    while (next.length < 6) next.push('');
    next[index] = char;
    onChange(next.join('').replace(/\s/g, '').slice(0, 6));
  };

  return (
    <View style={styles.row}>
      {digits.map((digit, i) => (
        <TextInput
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          keyboardType="number-pad"
          maxLength={1}
          editable={!disabled}
          value={digit === ' ' ? '' : digit}
          selectTextOnFocus
          style={[styles.input, disabled && styles.inputDisabled]}
          onChangeText={(text) => {
            const char = text.replace(/\D/g, '').slice(-1);
            if (!char) {
              setDigit(i, '');
              return;
            }
            setDigit(i, char);
            if (i < 5) focusAt(i + 1);
          }}
          onKeyPress={({ nativeEvent }) => {
            if (nativeEvent.key === 'Backspace' && !digits[i] && i > 0) {
              setDigit(i - 1, '');
              focusAt(i - 1);
            }
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  input: {
    flex: 1,
    maxWidth: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    borderRadius: layout.radiusMd,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: colors.onSurface,
  },
  inputDisabled: {
    opacity: 0.5,
  },
});
