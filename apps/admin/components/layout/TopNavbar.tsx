'use client';
import React from 'react';
import { FullLogo } from '../icons/logo';

interface TopNavbarProps {
  showLogo?: boolean;
}

const TopNavbar = ({ showLogo = false }: TopNavbarProps) => {
  return (
    <nav className='py-2 px-6 border-b w-full flex items-center justify-between bg-background'>
      <div className='flex items-center gap-3'>
        {showLogo ? <FullLogo className='w-40' /> : <span className='text-xl font-bold tracking-tight'>Admin</span>}
      </div>
    </nav>
  );
};

export default TopNavbar;
