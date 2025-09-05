
'use client';

import { useState, useMemo, useContext, useTransition } from 'react';
import Fuse from 'fuse.js';
import type { Anime } from '@/lib/types';
import { AnimeCard } from '@/components/anime-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, SlidersHorizontal, Search, Wand2, Loader2 } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AnimeDataContext } from '@/context/anime-data-context';
import DiscoverPageLoading from './loading';
import { findAnime } from '@/ai/flows/find-anime';
import { toast } from '@/hooks/use-toast';
import Image from 'next/image';

interface AiSearchResult {
  anime: Anime[];
  generatedBanner: string | null;
}

export default function DiscoverPageClient() {
  const { animeList, isLoading } = useContext(AnimeDataContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [aiSearchResult, setAiSearchResult] = useState<AiSearchResult | null>(null);
  const [isAiSearching, startAiSearch] = useTransition();

  const allGenres = useMemo(() => {
    if (!animeList) return [];
    const genres = new Set(animeList.flatMap(a => a.genres));
    return [...genres].sort();
  }, [animeList]);
  
  const fuse = useMemo(() => {
    if (!animeList) return new Fuse([]);
    return new Fuse(animeList, {
        keys: ['title', 'description', 'genres'],
        includeScore: true,
        threshold: 0.4,
    });
  }, [animeList]);

  const filteredAnime = useMemo(() => {
    if (aiSearchResult) return aiSearchResult.anime;

    if (!animeList) return [];
    let animeResult: Anime[] = [];

    if (searchTerm.trim() !== '') {
        animeResult = fuse.search(searchTerm).map(result => result.item);
    } else {
        animeResult = [...animeList].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    
    if (selectedGenres.length > 0) {
      animeResult = animeResult.filter(anime => 
          selectedGenres.every(genre => anime.genres.includes(genre))
      );
    }
    
    return animeResult;

  }, [searchTerm, selectedGenres, fuse, animeList, aiSearchResult]);

  const handleGenreChange = (genre: string) => {
    setAiSearchResult(null); // Clear AI results when filters change
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };
  
  const handleSearchTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAiSearchResult(null); // Clear AI results on new search term
    setSearchTerm(e.target.value);
  };

  const handleAiSearch = () => {
    if (!searchTerm.trim()) {
      toast({ variant: 'destructive', title: 'Please enter a search term for AI search.'});
      return;
    }

    startAiSearch(async () => {
      try {
        const result = await findAnime(searchTerm);
        const foundAnime = result.titles.map(title => {
            return animeList.find(a => a.title.toLowerCase() === title.toLowerCase());
        }).filter((a): a is Anime => a !== undefined);

        setAiSearchResult({ anime: foundAnime, generatedBanner: result.generatedBanner });
        setSelectedGenres([]);

      } catch (error) {
        console.error("AI Search failed:", error);
        toast({ variant: 'destructive', title: 'AI Search Failed', description: 'Could not perform AI search. Please try again.' });
        setAiSearchResult(null);
      }
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedGenres([]);
    setAiSearchResult(null);
  };

  const FilterPanel = () => (
     <div className="space-y-6">
        <div>
          <h3 className="font-semibold mb-4">Genres</h3>
          <div className="flex flex-wrap gap-2">
            {allGenres.map((genre) => (
              <Button
                key={genre}
                variant={selectedGenres.includes(genre) ? 'default' : 'outline'}
                onClick={() => handleGenreChange(genre)}
                size="sm"
                className="rounded-full"
              >
                {genre}
              </Button>
            ))}
          </div>
        </div>
        <Button variant="ghost" onClick={clearFilters} className="w-full">
          <X className="mr-2 h-4 w-4" />
          Clear All Filters
        </Button>
      </div>
  )

  if (isLoading) {
      return <DiscoverPageLoading />;
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="animate-fade-in">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Discover</h1>
        <p className="text-muted-foreground mb-8">Find your next favorite anime by searching or filtering.</p>

        <div className="flex gap-2 mb-8">
           <div className="relative flex-grow">
             <Input
                id="search-input"
                type="text"
                placeholder="Search by title, genre, or description..."
                value={searchTerm}
                onChange={handleSearchTermChange}
                className="pl-10 h-12 text-lg"
              />
              <div className="absolute left-0 top-0 bottom-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
           </div>
            <Button size="lg" onClick={handleAiSearch} disabled={isAiSearching} className="h-12">
              {isAiSearching ? <Loader2 className="animate-spin" /> : <Wand2 />}
              <span className="hidden sm:inline ml-2">AI Search</span>
            </Button>
        </div>
      </div>
      
      <div className="grid lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 lg:block hidden">
          <div className="sticky top-20 p-4 rounded-lg border bg-card animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h2 className="text-xl font-bold mb-4">Filters</h2>
            <FilterPanel />
          </div>
        </aside>

        <main className="lg:col-span-9">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold tracking-tight animate-slide-in-up" style={{ animationDelay: '300ms' }}>
                {aiSearchResult ? "AI Search Results" : `All Anime (${filteredAnime.length})`}
              </h2>
              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline"><SlidersHorizontal className="mr-2" /> Filters</Button>
                  </SheetTrigger>
                  <SheetContent>
                    <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
                    <div className="py-4">
                      <FilterPanel />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
            
            {aiSearchResult?.generatedBanner && (
              <div className="relative w-full h-64 rounded-xl overflow-hidden mb-8 shadow-lg animate-fade-in">
                <Image src={aiSearchResult.generatedBanner} alt="AI Generated Banner" fill className="object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <p className="text-white text-3xl font-bold text-center drop-shadow-md">Results for &quot;{searchTerm}&quot;</p>
                </div>
              </div>
            )}

          {filteredAnime.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {filteredAnime.map((anime, index) => (
                <div key={anime.id} className="animate-slide-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                  <AnimeCard anime={anime} />
                </div>
              ))}
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center text-center h-96 bg-card rounded-lg animate-fade-in">
                <p className="text-xl font-semibold">No Anime Found</p>
                <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
              </div>
          )}
        </main>
      </div>
    </div>
  );
}

    