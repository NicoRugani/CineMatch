"use client";

import { useEffect, useRef, useState } from "react";
import type { Movie } from "./MovieCard";
import { useCollections } from "./CollectionProvider";
import StarterMovieGrid from "./StarterMovieGrid";
import MovieShelf from "./MovieShelf";
import PressButton from "./PressButton";

/** Lets visitors search the catalog from any page in the shared layout. */
export default function NavMovieSearch() {
  const [{ query, term }, setSearch] = useState({ query: "", term: "" });
  const panelContent = useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const open = Boolean(query.trim());

  function setQuery(value: string) {
    // Keep the last search visible while its panel retracts.
    setSearch(previous => previous.query === value ? previous : {
      query: value,
      term: value.trim() || previous.term,
    });
  }

  useEffect(() => {
    const content = panelContent.current!;
    const observer = new ResizeObserver(() => {
      setPanelHeight(content.offsetHeight);
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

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
        if (event.key !== "Escape" || !open) return;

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
        aria-controls="movie-search-results"
        placeholder="Search for a movie"
        value={query}
        onChange={event => setQuery(event.target.value)}
        className="w-full rounded-full border px-4 py-2"
      />

      <section
        id="movie-search-results"
        aria-label="Movie search results"
        inert={!open}
        className="movie-search-panel absolute inset-x-0 top-full z-30"
        style={{ height: open ? panelHeight : 0 }}
      >
        <div ref={panelContent} className="max-h-[70dvh] overflow-y-auto overscroll-contain border-b bg-[var(--background)]">
          <SearchResults term={term} open={open} onClose={closeSearch} />
        </div>
      </section>
    </div>
  );
}

type SearchResultsProps = {
  term: string;
  open: boolean;
  onClose: () => void;
};

type SearchResponse = { term: string; movies: Movie[]; failed?: boolean };

function SearchResults({ term, open, onClose }: SearchResultsProps) {
  const { setupScreen } = useCollections();
  const [result, setResult] = useState<SearchResponse | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();

    async function loadMovies() {
      try {
        const params = new URLSearchParams({ query: term });
        const response = await fetch(`/api/movies/search?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Movie search failed");
        const movies: Movie[] = await response.json();
        if (!controller.signal.aborted) setResult({ term, movies });
      } catch {
        if (!controller.signal.aborted) setResult({ term, movies: [], failed: true });
      }
    }

    const timer = window.setTimeout(loadMovies, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [term, open]);

  const loading = result?.term !== term;
  let message = "Searching…";
  if (result && !loading) {
    if (result.failed) message = "Movie search couldn't load. Close search and try again.";
    else if (!result.movies.length) message = `No movies found for “${term}”.`;
    else message = `${result.movies.length} ${result.movies.length === 1 ? "match" : "matches"}`;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <p role="status">{message}</p>
        <PressButton onClick={onClose} className="control-button">
          Close
        </PressButton>
      </div>
      {result && result.movies.length > 0 && (
        <div inert={loading} className={loading ? "opacity-40" : undefined}>
          {setupScreen == null
            ? <MovieShelf key={result.term} movies={result.movies} label="Search results" />
            : <StarterMovieGrid key={result.term} movies={result.movies} />}
        </div>
      )}
    </div>
  );
}
