import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { authApi } from '../api/auth';
import { apiErrorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useResponsive } from '../hooks/useResponsive';
import { useUiStore } from '../store/uiStore';
import { colors } from '../theme/colors';
import { layout } from '../theme/spacing';
import { initials } from '../utils/format';

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const setPageTitle = useUiStore((s) => s.setPageTitle);
  const { contentPadding } = useResponsive();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPageTitle('Settings');
  }, [setPageTitle]);

  const onSubmit = async () => {
    if (next !== confirm) {
      Alert.alert('Error', 'New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authApi.changePassword({
        current_password: current,
        new_password: next,
        confirm_password: confirm,
      });
      Alert.alert('Success', 'Password changed');
      setCurrent('');
      setNext('');
      setConfirm('');
    } catch (err) {
      Alert.alert('Error', apiErrorMessage(err, 'Could not change password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingHorizontal: contentPadding }]}
    >
      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user?.display_name, user?.email)}</Text>
        </View>
        <View>
          <Text style={styles.name}>{user?.display_name || 'Account'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.provider}>{user?.auth_provider || 'local'} account</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Change password</Text>
        <View style={styles.form}>
          <Input label="Current password" value={current} onChangeText={setCurrent} secureTextEntry />
          <Input label="New password" value={next} onChangeText={setNext} secureTextEntry />
          <Input label="Confirm new password" value={confirm} onChangeText={setConfirm} secureTextEntry />
        </View>
        <Button onPress={onSubmit} loading={loading} style={styles.submit}>
          Update password
        </Button>
      </View>

      <View style={[styles.card, styles.logoutCard]}>
        <Text style={styles.cardTitle}>Session</Text>
        <Text style={styles.logoutText}>
          Sign out of this account on this device. Cached servers, files and transfers are cleared.
        </Text>
        <Button variant="danger" onPress={logout} style={styles.submit}>
          Logout
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: {
    paddingTop: 16,
    paddingBottom: 32,
    maxWidth: 640,
    alignSelf: 'center',
    width: '100%',
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 24,
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: 24,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(91,140,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: colors.primary },
  name: { fontSize: 18, fontWeight: '600', color: colors.onSurface },
  email: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  provider: { fontSize: 12, color: colors.onSurfaceVariant, marginTop: 4, textTransform: 'capitalize' },
  card: {
    padding: 24,
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', color: colors.onSurface, marginBottom: 16 },
  form: { gap: 16 },
  submit: { marginTop: 24, alignSelf: 'flex-start' },
  logoutCard: { marginTop: 24 },
  logoutText: { fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
