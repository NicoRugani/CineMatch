"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Welcome, { minimumLikes, type WelcomeStep } from "./Welcome";
import type { Movie } from "./MovieCard";



export type CollectionEntry = {
  movie: Movie;
  watchedAt: string | null;
  likedAt: string | null;
  watchlistedAt: string | null;
};



type CollectionAction = "like" | "watched" | "watchlist";

const actions = {
  like: { route: "/api/favorites", field: "likedAt" },
  watched: { route: "/api/watched", field: "watchedAt" },
  watchlist: { route: "/api/watchlist", field: "watchlistedAt" },
} as const;

type CollectionsValue = {
  setupScreen: ReactNode;
  entries: CollectionEntry[];
  canChangeMovie: (id: number) => boolean;
  toggleMovie: (movie: Movie, action: CollectionAction) => Promise<void>;
};

const welcomeKey = "cinematch.welcomePending";

const CollectionsContext = createContext<CollectionsValue | null>(null);

/** Loads the browser's collection and shares confirmed saves across every card. */
export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CollectionEntry[]>([]);
  const router = useRouter();
  const [welcomeStep, setWelcomeStep] = useState<WelcomeStep>("intro");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [pendingIds, setPendingIds] = useState<Set<number>>(new Set());

  const sessionRequest = useRef<Promise<Response> | null>(null);
  const saving = useRef(new Set<number>());

  useEffect(() => {
    let active = true;

    async function loadCollection() {
      try {
        // Finish establishing the cookie before asking whose movies to load.
        sessionRequest.current ??= fetch("/api/session", { method: "POST" });
        const session = await sessionRequest.current;
        if (!session.ok) throw new Error("Session startup failed");
        if (!active) return;
        const { cookieReceived } = await session.clone().json();

        // A new browser profile should get its own daily pick, including after Start over.
        if (active && !cookieReceived) {
          localStorage.removeItem("cinematch.dailyPersonalized");
          localStorage.setItem(welcomeKey, "intro");
        }

        const response = await fetch("/api/collection", { cache: "no-store" });
        if (!response.ok) throw new Error("Collection load failed");

        const saved: CollectionEntry[] = await response.json();
        if (active) {
          const previous = localStorage.getItem(welcomeKey);
          // Older profiles have no completion marker. Keep their existing Likes.
          const qualified = saved.filter(entry => entry.likedAt !== null).length >= minimumLikes;
          let step: WelcomeStep = "intro";
          if (previous === "complete" || (!previous && qualified)) step = "complete";
          if (previous === "picking" || previous === "yes") step = "picking";
          localStorage.setItem(welcomeKey, step);
          setWelcomeStep(step);
          setEntries(saved);
          setReady(true);
        }
      } catch {
        if (active) setError("Couldn’t load your collection. Refresh to try again.");
      }
    }

    void loadCollection();
    return () => { active = false; };
  }, []);

  // Update just this movie so overlapping saves for other movies are preserved.
    function putEntry(id: number, entry: CollectionEntry | null) {
    setEntries(current => {
        if (!entry) return current.filter(item => item.movie.id !== id);

        if (current.some(item => item.movie.id === id)) {
        return current.map(item => item.movie.id === id ? entry : item);
        }

        return [...current, entry];
    });
    }

  async function toggleMovie(movie: Movie, action: CollectionAction) {
    if (!ready || saving.current.has(movie.id)) return;

    // Every copy of this movie shares the same in-flight save.
    saving.current.add(movie.id);
    setPendingIds(new Set(saving.current));
    setError("");

    const { route, field } = actions[action];
    const existing = entries.find(entry => entry.movie.id === movie.id);
    const removing = Boolean(existing?.[field]);
    // Predict the new state while MariaDB saves the change.
    const now = new Date().toISOString();
    const next: CollectionEntry = {
    movie,
    watchedAt: null,
    likedAt: null,
    watchlistedAt: null,
    ...existing,
    };

    next[field] = removing ? null : now;

    // Liking implies Watched. Unwatching clears Like. Watchlist is independent.
    if (action === "like" && !removing) next.watchedAt ??= now;
    if (action === "watched" && removing) next.likedAt = null;

    const stillSaved = next.watchedAt || next.likedAt || next.watchlistedAt;
    putEntry(movie.id, stillSaved ? next : null);

    try {
      const response = await fetch(route, {
        method: removing ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(removing
          ? { tmdbId: movie.id }
          : {
              tmdbId: movie.id,
              title: movie.title,
              poster_path: movie.poster_path,
              release_date: movie.release_date,
              overview: movie.overview,
            }),
      });

      if (!response.ok) throw new Error("Collection save failed");
      const { entry }: { entry: CollectionEntry | null } = await response.json();

      // The server returns all three dates, including changes caused by Like or Unwatch.
        // Replace the temporary dates with the database's confirmed entry.
    putEntry(movie.id, entry);
    } catch {
        putEntry(movie.id, existing ?? null);
        setError(`Couldn’t update “${movie.title}”. Please try again.`);
    } finally {
      saving.current.delete(movie.id);
      setPendingIds(new Set(saving.current));
    }
  }

  const likedCount = entries.filter(entry => entry.likedAt !== null).length;

  function changeWelcomeStep(step: "picking" | "complete") {
    if (step === "complete") {
      if (saving.current.size || likedCount < minimumLikes) return;
      router.replace("/");
    }
    localStorage.setItem(welcomeKey, step);
    setWelcomeStep(step);
  }

  function canChangeMovie(id: number) {
    return ready && !pendingIds.has(id);
  }

  let setupScreen: ReactNode = null;
  if (!ready) {
    setupScreen = error
      ? <p role="alert">{error}</p>
      : <main className="p-8" aria-busy="true">Loading your profile…</main>;
  } else if (welcomeStep !== "complete") {
    setupScreen = (
      <Welcome step={welcomeStep} likedCount={likedCount} saving={pendingIds.size > 0}
        onStart={() => changeWelcomeStep("picking")} onFinish={() => changeWelcomeStep("complete")} />
    );
  }

  return (
    <CollectionsContext.Provider value={{ entries, canChangeMovie, toggleMovie, setupScreen }}>
      {ready && error && <p role="alert">{error}</p>}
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

/** Keep the route mounted while its page shows loading or onboarding. */
export function CollectionPage({ children }: { children: ReactNode }) {
  const { setupScreen } = useCollections();
  return setupScreen ?? children;
}

export function CollectionNavigation({ children }: { children: ReactNode }) {
  const { setupScreen } = useCollections();
  return setupScreen == null ? children : null;
}
