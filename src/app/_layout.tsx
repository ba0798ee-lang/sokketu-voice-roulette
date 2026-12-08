import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { configureNotificationHandler } from '@/lib/notifications';
import { StoreProvider } from '@/lib/store';
import { font, theme } from '@/lib/theme';

configureNotificationHandler();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: theme.background },
            headerTintColor: theme.accent,
            headerTitleStyle: { color: theme.text, fontFamily: font.bold },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: theme.background },
            headerBackButtonDisplayMode: 'minimal',
          }}
        >
          <Stack.Screen name="index" options={{ title: 'SOKKETU' }} />
          <Stack.Screen name="edit" options={{ title: '候補を入れる' }} />
          <Stack.Screen name="spin" options={{ title: '' }} />
          <Stack.Screen name="settings" options={{ title: '設定' }} />
          <Stack.Screen name="history" options={{ title: 'これまでの履歴' }} />
        </Stack>
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
