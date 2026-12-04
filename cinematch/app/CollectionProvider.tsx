"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Movie } from "./MovieCard";


export type CollectionEntry = {
  movie: Movie;
  watchedAt: string | null;
  likedAt: string | null;
  watchlistedAt: string | null;
};

// Sample membership dates let the Profile rows be filtered and sorted independently.

const sampleCollection: CollectionEntry[] = [
  {
    movie: {
      id: 27205,
      title: "Inception",
      release_date: "2010-07-15",
      overview:
        "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'inception', the implantation of another person's idea into a target's subconscious.",
      poster_path: null,
    },
    watchedAt: "2026-11-29",
    likedAt: "2026-11-29",
    watchlistedAt: "2026-11-29",
  },
  {
    movie: {
      id: 343611,
      title: "Jack Reacher: Never Go Back",
      release_date: "2016-10-19",
      overview:
        "Jack Reacher, a former military police officer, is called upon to investigate a murder that occurred in a small town.",
      poster_path: "/cOg3UT2NYWHZxp41vpxAnVCOC4M.jpg",
    },
    watchedAt: null,
    likedAt: null,
    watchlistedAt: "2026-10-03",
  },
  {
    movie: {
      id: 12345,
      title: "The Dark Knight",
      release_date: "2008-07-18",
      overview:
        "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      poster_path: "/qJ2tW6WMUDvZuZwK7WcI3a654V9.jpg",
    },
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