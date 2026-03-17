import { useAuth } from '@/contexts/AuthContext';
import { Shield, LogOut, ChevronUp } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { signOut } from 'next-auth/react';
import { toast } from 'sonner';
import { SidebarMenuButton } from '@repo/ui/components/sidebar';

const NavFooter = () => {
  const user = useAuth();

  const userName = user?.firstName + ' ' + user?.lastName || 'User';
  const userInfo = user?.email || null;

  const handleLogout = () => {
    toast.success('Logging out...');
    signOut({
      callbackUrl: '/login',
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className='hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-ring flex w-full items-center gap-2 rounded-lg p-2 transition-colors focus-visible:outline-none focus-visible:ring-2'
        asChild
      >
        <SidebarMenuButton size='lg'>
          <div className='bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg'>
            <Shield className='size-4' />
          </div>
          <div className='grid w-full min-w-0 flex-1 text-left text-sm leading-tight'>
            <div className='flex w-full min-w-0 items-center gap-1'>
              <p className='whitespace-nowrap font-semibold'>{userName}</p>
            </div>
            <span className='text-xs'>{userInfo}</span>
          </div>
          <ChevronUp className='text-muted-foreground size-4' />
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[240px]'>
        <DropdownMenuLabel className='font-normal'>
          <div className='flex flex-col space-y-1'>
            <p className='text-sm font-medium leading-none'>{userName}</p>
            {userInfo && <p className='text-muted-foreground text-xs leading-none'>{userInfo}</p>}
            <div className='text-muted-foreground flex items-center gap-1 text-xs leading-none'>
              <Shield className='h-3 w-3' />
              <p>Admin</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className='cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600 dark:focus:bg-red-950'
        >
          <LogOut className='h-4 w-4' />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NavFooter;
