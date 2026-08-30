import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { apiErrorMessage } from '../../api/client';
import { useConnectServer } from '../../hooks/useServers';
import { AppModal } from '../ui/AppModal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function ConnectServerModal({ visible, onClose, onConnected }) {
  const connect = useConnectServer();
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [label, setLabel] = useState('');

  const reset = () => {
    setHost('');
    setPort('22');
    setUsername('');
    setPassword('');
    setLabel('');
  };

  const onSubmit = async () => {
    try {
      const data = await connect.mutateAsync({
        host: host.trim(),
        port: Number(port) || 22,
        username: username.trim(),
        password,
        label: label.trim() || undefined,
      });
      reset();
      onConnected(data);
    } catch (err) {
      Alert.alert('Connection failed', apiErrorMessage(err, 'Could not connect'));
    }
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title="Connect new server"
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancel
          </Button>
          <Button loading={connect.isPending} onPress={onSubmit}>
            Connect
          </Button>
        </>
      }
    >
      <Input label="Label" placeholder="Home Lab" value={label} onChangeText={setLabel} />
      <Input label="Host / IP" placeholder="192.168.1.150" value={host} onChangeText={setHost} />
      <Input label="Port" value={port} onChangeText={setPort} keyboardType="number-pad" />
      <Input label="Username" placeholder="debian" value={username} onChangeText={setUsername} />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Text style={{ fontSize: 12, color: '#8b93a7' }}>
        The SSH password is used only for this session and is never stored.
      </Text>
    </AppModal>
  );
}
