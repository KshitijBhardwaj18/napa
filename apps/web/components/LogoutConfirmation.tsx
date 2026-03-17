import React, { useState } from 'react';
import { CustomAlertDialog } from './general/CustomAlertDialog';
import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

const LogoutConfirmation = () => {
  const handleLogout = async () => {
    await signOut({
      callbackUrl: '/login',
    });
  };
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  return (
    <>
      <div
        className='w-full font-semibold justify-between flex items-center text-sm cursor-pointer bg-destructive/10 text-destructive shadow-sm rounded-lg p-3 hover:bg-destructive/20 transition-all duration-300'
        onClick={() => setShowLogoutDialog(true)}
      >
        Logout
        <LogOut className='w-4 h-4' />
      </div>
      <CustomAlertDialog
        isOpen={showLogoutDialog}
        title='Logout Confirmation'
        headingClassName='text-destructive'
        icon={<LogOut className='text-destructive size-8' />}
        description='Are you sure you want to logout?'
        onClose={() => setShowLogoutDialog(false)}
        onConfirm={handleLogout}
        confirmText='Logout'
        cancelText='Cancel'
      />
    </>
  );
};

export default LogoutConfirmation;
