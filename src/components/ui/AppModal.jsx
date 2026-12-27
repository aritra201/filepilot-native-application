import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { colors } from '../../theme/colors';
import { layout } from '../../theme/spacing';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Phone: native bottom sheet (slides up, grab handle, safe-area padding).
 * Tablet/desktop: centered dialog like the web app.
 */
export function AppModal({ visible, onClose, title, children, footer, wide = false }) {
  const { isPhone } = useResponsive();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      transparent
      animationType={isPhone ? 'slide' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.backdrop, isPhone && styles.backdropSheet]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss" />
        <View
          style={[
            styles.sheet,
            isPhone
              ? [styles.sheetPhone, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]
              : wide
                ? styles.sheetWide
                : styles.sheetTablet,
          ]}
        >
          {isPhone ? <View style={styles.grabHandle} /> : null}
          <View style={styles.header}>
            {title ? <Text style={styles.title}>{title}</Text> : null}
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={8}
              android_ripple={{ color: 'rgba(255,255,255,0.12)', borderless: true }}
              accessibilityLabel="Close"
            >
              <X size={20} color={colors.textMuted} />
            </Pressable>
          </View>
          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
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
  backdropSheet: { justifyContent: 'flex-end', alignItems: 'stretch', padding: 0 },
  sheet: {
    width: '100%',
    zIndex: 1,
    maxHeight: '92%',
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
    maxWidth: '100%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  sheetTablet: { maxWidth: 520 },
  sheetWide: { maxWidth: 672 },
  grabHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.surfaceHighest,
    marginBottom: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 16,
  },
  title: { flex: 1, fontSize: 18, fontWeight: '600', color: colors.onSurface },
  closeBtn: { padding: 4, borderRadius: layout.radiusSm },
  bodyScroll: { flexShrink: 1 },
  body: { gap: 16 },
  footer: {
    flexDirection: 'row',
    justifyContent: Platform.OS === 'ios' ? 'space-between' : 'flex-end',
    gap: 12,
    marginTop: 24,
  },
});
