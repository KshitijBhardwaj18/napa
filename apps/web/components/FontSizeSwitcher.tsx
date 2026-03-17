'use client';

import { useFontScale } from '@/contexts/FontScale';

export function FontSizeSwitcher() {
  const { scale, setScale } = useFontScale();

  return (
    <div className='flex gap-2'>
      {(['small', 'medium', 'large'] as const).map((s) => (
        <button
          key={s}
          onClick={() => setScale(s)}
          className={`px-3 py-1 rounded border ${scale === s ? 'bg-black text-white' : 'bg-white'}`}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
