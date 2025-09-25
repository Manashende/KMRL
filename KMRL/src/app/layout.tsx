import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { SidebarProvider } from '@/components/ui/sidebar';
import { DataProvider } from '@/hooks/use-data-context';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'Kochi Metro',
  description: 'Kochi Metro Decision-Support Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased")}>
        <DataProvider>
          <SidebarProvider>
            {children}
            <Toaster />
          </SidebarProvider>
        </DataProvider>
      </body>
    </html>
  );
}
