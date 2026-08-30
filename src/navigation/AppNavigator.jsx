import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import { SidebarContent } from '../components/layout/SidebarContent';
import { ScreenShell } from '../components/layout/ScreenShell';
import { TransferTrayStack } from '../components/explorer/TransferTrayStack';
import { ReconnectModal } from '../components/servers/ReconnectModal';
import { useResponsive } from '../hooks/useResponsive';
import { colors } from '../theme/colors';
import { layout } from '../theme/spacing';
import { DashboardScreen } from '../screens/DashboardScreen';
import { ExplorerScreen } from '../screens/ExplorerScreen';
import { ServersScreen } from '../screens/ServersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

function ServersRoute(props) {
  return (
    <ScreenShell navigation={props.navigation}>
      <ServersScreen {...props} />
    </ScreenShell>
  );
}

function DashboardRoute(props) {
  return (
    <ScreenShell navigation={props.navigation}>
      <DashboardScreen {...props} />
    </ScreenShell>
  );
}

function SettingsRoute(props) {
  return (
    <ScreenShell navigation={props.navigation}>
      <SettingsScreen />
    </ScreenShell>
  );
}

function ExplorerRoute(props) {
  return (
    <ScreenShell navigation={props.navigation} showSearch>
      <ExplorerScreen {...props} />
    </ScreenShell>
  );
}

function DrawerNavigator() {
  const { showPermanentDrawer, width } = useResponsive();
  const drawerWidth = showPermanentDrawer
    ? layout.sidebarWidth
    : Math.min(layout.sidebarWidth, Math.round(width * 0.82));

  return (
    <Drawer.Navigator
      drawerContent={(props) => <SidebarContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: showPermanentDrawer ? 'permanent' : 'front',
        drawerStyle: {
          width: drawerWidth,
          backgroundColor: colors.surface,
          borderRightColor: colors.border,
          borderRightWidth: 1,
        },
        overlayColor: colors.overlay,
        swipeEnabled: !showPermanentDrawer,
        swipeEdgeWidth: 48,
        sceneContainerStyle: { backgroundColor: colors.background },
      }}
    >
      <Drawer.Screen name="Servers" component={ServersRoute} />
      <Drawer.Screen name="Dashboard" component={DashboardRoute} />
      <Drawer.Screen name="Settings" component={SettingsRoute} />
    </Drawer.Navigator>
  );
}

export function AppNavigator() {
  return (
    <View style={styles.appRoot}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="Main" component={DrawerNavigator} />
        <Stack.Screen name="Explorer" component={ExplorerRoute} />
      </Stack.Navigator>
      <ReconnectModal />
      <TransferTrayStack />
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
  },
});
