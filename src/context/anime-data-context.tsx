
'use client';

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { Anime } from '@/lib/types';
import { getFreshAnimeList } from '@/lib/data-service';
import { useLocalStorage } from '@/hooks/use-local-storage';

interface CacheData {
    timestamp: number;
    data: Anime[];
}

interface AnimeDataContextType {
    animeList: Anime[];
    isLoading: boolean;
    error: string | null;
    forceRefetch: () => void;
}

export const AnimeDataContext = createContext<AnimeDataContextType>({
    animeList: [],
    isLoading: true,
    error: null,
    forceRefetch: () => {},
});

const CACHE_KEY = 'aniex-anime-cache';
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

export const AnimeDataProvider = ({ children }: { children: ReactNode }) => {
    const [cachedData, setCachedData] = useLocalStorage<CacheData | null>(CACHE_KEY, null);
    const [animeList, setAnimeList] = useState<Anime[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        console.log("Fetching fresh data from server...");
        setIsLoading(true);
        setError(null);
        try {
            const freshData = await getFreshAnimeList();
            setAnimeList(freshData);
            setCachedData({
                timestamp: Date.now(),
                data: freshData,
            });
        } catch (err) {
            console.error("Failed to fetch anime data", err);
            setError('Failed to load anime data. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const now = Date.now();
        if (cachedData && (now - cachedData.timestamp < CACHE_DURATION)) {
            console.log("Loading data from cache.");
            setAnimeList(cachedData.data);
            setIsLoading(false);
        } else {
            console.log("Cache is old or empty. Fetching new data.");
            fetchData();
        }

        // Listen for invalidation events from other tabs
        const handleInvalidation = (event: Event) => {
            const e = event as CustomEvent;
            if (e.detail.key === CACHE_KEY) {
                console.log("Cache invalidated by another tab. Refetching.");
                fetchData();
            }
        };

        window.addEventListener('aniex-cache-invalidation', handleInvalidation);

        return () => {
            window.removeEventListener('aniex-cache-invalidation', handleInvalidation);
        };
    }, []); // Run only on mount

    const forceRefetch = () => {
        fetchData();
    };

    return (
        <AnimeDataContext.Provider value={{ animeList, isLoading, error, forceRefetch }}>
            {children}
        </AnimeDataContext.Provider>
    );
};
