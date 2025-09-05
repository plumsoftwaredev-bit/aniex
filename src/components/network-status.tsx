
'use client';

import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // Check initial status
    if (typeof window !== 'undefined') {
        setIsOnline(navigator.onLine);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div
      className={cn(
        'transform-gpu transition-all duration-300 ease-in-out',
        'bg-destructive text-destructive-foreground',
        isOnline ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      )}
    >
      <div className="container mx-auto flex items-center justify-center gap-2 p-1 text-xs font-medium">
        <WifiOff className="h-3 w-3" />
        <p>No internet connection. Please check your network and try again.</p>
      </div>
    </div>
  );
}
