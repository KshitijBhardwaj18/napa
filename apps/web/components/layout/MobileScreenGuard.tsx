'use client';

import { Monitor, Smartphone } from 'lucide-react';
import React from 'react';

const MobileScreenGuard = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {/* Mobile/Tablet overlay - shown on screens smaller than lg (1024px) */}
      <div className='fixed inset-0 z-9999 flex min-h-dvh flex-col items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 p-6 lg:hidden'>
        {/* Decorative background elements */}
        <div className='absolute inset-0 overflow-hidden'>
          <div className='absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl' />
          <div className='absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-indigo-600/10 blur-3xl' />
          <div className='absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/5 blur-3xl' />
        </div>

        {/* Content */}
        <div className='relative z-10 flex max-w-md flex-col items-center text-center'>
          {/* Icon animation */}
          <div className='relative mb-8'>
            <div className='relative flex items-center justify-center'>
              {/* Smartphone with X */}
              <div className='relative'>
                <Smartphone className='h-16 w-16 text-slate-500' strokeWidth={1.5} />
                <div className='absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500/90'>
                  <span className='text-xs font-bold text-white'>✕</span>
                </div>
              </div>

              {/* Arrow */}
              <div className='mx-4 flex items-center'>
                <div className='h-px w-8 bg-linear-to-r from-slate-600 to-slate-400' />
                <div className='h-0 w-0 border-b-[5px] border-l-8 border-t-[5px] border-b-transparent border-l-slate-400 border-t-transparent' />
              </div>

              {/* Monitor with checkmark */}
              <div className='relative'>
                <Monitor className='h-20 w-20 text-blue-400' strokeWidth={1.5} />
                <div className='absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500'>
                  <span className='text-xs font-bold text-white'>✓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Title */}
          <h1 className='mb-4 bg-linear-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-2xl font-bold tracking-tight text-transparent'>
            Desktop Experience Required
          </h1>

          {/* Description */}
          <p className='mb-6 text-base leading-relaxed text-slate-400'>
            For the best experience with Sentinel, please switch to a{' '}
            <span className='font-medium text-slate-300'>laptop or desktop computer</span>. Our platform is optimized
            for larger screens to ensure you have access to all features.
            <br />
            <br />
            <span className='text-sm'>
              If you're on a desktop or laptop, please ensure your browser zoom is set to actual size.
            </span>
          </p>

          {/* Info card */}
          <div className='w-full rounded-xl border border-slate-700/50 bg-slate-800/30 p-4 backdrop-blur-sm'>
            <p className='text-sm text-slate-500'>
              <span className='font-medium text-slate-400'>Recommended:</span> Screen width of 1024px or larger
            </p>
          </div>

          {/* Subtle branding */}
          <div className='mt-10 flex items-center gap-2 text-slate-600'>
            <div className='h-px w-8 bg-slate-700' />
            <span className='text-xs font-medium uppercase tracking-widest'>Sentinel by Napa Money</span>
            <div className='h-px w-8 bg-slate-700' />
          </div>
        </div>
      </div>

      {/* Main content - only visible on lg screens and above */}
      <div className='hidden lg:contents'>{children}</div>
    </>
  );
};

export default MobileScreenGuard;
