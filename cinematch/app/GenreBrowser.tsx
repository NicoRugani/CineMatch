"use client";

import PressButton from "./PressButton";
import StarterMovieGrid from "./StarterMovieGrid";
import { useEffect, useState } from "react";
import type { Movie } from "./MovieCard";
import MovieShelf from "./MovieShelf";

type Catalog = {
  genres: { id: number; name: string }[];
  genre: string;
  movies: Movie[];
  pages: number;
};

export default function GenreBrowser({ starter = false }: { starter?: boolean }) {
  const [{ genre, page, requestId }, setRequest] = useState({
    genre: starter ? "top" : "all", page: 1, requestId: 0,
  });
  const [result, setResult] = useState<{ id: number; page: number; data: Catalog } | null>(null);
  const [failedId, setFailedId] = useState<number | null>(null);
  const url = `/api/movies/browse?genre=${genre}&page=${page}`;

  function browse(nextGenre: string, nextPage: number) {
    setRequest(current => ({ genre: nextGenre, page: nextPage, requestId: current.requestId + 1 }));
  }

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Genre request failed");
        const data: Catalog = await response.json();
        if (!controller.signal.aborted) setResult({ id: requestId, page, data });
      } catch {
        if (!controller.signal.aborted) setFailedId(requestId);
      }
    }
    void load();
    return () => controller.abort();
  }, [url, requestId, page]);

  const data = result?.data;
  const failed = failedId === requestId;
  const stale = result?.id !== requestId;
  const options = data?.genres ?? [];
  const label = starter ? "Movies to get you started" : "Browse by genre";

  return (
    <section aria-label={label} className="space-y-3">
      {!starter && <h2 className="text-xl font-semibold">{label}</h2>}
      <label className="inline-flex items-center gap-2">
        Genre
        <span className="select-control">
          <select value={genre === "top" ? (data?.genre ?? "top") : genre}
            onChange={event => browse(event.target.value, 1)}>
            {!starter && <option value="all">All genres</option>}
            {starter && !data && genre === "top" && <option value="top">Top genre</option>}
            {(starter ? options.slice(0, 5) : options).map(item =>
              <option key={item.id} value={item.id}>{item.name}</option>
            )}
          </select>
        </span>
      </label>
      {failed ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="alert">Couldn’t load these movies.</p>
          <PressButton className="control-button" onClick={() => browse(genre, page)}>Try again</PressButton>
        </div>
      ) : stale && <p role="status" className={data ? "sr-only" : undefined}>Loading movies…</p>}
      {data && result && (
        <>
          <div inert={stale} className={stale ? "catalog-stale" : undefined}>
            {!data.movies.length ? <p>No movies found for this genre.</p> : starter ? (
              <StarterMovieGrid movies={data.movies} />
            ) : <MovieShelf key={result.id} movies={data.movies} label={label} />}
          </div>
          {data.pages > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-sm sm:gap-4">
              <PressButton disabled={stale || page <= 1} className="control-button"
                onClick={() => browse(genre, page - 1)}>Previous page</PressButton>
              <span aria-live="polite">Page {result.page} of {data.pages}</span>
              <PressButton disabled={stale || page >= data.pages} className="control-button"
                onClick={() => browse(genre, page + 1)}>Next page</PressButton>
            </div>
          )}
        </>
      )}
    </section>
  );
}
