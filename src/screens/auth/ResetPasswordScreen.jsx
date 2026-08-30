import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { authApi } from '../../api/auth';
import { apiErrorMessage } from '../../api/client';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../theme/colors';
import { toast } from '../../utils/toast';

export function ResetPasswordScreen({ navigation, route }) {
  const token = route.params?.token || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (password !== confirm) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(token, password, confirm);
      toast.success('Password reset. You can log in now.');
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Reset failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a password that is at least 6 characters."
      footer={
        <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
          Back to login
        </Text>
      }
    >
      <Input
        label="New password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Input
        label="Confirm password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
        containerStyle={styles.fieldGap}
      />
      <Button onPress={onSubmit} loading={loading} disabled={!token} style={styles.submit}>
        Reset password
      </Button>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  fieldGap: {
    marginTop: 16,
  },
  submit: {
    marginTop: 16,
    width: '100%',
  },
  link: {
    fontSize: 14,
    color: colors.primaryContainer,
    fontWeight: '600',
    textAlign: 'center',
  },
});
