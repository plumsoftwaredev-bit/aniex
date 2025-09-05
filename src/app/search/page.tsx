
import DiscoverPageClient from './discover-page-client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Discover Anime',
    description: 'Search and filter through our vast collection of anime. Find your next favorite series by genre or title.',
};

export default function DiscoverPage() {
  // This page will now be fully client-rendered using the context
  return (
      <DiscoverPageClient />
  );
}
