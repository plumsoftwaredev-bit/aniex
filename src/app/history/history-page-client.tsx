
'use client';

import { useState, useEffect, useContext } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Anime, ViewingHistory } from '@/lib/types';
import { AnimeCard } from '@/components/anime-card';
import { Skeleton } from '@/components/ui/skeleton';
import { History, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AnimeDataContext } from '@/context/anime-data-context';

function HistoryPageSkeleton() {
  const HistoryItemSkeleton = () => (
    <div className="flex gap-4 p-4 border rounded-lg bg-card/50">
      <Skeleton className="w-24 h-36 flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-10 w-48 mt-2" />
      </div>
    </div>
  )
  return (
    <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold tracking-tight mb-8 flex items-center"><History className="mr-3" /> Viewing History</h1>
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => <HistoryItemSkeleton key={i} />)}
        </div>
    </div>
  )
}

export default function HistoryPageClient() {
    const { animeList, isLoading } = useContext(AnimeDataContext);
    const [viewHistory] = useLocalStorage<ViewingHistory>('aniex-view-history', {});
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const watchedAnime = Object.entries(viewHistory)
        .map(([slug, data]) => {
            const anime = animeList.find(a => a.slug === slug);
            return anime ? { ...anime, ...data } : null;
        })
        .filter((a): a is (Anime & { lastWatchedEpisode: number; lastWatchedTimestamp: number; }) => a !== null)
        .sort((a, b) => b.lastWatchedTimestamp - a.lastWatchedTimestamp);

    if (!isMounted || isLoading) {
        return <HistoryPageSkeleton />;
    }

    return (
        <div className="container mx-auto px-4 py-8 animate-fade-in">
            <h1 className="text-3xl font-bold tracking-tight mb-8 flex items-center"><History className="mr-3" /> Viewing History</h1>

            {watchedAnime.length > 0 ? (
                <>
                <div className="my-8 flex justify-center">
                  <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                    <span className="text-muted-foreground">Ad Slot (728x90)</span>
                  </div>
                </div>

                <div className="space-y-6">
                    {watchedAnime.map((anime, index) => (
                        <div key={anime.slug} className="flex flex-col sm:flex-row gap-4 p-4 border rounded-lg bg-card/50 animate-slide-in-up" style={{ animationDelay: `${index * 100}ms`}}>
                            <div className="w-24 flex-shrink-0">
                                <AnimeCard anime={anime} />
                            </div>
                            <div className="flex-1">
                                <h2 className="text-xl font-bold hover:text-primary transition-colors">
                                  <Link href={`/anime/${anime.slug}`}>{anime.title}</Link>
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Last watched on {new Date(anime.lastWatchedTimestamp).toLocaleDateString()}
                                </p>
                                <p className="text-sm mt-2">
                                    You were watching Episode {anime.lastWatchedEpisode}.
                                </p>
                                <Button asChild className="mt-4" >
                                    <Link href={`/anime/${anime.slug}/${anime.lastWatchedEpisode}`} prefetch={false}>
                                        <PlayCircle /> Continue Watching
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
                </>
            ) : (
                <div className="text-center py-20 bg-card rounded-lg animate-fade-in">
                    <p className="text-lg text-muted-foreground">Your viewing history is empty.</p>
                    <p className="mt-2">Start watching anime to see your history here.</p>
                    <Button asChild variant="secondary" className="mt-6">
                        <Link href="/search">Discover Anime</Link>
                    </Button>
                </div>
            )}
        </div>
    )
}
