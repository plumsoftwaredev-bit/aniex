
'use client';

import { useState, useEffect, useMemo, useContext } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Anime } from '@/lib/types';
import { AnimeCard } from '@/components/anime-card';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { useUser } from '@clerk/nextjs';
import { Badge } from '@/components/ui/badge';
import { AnimeDataContext } from '@/context/anime-data-context';


function FeaturedCarousel({ animeList }: { animeList: Anime[] }) {
  if (!animeList.length) return null;

  return (
    <Carousel 
      className="w-full relative group"
      opts={{ loop: true }}
      plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
    >
      <CarouselContent>
        {animeList.map((anime, index) => (
          <CarouselItem key={anime.id}>
            <div className="relative w-full h-[40vh] md:h-[60vh] rounded-lg overflow-hidden">
              <Image
                src={anime.banner}
                alt={anime.title}
                fill
                className="object-cover"
                priority={index === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 md:p-12 text-white">
                <div className="max-w-xl">
                    <h2 className="text-3xl md:text-5xl font-extrabold drop-shadow-lg animate-slide-in-up">
                        {anime.title}
                    </h2>
                    <p className="text-sm md:text-base mt-4 line-clamp-3 animate-slide-in-up [animation-delay:0.2s] text-balance">
                        {anime.description}
                    </p>
                    <Button asChild size="lg" className="mt-6 animate-slide-in-up [animation-delay:0.4s]">
                        <Link href={`/anime/${anime.slug}`}>Watch Now</Link>
                    </Button>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
      <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
    </Carousel>
  );
}

const PAGINATION_SIZE = 12;

function AnimeGridSection({ title, animeList, paginated = false, icon, description }: { title: string, animeList: Anime[], paginated?: boolean, icon?: React.ReactNode, description?: string }) {
  const [currentPage, setCurrentPage] = useState(1);

  const paginatedList = useMemo(() => {
    if (!paginated) return animeList;
    const start = (currentPage - 1) * PAGINATION_SIZE;
    const end = start + PAGINATION_SIZE;
    return animeList.slice(start, end);
  }, [animeList, currentPage, paginated]);

  const totalPages = paginated ? Math.ceil(animeList.length / PAGINATION_SIZE) : 1;

  if (!animeList || animeList.length === 0) return null;

  return (
    <section className="py-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">{icon}{title}</h2>
        {description && <p className="text-muted-foreground mt-1">{description}</p>}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
        {paginatedList.map((anime, index) => (
          <div key={anime.id} className="animate-slide-in-up" style={{ animationDelay: `${index * 50}ms`}}>
            <AnimeCard anime={anime} />
          </div>
        ))}
      </div>
       {paginated && totalPages > 1 && (
        <div className="mt-8">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.max(1, p - 1)); }} aria-disabled={currentPage === 1}/>
                </PaginationItem>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(i + 1); }} isActive={currentPage === i + 1}>
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(p => Math.min(totalPages, p + 1)); }} aria-disabled={currentPage === totalPages} />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
        </div>
      )}
    </section>
  );
}

// Define the curated order of placements for the homepage
const homepageLayout = [
    'Featured',
    'Uncensored',
    'Popular',
    // You can add more curated placements here, and they will appear in this order.
    // e.g., 'Harem', 'Recommended', 'Trending'
];

export default function Home() {
  const { isSignedIn } = useUser();
  const { animeList, isLoading } = useContext(AnimeDataContext);

  const sections = useMemo(() => {
    const placementsMap: Record<string, Anime[]> = {};
    const allPlacements = new Set<string>();

    animeList.forEach(anime => {
        anime.placements?.forEach(placement => {
            if (!placementsMap[placement]) {
                placementsMap[placement] = [];
            }
            placementsMap[placement].push(anime);
            allPlacements.add(placement);
        });
    });

    const layout = [...homepageLayout];
    // Add any dynamic placements that aren't in the curated layout to the end
    allPlacements.forEach(p => {
        if (!layout.includes(p)) {
            layout.push(p);
        }
    });

    return layout.map(title => ({
        title,
        anime: placementsMap[title] || [],
    })).filter(section => section.anime.length > 0);

  }, [animeList]);


  if (isLoading) {
    return null;
  }

  const featuredSection = sections.find(s => s.title === 'Featured');
  
  return (
    <div className="animate-fade-in">
        <FeaturedCarousel animeList={featuredSection ? featuredSection.anime : []} />

        <div className="container mx-auto px-4">
            {sections.map(({ title, anime }) => {
                if (title === 'Featured') return null; // Already used in carousel

                if (title === 'Uncensored') {
                    if (!isSignedIn) return null;
                    return (
                        <AnimeGridSection 
                            key={title} 
                            title={title} 
                            animeList={anime.slice(0,12)}
                            icon={<Badge variant="destructive" className="text-base mr-2 px-2 py-1">18+</Badge>}
                            description="This content is for mature audiences."
                        />
                    );
                }

                if (title === 'Popular') {
                    return (
                        <AnimeGridSection 
                            key={title} 
                            title="Popular Series" 
                            animeList={anime} 
                            paginated={true} 
                        />
                    );
                }

                return (
                    <AnimeGridSection 
                        key={title} 
                        title={title} 
                        animeList={anime.slice(0, 12)}
                    />
                );
            })}
            
            <div className="my-8 flex justify-center">
              <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                <span className="text-muted-foreground">Ad Slot (728x90)</span>
              </div>
            </div>

        </div>
    </div>
  );
}
