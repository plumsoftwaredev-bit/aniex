'use client';

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Cookie } from 'lucide-react';

export function CookieBanner() {
  const [consent, setConsent] = useLocalStorage<boolean | null>('cookie-consent', null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only show the banner if consent has not been given or rejected
    if (consent === null) {
      // Small delay to allow page animations to settle
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [consent]);

  const handleAccept = () => {
    setConsent(true);
    setIsVisible(false);
  };

  const handleDecline = () => {
    setConsent(false);
    setIsVisible(false);
  };

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-[100] transform-gpu transition-all duration-500 ease-in-out',
        'bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t',
        isVisible ? 'translate-y-0' : 'translate-y-full'
      )}
    >
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 p-4">
        <div className="text-sm text-muted-foreground flex items-center gap-2 text-balance text-center sm:text-left">
          <Cookie className="h-5 w-5 text-primary flex-shrink-0" />
          <p>
            We use cookies to enhance your browsing experience and analyze our traffic. By clicking "Accept", you consent to our use of cookies.
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button size="sm" onClick={handleAccept}>Accept</Button>
          <Button size="sm" variant="outline" onClick={handleDecline}>Decline</Button>
          <Button size="sm" variant="link" asChild>
            <Link href="/privacy-policy">Privacy Policy</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
