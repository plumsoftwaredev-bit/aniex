
'use client';

import { useState, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

import { getAnimeBySlug } from '@/lib/data-service';
import { addEpisodeToSeason, removeEpisodeFromSeason, addSeasonToAnime } from '@/lib/actions';
import type { Anime, Episode, Season } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { PlusCircle, Trash, Loader2, ChevronLeft, Film, ListVideo, Plus, Clapperboard, CornerDownRight, Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import AdminAuthGate from '../../admin-auth-gate';


const serverSchema = z.object({
  name: z.string().min(1, 'Server name is required.'),
  url: z.string().url('Must be a valid URL.'),
});

const episodeSchema = z.object({
  id: z.coerce.number().min(1, 'Episode ID must be at least 1.'),
  title: z.string().min(1, 'Episode title is required.'),
  duration: z.string().min(1, 'Duration is required (e.g., 24m).'),
  servers: z.array(serverSchema).min(1, 'At least one server is required.'),
});

type EpisodeFormValues = z.infer<typeof episodeSchema>;

function AddEpisodeForm({ season, animeSlug, onEpisodeAdded }: { season: Season, animeSlug: string, onEpisodeAdded: () => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const nextEpisodeId = (season.episodes?.length ?? 0) > 0 ? Math.max(...season.episodes.map(e => e.id)) + 1 : 1;

  const form = useForm<EpisodeFormValues>({
    resolver: zodResolver(episodeSchema),
    defaultValues: {
      id: nextEpisodeId,
      title: '',
      duration: '24m',
      servers: [{ name: 'Server 1', url: '' }],
    },
  });

  const { fields: serverFields, append: appendServer, remove: removeServer } = useFieldArray({
    control: form.control,
    name: 'servers'
  });

  const onSubmit = async (data: EpisodeFormValues) => {
    setIsSubmitting(true);
    try {
      await addEpisodeToSeason(animeSlug, season.id, data);
      toast({ title: "Success!", description: `Episode ${data.id} has been added to ${season.name}.` });
      form.reset({ id: data.id + 1, title: '', duration: '24m', servers: [{ name: 'Server 1', url: '' }] });
      onEpisodeAdded();
    } catch (error: any) {
      console.error("Error adding episode: ", error);
      toast({ variant: 'destructive', title: 'An Error Occurred', description: error.message || 'Could not add the episode.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-muted/50 my-4 shadow-inner">
      <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg"><CornerDownRight className="w-5 h-5"/> Add Episode to {season.name}</CardTitle>
      </CardHeader>
      <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid sm:grid-cols-3 gap-4">
                <FormField name="id" control={form.control} render={({ field }) => <FormItem><FormLabel>Ep. Number</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>} />
                <FormField name="title" control={form.control} render={({ field }) => <FormItem><FormLabel>Ep. Title</FormLabel><FormControl><Input {...field} placeholder="The Adventure Begins" /></FormControl><FormMessage /></FormItem>} />
                <FormField name="duration" control={form.control} render={({ field }) => <FormItem><FormLabel>Duration</FormLabel><FormControl><Input {...field} placeholder="24m" /></FormControl><FormMessage /></FormItem>} />
              </div>
              <div className="space-y-2">
                <FormLabel>Servers</FormLabel>
                {serverFields.map((field, index) => (
                  <div key={field.id} className="flex gap-2 items-end">
                    <FormField name={`servers.${index}.name`} control={form.control} render={({ field }) => <FormItem className="flex-grow"><FormControl><Input {...field} placeholder="Server Name" /></FormControl><FormMessage /></FormItem>} />
                    <FormField name={`servers.${index}.url`} control={form.control} render={({ field }) => <FormItem className="flex-grow"><FormControl><Input {...field} placeholder="https://..." /></FormControl><FormMessage /></FormItem>} />
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeServer(index)} disabled={serverFields.length <= 1}><Trash /></Button>
                  </div>
                ))}
                 <Button type="button" size="sm" variant="ghost" onClick={() => appendServer({ name: '', url: '' })}><PlusCircle /> Add Server</Button>
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : <PlusCircle />} Add Episode
              </Button>
            </form>
          </Form>
      </CardContent>
    </Card>
  )
}


function ManageEpisodesContent() {
  const params = useParams();
  const router = useRouter();
  const animeId = params.animeId as string;

  const [anime, setAnime] = useState<Anime | null>(null);
  const [newSeasonName, setNewSeasonName] = useState('');
  const [isAddingSeason, setIsAddingSeason] = useState(false);
  const [isSeasonDialogOpen, setIsSeasonDialogOpen] = useState(false);
  const allEpisodesCount = anime?.seasons.reduce((acc, s) => acc + s.episodes.length, 0) || 0;


  const fetchAnime = async () => {
    if (!animeId) return;
    try {
      const data = await getAnimeBySlug(animeId);
      if (data) {
        setAnime(data);
      } else {
        toast({ variant: "destructive", title: "Error", description: "Anime not found." });
        router.push('/admin');
      }
    } catch (error) {
       toast({ variant: "destructive", title: "Error", description: "Could not fetch anime data." });
    }
  };

  useEffect(() => {
    if (animeId) {
      fetchAnime();
    }
  }, [animeId]);

  const handleAddSeason = async () => {
    if (!anime || !newSeasonName.trim()) return;
    setIsAddingSeason(true);
    try {
        await addSeasonToAnime(anime.slug, newSeasonName.trim());
        toast({ title: 'Success', description: `Season "${newSeasonName.trim()}" added.` });
        setNewSeasonName('');
        setIsSeasonDialogOpen(false);
        await fetchAnime();
    } catch (error: any) {
        console.error("Error adding season: ", error);
        toast({ variant: 'destructive', title: 'Error', description: error.message || 'Could not add season.' });
    } finally {
        setIsAddingSeason(false);
    }
  }

  const handleDeleteEpisode = async (seasonId: string, episodeToRemove: Episode) => {
    if (!anime) return;

    try {
      await removeEpisodeFromSeason(anime.slug, seasonId, episodeToRemove);
      toast({ title: 'Episode Removed', description: `Episode ${episodeToRemove.id} has been deleted.` });
      await fetchAnime();
    } catch (error: any) {
      console.error("Error removing episode:", error);
      toast({ variant: 'destructive', title: 'An Error Occurred', description: error.message || 'Could not remove the episode.' });
    }
  };
  
  if (!anime) {
    return (
        <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-8 w-1/4 mb-4" />
            <Skeleton className="h-10 w-1/2 mb-8" />
            <Skeleton className="h-96 w-full" />
        </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/admin"><ChevronLeft /> Back to Dashboard</Link>
        </Button>
      </div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3"><Film /> Manage Episodes</h1>
          <p className="text-xl text-muted-foreground mt-1">{anime.title}</p>
        </div>
        <div className="flex gap-2">
            <Dialog open={isSeasonDialogOpen} onOpenChange={setIsSeasonDialogOpen}>
                <DialogTrigger asChild>
                   <Button><Clapperboard /> Add New Season</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Add a New Season</DialogTitle>
                    <DialogDescription>
                        Enter a name for the new season for &quot;{anime.title}&quot;.
                    </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                       <Input 
                         id="season-name"
                         value={newSeasonName}
                         onChange={(e) => setNewSeasonName(e.target.value)}
                         placeholder="e.g., Season 2, The Final Season"
                       />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsSeasonDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddSeason} disabled={isAddingSeason || !newSeasonName.trim()}>
                          {isAddingSeason && <Loader2 className="animate-spin" />}
                          Add Season
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
      </div>

      <Separator className="my-8" />
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><ListVideo /> Episode List</CardTitle>
            <CardDescription>
                Managing {allEpisodesCount || 0} episodes across {anime.seasons?.length || 0} seasons for &quot;{anime.title}&quot;.
            </CardDescription>
        </CardHeader>
        <CardContent>
            {anime.seasons && anime.seasons.length > 0 ? (
                <Accordion type="multiple" className="w-full">
                    {anime.seasons.map(season => (
                        <AccordionItem value={season.id} key={season.id}>
                            <AccordionTrigger className="text-lg hover:no-underline">
                                <div className="flex items-center gap-4">
                                    <span>{season.name}</span>
                                    <Badge variant="secondary">{season.episodes.length} Episodes</Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="px-2">
                               {season.episodes.length > 0 ? (
                                    <div className="space-y-2 mt-2">
                                        {season.episodes.sort((a,b) => a.id - b.id).map(ep => (
                                            <div key={ep.id} className="flex justify-between items-center p-3 border rounded-lg bg-background/50 shadow-sm">
                                                <div>
                                                    <p className="font-bold">Episode {ep.id}: {ep.title}</p>
                                                    <div className="text-xs text-muted-foreground flex items-center gap-4">
                                                        <span>{ep.servers.length} server(s)</span>
                                                        {ep.duration && 
                                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {ep.duration}</span>
                                                        }
                                                    </div>
                                                </div>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon"><Trash className="text-destructive" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete Episode {ep.id}: &quot;{ep.title}&quot;.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteEpisode(season.id, ep)}>Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        ))}
                                    </div>
                               ) : (
                                   <p className="text-sm text-center text-muted-foreground py-4">No episodes in this season yet.</p>
                               )}

                                <AddEpisodeForm season={season} animeSlug={anime.slug} onEpisodeAdded={fetchAnime} />

                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-16 border-2 border-dashed rounded-lg">
                    <p className="font-medium">No seasons added yet.</p>
                    <p className="text-sm">Use the &quot;Add New Season&quot; button to get started.</p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ManageEpisodesPage() {
    return (
        <AdminAuthGate>
            <ManageEpisodesContent />
        </AdminAuthGate>
    );
}

    