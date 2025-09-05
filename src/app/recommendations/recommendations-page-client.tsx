
'use client';

import { useState, useEffect, useContext, useMemo } from 'react';
import type { Anime } from '@/lib/types';
import { AnimeCard } from '@/components/anime-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, Star, Shuffle } from 'lucide-react';
import { AnimeDataContext } from '@/context/anime-data-context';

function AnimeGridSection({ title, animeList, icon }: { title: string, animeList: Anime[], icon: React.ReactNode }) {
  if (!animeList || animeList.length === 0) return null;
  return (
    <section className="py-8">
      <h2 className="text-3xl font-bold tracking-tight mb-6 flex items-center gap-3">
        {icon} {title}
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
        {animeList.map((anime, index) => (
          <div key={anime.id} className="animate-slide-in-up" style={{ animationDelay: `${index * 50}ms` }}>
            <AnimeCard anime={anime} />
          </div>
        ))}
      </div>
    </section>
  );
}

function RecommendationsPageSkeleton() {
    const SectionSkeleton = () => (
         <div className="py-8">
            <Skeleton className="h-9 w-64 mb-6" />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="aspect-[2/3] rounded-lg" />)}
            </div>
        </div>
    )
    return (
        <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-10 w-1/3 mb-4" />
            <Skeleton className="h-5 w-2/3 mb-12" />
            <SectionSkeleton />
            <SectionSkeleton />
            <SectionSkeleton />
        </div>
    )
}

export default function RecommendationsPageClient() {
    const { animeList, isLoading } = useContext(AnimeDataContext);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);
    
    const { recommended, popular, random } = useMemo(() => {
        if (!animeList) return { recommended: [], popular: [], random: [] };
        const placementsMap: Record<string, Anime[]> = {};
        animeList.forEach(anime => {
            anime.placements?.forEach(placement => {
                if (!placementsMap[placement]) {
                    placementsMap[placement] = [];
                }
                placementsMap[placement].push(anime);
            });
        });

        const rec = placementsMap['Recommended'] || [];
        const pop = (placementsMap['Popular'] || []).slice(0, 12);
        
        const existingIds = new Set([...rec.map(a => a.id), ...pop.map(a => a.id)]);
        const randomPool = animeList.filter(a => !existingIds.has(a.id));
        const shuffled = randomPool.sort(() => 0.5 - Math.random());
        const rand = shuffled.slice(0, 6);

        return { recommended: rec, popular: pop, random: rand };
    }, [animeList]);

    if (!isMounted || isLoading) {
        return <RecommendationsPageSkeleton />;
    }

    const noRecommendations = recommended.length === 0 && popular.length === 0 && random.length === 0;

    return (
        <div className="container mx-auto px-4 py-8 animate-fade-in">
            <h1 className="text-4xl font-extrabold tracking-tight">For You</h1>
            <p className="text-muted-foreground mt-2 max-w-2xl">
                A special selection of anime we think you'll love, based on our recommendations, popular series, and some random picks for you to discover.
            </p>

            <div className="mt-8">
                 {noRecommendations ? (
                     <div className="text-center py-20 bg-card rounded-lg animate-fade-in border-2 border-dashed">
                        <p className="text-xl font-semibold">Nothing to recommend yet!</p>
                        <p className="text-muted-foreground mt-2">Check back later for curated recommendations.</p>
                    </div>
                ) : (
                    <>
                        <AnimeGridSection title="Curated Recommendations" animeList={recommended} icon={<Sparkles className="text-amber-400"/>} />
                        <AnimeGridSection title="Popular Right Now" animeList={popular} icon={<Star className="text-yellow-400"/>} />
                        <AnimeGridSection title="Wildcard Picks" animeList={random} icon={<Shuffle className="text-accent"/>} />
                    </>
                )}
            </div>
        </div>
    );
}
