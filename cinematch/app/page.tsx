"use client";

import MovieCard from "./MovieCard";
import{ useCollections } from "./CollectionProvider";
import { discoverMovies, sampleDailyPicks } from "./sampleMovies";

/** Discover (/) presents movie suggestions in the order supplied by the data source. */
export default function Home() {
  const {entries} = useCollections();

  //New suggestions exclude movies the visior has watched or saved


  const excludedIds = new Set(
    entries.filter(entry => entry.watchedAt !== null || entry.watchlistedAt !== null).map(entry => entry.movie.id)
  );

  const suggestions = discoverMovies.filter(movie => !excludedIds.has(movie.id));

  const fromWatchlist = entries.filter(entry => entry.watchlistedAt !== null).map(entry => entry.movie);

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
          {suggestions.length > 0 ? (
            <div className = "flex flex-wrap gap-4">
              {suggestions.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          ) : (
            <p>You're all caught up on your suggestions!</p>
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
