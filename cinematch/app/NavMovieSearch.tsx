"use client";

import { useEffect, useRef, useState } from "react";
import type { Movie } from "./MovieCard";
import { useCollections } from "./CollectionProvider";
import StarterMovieGrid from "./StarterMovieGrid";
import MovieShelf from "./MovieShelf";

/** Lets visitors search the catalog from any page in the shared layout. */
export default function NavMovieSearch() {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Search the full catalog, including movies already watched or saved.
  const searchTerm = query.trim();

  useEffect(() => {
    // A click or keyboard focus outside search dismisses the results.
    function dismissIfOutside(event: Event) {
      if (event.target instanceof Element && event.target.closest("dialog[data-movie-details]")) return;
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
          <SearchResults key={searchTerm} term={searchTerm} onClose={closeSearch} />
        </section>
      )}
    </div>
  );
}

type SearchResultsProps = {
    term: string;
    onClose: () => void;
};

/** loads matches for one title and renders */

function SearchResults({term, onClose}: SearchResultsProps) {
    const { setupScreen } = useCollections();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function loadMovies(){
            try{
                const params = new URLSearchParams({query: term});
                const response = await fetch(`/api/movies/search?${params}`, {signal: controller.signal});
                if(!response.ok){
                    throw new Error("Movie search failed");
                }

                const matches: Movie[] = await response.json();
                if(controller.signal.aborted) return;

                setMovies(matches);
                setStatus("ready");
            } catch{
                if(!controller.signal.aborted){
                    setStatus("error");
                }
            }
        }

        const timer = window.setTimeout(loadMovies, 300);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [term]);
    
    let message = "Searching...";
    if (status === "error") {
    message = "Movie search couldn't load. Close search and try again.";
  } else if (status === "ready") {
    message = movies.length === 0
      ? `No movies found for “${term}”.`
      : `${movies.length} ${movies.length === 1 ? "match" : "matches"}`;
  }

  return(
    <div className = "mx-auto max-w-6xl space-y-4 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
            <p role="status">{message}</p>
            <button type="button" onClick={onClose} className="rounded-full border px-3 py-1">
                Close
            </button>
        </div>
        {movies.length > 0 && (setupScreen == null
          ? <MovieShelf movies={movies} label="Search results" />
          : <StarterMovieGrid movies={movies} />)}
    </div>
  );
}
