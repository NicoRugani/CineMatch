"use client";

import { useEffect, useRef, useState } from "react";
import MovieCard from "./MovieCard";
import { sampleCatalog } from "./sampleMovies";

/** Lets visitors search the catalog from any page in the shared layout. */
export default function NavMovieSearch() {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Search the full catalog, including movies already watched or saved.
  const searchTerm = query.trim().toLowerCase();
  const results = searchTerm
    ? sampleCatalog.filter(movie =>
        movie.title.toLowerCase().includes(searchTerm)
      )
    : [];

  useEffect(() => {
    // A click or keyboard focus outside search dismisses the results.
    function dismissIfOutside(event: Event) {
      if (
        event.target instanceof Node &&
        !searchRef.current?.contains(event.target)
      ) {
        setQuery("");
      }
    }

    document.addEventListener("pointerdown", dismissIfOutside);
    document.addEventListener("focusin", dismissIfOutside);
    return () => {
      document.removeEventListener("pointerdown", dismissIfOutside);
      document.removeEventListener("focusin", dismissIfOutside);
    };
  }, []);

  function closeSearch() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <div
      ref={searchRef}
      role="search"
      className="min-w-0 w-full sm:max-w-md"
      onKeyDown={event => {
        if (event.key !== "Escape" || !searchTerm) return;

        // An open MovieCard dialog gets the first Escape.
        if (event.target instanceof Element && event.target.closest("dialog")) {
          return;
        }

        event.preventDefault();
        closeSearch();
      }}
    >
      <label htmlFor="nav-movie-search" className="sr-only">
        Search for a movie
      </label>
      <input
        ref={inputRef}
        id="nav-movie-search"
        type="search"
        placeholder="Search for a movie"
        value={query}
        onChange={event => setQuery(event.target.value)}
        className="w-full rounded-full border px-4 py-2"
      />

      {searchTerm && (
        <section
          aria-label="Movie search results"
          className="absolute inset-x-0 top-full z-30 max-h-[70dvh] overflow-y-auto border-b bg-[var(--background)] shadow-lg"
        >
          <div className="mx-auto max-w-6xl space-y-4 px-5 py-4">
            <div className="flex items-center justify-between gap-4">
              <p role="status">
                {results.length === 0
                  ? `No movies found for “${query.trim()}”.`
                  : `${results.length} ${results.length === 1 ? "match" : "matches"}`}
              </p>
              <button
                type="button"
                onClick={closeSearch}
                className="rounded-md border px-3 py-1"
              >
                Close search
              </button>
            </div>

            <div className="flex flex-wrap gap-4">
              {results.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}