
import { getAnimeBySlug, getFreshAnimeList } from '@/lib/data-service';
import type { Anime, Episode } from '@/lib/types';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import AnimePageClient from '@/components/anime-page-client';

// This function can still generate metadata on the server
export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const anime = await getAnimeBySlug(params.id);

  if (!anime) {
    return {
      title: 'Anime Not Found',
    };
  }

  return {
    title: anime.title,
    description: anime.description,
    openGraph: {
      title: anime.title,
      description: anime.description,
      images: [
        {
          url: anime.banner,
          width: 1280,
          height: 720,
          alt: `Banner for ${anime.title}`,
        },
        {
          url: anime.poster,
          width: 400,
          height: 600,
          alt: `Poster for ${anime.title}`,
        }
      ],
    },
  };
}

// We pass the slug to the client component, which will then find the anime from the global context
export default function AnimePage({ params }: { params: { id: string } }) {
  const slug = params.id;
  
  if (!slug) {
      notFound();
  }

  return <AnimePageClient slug={slug} />;
}
