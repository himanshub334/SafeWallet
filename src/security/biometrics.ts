import * as LocalAuthentication from 'expo-local-authentication';

export async function authenticateSensitiveAction(): Promise<boolean> {
  const hardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  if (!hardware || !enrolled) return false;

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Confirm this sensitive wallet action',
    cancelLabel: 'Cancel',
    disableDeviceFallback: false
  });
  return result.success;
}
