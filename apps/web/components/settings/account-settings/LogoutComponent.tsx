import React, { useState } from 'react';
import { CustomAlertDialog } from '../../general/CustomAlertDialog';
import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { Button } from '@repo/ui/components/button';

const LogoutComponent = () => {
  const handleLogout = async () => {
    await signOut({
      callbackUrl: '/login',
    });
  };
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  return (
    <>
      <div className='w-full font-semibold justify-between flex items-center cursor-pointer border rounded-lg h-14 px-4'>
        <div className='flex items-center gap-2'>
          <LogOut className='size-5' /> Logout
        </div>
        <Button variant='destructive' size='default' onClick={() => setShowLogoutDialog(true)}>
          Log Out
        </Button>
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

export default LogoutComponent;
