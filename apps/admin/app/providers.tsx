'use client';
import { ThemeProvider } from '@repo/ui/components/theme-provider';
import { SessionProvider } from 'next-auth/react';
import { SidebarProvider } from '@repo/ui/components/sidebar';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@repo/ui/components/tooltip';
import { useRequestHints } from '@/queries';
import { InactivityGuard } from './InactivityGuard';

const Providers = ({ children }: { children: React.ReactNode }) => {
  useRequestHints();
  return (
    <SessionProvider>
      <SidebarProvider>
        <InactivityGuard>
          <ThemeProvider attribute='class' forcedTheme='light' defaultTheme='system' disableTransitionOnChange>
            <Toaster duration={2500} richColors closeButton position='top-right' />
            <TooltipProvider>{children}</TooltipProvider>
          </ThemeProvider>
        </InactivityGuard>
      </SidebarProvider>
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </SessionProvider>
  );
};

export default Providers;
