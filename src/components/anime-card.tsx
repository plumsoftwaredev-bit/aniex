
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { Anime } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from './ui/button';

interface AnimeCardProps {
  anime: Anime;
}

// Session storage to track if the user has confirmed the age gate
const hasConfirmedAgeGate = () => sessionStorage.getItem('age-gate-confirmed') === 'true';
const setAgeGateConfirmed = () => sessionStorage.setItem('age-gate-confirmed', 'true');

export function AnimeCard({ anime }: AnimeCardProps) {
  const router = useRouter();
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const isUncensored = anime.placements?.includes('Uncensored');

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isUncensored && !hasConfirmedAgeGate()) {
      e.preventDefault();
      setIsAlertOpen(true);
    }
  };

  const handleConfirm = () => {
    setAgeGateConfirmed();
    setIsAlertOpen(false);
    router.push(`/anime/${anime.slug}`);
  };

  const animeCardContent = (
      <Card className="overflow-hidden transition-all duration-300 ease-in-out group-hover:shadow-lg group-hover:shadow-primary/20 group-hover:-translate-y-1 group-hover:border-primary/50">
        <CardContent className="p-0">
          <div className="aspect-[2/3] relative">
            <Image
              src={anime.poster}
              alt={anime.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              {...(anime['data-ai-hint'] && {'data-ai-hint': anime['data-ai-hint']})}
            />
             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
             <div className="absolute inset-0 ring-1 ring-inset ring-black/10 group-hover:ring-primary/20 transition-all duration-300 rounded-t-lg" />
             {isUncensored && <Badge variant="destructive" className="absolute top-2 right-2">18+</Badge>}
          </div>
          <div className="p-3">
            <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{anime.title}</h3>
            <div className="flex flex-wrap gap-1 mt-2">
              <Badge variant="secondary">{anime.year}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
  )

  return (
    <>
      <Link href={`/anime/${anime.slug}`} onClick={handleClick} className="group block">
        {animeCardContent}
      </Link>

      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Content Warning</AlertDialogTitle>
            <AlertDialogDescription>
              This content is intended for mature audiences and may not be suitable for all viewers. Please confirm you are 18 years of age or older to proceed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go Back</AlertDialogCancel>
            <AlertDialogAction asChild>
                <Button onClick={handleConfirm}>
                    Proceed
                </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
