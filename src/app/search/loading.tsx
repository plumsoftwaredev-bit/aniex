import { Skeleton } from '@/components/ui/skeleton';
import { Search, SlidersHorizontal, Wand2 } from 'lucide-react';

export default function DiscoverPageLoading() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div>
        <Skeleton className="h-10 w-1/3 mb-2" />
        <Skeleton className="h-5 w-2/3 mb-8" />

        <div className="flex gap-2 mb-8">
           <div className="relative flex-grow">
             <Skeleton className="pl-10 h-12 w-full" />
              <div className="absolute left-0 top-0 bottom-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-5 w-5 text-muted-foreground" />
              </div>
           </div>
           <Skeleton className="h-12 w-32" />
        </div>
      </div>
      
      <div className="grid lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 lg:block hidden">
          <div className="sticky top-20 p-4 rounded-lg border">
            <Skeleton className="h-8 w-1/2 mb-6" />
            <div className="space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <div className="flex flex-wrap gap-2">
                    {Array.from({length: 8}).map((_, i) => <Skeleton key={i} className="h-8 w-20 rounded-full" />)}
                </div>
            </div>
          </div>
        </aside>

        <main className="lg:col-span-9">
           <div className="flex justify-between items-center mb-6">
              <Skeleton className="h-8 w-48" />
              <div className="lg:hidden">
                <Skeleton className="h-10 w-28" />
              </div>
            </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[2/3] rounded-lg" />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
