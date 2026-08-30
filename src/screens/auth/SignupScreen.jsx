import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { apiErrorMessage } from '../../api/client';
import { AuthShell } from '../../components/auth/AuthShell';
import { GoogleButton } from '../../components/auth/GoogleButton';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../theme/colors';
import { toast } from '../../utils/toast';

export function SignupScreen({ navigation }) {
  const { register } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setLoading(true);
    try {
      await register({ email: email.trim(), password, display_name: displayName });
      toast.success('Check your email for the verification code.');
      navigation.navigate('Otp', { email: email.trim() });
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create account"
      subtitle="Set up FilePilot to manage your home server."
      footer={
        <Text style={styles.footerText}>
          Already have an account?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Login')}>
            Log in
          </Text>
        </Text>
      }
    >
      <View style={styles.form}>
        <Input
          label="Display name"
          placeholder="Ada Lovelace"
          value={displayName}
          onChangeText={setDisplayName}
        />
        <Input
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="name@company.com"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Password"
          secureTextEntry
          placeholder="At least 6 characters"
          value={password}
          onChangeText={setPassword}
        />
        <Button onPress={onSubmit} loading={loading} style={styles.submit}>
          Create account
        </Button>
      </View>

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <GoogleButton />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  submit: {
    marginTop: 8,
    width: '100%',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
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
