"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useCollections } from "./CollectionProvider";
import type { Movie } from "./MovieCard";
import MovieShelf from "./MovieShelf";

type Catalog = {
  genres: { id: number; name: string }[];
  genre: string;
  movies: Movie[];
  pages: number;
};

export default function GenreBrowser({ starter = false }: { starter?: boolean }) {
  const [genre, setGenre] = useState(starter ? "top" : "all");
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data: Catalog | null } | null>(null);
  const url = `/api/movies/browse?genre=${genre}&page=${page}`;
  const key = `${url}:${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error("Genre request failed");
        const data: Catalog = await response.json();
        if (!controller.signal.aborted) setResult({ key, data });
      } catch {
        if (!controller.signal.aborted) setResult({ key, data: null });
      }
    }
    void load();
    return () => controller.abort();
  }, [url, key]);

  const data = result?.key === key ? result.data : undefined;
  const options = result?.data?.genres ?? [];
  const label = starter ? "Movies to get you started" : "Browse by genre";

  return (
    <section aria-label={label} className="space-y-3">
      {!starter && <h2 className="text-xl font-semibold">{label}</h2>}
      <label className="inline-flex items-center gap-2">
        Genre
        <select value={genre === "top" ? (data?.genre ?? "top") : genre}
          className="rounded-full border bg-[var(--background)] px-3 py-1.5"
          onChange={event => { setGenre(event.target.value); setPage(1); }}>
          {!starter && <option value="all">All genres</option>}
          {starter && !data && genre === "top" && <option value="top">Top genre</option>}
          {(starter ? options.slice(0, 5) : options).map(item =>
            <option key={item.id} value={item.id}>{item.name}</option>
          )}
        </select>
      </label>
      {data === undefined ? <p role="status">Loading movies…</p>
        : data === null ? <p role="status">Couldn’t load movies. <button className="underline"
            onClick={() => setAttempt(n => n + 1)}>Try again</button></p>
        : <>
            {!data.movies.length ? <p>No movies found for this genre.</p> : starter ? (
              <StarterMovieGrid movies={data.movies} />
            ) : <MovieShelf movies={data.movies} label={label} />}
            {data.pages > 1 && <div className="flex items-center gap-4 text-sm">
              <button disabled={page <= 1} className="underline disabled:opacity-40"
                onClick={() => setPage(page - 1)}>Previous page</button>
              <span>Page {page} of {data.pages}</span>
              <button disabled={page >= data.pages} className="underline disabled:opacity-40"
                onClick={() => setPage(page + 1)}>Next page</button>
            </div>}
          </>}
    </section>
  );
}

function StarterMovieGrid({ movies }: { movies: Movie[] }) {
  const { entries, canChangeMovie, toggleMovie } = useCollections();
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
      {movies.map(movie => {
        const liked = entries.some(entry => entry.movie.id === movie.id && entry.likedAt);
        return (
          <button key={movie.id} type="button" aria-label={`Like ${movie.title}`}
            aria-pressed={liked} disabled={!canChangeMovie(movie.id)}
            onClick={() => toggleMovie(movie, "like")}
            className="rounded-lg border p-3 text-left aria-pressed:ring-2 disabled:opacity-50">
            <span className="block aspect-[2/3] overflow-hidden rounded-lg">
              {movie.poster_path && <Image unoptimized width={342} height={513} src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                alt="" loading="lazy" className="h-full w-full object-cover" />}
            </span>
            <span className="mt-2 block font-semibold">{movie.title}</span>
            <span className="block text-sm">{movie.release_date?.slice(0, 4)}</span>
            <span className="block text-sm">{liked ? "♥ Liked" : "♡ Like"}</span>
          </button>
        );
      })}
    </div>
  );
}
