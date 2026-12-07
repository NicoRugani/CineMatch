"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { MovieDialogProvider } from "./MovieDialog";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Welcome, { minimumLikes } from "./Welcome";
import type { Movie } from "./MovieCard";



export type CollectionEntry = {
  movie: Movie;
  watchedAt: string | null;
  likedAt: string | null;
  watchlistedAt: string | null;
};



export type SortOrder = "recent" | "oldest";

export function getCollectionRow(
  entries: CollectionEntry[],
  dateField: "watchedAt" | "watchlistedAt",
  order: SortOrder = "recent",
) {
  return entries
    .filter(entry => entry[dateField] !== null)
    .sort((a, b) => {
      const first = a[dateField] ?? "";
      const second = b[dateField] ?? "";
      return order === "oldest"
        ? first.localeCompare(second)
        : second.localeCompare(first);
    });
}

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
  const [welcomeComplete, setWelcomeComplete] = useState(false);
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
          localStorage.setItem(welcomeKey, "picking");
        }

        const response = await fetch("/api/collection", { cache: "no-store" });
        if (!response.ok) throw new Error("Collection load failed");

        const saved: CollectionEntry[] = await response.json();
        if (active) {
          const previous = localStorage.getItem(welcomeKey);
          // Older profiles have no completion marker. Keep their existing Likes.
          const qualified = saved.filter(entry => entry.likedAt !== null).length >= minimumLikes;
          const complete = previous === "complete" || (!previous && qualified);
          localStorage.setItem(welcomeKey, complete ? "complete" : "picking");
          setWelcomeComplete(complete);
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

  function finishWelcome() {
    if (saving.current.size || likedCount < minimumLikes) return;
    localStorage.setItem(welcomeKey, "complete");
    setWelcomeComplete(true);
    router.replace("/");
  }

  function canChangeMovie(id: number) {
    return ready && !pendingIds.has(id);
  }

  let setupScreen: ReactNode = null;
  if (!ready) {
    setupScreen = error
      ? <p role="alert">{error}</p>
      : <main className="p-8" aria-busy="true">Loading your profile…</main>;
  } else if (!welcomeComplete) {
    const savedLikes = entries.filter(entry => entry.likedAt && !pendingIds.has(entry.movie.id));
    setupScreen = <Welcome likedCount={likedCount} saving={pendingIds.size > 0}
      hasFiveSaved={savedLikes.length >= minimumLikes} onFinish={finishWelcome} />;
  }

  return (
    <CollectionsContext.Provider value={{ entries, canChangeMovie, toggleMovie, setupScreen }}>
      {ready && error && <p role="alert">{error}</p>}
      <MovieDialogProvider>{children}</MovieDialogProvider>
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

export function CollectionNavigation() {
  const { setupScreen } = useCollections();
  const pathname = usePathname();
  if (setupScreen != null) return null;

  return (
    <ul className="col-start-2 row-start-1 flex gap-1 sm:col-start-3">
      {[{ href: "/", label: "Discover" }, { href: "/profile", label: "Profile" }].map(({ href, label }) => (
        <li key={href}>
          <Link href={href} className="site-nav-link site-nav-page" aria-current={pathname === href ? "page" : undefined}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
