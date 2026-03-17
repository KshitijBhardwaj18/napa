import '@repo/ui/globals.css';
import Providers from '@/app/providers';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { dmSans } from '@/lib/fonts';
import GlobalLoading from './loading';
import { ReactQueryClientProvider } from '@/lib/tanstack-query';
import MobileScreenGuard from '@/components/layout/MobileScreenGuard';

export const metadata: Metadata = {
  title: 'Sentinel | Napa Money',
  description: 'Sentinel | Napa Money',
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
