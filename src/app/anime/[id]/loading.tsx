
import { Skeleton } from '@/components/ui/skeleton';
import { MessageSquare } from 'lucide-react';

export default function AnimePageLoading() {
  return (
    <div className="relative">
      <div className="absolute inset-0 w-full h-[50vh] overflow-hidden">
        <Skeleton className="w-full h-full opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background to-background" />
      </div>
      <div className="container relative mx-auto px-4 py-8">
        <div className="grid md:grid-cols-12 gap-8">
          <div className="md:col-span-4 lg:col-span-3">
            <div className="sticky top-20">
              <Skeleton className="rounded-lg shadow-lg w-full aspect-[2/3]" />
            </div>
          </div>
          <div className="md:col-span-8 lg:col-span-9 space-y-8">
            <div>
              <Skeleton className="h-10 w-3/4 mb-4" />
              <div className="flex flex-wrap gap-2 my-4">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </div>

            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <div className="h-[60vh] rounded-md border p-4 space-y-2">
                 {Array.from({ length: 10 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            </div>

            <div className="space-y-4">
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
            
          </div>
        </div>
      </div>
    </div>
  );
}
