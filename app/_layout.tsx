import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as ScreenCapture from 'expo-screen-capture';

export default function RootLayout() {
  useEffect(() => {
    // Native platform support varies; verify behavior on physical devices.
    void ScreenCapture.preventScreenCaptureAsync();
    return () => { void ScreenCapture.allowScreenCaptureAsync(); };
  }, []);

  return <>
    <StatusBar style="light" />
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#101827' }, headerTintColor: '#fff', contentStyle: { backgroundColor: '#f4f6fa' } }}>
      <Stack.Screen name="index" options={{ title: 'SafeWallet' }} />
      <Stack.Screen name="login" options={{ title: 'Sign in' }} />
      <Stack.Screen name="transfer" options={{ title: 'Review transfer' }} />
    </Stack>
  </>;
}
