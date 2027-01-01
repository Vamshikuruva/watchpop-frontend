import { MediaItem } from "@/types/media";

export type HomeStats = {
  movies: number;
  music: number;
  planned: number;
};

type HomeCacheEntry = {
  userId: string;
  stats: HomeStats;
  continueItems: MediaItem[];
  updatedAt: number;
};

const STORAGE_KEY = "watchpop_home_cache_v1";

let cache: HomeCacheEntry | null = null;

function readStorage(): HomeCacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HomeCacheEntry;
    if (!parsed?.userId || !parsed?.stats || !Array.isArray(parsed?.continueItems)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getHomeCache(userId: string): HomeCacheEntry | null {
  if (cache && cache.userId === userId) return cache;

  const stored = readStorage();
  if (stored && stored.userId === userId) {
    cache = stored;
    return stored;
  }

  return null;
}

export function setHomeCache(
  userId: string,
  stats: HomeStats,
  continueItems: MediaItem[],
) {
  cache = {
    userId,
    stats,
    continueItems,
    updatedAt: Date.now(),
  };

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }
}

export function clearHomeCache() {
  cache = null;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
