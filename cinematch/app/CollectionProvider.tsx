"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Movie } from "./MovieCard";
import { inception, jackReacher, darkKnight } from "./sampleMovies";


export type CollectionEntry = {
  movie: Movie;
  watchedAt: string | null;
  likedAt: string | null;
  watchlistedAt: string | null;
};

// Sample membership dates let the Profile rows be filtered and sorted independently.

const sampleCollection: CollectionEntry[] = [
  {
    movie: inception,
    watchedAt: "2026-11-29",
    likedAt: "2026-11-29",
    watchlistedAt: "2026-11-29",
  },
  {
    movie: jackReacher,
    watchedAt: null,
    likedAt: null,
    watchlistedAt: "2026-10-03",
  },
  {
    movie: darkKnight,
    watchedAt: "2026-11-29",
    likedAt: null,
    watchlistedAt: null,
  },
];


type CollectionAction = "like" | "watched" | "watchlist";

type CollectionsValue = {
  entries: CollectionEntry[];
  toggleMovie: (movie: Movie, action: CollectionAction) => void;
};

const CollectionsContext = createContext<CollectionsValue | null>(null);

/** Holds in-memory collection entries keyed by TMDB ID for components beneath this provider. */
export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(sampleCollection);

  function toggleMovie(movie: Movie, action: CollectionAction) {
    const now = new Date().toISOString();

    setEntries(previous => {
      const existing = previous.find(entry => entry.movie.id === movie.id);

      // A Discover or search result may be new to this visitor's collection.
      const entry: CollectionEntry = existing ?? {
        movie,
        watchedAt: null,
        likedAt: null,
        watchlistedAt: null,
      };

      const updated = { ...entry };

      switch (action) {
        case "watchlist":
          updated.watchlistedAt = entry.watchlistedAt ? null : now;
          break;

        case "like":
          updated.likedAt = entry.likedAt ? null : now;
          // Preserve the original watched date when liking an older movie.
          updated.watchedAt = entry.watchedAt ?? now;
          break;

        case "watched":
          updated.watchedAt = entry.watchedAt ? null : now;
          // A movie must be watched to stay liked. Its Watchlist date is independent.
          if (updated.watchedAt === null) {
            updated.likedAt = null;
          }
          break;
      }

      if (!existing) return [...previous, updated];

      return previous.map(item =>
        item.movie.id === movie.id ? updated : item
      );
    });
  }

  return (
    <CollectionsContext.Provider value={{ entries, toggleMovie }}>
      {children}
    </CollectionsContext.Provider>
  );
}

export function useCollections() {
  const collection = useContext(CollectionsContext);

  if (!collection) {
    throw new Error("useCollections must be used inside CollectionsProvider");
  }

  return collection;
}