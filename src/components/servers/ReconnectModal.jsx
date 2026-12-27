import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Toast from 'react-native-toast-message';
import { apiErrorMessage } from '../../api/client';
import { useReconnectServer, useServers } from '../../hooks/useServers';
import { useUiStore } from '../../store/uiStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { AppModal } from '../ui/AppModal';
import { colors } from '../../theme/colors';
import { HostKeyConfirm, hostKeyErrorDetails } from './HostKeyConfirm';

export function ReconnectModal() {
  const reconnect = useUiStore((s) => s.reconnect);
  const closeReconnect = useUiStore((s) => s.closeReconnect);
  const { data: servers = [] } = useServers();
  const mutation = useReconnectServer();
  const server = servers.find((s) => s.id === reconnect.serverId);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hostKey, setHostKey] = useState(null);

  useEffect(() => {
    if (server) setUsername(server.last_username || '');
  }, [server]);

  const submit = async (trust) => {
    try {
      await mutation.mutateAsync({
        id: reconnect.serverId,
        username,
        password,
        ...(trust
          ? { trustHostKey: true, hostKeyFingerprint: hostKey?.fingerprint }
          : {}),
      });
      Toast.show({ type: 'success', text1: 'Reconnected' });
      closeReconnect();
      setPassword('');
      setHostKey(null);
    } catch (err) {
      const details = hostKeyErrorDetails(err);
      if (details) {
        // Password was not sent; show fingerprint / changed-key warning.
        setHostKey(details);
        return;
      }
      Toast.show({ type: 'error', text1: apiErrorMessage(err, 'Reconnect failed') });
    }
  };

  const onSubmit = () => submit(false);

  return (
    <AppModal
      visible={reconnect.open}
      onClose={closeReconnect}
      title="Session ended — reconnect?"
      footer={
        <>
          <Button variant="secondary" onPress={closeReconnect}>
            Cancel
          </Button>
          <Button loading={mutation.isPending} onPress={onSubmit}>
            Reconnect
          </Button>
        </>
      }
    >
      <Text style={styles.message}>
        The SSH session for{' '}
        <Text style={styles.host}>{server?.host || 'this server'}</Text> is no longer active. Enter
        username and password to reconnect.
      </Text>
      <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
      />
      <HostKeyConfirm
        fingerprint={hostKey?.fingerprint}
        changed={hostKey?.changed}
        loading={mutation.isPending}
        onTrust={() => submit(true)}
      />
    </AppModal>
  );
}

const styles = StyleSheet.create({
  message: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.onSurfaceVariant,
    marginBottom: 8,
  },
  host: {
    fontFamily: 'monospace',
    color: colors.onSurface,
  },
});
