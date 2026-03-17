'use client';

import { createContext, useContext, useEffect, useState } from 'react';

type FontScale = 'small' | 'medium' | 'large';

const FontScaleContext = createContext<{
  scale: FontScale;
  setScale: (scale: FontScale) => void;
}>({
  scale: 'small',
  setScale: () => {},
});

export function FontScaleProvider({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState<FontScale>(() => {
    if (typeof window === 'undefined') return 'small';
    const saved = localStorage.getItem('font-scale') as FontScale | null;
    return saved ?? 'small';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', scale);
    localStorage.setItem('font-scale', scale);
  }, [scale]);

  return <FontScaleContext.Provider value={{ scale, setScale }}>{children}</FontScaleContext.Provider>;
}

export const useFontScale = () => useContext(FontScaleContext);
