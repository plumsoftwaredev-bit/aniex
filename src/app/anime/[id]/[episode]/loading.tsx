
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, MessageSquare } from 'lucide-react';


export default function EpisodePageLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="w-full bg-black">
         <div className="aspect-video w-full max-w-5xl mx-auto">
            <Skeleton className="w-full h-full bg-card" />
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 flex-grow">
          <div className="mb-4">
            <Skeleton className="h-8 w-48" />
          </div>

          <div>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-5 w-1/4 mt-2" />
          </div>

          <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Servers</h3>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
          </div>

          <div className="my-8 flex justify-center">
              <div className="w-[728px] h-[90px] bg-card border rounded-lg flex items-center justify-center">
                  <span className="text-muted-foreground">Ad Slot (728x90)</span>
              </div>
          </div>

           <div className="mt-8 flex justify-between">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
          </div>

          <div className="my-8 border-t border-border"></div>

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
      </div>
    </div>
  );
}
