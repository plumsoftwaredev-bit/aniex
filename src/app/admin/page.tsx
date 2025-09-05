
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { createAnime, saveApiKey, getApiKey } from '@/lib/actions';
import { getFreshAnimeList } from '@/lib/data-service';
import type { Anime } from '@/lib/types';
import Image from 'next/image';
import Fuse from 'fuse.js';

import AdminAuthGate from './admin-auth-gate';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { PlusCircle, Loader2, Edit, Library, Plus, MessageSquare, Tags, Film, KeyRound, Search } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const animeFormSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  poster: z.string().url('Poster must be a valid URL.'),
  banner: z.string().url('Banner must be a valid URL.'),
  genres: z.string().min(1, 'Please add at least one genre.'),
  year: z.coerce.number().min(1900, 'Year must be after 1900.').max(new Date().getFullYear() + 1),
  placements: z.string().optional(),
});

const apiKeySchema = z.object({
    gemini: z.string().min(1, 'API Key is required.'),
});

const createSlug = (title: string) => {
    return title
        .toLowerCase()
        .replace(/ /g, '-')
        .replace(/[^\w-]+/g, '');
};

function AdminDashboardContent() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allAnime, setAllAnime] = useState<Anime[]>([]);
  const [isApiSubmitting, setIsApiSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const animeForm = useForm<z.infer<typeof animeFormSchema>>({
    resolver: zodResolver(animeFormSchema),
    defaultValues: {
      title: '',
      description: '',
      poster: '',
      banner: '',
      genres: '',
      year: new Date().getFullYear(),
      placements: 'Featured',
    },
  });

  const apiKeyForm = useForm<z.infer<typeof apiKeySchema>>({
      resolver: zodResolver(apiKeySchema),
      defaultValues: { gemini: '' },
  });

  const fuse = useMemo(() => {
    return new Fuse(allAnime, {
      keys: ['title'],
      threshold: 0.3,
    });
  }, [allAnime]);

  const animeList = useMemo(() => {
    if (!searchTerm) {
      return allAnime;
    }
    return fuse.search(searchTerm).map(result => result.item);
  }, [searchTerm, allAnime, fuse]);


  useEffect(() => {
    const fetchCurrentApiKey = async () => {
        const key = await getApiKey('gemini');
        if (key) {
            apiKeyForm.setValue('gemini', '••••••••' + key.slice(-4));
        }
    }
    fetchCurrentApiKey();
    fetchAnimeList();
  }, []);
  
  const fetchAnimeList = async () => {
    try {
      const list = await getFreshAnimeList();
      setAllAnime(list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error Fetching Data',
        description: 'Could not load the anime list.',
      });
    }
  }

  const onAnimeSubmit = async (data: z.infer<typeof animeFormSchema>) => {
    setIsSubmitting(true);
    
    try {
      const slug = createSlug(data.title);
      const genresArray = data.genres.split(',').map(g => g.trim());
      const placementsArray = data.placements?.split(',').map(g => g.trim()).filter(Boolean) || [];
      
      const animeData: Omit<Anime, 'id' | 'createdAt' | 'seasons'> = {
          ...data,
          slug: slug,
          genres: genresArray,
          placements: placementsArray,
      };
      
      await createAnime(animeData);
      
      toast({
        title: 'Success!',
        description: `Anime "${data.title}" has been added. You can now add episodes.`,
      });
      animeForm.reset();
      await fetchAnimeList(); // Refresh the list

    } catch (error: any) {
      console.error("Error adding document to Firestore: ", error);
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: error.message || 'Could not add anime to the database. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onApiSubmit = async (data: z.infer<typeof apiKeySchema>) => {
      setIsApiSubmitting(true);
      try {
          // Avoid saving the masked value
          const actualKey = apiKeyForm.getValues('gemini');
          if (!actualKey.startsWith('••••••••')) {
            await saveApiKey('gemini', actualKey);
            toast({ title: 'Success', description: "Gemini API Key has been saved." });
          } else {
             toast({ title: 'No Change', description: "API Key was not changed." });
          }

      } catch (error: any) {
          toast({ variant: 'destructive', title: 'Error', description: error.message || "Could not save the API key." });
      } finally {
          setIsApiSubmitting(false);
      }
  }


  return (
    <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <Button asChild variant="outline">
                <Link href="/admin/comments"><MessageSquare/> Manage Comments</Link>
            </Button>
        </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-8">
          <Card className="sticky top-20">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Plus /> Add New Anime</CardTitle>
                <CardDescription>Fill out the form to add a new series to the library.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...animeForm}>
                <form onSubmit={animeForm.handleSubmit(onAnimeSubmit)} className="space-y-6">
                  <FormField name="title" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} placeholder="Anime Title" /></FormControl><FormMessage /></FormItem>} />
                  <FormField name="description" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} placeholder="Anime Description" /></FormControl><FormMessage /></FormItem>} />
                  <FormField name="poster" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Poster URL</FormLabel><FormControl><Input {...field} placeholder="https://placehold.co/400x600.png" /></FormControl><FormMessage /></FormItem>} />
                  <FormField name="banner" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Banner URL</FormLabel><FormControl><Input {...field} placeholder="https://placehold.co/1280x720.png" /></FormControl><FormMessage /></FormItem>} />
                  <FormField name="genres" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Genres (comma-separated)</FormLabel><FormControl><Input {...field} placeholder="Action, Fantasy, ..." /></FormControl><FormMessage /></FormItem>} />
                  <FormField name="year" control={animeForm.control} render={({ field }) => <FormItem><FormLabel>Year</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>} />
                  
                  <Separator />

                  <FormField name="placements" control={animeForm.control} render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Tags /> Placements</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Popular, Trending, Harem..." />
                      </FormControl>
                      <p className="text-xs text-muted-foreground">Comma-separated list of placements. e.g., Featured, Popular, Uncensored</p>
                      <FormMessage />
                    </FormItem>
                  )} />
                  
                  <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <PlusCircle />}
                    Add Anime
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
          
          <Card>
              <CardHeader>
                  <CardTitle className="flex items-center gap-2"><KeyRound /> API Settings</CardTitle>
                  <CardDescription>Manage API keys for third-party services.</CardDescription>
              </CardHeader>
              <CardContent>
                   <Form {...apiKeyForm}>
                        <form onSubmit={apiKeyForm.handleSubmit(onApiSubmit)} className="space-y-4">
                            <FormField name="gemini" control={apiKeyForm.control} render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Google Gemini API Key</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="Enter your Gemini API Key" 
                                        onFocus={(e) => { if(e.target.value.startsWith('••••••••')) { apiKeyForm.setValue('gemini', '') } }}/>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <Button type="submit" className="w-full" disabled={isApiSubmitting}>
                                {isApiSubmitting ? <Loader2 className="animate-spin" /> : 'Save API Key'}
                             </Button>
                        </form>
                   </Form>
              </CardContent>
          </Card>

        </div>
        <div className="md:col-span-2">
           <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Library /> Anime Library</CardTitle>
                <CardDescription>A list of all anime currently in the database. You have {animeList.length} of {allAnime.length} series showing.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="relative mb-4">
                  <Input 
                    placeholder="Search library..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Poster</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead className="text-center">Episodes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {animeList.map((anime) => {
                      const totalEpisodes = anime.seasons?.reduce((sum, season) => sum + (season.episodes?.length || 0), 0) || 0;
                      return (
                        <TableRow key={anime.id}>
                          <TableCell>
                            <Image src={anime.poster} alt={anime.title} width={60} height={90} className="rounded-md object-cover" />
                          </TableCell>
                          <TableCell className="font-medium">{anime.title}</TableCell>
                          <TableCell className="text-center">{totalEpisodes}</TableCell>
                          <TableCell>
                            <div className="flex gap-2 justify-end">
                               <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm">Actions</Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent>
                                    <DropdownMenuItem asChild>
                                       <Link href={`/anime/${anime.slug}?edit=true`}>
                                        <Edit /> Edit Details
                                      </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                      <Link href={`/admin/episodes/${anime.slug}`}>
                                        <Film /> Manage Episodes
                                      </Link>
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                               </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


export default function AdminPage() {
    return (
        <AdminAuthGate>
            <AdminDashboardContent />
        </AdminAuthGate>
    );
}

    