// Chrome fires the install event early, often before the admin screens have loaded, so it is caught at start-up.
import { useSyncExternalStore } from 'react';

type InstallEvent = Event & { prompt(): Promise<unknown> };
let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();
const set = (v: InstallEvent | null) => { saved = v; listeners.forEach((f) => f()); };

export function captureInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); set(e as InstallEvent); });
  window.addEventListener('appinstalled', () => set(null));
}
export const useInstall = () => {
  const event = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => saved);
  return event && (async () => { await event.prompt(); set(null); });
};
