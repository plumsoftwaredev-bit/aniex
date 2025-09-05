
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Tv, Compass, Wand2, History, ShieldCheck } from 'lucide-react';
import { useUser, UserButton, SignInButton, SignUpButton } from '@clerk/nextjs';
import { useState, useEffect } from 'react';
import { isAdmin as checkIsAdmin } from '@/lib/actions';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { SignedIn, SignedOut } from '@clerk/nextjs';

const navLinks = [
  { href: '/', label: 'Home', icon: Tv },
  { href: '/search', label: 'Discover', icon: Compass },
  { href: '/recommendations', label: 'For You', icon: Wand2 },
  { href: '/history', label: 'History', icon: History },
];

const adminNav = { href: '/admin', label: 'Admin', icon: ShieldCheck };

const Logo = () => (
  <div className="flex items-center space-x-2">
    <span className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Aniex</span>
  </div>
);


export function Header() {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMounted(true);
    if (isLoaded && user) {
        checkIsAdmin().then(setIsAdmin);
    } else if (isLoaded && !user) {
        setIsAdmin(false);
    }
  }, [isLoaded, user]);


  return (
    <header className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300",
      isScrolled ? "border-b border-border/40 bg-background/95 backdrop-blur-lg" : "bg-transparent"
    )}>
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6" prefetch={true}>
            <Logo />
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                className={cn(
                  'transition-colors hover:text-primary',
                  (pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/')) ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
             {isMounted && isAdmin && (
               <Link
                href={adminNav.href}
                prefetch={true}
                className={cn(
                  'transition-colors hover:text-primary',
                  pathname.startsWith(adminNav.href) ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {adminNav.label}
              </Link>
             )}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col space-y-4">
                  <Link href="/">
                     <Logo />
                  </Link>
                  <nav className="flex flex-col space-y-2">
                  {navLinks.map((link) => (
                    <Button key={link.href} variant={(pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/')) ? "secondary" : "ghost"} className="justify-start" asChild>
                      <Link href={link.href}>
                        <link.icon className="mr-2 h-4 w-4" />
                        {link.label}
                      </Link>
                    </Button>
                  ))}
                   {isMounted && isAdmin && (
                    <Button key={adminNav.href} variant={pathname.startsWith(adminNav.href) ? "secondary" : "ghost"} className="justify-start" asChild>
                      <Link href={adminNav.href}>
                        <adminNav.icon className="mr-2 h-4 w-4" />
                        {adminNav.label}
                      </Link>
                    </Button>
                   )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="flex items-center justify-end flex-1 space-x-2">
            <div className="md:hidden">
                <Link href="/">
                <Logo />
                </Link>
            </div>
             {isMounted && (
              <>
                <SignedIn>
                  <UserButton />
                </SignedIn>
                <SignedOut>
                  <div className="flex gap-2">
                    <SignInButton mode="modal">
                      <Button variant="outline" size="sm">Sign In</Button>
                    </SignInButton>
                    <SignUpButton mode="modal">
                       <Button size="sm">Sign Up</Button>
                    </SignUpButton>
                  </div>
                </SignedOut>
              </>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}

    