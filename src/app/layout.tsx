import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Toaster } from "@/components/ui/toaster"
import { CookieBanner } from '@/components/cookie-banner';
import { ClerkProvider } from '@clerk/nextjs';
import { NetworkStatus } from '@/components/network-status';
import { DevToolsBlocker } from '@/components/dev-tools-blocker';
import { AnimeDataProvider } from '@/context/anime-data-context';
import { GlobalLoading } from '@/components/global-loading';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});


export const metadata: Metadata = {
  metadataBase: new URL('https://aniex.com'), // Replace with your actual domain
  title: {
    default: 'Aniex - Your World of Anime',
    template: '%s | Aniex',
  },
  description: 'Discover, watch, and discuss your favorite anime. Aniex provides a user-friendly interface to browse, search, and enjoy a vast collection of anime with multi-server support.',
  keywords: ['anime', 'watch anime', 'anime online', 'anime streaming', 'free anime', 'Aniex', 'crunchyroll alternative'],
  icons: {
    icon: '/ico.png',
  },
  openGraph: {
    title: 'Aniex - Your World of Anime',
    description: 'Discover, watch, and discuss your favorite anime.',
    images: '/og-image.png', // A default Open Graph image
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`dark ${inter.variable}`}>
        <body>
          <DevToolsBlocker>
            <AnimeDataProvider>
              <div className="min-h-screen flex flex-col bg-background text-foreground font-body antialiased">
                  <GlobalLoading />
                  <NetworkStatus />
                  <Header />
                  <main className="flex-grow">{children}</main>
                  <Footer />
                  <Toaster />
                  <CookieBanner />
              </div>
            </AnimeDataProvider>
          </DevToolsBlocker>
        </body>
      </html>
    </ClerkProvider>
  );
}
