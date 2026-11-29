import { create } from 'zustand';
import { tokenStore } from '@/security/tokenStore';
import type { AuthResponse } from '@/types/api';

type SessionState = {
  accessToken: string | null;
  signedIn: boolean;
  setSession: (data: AuthResponse) => Promise<void>;
  signOutLocal: () => Promise<void>;
};

export const useSession = create<SessionState>((set) => ({
  accessToken: null,
  signedIn: false,
  setSession: async (data) => {
    await tokenStore.save(data.accessToken, data.refreshToken);
    set({ accessToken: data.accessToken, signedIn: true });
  },
  signOutLocal: async () => {
    await tokenStore.clear();
    set({ accessToken: null, signedIn: false });
  }
}));
