import * as SecureStore from 'expo-secure-store';

const ACCESS = 'safewallet.access-token';
const REFRESH = 'safewallet.refresh-token';

export const tokenStore = {
  async save(accessToken: string, refreshToken: string) {
    await SecureStore.setItemAsync(ACCESS, accessToken);
    await SecureStore.setItemAsync(REFRESH, refreshToken);
  },
  async access() {
    return SecureStore.getItemAsync(ACCESS);
  },
  async refresh() {
    return SecureStore.getItemAsync(REFRESH);
  },
  async clear() {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS),
      SecureStore.deleteItemAsync(REFRESH)
    ]);
  }
};
