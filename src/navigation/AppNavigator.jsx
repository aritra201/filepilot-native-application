import { Platform, StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, Server, Settings } from 'lucide-react-native';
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
const Tabs = createBottomTabNavigator();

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
    <ScreenShell navigation={props.navigation} showSearch showBack>
      <ExplorerScreen {...props} />
    </ScreenShell>
  );
}

const TAB_ICONS = { Servers: Server, Dashboard: LayoutDashboard, Settings };

/**
 * Phone: native bottom tab bar (same three destinations as the web sidebar).
 * Tablet/desktop: permanent drawer, matching the web layout.
 */
function PhoneTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const Icon = TAB_ICONS[route.name] || Server;
          return <Icon size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 56 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
        },
        sceneStyle: { backgroundColor: colors.background },
      })}
    >
      <Tabs.Screen name="Servers" component={ServersRoute} options={{ tabBarLabel: 'My Servers' }} />
      <Tabs.Screen name="Dashboard" component={DashboardRoute} options={{ tabBarLabel: 'Storage' }} />
      <Tabs.Screen name="Settings" component={SettingsRoute} />
    </Tabs.Navigator>
  );
}

function TabletDrawer() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <SidebarContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'permanent',
        drawerStyle: {
          width: layout.sidebarWidth,
          backgroundColor: colors.surface,
          borderRightColor: colors.border,
          borderRightWidth: 1,
        },
        overlayColor: colors.overlay,
        swipeEnabled: false,
        sceneContainerStyle: { backgroundColor: colors.background },
      }}
    >
      <Drawer.Screen name="Servers" component={ServersRoute} />
      <Drawer.Screen name="Dashboard" component={DashboardRoute} />
      <Drawer.Screen name="Settings" component={SettingsRoute} />
    </Drawer.Navigator>
  );
}

function MainNavigator() {
  const { isPhone } = useResponsive();
  return isPhone ? <PhoneTabs /> : <TabletDrawer />;
}

export function AppNavigator() {
  return (
    <View style={styles.appRoot}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          // iOS swipe-back / Android predictive back feel for Explorer.
          gestureEnabled: true,
          fullScreenGestureEnabled: Platform.OS === 'ios',
          animation: Platform.OS === 'ios' ? 'slide_from_right' : 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="Main" component={MainNavigator} />
        <Stack.Screen name="Explorer" component={ExplorerRoute} />
      </Stack.Navigator>
      <ReconnectModal />
      <TransferTrayStack />
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: { flex: 1 },
});
