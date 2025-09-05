

export interface Server {
  name: string;
  url: string;
}

export interface Episode {
  id: number;
  title: string;
  duration?: string; // e.g., "24m"
  servers: Server[];
}

export interface Season {
  id: string; // e.g., 'season-1'
  name: string; // e.g., "Season 1"
  episodes: Episode[];
}


export interface Anime {
  id: string;
  slug: string;
  title:string;
  description: string;
  poster: string;
  banner: string;
  genres: string[];
  year: number;
  seasons: Season[];
  "data-ai-hint"?: string;
  placements: string[];
  createdAt?: number;
}

export interface ViewingHistory {
    [animeId: string]: {
        lastWatchedEpisode: number;
        lastWatchedTimestamp: number;
    }
}

export interface Comment {
    id: string;
    parentId: string; // e.g., 'anime-frieren' or 'episode-frieren-1'
    authorId: string;
    authorName: string;
    authorImage: string;
    content: string;
    createdAt: number;
}
