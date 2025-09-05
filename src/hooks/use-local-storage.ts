
"use client";

import { useState, useEffect, useCallback } from 'react';

// Type guard to check if running in a browser environment
const isBrowser = typeof window !== 'undefined';

// Custom event for cross-tab cache invalidation
const CACHE_INVALIDATION_EVENT = 'aniex-cache-invalidation';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (!isBrowser) {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (!isBrowser) {
      console.warn(`Tried to set localStorage key “${key}” from the server.`);
      return;
    }
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      // Dispatch event to notify other tabs
      window.dispatchEvent(new CustomEvent(CACHE_INVALIDATION_EVENT, { detail: { key } }));
    } catch (error) {
      console.warn(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, storedValue]);


  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key) {
        try {
            setStoredValue(e.newValue ? JSON.parse(e.newValue) : initialValue);
        } catch (error) {
             console.warn(`Error parsing storage change for key “${key}”:`, error);
        }
      }
    };
    
    // Listen for cross-tab invalidation events
    const handleCacheInvalidation = (e: Event) => {
        const customEvent = e as CustomEvent;
        if (customEvent.detail.key === key) {
             try {
                const item = window.localStorage.getItem(key);
                setStoredValue(item ? JSON.parse(item) : initialValue);
            } catch (error) {
                console.warn(`Error re-reading localStorage key “${key}”:`, error);
            }
        }
    }

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener(CACHE_INVALIDATION_EVENT, handleCacheInvalidation);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener(CACHE_INVALIDATION_EVENT, handleCacheInvalidation);
    };
  }, [key, initialValue]);


  return [storedValue, setValue] as const;
}
