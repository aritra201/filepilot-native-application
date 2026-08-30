import { StyleSheet, Text } from 'react-native';
import { AppModal } from './AppModal';
import { Button } from './Button';
import { colors } from '../../theme/colors';

export function ConfirmDialog({
  visible,
  onClose,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  onConfirm,
}) {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onPress={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} loading={loading} onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Text style={styles.message}>{message}</Text>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  message: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.onSurfaceVariant,
  },
});
