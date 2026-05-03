import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StatusBar } from '@/components/layout/StatusBar';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/status/BottomNav';
import { Toaster } from '@/components/ui/toaster';
import { GalleryProvider } from '@/context/GalleryContext';

export const metadata: Metadata = {
  title: 'Status Saver Pro',
  description: 'Future-ready Status Saver for Android',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body touch-none">
        <GalleryProvider>
          <div className="min-h-screen bg-[#0B0E11] relative flex flex-col overflow-hidden text-[#F3F4F6]">
            {/* Background Ambient Glow */}
            <div className="fixed top-[-20%] left-[-20%] w-[80%] h-[80%] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="fixed bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-primary/5 blur-[150px] rounded-full pointer-events-none" />
            
            <StatusBar />
            <Header />
            
            <main className="relative z-10 flex-1 overflow-y-auto pb-32 pt-2 safe-area-bottom">
              {children}
            </main>
            
            <BottomNav />
            <Toaster />
          </div>
        </GalleryProvider>
      </body>
    </html>
  );
}
