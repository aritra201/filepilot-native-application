import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { authApi } from '../../api/auth';
import { apiErrorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { AuthShell } from '../../components/auth/AuthShell';
import { OtpInputs } from '../../components/auth/OtpInputs';
import { Button } from '../../components/ui/Button';
import { colors } from '../../theme/colors';
import { toast } from '../../utils/toast';

export function OtpScreen({ navigation, route }) {
  const { verifyRegistrationOtp } = useAuth();
  const email = route.params?.email || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const onSubmit = async () => {
    if (otp.length !== 6) {
      toast.error('Enter the 6-digit code.');
      return;
    }
    setLoading(true);
    try {
      await verifyRegistrationOtp(email, otp);
      toast.success('Email verified. You are signed in.');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Verification failed'));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await authApi.resendRegistrationOtp(email);
      toast.success('A new code was sent to your email.');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not resend code'));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell
      title="Check your email"
      subtitle={
        email
          ? `We sent a 6-digit code to ${email}.`
          : 'Enter the 6-digit code from your email.'
      }
      footer={
        <Text style={styles.footerText}>
          Wrong email?{' '}
          <Text style={styles.link} onPress={() => navigation.navigate('Signup')}>
            Sign up again
          </Text>
        </Text>
      }
    >
      <View style={styles.form}>
        <OtpInputs value={otp} onChange={setOtp} disabled={loading} />
        <Button onPress={onSubmit} loading={loading} disabled={!email} style={styles.submit}>
          Verify and continue
        </Button>
        <Pressable onPress={resend} disabled={resending || !email} style={styles.resendBtn}>
          <Text style={[styles.resendText, (resending || !email) && styles.resendDisabled]}>
            {resending ? 'Sending…' : 'Resend code'}
          </Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 24,
  },
  submit: {
    width: '100%',
  },
  resendBtn: {
    alignItems: 'center',
  },
  resendText: {
    fontSize: 14,
    color: colors.primaryContainer,
    fontWeight: '500',
  },
  resendDisabled: {
    opacity: 0.5,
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
