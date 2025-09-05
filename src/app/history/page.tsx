
import type { Metadata } from 'next';
import HistoryPageClient from './history-page-client';

export const metadata: Metadata = {
    title: 'Viewing History',
    description: 'Track all the anime you have watched on Aniex.',
};

export default function HistoryPage() {
    // This page will now be fully client-rendered using the context
    return <HistoryPageClient />;
}
