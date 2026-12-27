import { StyleSheet, Text, View } from 'react-native';
import { ShieldAlert, ShieldCheck } from 'lucide-react-native';
import { Button } from '../ui/Button';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';

/**
 * First-connection SSH host key confirmation (P1 #9), mirroring web.
 * The backend refuses to send the password until the user confirms the
 * fingerprint shown here; confirming re-submits with trustHostKey + the
 * exact fingerprint. A changed key is never auto-trusted.
 */
export function HostKeyConfirm({ fingerprint, changed, loading, onTrust }) {
  if (changed) {
    return (
      <View style={[styles.box, styles.boxDanger]}>
        <View style={styles.titleRow}>
          <ShieldAlert size={16} color={colors.destructive} />
          <Text style={[styles.title, styles.titleDanger]}>SSH host key has changed.</Text>
        </View>
        <Text style={[styles.body, styles.bodyDanger]}>
          This server presented a different host key than the one previously trusted. The
          connection was refused and your password was not sent. If the server was legitimately
          rebuilt, remove it and add it again to trust the new key.
        </Text>
        {changed.presented ? (
          <Text style={[styles.fingerprint, styles.bodyDanger]} selectable>
            Presented: {changed.presented}
          </Text>
        ) : null}
      </View>
    );
  }

  if (!fingerprint) return null;

  return (
    <View style={styles.box}>
      <View style={styles.titleRow}>
        <ShieldCheck size={16} color={colors.primary} />
        <Text style={styles.title}>Verify the SSH host key</Text>
      </View>
      <Text style={styles.body}>
        First connection to this server. Confirm this fingerprint matches the server (for example
        via ssh-keygen -lf on the server) before trusting it. Your password has not been sent yet.
      </Text>
      <Text style={styles.fingerprint} selectable>
        {fingerprint}
      </Text>
      <Button loading={loading} onPress={onTrust} style={styles.trustBtn}>
        Trust this host key and connect
      </Button>
    </View>
  );
}

/** Extract host-key trust details from an API error, if present. */
export function hostKeyErrorDetails(err) {
  const data = err?.response?.data;
  if (data?.code === 'HOST_KEY_CONFIRMATION_REQUIRED') {
    return { fingerprint: data.hostKeyFingerprint || null, changed: null };
  }
  if (data?.code === 'HOST_KEY_CHANGED') {
    return {
      fingerprint: null,
      changed: {
        expected: data.expectedHostKeyFingerprint || null,
        presented: data.presentedHostKeyFingerprint || null,
      },
    };
  }
  return null;
}

const styles = StyleSheet.create({
  box: {
    borderRadius: layout.radiusMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLow,
    padding: 12,
    gap: 8,
  },
  boxDanger: {
    borderColor: 'rgba(239,68,68,0.4)',
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  titleDanger: { color: colors.destructive },
  body: { fontSize: 12, lineHeight: 18, color: colors.onSurfaceVariant },
  bodyDanger: { color: colors.destructive },
  fingerprint: {
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'monospace',
    color: colors.onSurface,
  },
  trustBtn: { alignSelf: 'flex-start', marginTop: 4 },
});
