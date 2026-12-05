"use client";

import { useEffect, useMemo, useState } from "react";
import MovieCard, { type Movie } from "./MovieCard";
import { useCollections } from "./CollectionProvider";
import DailyRandomPick from "./DailyRandomPick";
import MovieShelf from "./MovieShelf";



/** Discover (/) presents movie suggestions in the order supplied by the data source. */
export default function Home() {
  const { entries, ready } = useCollections(); 

  const excludedIds = useMemo(() => {
    const savedIds = entries
      .filter(entry => entry.watchedAt !== null || entry.watchlistedAt !== null)
      .map(entry => entry.movie.id);

    return new Set(savedIds);
  }, [entries]);

  // The route accepts up to five liked movie IDs.
const likedIds = entries
  .filter(entry => entry.likedAt !== null)
  .sort((a, b) => (b.likedAt ?? "").localeCompare(a.likedAt ?? ""))
  .slice(0, 5)
  .map(entry => entry.movie.id)
  .join(",");

  const ranked = useRankedMovies(likedIds);
  // Filtering keeps the API's ranking and removes movies already watched or saved.
  const suggestions = ranked?.status === "ready"
    ? ranked.movies.filter(movie => !excludedIds.has(movie.id))
    : [];

  const fromWatchlist = entries
  .filter(entry => entry.watchlistedAt !== null && entry.watchedAt === null)
  .map(entry => entry.movie);

  return(

    <main className="mx-auto w-full max-w-6xl space-y-10 px-5 py-8">
      <h1 className="text-3xl font-semibold">Discover</h1>


      <div className="mx-auto grid max-w-2xl justify-items-center gap-8 sm:grid-cols-2">
      <section aria-labelledby="daily-personalized" className="w-64 max-w-full">
        <h2 id="daily-personalized" className="mb-3 text-xl font-semibold leading-7 sm:min-h-14">
          Your Daily Recommendation
        </h2>
        {ready && (
        <DailyPersonalizedPick
          candidates={suggestions}
          hasLikes={Boolean(likedIds)}
          loading={Boolean(likedIds) && !ranked}
          failed={ranked?.status === "error"}
        />
      )}
      </section>

      <section aria-labelledby="daily-random" className="w-64 max-w-full">
        <h2 id="daily-random" className="mb-3 text-xl font-semibold leading-7 sm:min-h-14">
          Random Pick
        </h2>
        {ready && <DailyRandomPick excludedIds={excludedIds} />}
      </section>
    </div>

        <section aria-labelledby = "suggestions-heading">
          <h2 id = "suggestions-heading" className = "mb-3 text-xl font-semibold">
            You Might Like
          </h2>
          {!likedIds ? (
              <p>Like a movie to get recommendations.</p>
            ) : !ranked ? (
              <p role="status">Finding movies you might like…</p>
            ) : ranked.status === "error" ? (
              <p role="status">Recommendations couldn’t load.</p>
            ) : suggestions.length > 0 ? (
              <MovieShelf movies={suggestions} label="You Might Like" />
            ) : (
              <p>No new suggestions for these likes yet.</p>
            )}
        </section>

        <section aria-labelledby = "watchlist-headong">
          <h2 id="watchlist-heading" className = "mb-3 text-xl font-semibold">
            From Your Watchlist
          </h2>
          {fromWatchlist.length > 0 ? (
            <MovieShelf movies={fromWatchlist} label="From Your Watchlist" />
          ) : (
            <p>Movies you save to watch later will appear here.</p>
          )}
        </section>
      
    </main>
  );
}


type RankedResult =
  | { ids: string; status: "ready"; movies: Movie[] }
  | { ids: string; status: "error" };

/** Loads one ranked list for the current set of liked movie IDs. */
function useRankedMovies(likedIds: string) {
  const [result, setResult] = useState<RankedResult | null>(null);

  useEffect(() => {
    if (!likedIds) return;

    const controller = new AbortController();

    async function load() {
      try {
        const params = new URLSearchParams({ ids: likedIds });
        const response = await fetch(`/api/movies/recommendations?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Recommendations request failed");

        const movies: Movie[] = await response.json();
        if (!controller.signal.aborted) {
          setResult({ ids: likedIds, status: "ready", movies });
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ ids: likedIds, status: "error" });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [likedIds]);

  // A change in likes can start a new request while the old result is in memory.
  return result?.ids === likedIds ? result : null;
}

type DailyPick = { day: string; movie: Movie };

type DailyPersonalizedProps = {
  candidates: Movie[];
  hasLikes: boolean;
  loading: boolean;
  failed: boolean;
};

function DailyPersonalizedPick({
  candidates, hasLikes, loading, failed,
}: DailyPersonalizedProps) {
  const [pick, setPick] = useState<DailyPick | null>(null);

  useEffect(() => {
    const key = "cinematch.dailyPersonalized";

    function updatePick() {
      const day = new Date().toDateString();
      const raw = localStorage.getItem(key);

      // Look up today's choice first. It stays featured even after a Watchlist click.
      if (raw) {
        try {
          const saved: DailyPick = JSON.parse(raw);
          if (saved?.day === day && saved.movie?.id) {
            setPick(current =>
              current?.day === day && current.movie.id === saved.movie.id
                ? current
                : saved
            );
            return;
          }
        } catch {
          localStorage.removeItem(key);
        }
      }

      const pool = candidates.slice(0, 5);
      if (!pool.length) {
        setPick(null);
        return;
      }

      const movie = pool[Math.floor(Math.random() * pool.length)];
      const next = { day, movie };
      localStorage.setItem(key, JSON.stringify(next));
      setPick(next);
    }

    updatePick();
    // Also check for a new day if Discover stays open or the visitor returns to the tab.
    const timer = window.setInterval(updatePick, 60_000);
    window.addEventListener("focus", updatePick);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", updatePick);
    };
  }, [candidates]);

  if (pick) return <MovieCard movie={pick.movie} featured />;
  if (!hasLikes) return <p>Like a movie to get your daily recommendation.</p>;
  if (loading) return <p role="status">Finding your daily pick…</p>;
  if (failed) return <p role="status">Your daily pick couldn’t load.</p>;
  return <p>No new pick for these likes yet.</p>;
}
