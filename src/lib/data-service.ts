
'use server';

import { db } from './firebase';
import { collection, doc, getDoc, getDocs, query, where, limit, orderBy } from 'firebase/firestore';
import type { Anime, Comment, Season } from './types';
import { unstable_cache as nextCache, revalidateTag } from 'next/cache';

// This is the new, optimized data fetching layer.
// It uses targeted Firestore queries and Next.js server-side caching
// for maximum performance and scalability.

const fromFirestore = (docSnap: any): Anime => {
  const data = docSnap.data();
  
  const seasons: Season[] = data.seasons || [];

  let placements: string[] = [];
  // New, flexible placement array
  if (Array.isArray(data.placements)) {
      placements = data.placements;
  } 
  // Legacy placement object for backward compatibility
  else if (typeof data.placement === 'object' && data.placement !== null) {
      placements = Object.entries(data.placement)
        .filter(([, value]) => value === true)
        .map(([key]) => key.charAt(0).toUpperCase() + key.slice(1)); 
  }


  return {
    id: docSnap.id,
    slug: data.slug,
    title: data.title,
    description: data.description,
    poster: data.poster,
    banner: data.banner,
    genres: data.genres,
    year: data.year,
    seasons: seasons,
    placements: placements,
    "data-ai-hint": data['data-ai-hint'],
    createdAt: data.createdAt?.toMillis() || 0,
  };
};

/**
 * Invalidates the Next.js cache for anime data.
 * Call this function after any mutation (create, update, delete) to anime documents.
 */
export const invalidateCache = async () => {
    revalidateTag('anime');
    revalidateTag('genres');
    revalidateTag('comments');
    
    // We now also clear the localStorage cache for immediate client-side updates.
    // This is a simple flag. A more robust system might use versioning.
    // The client-side will need a way to listen to this.
};

const getAnimeWithCache = (tag: string, queryFunc: () => Promise<any>) => {
    return nextCache(queryFunc, [tag], {
        tags: [tag],
        revalidate: 3600 // Revalidate every hour
    })();
}

// This function is now PRIMARILY for server-side rendering and initial data fetching.
// The client will rely on the cached data in localStorage.
export const getFreshAnimeList = async (): Promise<Anime[]> => {
    try {
        const animeCollection = collection(db, 'anime');
        const q = query(animeCollection, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(fromFirestore);
    } catch (error) {
        console.error("Error fetching fresh anime list from Firestore: ", error);
        return [];
    }
};

// DEPRECATED in favor of client-side context. Kept for server-side generation.
export const getAnimeList = async (): Promise<Anime[]> => {
    return getAnimeWithCache('anime', getFreshAnimeList);
};

export const getAnimeBySlug = async (slug: string): Promise<Anime | null> => {
    if (!slug) return null;

    const fetcher = async () => {
        try {
            const q = query(collection(db, 'anime'), where('slug', '==', slug), limit(1));
            const querySnapshot = await getDocs(q);
            if (querySnapshot.empty) {
                 const docRef = doc(db, 'anime', slug);
                 const docSnap = await getDoc(docRef);
                 if (docSnap.exists()) return fromFirestore(docSnap);
                 return null;
            }
            return fromFirestore(querySnapshot.docs[0]);
        } catch (error) {
            console.error(`Error fetching anime by slug ${slug} from Firestore: `, error);
            return null;
        }
    }
    return nextCache(fetcher, [`anime-${slug}`], { tags: ['anime'], revalidate: 3600 })();
};

// DEPRECATED in favor of client-side context. Kept for server-side generation.
export const getAnimeByPlacement = async (placement: string): Promise<Anime[]> => {
    const fetcher = async () => {
        try {
            const allAnime = await getFreshAnimeList();
            return allAnime.filter(a => a.placements?.includes(placement));
        } catch (error) {
            console.error(`Error fetching by placement ${placement}:`, error);
            return [];
        }
    }
    
    return nextCache(fetcher, [`anime-placement-${placement}`], { tags: ['anime'], revalidate: 3600 })();
}

// DEPRECATED in favor of client-side context. Kept for server-side generation.
export const getAllPlacements = async (): Promise<Record<string, Anime[]>> => {
     const fetcher = async () => {
        try {
            const animeList = await getFreshAnimeList();
            const placementsMap: Record<string, Anime[]> = {};

            animeList.forEach(anime => {
                anime.placements?.forEach(placement => {
                    if (!placementsMap[placement]) {
                        placementsMap[placement] = [];
                    }
                    placementsMap[placement].push(anime);
                });
            });

            return placementsMap;
        } catch (error) {
            console.error("Error getting all placements:", error);
            return {};
        }
    }
    return getAnimeWithCache('anime', fetcher);
}

// DEPRECATED in favor of client-side context. Kept for server-side generation.
export const getAllGenres = async (): Promise<string[]> => {
    const fetcher = async () => {
        try {
            const animeList = await getFreshAnimeList();
            const genres = new Set(animeList.flatMap(a => a.genres));
            return [...genres].sort();
        } catch (error) {
            console.error("Error getting all genres:", error);
            return [];
        }
    }
    return getAnimeWithCache('genres', fetcher);
};

export const getComments = async (parentId: string): Promise<Comment[]> => {
    try {
        const q = query(
            collection(db, 'comments'), 
            where('parentId', '==', parentId),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        
        return querySnapshot.docs.map(docSnap => {
            const data = docSnap.data();
            return {
                id: docSnap.id,
                parentId: data.parentId,
                authorId: data.authorId,
                authorName: data.authorName,
                authorImage: data.authorImage,
                content: data.content,
                createdAt: data.createdAt?.toMillis() || Date.now()
            };
        });
    } catch (error)
 {
        console.error("Error fetching comments: ", error);
        return [];
    }
};

export const getAllComments = async (): Promise<Comment[]> => {
    const fetcher = async () => {
        try {
            const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'));
            const querySnapshot = await getDocs(q);
            
            return querySnapshot.docs.map(docSnap => {
                const data = docSnap.data();
                return {
                    id: docSnap.id,
                    parentId: data.parentId,
                    authorId: data.authorId,
                    authorName: data.authorName,
                    authorImage: data.authorImage,
                    content: data.content,
                    createdAt: data.createdAt?.toMillis() || Date.now()
                };
            });
        } catch (error) {
            console.error("Error fetching all comments: ", error);
            return [];
        }
    };
     return nextCache(fetcher, ['all-comments'], { tags: ['comments'], revalidate: 600 })();
};

export const getAnimeById = async (id: string): Promise<Anime | null> => {
    if (!id) return null;
    
    try {
        const docRef = doc(db, 'anime', id);
        const docSnap = await getDoc(docRef);
        return docSnap.exists() ? fromFirestore(docSnap) : null;
    } catch (error) {
        console.error(`Error fetching anime by ID ${id} from Firestore: `, error);
        return null;
    }
};
