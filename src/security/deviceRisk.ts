/**
 * Placeholder boundary for a reviewed native root/jailbreak detector.
 * Expo's JS runtime does not provide a trustworthy universal root detector.
 * Do not infer that a device is safe when this returns unknown.
 */
export type DeviceRisk = 'unknown' | 'at-risk';

export async function assessDeviceRisk(): Promise<DeviceRisk> {
  return 'unknown';
}
