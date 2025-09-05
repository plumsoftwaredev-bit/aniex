
'use client'

import { useState, useEffect, useContext, useMemo } from 'react';
import { useSearchParams, useRouter, notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useUser } from '@clerk/nextjs';
import dynamic from 'next/dynamic';

import { updateAnimeDetails, isAdmin as checkIsAdmin } from '@/lib/actions';
import type { Anime, Episode } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { PlayCircle, Edit, Save, XCircle, Loader2, Film, MessageSquare, Clock } from 'lucide-react';
import { AnimeCard } from '@/components/anime-card';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import AdminAuthGate from '@/app/admin/admin-auth-gate';
import { AnimeDataContext } from '@/context/anime-data-context';
import AnimePageLoading from '@/app/anime/[id]/loading';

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

const editAnimeSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  genres: z.string().min(1, 'At least one genre is required.'),
  year: z.coerce.number(),
  placements: z.string().optional(),
});

interface AnimePageClientProps {
    slug: string;
}

export default function AnimePageClient({ slug }: AnimePageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUser();
  const { animeList, isLoading } = useContext(AnimeDataContext);

  const [isMounted, setIsMounted] = useState(false);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const anime = useMemo(() => animeList.find(a => a.slug === slug), [animeList, slug]);

  const allEpisodes = useMemo(() => anime?.seasons?.flatMap(s => s.episodes) || [], [anime]);

  const suggestedAnime = useMemo(() => {
    if (!anime) return [];
    return animeList
      .filter((a) => a.id !== anime.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 6);
  }, [anime, animeList]);


  const isEditMode = searchParams.get('edit') === 'true' && userIsAdmin;
  
  useEffect(() => {
    setIsMounted(true);
    const checkAdminStatus = async () => {
        if (user) {
            try {
                const adminStatus = await checkIsAdmin();
                setUserIsAdmin(adminStatus);
            } catch (error) {
                console.error("Failed to check admin status", error);
                setUserIsAdmin(false);
            }
        } else {
            setUserIsAdmin(false);
        }
    }
    checkAdminStatus();
  }, [user]);

  const form = useForm<z.infer<typeof editAnimeSchema>>({
    resolver: zodResolver(editAnimeSchema),
    defaultValues: {
        title: anime?.title || '',
        description: anime?.description || '',
        genres: anime?.genres.join(', ') || '',
        year: anime?.year || new Date().getFullYear(),
        placements: anime?.placements?.join(', ') || '',
    }
  });

  useEffect(() => {
     if (anime) {
        form.reset({
            title: anime.title,
            description: anime.description,
            genres: anime.genres.join(', '),
            year: anime.year,
            placements: anime.placements?.join(', ') || '',
        });
     }
  }, [anime, form])
  
  const handleEditSubmit = async (data: z.infer<typeof editAnimeSchema>) => {
    if (!anime) return;
    setIsSubmitting(true);
    try {
      const updatedData = {
        ...data,
        genres: data.genres.split(',').map(g => g.trim()),
        placements: data.placements?.split(',').map(p => p.trim()).filter(Boolean) || [],
      };
      await updateAnimeDetails(anime.id, updatedData);
      toast({ title: "Success", description: "Anime details updated." });
      router.push(`/anime/${anime.slug}`, { scroll: false });
      router.refresh(); // This re-fetches server components, but client state remains

    } catch (error) {
      toast({ variant: 'destructive', title: "Error", description: "Failed to update anime." });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return <AnimePageLoading />;
  }

  if (!anime) {
    notFound();
    return null;
  }


  return (
    <div className="relative">
      <div className="absolute inset-0 w-full h-[50vh] overflow-hidden">
        <Image
            src={anime.banner}
            alt={`Banner for ${anime.title}`}
            fill
            className="object-cover object-center opacity-20 blur-md"
            priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background to-background" />
      </div>
      <div className="container relative mx-auto px-4 py-8">
        <div className="grid md:grid-cols-12 gap-8 animate-fade-in">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="sticky top-20">
              <Image
                src={anime.poster}
                alt={anime.title}
                width={400}
                height={600}
                className="rounded-lg shadow-lg w-full"
                priority
                data-ai-hint={anime['data-ai-hint'] || ''}
              />
               {isMounted && userIsAdmin && !isEditMode &&
                <Button asChild className="w-full mt-4"><Link href={`/anime/${anime.slug}?edit=true`} scroll={false}><Edit /> Edit Details</Link></Button>
              }
            </div>
          </div>
          <div className="md:col-span-8 lg:col-span-9">
            { isMounted && isEditMode ? (
              <AdminAuthGate>
                <Card className="animate-fade-in">
                  <CardHeader>
                    <CardTitle>Editing: {anime.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleEditSubmit)} className="space-y-6">
                        <FormField name="title" control={form.control} render={({ field }) => <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>} />
                        <FormField name="description" control={form.control} render={({ field }) => <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={5} /></FormControl><FormMessage /></FormItem>} />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField name="genres" control={form.control} render={({ field }) => <FormItem><FormLabel>Genres (comma-separated)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>} />
                          <FormField name="year" control={form.control} render={({ field }) => <FormItem><FormLabel>Year</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>} />
                        </div>
                        <FormField name="placements" control={form.control} render={({ field }) => <FormItem><FormLabel>Placements (comma-separated)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>} />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" onClick={() => router.push(`/anime/${anime.slug}`, { scroll: false })}><XCircle /> Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />} Save Changes
                            </Button>
                            <Button asChild variant="secondary">
                              <Link href={`/admin/episodes/${anime.slug}`}>
                                <Film /> Manage Episodes
                              </Link>
                            </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </AdminAuthGate>
            ) : (
             <>
                <div className="animate-slide-in-up">
                  <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">{anime.title}</h1>
                  <div className="flex flex-wrap gap-2 my-4">
                    {anime.genres.map((genre) => (
                      <Badge key={genre} variant="secondary">{genre}</Badge>
                    ))}
                     {anime.placements?.map((p) => (
                      <Badge key={p} variant="outline">{p}</Badge>
                    ))}
                    <Badge variant="outline">{anime.year}</Badge>
                  </div>
                  <p className="text-muted-foreground leading-relaxed text-balance">{anime.description}</p>
                </div>

                <Separator className="my-8 animate-fade-in" style={{ animationDelay: '200ms' }} />

                <div className="animate-fade-in" style={{ animationDelay: '300ms' }}>
                  <h2 className="text-2xl font-bold tracking-tight mb-4">Episodes ({allEpisodes.length})</h2>
                   {allEpisodes.length > 0 ? (
                      <ScrollArea className="h-[60vh] rounded-md border">
                        <Accordion type="single" collapsible defaultValue={anime.seasons[0]?.id} className="w-full">
                         {anime.seasons.map((season) => (
                           <AccordionItem value={season.id} key={season.id}>
                             <AccordionTrigger className="p-4 text-lg font-medium">{season.name}</AccordionTrigger>
                             <AccordionContent>
                               <div className="p-1">
                                {season.episodes.sort((a,b) => a.id - b.id).map((episode) => (
                                  <div key={episode.id} className="mb-1 last:mb-0">
                                    <Button asChild variant="ghost" className="w-full justify-start text-left h-auto">
                                      <Link href={`/anime/${anime.slug}/${episode.id}`} prefetch={false}>
                                        <PlayCircle className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
                                        <div className="flex-grow">
                                          <span className="font-medium">Episode {episode.id}</span>
                                          <p className="text-xs text-muted-foreground">{episode.title}</p>
                                        </div>
                                        {episode.duration && (
                                          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                                            <Clock className="w-3 h-3" />
                                            <span>{episode.duration}</span>
                                          </div>
                                        )}
                                      </Link>
                                    </Button>
                                  </div>
                                ))}
                               </div>
                             </AccordionContent>
                           </AccordionItem>
                         ))}
                        </Accordion>
                      </ScrollArea>
                  ) : (
                    <div className="h-96 rounded-md border flex flex-col items-center justify-center bg-card/50">
                        <p className="text-muted-foreground">No episodes have been added yet.</p>
                        {isMounted && userIsAdmin && <Button asChild variant="secondary" className="mt-4"><Link href={`/admin/episodes/${anime.slug}`}><Film/> Add Episodes</Link></Button>}
                    </div>
                  )}
                </div>

                <div className="my-8 flex justify-center animate-fade-in" style={{ animationDelay: '400ms' }}>
                  <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                    <span className="text-muted-foreground">Ad Slot (728x90)</span>
                  </div>
                </div>

                <Separator className="my-8" />
                
                <Comments parentId={`anime-${anime.slug}`} />

                <div className="my-8 flex justify-center animate-fade-in" style={{ animationDelay: '400ms' }}>
                  <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                    <span className="text-muted-foreground">Ad Slot (728x90)</span>
                  </div>
                </div>

                <div className="animate-fade-in mt-12" style={{ animationDelay: '500ms' }}>
                  <h2 className="text-2xl font-bold tracking-tight mb-4">You Might Also Like</h2>
                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
                      {suggestedAnime.map((anime, index) => (
                        <div key={anime.id} className="animate-slide-in-up" style={{ animationDelay: `${index * 100}ms`}}>
                          <AnimeCard anime={anime} />
                        </div>
                      ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
