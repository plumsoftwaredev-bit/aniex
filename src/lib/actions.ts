
'use server';

import { db } from './firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, limit, addDoc, serverTimestamp, orderBy, deleteDoc } from 'firebase/firestore';
import type { Anime, Episode, Comment, Season } from './types';
import { auth, clerkClient } from '@clerk/nextjs/server';
import { getAnimeBySlug, invalidateCache } from './data-service';

// Security function to check for admin privileges on the server
export const isAdmin = async () => {
    const { userId } = auth();
    if (!userId) return false;

    try {
        const user = await clerkClient.users.getUser(userId);
        if (!user) return false;
        
        // This is a more robust admin check based on primary email address.
        const adminEmail = "plumsoftwaredev@gmail.com";
        const primaryEmail = user.emailAddresses.find(email => email.id === user.primaryEmailAddressId);
        
        return primaryEmail?.emailAddress === adminEmail;
    } catch (error) {
        console.error("Error checking admin status:", error);
        return false;
    }
}

export const createAnime = async (data: Omit<Anime, 'id' | 'createdAt' | 'seasons'>) => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    try {
        const docRef = doc(db, 'anime', data.slug);
        const animeDataWithSeasons = {
            ...data,
            seasons: [], // Ensure seasons array is initialized
            createdAt: serverTimestamp(),
        };
        await setDoc(docRef, animeDataWithSeasons);
        await invalidateCache();
        return { ...animeDataWithSeasons, id: data.slug, createdAt: Date.now() };
    } catch (error) {
        console.error("Error creating anime in Firestore: ", error);
        throw error;
    }
}


export const updateAnimeDetails = async (id: string, data: Partial<Omit<Anime, 'id' | 'slug' | 'createdAt'>>): Promise<void> => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    if (!id) { 
        throw new Error("Cannot update anime without an ID.");
    }
    try {
        const docRef = doc(db, 'anime', id);
        await updateDoc(docRef, data);
        await invalidateCache();
    } catch (error) {
        console.error("Error updating anime details in Firestore: ", error);
        throw error;
    }
};

export const addSeasonToAnime = async (animeSlug: string, seasonName: string): Promise<void> => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    if (!animeSlug) throw new Error("Anime slug is required.");
    const anime = await getAnimeBySlug(animeSlug);
    if (!anime) throw new Error("Anime not found.");
    
    try {
        const newSeason: Season = {
            id: `season-${Date.now()}`, // Use timestamp for more unique ID
            name: seasonName,
            episodes: [],
        };
        const updatedSeasons = [...(anime.seasons || []), newSeason];
        await updateDoc(doc(db, 'anime', anime.id), { seasons: updatedSeasons });
        await invalidateCache();
    } catch (error) {
        console.error("Error adding season:", error);
        throw error;
    }
}

export const addEpisodeToSeason = async (animeSlug: string, seasonId: string, episode: Episode): Promise<void> => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    if (!animeSlug || !seasonId) throw new Error("Anime slug and season ID are required.");
    const anime = await getAnimeBySlug(animeSlug);
    if (!anime) throw new Error("Anime not found");
    
    try {
        const updatedSeasons = anime.seasons.map(season => {
            if (season.id === seasonId) {
                if (season.episodes.some(ep => ep.id === episode.id)) {
                    throw new Error(`Episode with ID ${episode.id} already exists in ${season.name}.`);
                }
                return {
                    ...season,
                    episodes: [...season.episodes, episode]
                };
            }
            return season;
        });

        await updateDoc(doc(db, 'anime', anime.id), { seasons: updatedSeasons });
        await invalidateCache();
    } catch (error) {
        console.error("Error adding episode to season:", error);
        throw error;
    }
}

export const removeEpisodeFromSeason = async (animeSlug: string, seasonId: string, episodeToRemove: Episode): Promise<void> => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    if (!animeSlug || !seasonId) throw new Error("Anime slug and season ID are required.");
    const anime = await getAnimeBySlug(animeSlug);
    if (!anime) throw new Error("Anime not found");

    try {
        const updatedSeasons = anime.seasons.map(season => {
            if (season.id === seasonId) {
                return {
                    ...season,
                    episodes: season.episodes.filter(ep => ep.id !== episodeToRemove.id)
                };
            }
            return season;
        });

        await updateDoc(doc(db, 'anime', anime.id), { seasons: updatedSeasons });
        await invalidateCache();
    } catch (error) {
        console.error("Error removing episode from season:", error);
        throw error;
    }
}


// Comments Service
export const addComment = async (commentData: Omit<Comment, 'id' | 'createdAt'>) => {
    try {
        const { userId } = auth();
        if (!userId || userId !== commentData.authorId) {
            throw new Error("Unauthorized: User ID mismatch.");
        }

        const commentsCollection = collection(db, 'comments');
        await addDoc(commentsCollection, {
            ...commentData,
            createdAt: serverTimestamp(),
        });
        await invalidateCache();
    } catch (error) {
        console.error("Error adding comment: ", error);
        throw error;
    }
};


export const deleteComment = async (commentId: string): Promise<void> => {
    const { userId } = auth();
    if (!userId) throw new Error("Unauthorized: Must be logged in.");
    
    try {
        const commentRef = doc(db, 'comments', commentId);
        const commentSnap = await getDoc(commentRef);
        
        if (!commentSnap.exists()) {
            throw new Error("Comment not found.");
        }

        const commentData = commentSnap.data();
        
        const userIsAdmin = await isAdmin();
        const userIsAuthor = userId === commentData.authorId;

        if (!userIsAdmin && !userIsAuthor) {
             throw new Error("Unauthorized: You do not have permission to delete this comment.");
        }

        await deleteDoc(commentRef);
        await invalidateCache();
    } catch (error) {
        console.error("Error deleting comment: ", error);
        throw error;
    }
}

// API Key Management
export const saveApiKey = async (service: 'gemini', key: string) => {
    if (!await isAdmin()) throw new Error("Unauthorized: Admin access required.");
    try {
        const docRef = doc(db, 'config', 'apiKeys');
        await setDoc(docRef, { [service]: key }, { merge: true });
        console.log(`${service} API Key stored successfully.`);
    } catch (error) {
        console.error(`Error saving ${service} API Key:`, error);
        throw new Error(`Failed to save ${service} key.`);
    }
}

export const getApiKey = async (service: 'gemini'): Promise<string | null> => {
    // This is a server-side action, but we are careful not to expose the key to the client directly.
    // The isAdmin check here is an additional layer, though the rules should be the primary defense.
    if (!await isAdmin()) return null;
    try {
        const docRef = doc(db, 'config', 'apiKeys');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data()[service]) {
            return docSnap.data()[service];
        }
        return null;
    } catch (error) {
        console.error(`Error retrieving ${service} API key:`, error);
        return null;
    }
}

    