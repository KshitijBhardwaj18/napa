'use client';
import React from 'react';
import { FullLogo } from '../icons/logo';
import FontChangePopover from './FontChangePopover';
import ContrastToggleButton from './ContrastToggleButton';
import { usePathname } from 'next/navigation';
import APP_ROUTES from '@/config/routes';
import { UserRoleEnum } from '@repo/shared-types/enums';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';

interface TopNavbarProps {
  showLogo?: boolean;
  showFontChange?: boolean;
}

const TopNavbar = ({ showLogo = false, showFontChange = true }: TopNavbarProps) => {
  const pathname = usePathname();
  const routes = APP_ROUTES(UserRoleEnum.PRIMARY, DelegatePermissionLevelEnum.EDIT_ACCESS);
  const isActiveRoute = routes.find(
    (route) =>
      route.url === pathname || ((pathname.startsWith(route.url) || pathname.endsWith(route.url)) && route.url !== '/'),
  );
  if (!isActiveRoute) {
    showLogo = true;
  }

  return (
    <nav className='py-2 px-6 border-b-2 w-full flex items-center justify-between bg-white'>
      {showLogo ? (
        <FullLogo className='w-40' />
      ) : (
        <span className='text-xl font-bold tracking-tight'>{isActiveRoute?.title}</span>
      )}
      {showFontChange && (
        <div className='flex items-center gap-2'>
          <FontChangePopover />
          <ContrastToggleButton />
        </div>
      )}
    </nav>
  );
};

export default TopNavbar;
