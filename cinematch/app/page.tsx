"use client";

import { useEffect, useState } from "react";
import MovieCard, { type Movie } from "./MovieCard";
import { useCollections } from "./CollectionProvider";
import { sampleDailyPicks } from "./sampleMovies";


/** Discover (/) presents movie suggestions in the order supplied by the data source. */
export default function Home() {
  const {entries} = useCollections();  

  const excludedIds = new Set(
    entries.filter(entry => entry.watchedAt !== null || entry.watchlistedAt !== null).map(entry => entry.movie.id)
  );

  // The route accepts up to five liked movie IDs.
const likedIds = entries
  .filter(entry => entry.likedAt !== null)
  .sort((a, b) => (b.likedAt ?? "").localeCompare(a.likedAt ?? ""))
  .slice(0, 5)
  .map(entry => entry.movie.id)
  .join(",");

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
        <MovieCard movie={sampleDailyPicks.personalized} featured />
      </section>

      <section aria-labelledby="daily-random" className="w-64 max-w-full">
        <h2 id="daily-random" className="mb-3 text-xl font-semibold leading-7 sm:min-h-14">
          Random Pick
        </h2>
        <MovieCard movie={sampleDailyPicks.random} featured />
      </section>
    </div>

        <section aria-labelledby = "suggestions-heading">
          <h2 id = "suggestions-heading" className = "mb-3 text-xl font-semibold">
            You Might Like
          </h2>
          {likedIds ? (
            <RecommendationResults key={likedIds} likedIds={likedIds}excludedIds={excludedIds}
            />
            ) : (
              <p>Like a movie to get recommendations.</p>
            )}
        </section>

        <section aria-labelledby = "watchlist-headong">
          <h2 id="watchlist-heading" className = "mb-3 text-xl font-semibold">
            From Your Watchlist
          </h2>
          {fromWatchlist.length > 0 ? (
            <div className = "flex gap-4 overflow-x-auto pb-2">
              {fromWatchlist.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <p>Movies you save to watch later will appear here.</p>
          )}
        </section>
      
    </main>
  );
}

type RecommendationResultsProps = {
  likedIds: string;
  excludedIds: Set<number>;
};

/** Loads ranked picks and hides movies the visitor has watched or saved. */
function RecommendationResults({
  likedIds,
  excludedIds,
}: RecommendationResultsProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRecommendations() {
      try {
        const params = new URLSearchParams({ ids: likedIds });
        const response = await fetch(`/api/movies/recommendations?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Recommendation request failed");

        const rankedMovies: Movie[] = await response.json();
        if (controller.signal.aborted) return;

        setMovies(rankedMovies);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    void loadRecommendations();
    return () => controller.abort();
  }, [likedIds]);

  if (status === "loading") return <p role="status">Finding movies you might like…</p>;
  if (status === "error") return <p role="status">Recommendations couldn’t load.</p>;

  // Filtering preserves the order supplied by the recommendations route.
  const suggestions = movies.filter(movie => !excludedIds.has(movie.id));

  if (suggestions.length === 0) return <p>No new suggestions for these likes yet.</p>;

  return (
    <div className="flex flex-nowrap gap-4 overflow-x-auto pb-2">
      {suggestions.map(movie => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
