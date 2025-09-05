
'use client';

import { useState, useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';

export function DevToolsBlocker({ children }: { children: React.ReactNode }) {
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);

  useEffect(() => {
    const threshold = 160;
    
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;

      if (widthThreshold || heightThreshold) {
        setIsDevToolsOpen(true);
      } else {
        setIsDevToolsOpen(false);
      }
    };

    const interval = setInterval(checkDevTools, 1000);
    
    window.addEventListener('resize', checkDevTools);
    
    // Also add a listener for the keydown events for opening devtools
    const handleKeyDown = (e: KeyboardEvent) => {
        // F12
        if (e.keyCode === 123) {
            e.preventDefault();
            setIsDevToolsOpen(true);
        }
        // Ctrl+Shift+I (Windows/Linux)
        if (e.ctrlKey && e.shiftKey && e.keyCode === 73) {
            e.preventDefault();
            setIsDevToolsOpen(true);
        }
        // Cmd+Option+I (Mac)
        if (e.metaKey && e.altKey && e.keyCode === 73) {
            e.preventDefault();
            setIsDevToolsOpen(true);
        }
        // Ctrl+Shift+J (Windows/Linux)
         if (e.ctrlKey && e.shiftKey && e.keyCode === 74) {
            e.preventDefault();
            setIsDevToolsOpen(true);
        }
        // Cmd+Option+J (Mac)
        if (e.metaKey && e.altKey && e.keyCode === 74) {
            e.preventDefault();
            setIsDevToolsOpen(true);
        }
    }

    window.addEventListener('keydown', handleKeyDown);


    // Prevent right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
        e.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextMenu);


    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', checkDevTools);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  if (isDevToolsOpen) {
    return (
      <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-background">
        <div className="text-center p-8 border-2 border-dashed border-destructive rounded-lg">
            <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-destructive">Security Alert</h1>
            <p className="text-muted-foreground mt-2">
                Developer tools are disallowed on this site.
            </p>
            <p className="text-muted-foreground">
                Please close them to continue browsing.
            </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
