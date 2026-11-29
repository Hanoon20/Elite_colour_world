import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';
const KEY = 'ecw-theme';
const chosen = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#ffffff' : '#070a10');
}

export function ThemeSwitch() {
  // index.html sets the starting theme before the page is painted
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'));
  // until the visitor chooses, follow the phone or computer setting
  useEffect(() => {
    const device = window.matchMedia('(prefers-color-scheme: light)');
    const follow = () => { if (chosen()) return; const t: Theme = device.matches ? 'light' : 'dark'; apply(t); setTheme(t); };
    device.addEventListener('change', follow);
    return () => device.removeEventListener('change', follow);
  }, []);
  const next: Theme = theme === 'light' ? 'dark' : 'light';
  const toggle = () => { apply(next); setTheme(next); try { localStorage.setItem(KEY, next); } catch { /* storage blocked: lasts until reload */ } };
  return <button type="button" className="icon-btn theme-btn" onClick={toggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>{theme === 'light' ? <Moon size={21} aria-hidden /> : <Sun size={21} aria-hidden />}</button>;
}
