'use client';

import { useEffect, useState } from 'react';

/** Site themes. "green" is the original look; the styles for the others live in globals.css (html[data-theme]). */
export const THEMES = [
  { id: 'green', label: 'Verde', swatch: '#1E5128' },
  { id: 'red', label: 'Rojo', swatch: '#74180F' },
  { id: 'light', label: 'Claro', swatch: '#F4F5F1' },
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];

export const THEME_KEY = 'merkado:theme';

/**
 * Runs in <head> before the page paints, so a saved theme never flashes the default one first.
 * Kept tiny and dependency-free on purpose.
 */
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t==='red'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

/** Footer picker: Verde / Rojo / Claro. The choice is remembered on this device and applies to every page. */
export default function ThemeSelector() {
  const [theme, setTheme] = useState<ThemeId>('green');

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the theme the boot script applied
    setTheme(current === 'red' || current === 'light' ? current : 'green');
  }, []);

  const choose = (id: ThemeId) => {
    setTheme(id);
    if (id === 'green') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', id);
    try {
      localStorage.setItem(THEME_KEY, id);
    } catch {}
  };

  return (
    <div role="radiogroup" aria-label="Tema del sitio" className="flex items-center gap-2">
      <span className="text-xs uppercase tracking-wider font-semibold mr-1">Tema</span>
      {THEMES.map((t) => {
        const active = theme === t.id;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => choose(t.id)}
            className={`inline-flex items-center gap-1.5 h-8 pl-1.5 pr-3 rounded-full border text-xs font-medium transition active:scale-95 ${
              active ? 'border-current font-semibold' : 'border-transparent opacity-75 hover:opacity-100'
            }`}
          >
            <span aria-hidden="true" className="w-5 h-5 rounded-full ring-1 ring-black/20" style={{ background: t.swatch }} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}
