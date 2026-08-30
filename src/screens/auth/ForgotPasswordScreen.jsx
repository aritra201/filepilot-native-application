import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { authApi } from '../../api/auth';
import { apiErrorMessage } from '../../api/client';
import { AuthShell } from '../../components/auth/AuthShell';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../theme/colors';
import { toast } from '../../utils/toast';

export function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    try {
      await authApi.forgotPassword(email.trim());
      toast.success('Check your email for the verification code.');
      navigation.navigate('VerifyResetOtp', { email: email.trim() });
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not start password reset'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email and we'll send a verification code."
      footer={
        <Text style={styles.footerText}>
          Remembered it?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
            Log in
          </Text>
        </Text>
      }
    >
      <Input
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="name@company.com"
        value={email}
        onChangeText={setEmail}
      />
      <Button onPress={onSubmit} loading={loading} style={styles.submit}>
        Send code
      </Button>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  submit: {
    marginTop: 16,
    width: '100%',
  },
  footerText: {
    fontSize: 14,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  link: {
    color: colors.primaryContainer,
    fontWeight: '600',
  },
});
