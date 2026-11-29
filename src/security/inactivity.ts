import { AppState, AppStateStatus } from 'react-native';
import { tokenStore } from './tokenStore';

const TIMEOUT_MS = 3 * 60 * 1000;

export function startInactivityGuard(onTimeout: () => void) {
  let lastActive = Date.now();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const schedule = () => {
    if (timer) clearTimeout(timer);
    const remaining = Math.max(0, TIMEOUT_MS - (Date.now() - lastActive));
    timer = setTimeout(async () => {
      await tokenStore.clear();
      onTimeout();
    }, remaining);
  };

  const listener = AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') {
      if (Date.now() - lastActive >= TIMEOUT_MS) {
        void tokenStore.clear().then(onTimeout);
      } else {
        lastActive = Date.now();
        schedule();
      }
    } else {
      lastActive = Date.now();
      schedule();
    }
  });

  schedule();
  return () => {
    if (timer) clearTimeout(timer);
    listener.remove();
  };
}
