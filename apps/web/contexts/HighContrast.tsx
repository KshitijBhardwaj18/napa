'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const HighContrastContext = createContext<{
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  toggleHighContrast: () => void;
}>({
  highContrast: false,
  setHighContrast: () => {},
  toggleHighContrast: () => {},
});

export function HighContrastProvider({ children }: { children: React.ReactNode }) {
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('high-contrast');
    return saved === 'true';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-high-contrast', String(highContrast));
    localStorage.setItem('high-contrast', String(highContrast));
  }, [highContrast]);

  const toggleHighContrast = () => setHighContrast((prev) => !prev);

  return (
    <HighContrastContext.Provider value={{ highContrast, setHighContrast, toggleHighContrast }}>
      {children}
    </HighContrastContext.Provider>
  );
}

export const useHighContrast = () => useContext(HighContrastContext);
