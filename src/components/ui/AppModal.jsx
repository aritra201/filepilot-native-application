import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { useResponsive } from '../../hooks/useResponsive';

export function AppModal({ visible, onClose, title, children, footer, wide = false }) {
  const { isPhone } = useResponsive();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            wide ? styles.sheetWide : isPhone ? styles.sheetPhone : styles.sheetTablet,
          ]}
        >
          <View style={styles.header}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8} accessibilityLabel="Close">
              <X size={20} color={colors.textMuted} />
            </Pressable>
          </View>
          <View style={styles.body}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    zIndex: 1,
    backgroundColor: colors.surface,
    borderRadius: layout.radiusXl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 12,
  },
  sheetPhone: {
    maxWidth: 420,
  },
  sheetTablet: {
    maxWidth: 520,
  },
  sheetWide: {
    maxWidth: 672,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: colors.onSurface,
  },
  closeBtn: {
    padding: 4,
    borderRadius: layout.radiusSm,
  },
  body: {
    gap: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
});
