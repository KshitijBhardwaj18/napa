'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@repo/ui/components/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@repo/ui/components/sidebar';
import APP_ROUTES from '@/config/routes';
import { usePathname } from 'next/navigation';
import { NavUser } from './NavUser';
import NavFooter from './NavFooter';
import { Badge } from '@repo/ui/components/badge';
import TopNavbar from './layout/TopNavbar';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';

export function AppSidebar({ children, ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const user = useAuth();

  const isDelegate = user?.role === UserRoleEnum.DELEGATE;
  const routes = APP_ROUTES(user?.role, user?.delegate?.permissionLevel);
  return (
    <>
      <Sidebar collapsible='icon' {...props}>
        <SidebarHeader>
          <NavUser />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className='space-y-2'>
                {routes.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    (item.url !== '/' && (pathname.endsWith(item.url) || pathname.startsWith(item.url)));

                  const href = isDelegate ? `/delegate/${user?.delegate?.inviterId}/${item.url}` : item.url;
                  if (item.isHidden) return null;
                  return (
                    <SidebarMenuItem key={item.title}>
                      {item.items ? (
                        <Collapsible defaultOpen={pathname.startsWith(item.url)} className='group/collapsible'>
                          <CollapsibleTrigger asChild className='w-full'>
                            <SidebarMenuButton tooltip={item.title} asChild={!!item.url} isActive={isActive}>
                              {item.url ? (
                                <Link href={href}>
                                  {item.icon && <item.icon />}
                                  <span>{item.title}</span>
                                  <ChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                                </Link>
                              ) : (
                                <>
                                  {item.icon && <item.icon />}
                                  <span>{item.title}</span>
                                  <ChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                                </>
                              )}
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.items?.map((subItem) => (
                                <SidebarMenuSubItem key={subItem.title}>
                                  <SidebarMenuSubButton asChild isActive={pathname === subItem.href}>
                                    <Link href={href}>
                                      <span>{subItem.title}</span>
                                      {subItem.badge && (
                                        <Badge variant='secondary' className='ml-auto'>
                                          {subItem.badge}
                                        </Badge>
                                      )}
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </Collapsible>
                      ) : (
                        <SidebarMenuButton
                          className='font-semibold! data-[active=true]:bg-secondary data-[active=true]:text-white h-9'
                          tooltip={item.title}
                          isActive={isActive}
                          asChild
                        >
                          <Link href={href}>
                            {item.icon && <item.icon className='font-semibold!' />}
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      )}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <NavFooter />
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className='h-dvh overflow-hidden'>
        <TopNavbar showLogo={false} />
        <div className='w-full overflow-auto flex-1'>{children}</div>
      </SidebarInset>
    </>
  );
}
