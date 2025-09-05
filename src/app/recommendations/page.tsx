
import type { Metadata } from 'next';
import RecommendationsPageClient from './recommendations-page-client';

export const metadata: Metadata = {
    title: 'Anime Recommendations For You',
    description: 'A special selection of anime we think you\'ll love, based on our recommendations, popular series, and some random picks for you to discover.',
};

export default function RecommendationsPage() {
    // This page will now be fully client-rendered using the context
    return <RecommendationsPageClient />;
}
