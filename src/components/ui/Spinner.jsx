import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '../../theme/colors';

export function PageSpinner() {
  return (
    <View style={styles.wrap}>
      <ActivityIndicator size="large" color={colors.primaryContainer} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
});
