import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  applyColorMode,
  getStoredColorMode,
  resolveEffectiveTheme,
  setStoredColorMode,
} from '../lib/colorMode';

export function ThemeToggle() {
  const [effective, setEffective] = useState<'light' | 'dark'>(() =>
    resolveEffectiveTheme(getStoredColorMode()),
  );

  useEffect(() => {
    setEffective(applyColorMode(getStoredColorMode()));
  }, []);

  function toggle() {
    const next = effective === 'dark' ? 'light' : 'dark';
    setEffective(setStoredColorMode(next));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={effective === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={effective === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-border bg-elevated text-text-muted transition-colors hover:border-border-strong hover:text-text"
    >
      {effective === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
