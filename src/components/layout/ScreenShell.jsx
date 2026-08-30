import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TopBar } from './TopBar';
import { colors } from '../../theme/colors';

export function ScreenShell({ navigation, children, showSearch = false }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <TopBar navigation={navigation} showSearch={showSearch} />
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});
