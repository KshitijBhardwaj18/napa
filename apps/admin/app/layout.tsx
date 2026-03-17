import Providers from '@/app/providers';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { dmSans } from '@/lib/fonts';
import GlobalLoading from './loading';
import { ReactQueryClientProvider } from '@/lib/tanstack-query';
import MobileScreenGuard from '@/components/layout/MobileScreenGuard';
import '@repo/ui/globals.css';

export const metadata: Metadata = {
  title: 'Admin | Sentinel | Napa Money',
  description: 'Admin | Sentinel | Napa Money',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className={`${dmSans.className} antialiased`}>
        <Suspense fallback={<GlobalLoading />}>
          <ReactQueryClientProvider>
            <Providers>
              <MobileScreenGuard>{children}</MobileScreenGuard>
            </Providers>
          </ReactQueryClientProvider>
        </Suspense>
      </body>
    </html>
  );
}
