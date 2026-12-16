export type ColorMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'blackfram_color_mode';

export function getStoredColorMode(): ColorMode {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

export function resolveEffectiveTheme(mode: ColorMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode;
  try {
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Ignore matchMedia errors
  }
  return 'light';
}

export function applyColorMode(mode: ColorMode): 'light' | 'dark' {
  const effective = resolveEffectiveTheme(mode);
  const root = document.documentElement;
  if (effective === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', effective === 'dark' ? '#14110d' : '#fbf8f3');
  return effective;
}

export function setStoredColorMode(mode: ColorMode): 'light' | 'dark' {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
  return applyColorMode(mode);
}

export function initColorMode(): () => void {
  const mode = getStoredColorMode();
  applyColorMode(mode);
  try {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (getStoredColorMode() === 'system') applyColorMode('system');
    };
    mq?.addEventListener?.('change', onChange);
    return () => mq?.removeEventListener?.('change', onChange);
  } catch {
    return () => undefined;
  }
}
