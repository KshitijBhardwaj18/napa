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
  SidebarRail,
  useSidebar,
} from '@repo/ui/components/sidebar';
import { usePathname } from 'next/navigation';
import { NavUser } from './NavUser';
import { useRef } from 'react';
import NavFooter from './NavFooter';
import { Badge } from '@repo/ui/components/badge';
import APP_ROUTES from '@/config/routes';
import { envConfig } from '@/config';

export function AppSidebar({ children, ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const routes = APP_ROUTES();
  const baseUrl = envConfig.appUrl;
  const { setOpenMobile, isMobile } = useSidebar();

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <Sidebar collapsible='icon' {...props}>
        <SidebarHeader>
          <NavUser />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {routes.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    (item.url !== '/' && (pathname.endsWith(item.url) || pathname.startsWith(item.url)));
                  return (
                    <SidebarMenuItem key={item.title}>
                      {item.items ? (
                        <Collapsible
                          defaultOpen={pathname.startsWith(`${baseUrl}${item.url}`)}
                          className='group/collapsible'
                        >
                          <CollapsibleTrigger asChild className='w-full'>
                            <SidebarMenuButton
                              tooltip={item.title}
                              asChild={!!item.url}
                              isActive={
                                pathname === `${baseUrl}${item.url}` ||
                                (pathname.startsWith(`${baseUrl}${item.url}`) && item.url !== '/')
                              }
                            >
                              {item.url ? (
                                <Link href={`${baseUrl}${item.url}`} onClick={handleLinkClick}>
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
                                  <SidebarMenuSubButton asChild isActive={isActive}>
                                    <Link href={`${baseUrl}${subItem.href}`} onClick={handleLinkClick}>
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
                        <SidebarMenuButton tooltip={item.title} isActive={isActive} asChild>
                          <Link href={`${baseUrl}${item.url}`} onClick={handleLinkClick}>
                            {item.icon && <item.icon />}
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
        <SidebarRail />
      </Sidebar>
      <SidebarInset className='h-dvh overflow-hidden p-6'>
        <div className='w-full overflow-auto' ref={contentRef}>
          {children}
        </div>
      </SidebarInset>
    </>
  );
}
