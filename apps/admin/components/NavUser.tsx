'use client';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@repo/ui/components/sidebar';
import { useRedirect } from '@/hooks/useRedirect';
import { Logo } from './icons';

export function NavUser() {
  const { redirectToBaseUrl } = useRedirect();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size='lg' asChild>
          <div onClick={redirectToBaseUrl}>
            <div className='flex aspect-square size-8 items-center justify-center rounded-lg'>
              <Logo className='size-8' />
            </div>
            <div className='grid flex-1 text-left text-sm leading-tight'>
              <span className='truncate font-semibold'>Admin Dashboard</span>
              <span className='truncate text-xs'>Sentinel</span>
            </div>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
