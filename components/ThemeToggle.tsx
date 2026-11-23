'use client';

import { useEffect } from 'react';
import { Icon } from './Icon';

/**
 * Inline script for <head>: applies the saved / system theme before first paint (no flash).
 * Kept as a string so it runs before React hydrates.
 */
export const themeInitScript = `(function(){var t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('data-theme',t)})();`;

export function ThemeToggle() {
  // Follow OS changes until the user picks a theme explicitly.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try { saved = localStorage.getItem('theme'); } catch {}
      if (!saved) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch {}
  };

  // Both icons are rendered; CSS shows the right one for the current theme (no hydration mismatch).
  return (
    <button type="button" className="btn-icon" onClick={toggle} aria-label="Toggle dark mode" title="Toggle dark mode">
      <Icon name="sun" size={18} className="icon-sun" />
      <Icon name="moon" size={18} className="icon-moon" />
    </button>
  );
}
