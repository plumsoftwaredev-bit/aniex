
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';

import type { Episode, ViewingHistory, Anime } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, ArrowRight, ChevronLeft, MessageSquare } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Separator } from './ui/separator';
import { Skeleton } from './ui/skeleton';

const Comments = dynamic(() => import('./comments').then(m => m.Comments), { 
    ssr: false,
    loading: () => <CommentsSkeleton />
});

function CommentsSkeleton() {
    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                <MessageSquare /> Comments
            </h2>
            <div className="space-y-6">
                <div className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/4 rounded" />
                        <Skeleton className="h-4 w-full rounded" />
                    </div>
                </div>
                 <div className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/4 rounded" />
                        <Skeleton className="h-4 w-full rounded" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function EpisodePageClient({ anime, episode, allEpisodes }: { anime: Anime, episode: Episode, allEpisodes: Episode[] }) {
  const router = useRouter();

  const [viewHistory, setViewHistory] = useLocalStorage<ViewingHistory>('aniex-view-history', {});
  const [currentServer, setCurrentServer] = useState(episode.servers?.[0]?.url ?? '');

  useEffect(() => {
    setViewHistory(prev => ({
        ...prev,
        [anime.slug]: { 
            lastWatchedEpisode: episode.id,
            lastWatchedTimestamp: Date.now()
        }
    }));
  }, [anime.slug, episode.id]);
  
  const currentEpisodeIndex = allEpisodes.findIndex(e => e.id === episode.id);
  const prevEpisode = currentEpisodeIndex > 0 ? allEpisodes[currentEpisodeIndex - 1] : null;
  const nextEpisode = currentEpisodeIndex < allEpisodes.length - 1 ? allEpisodes[currentEpisodeIndex + 1] : null;
  
  const handleServerChange = (serverUrl: string) => {
    setCurrentServer(serverUrl);
  };

  const handleNav = (path: string) => {
    router.push(path);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="w-full bg-black">
         <div className="aspect-video w-full max-w-5xl mx-auto bg-card animate-slide-in-up">
          {currentServer ? (
              <iframe
                key={currentServer}
                src={currentServer}
                title={`${anime.title} - Episode ${episode.id}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-card text-muted-foreground">
                No video server available for this episode.
              </div>
            )
          }
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 flex-grow">
          <div className="mb-4 animate-fade-in">
              <Button variant="ghost" asChild>
              <Link href={`/anime/${anime.slug}`}>
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Back to {anime.title}
              </Link>
              </Button>
          </div>

          <div className="animate-fade-in [animation-delay:0.2s]">
              <h1 className="text-2xl font-bold">{`Episode ${episode.id}: ${episode.title}`}</h1>
              <p className="text-muted-foreground mt-1">{anime.title}</p>
          </div>

          <div className="mt-6 animate-fade-in [animation-delay:0.3s]">
              <h3 className="text-lg font-semibold mb-2">Servers</h3>
              {episode.servers && episode.servers.length > 0 ?
                  <Tabs defaultValue={episode.servers[0]?.url} onValueChange={handleServerChange} className="w-full">
                      <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex">
                          {episode.servers.map((server) => (
                          <TabsTrigger key={server.name} value={server.url}>{server.name}</TabsTrigger>
                          ))}
                      </TabsList>
                  </Tabs>
                : <p className="text-muted-foreground text-sm">No servers available for this episode.</p>
              }
          </div>

          <div className="my-8 flex justify-center animate-fade-in [animation-delay:0.4s]">
              <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                  <span className="text-muted-foreground">Ad Slot (728x90)</span>
              </div>
          </div>

           <div className="mt-8 flex justify-between animate-fade-in [animation-delay:0.5s]">
              <Button variant="outline" disabled={!prevEpisode} onClick={() => prevEpisode && handleNav(`/anime/${anime.slug}/${prevEpisode.id}`)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
              </Button>
              <Button variant="outline" disabled={!nextEpisode} onClick={() => nextEpisode && handleNav(`/anime/${anime.slug}/${nextEpisode.id}`)}>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
          </div>

          <Separator className="my-8" />

          <div className="animate-fade-in [animation-delay:0.6s]">
            <Comments parentId={`episode-${anime.slug}-${episode.id}`} />
          </div>
      </div>
    </div>
  );
}
