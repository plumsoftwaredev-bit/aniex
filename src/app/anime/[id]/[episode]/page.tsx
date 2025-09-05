
import { getAnimeBySlug } from '@/lib/data-service';
import type { Anime, Episode } from '@/lib/types';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EpisodePageClient from '@/components/episode-page-client';
import { Skeleton } from '@/components/ui/skeleton';

export async function generateMetadata({ params }: { params: { id: string, episode: string } }): Promise<Metadata> {
    const anime = await getAnimeBySlug(params.id);
    const episodeNumber = parseInt(params.episode, 10);
    const allEpisodes = anime?.seasons.flatMap(s => s.episodes) || [];
    const episode = allEpisodes.find(e => e.id === episodeNumber);

    if (!anime || !episode) {
      return {
        title: 'Episode Not Found',
      };
    }

    return {
      title: `Episode ${episode.id}: ${episode.title} | ${anime.title}`,
      description: `Watch episode ${episode.id} of ${anime.title}. ${anime.description}`,
      openGraph: {
        title: `Episode ${episode.id}: ${episode.title} | ${anime.title}`,
        description: anime.description,
        images: [
          {
            url: anime.banner,
          }
        ]
      }
    };
}


export default async function EpisodePage({ params }: { params: { id: string, episode: string }}) {
  const animeSlug = params.id as string;
  const episodeNumber = parseInt(params.episode as string, 10);

  if (!animeSlug || isNaN(episodeNumber)) {
    notFound();
  }

  const anime = await getAnimeBySlug(animeSlug);
  
  if (!anime) {
    notFound();
  }
  
  const allEpisodes = anime.seasons.flatMap(s => s.episodes);
  const episode = allEpisodes.find((e) => e.id === episodeNumber);

  if (!episode) {
    notFound();
  }
  
  return <EpisodePageClient anime={anime} episode={episode} allEpisodes={allEpisodes} />;
}
