import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { configureNotificationHandler } from '@/lib/notifications';
import { StoreProvider } from '@/lib/store';
import { font, FONT_FAMILY, theme } from '@/lib/theme';

configureNotificationHandler();
// 書体を読み込むまで起動画面を出しておく
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ [FONT_FAMILY]: require('../../assets/fonts/IPAPGothic.ttf') });
  const ready = fontsLoaded || !!fontError;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;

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
