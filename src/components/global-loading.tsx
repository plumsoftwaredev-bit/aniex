
'use client';

import { useContext } from 'react';
import { AnimeDataContext } from '@/context/anime-data-context';
import { Loader2 } from 'lucide-react';

export function GlobalLoading() {
    const { isLoading } = useContext(AnimeDataContext);

    if (!isLoading) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm animate-fade-in">
            <div className="text-center p-8">
                <Loader2 className="h-16 w-16 text-primary mx-auto mb-4 animate-spin" />
                <h1 className="text-2xl font-bold">Building Your Universe...</h1>
                <p className="text-muted-foreground mt-2">
                    Just a moment while we gather all the anime for you.
                </p>
            </div>
        </div>
    );
}
