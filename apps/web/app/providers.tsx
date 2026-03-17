'use client';
import { ThemeProvider } from '@repo/ui/components/theme-provider';
import { TooltipProvider } from '@repo/ui/components/tooltip';
import { Toaster } from '@repo/ui/components/sonner';
import { SessionProvider } from 'next-auth/react';
import { FontScaleProvider } from '@/contexts/FontScale';
import { HighContrastProvider } from '@/contexts/HighContrast';
import { SidebarProvider } from '@repo/ui/components/sidebar';
import { useDelegatesEvents } from '@/hooks/useDelegatesEvents';
import { InactivityGuard } from './InactivityGuard';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useRequestHints } from '@/queries';

const Providers = ({ children }: { children: React.ReactNode }) => {
  useDelegatesEvents();
  useRequestHints();
  return (
    <SessionProvider refetchOnWindowFocus>
      <SidebarProvider>
        <InactivityGuard>
          <ThemeProvider attribute='class' forcedTheme='light' defaultTheme='system' disableTransitionOnChange>
            <FontScaleProvider>
              <HighContrastProvider>
                <Toaster duration={2500} richColors closeButton position='top-right' />
                <TooltipProvider>{children}</TooltipProvider>
              </HighContrastProvider>
            </FontScaleProvider>
          </ThemeProvider>
        </InactivityGuard>
      </SidebarProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </SessionProvider>
  );
};

export default Providers;
