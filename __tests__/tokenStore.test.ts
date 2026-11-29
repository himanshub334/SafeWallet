import * as SecureStore from 'expo-secure-store';
import { tokenStore } from '../src/security/tokenStore';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue('stored-value'),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined)
}));

describe('tokenStore', () => {
  it('writes tokens using SecureStore', async () => {
    await tokenStore.save('access', 'refresh');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('safewallet.access-token', 'access');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('safewallet.refresh-token', 'refresh');
  });

  it('clears both tokens on sign out', async () => {
    await tokenStore.clear();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledTimes(2);
  });
});
