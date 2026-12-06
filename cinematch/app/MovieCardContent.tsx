"use client";

import Image from "next/image";
import { useState } from "react";
import { useCollections } from "./CollectionProvider";

export type Movie = {
  id: number;
  title: string;
  // TMDB release date in YYYY-MM-DD format, or null if unknown.
  release_date: string | null;
  // Relative TMDB image path, including the leading slash, or null for no poster.
  poster_path: string | null;
  overview?: string | null;
};

export function MoviePoster({ movie }: { movie: Movie }) {
    const [failedPosterPath, setFailedPosterPath] = useState<string | null>(null);
    const posterPath = movie.poster_path;

    // Reserve the poster space before loading so a missing or failed image cannot move the controls.
    return (
        <span data-movie-poster className="block aspect-[2/3] w-full overflow-hidden rounded-lg">
            {posterPath && posterPath !== failedPosterPath ? (
                <Image
                    unoptimized
                    width={500}
                    height={750}
                    loading="eager"
                    key={posterPath}
                    src={`https://image.tmdb.org/t/p/w500${posterPath}`}
                    alt={`${movie.title} poster`}
                    className="block h-full w-full object-cover"
                    ref={image => {
                        if (image && image.complete && image.naturalWidth === 0) {
                            setFailedPosterPath(posterPath);
                        }
                    }}
                    onError={() => setFailedPosterPath(posterPath)}
                />
            ) : (
                <span className="flex h-full w-full items-center justify-center rounded-lg border px-2 text-center text-sm">
                    No poster available
                </span>
            )}
        </span>
    );
}

export function MovieActions({ movie, inDialog = false }: { movie: Movie; inDialog?: boolean }) {
    const { entries, toggleMovie, canChangeMovie } = useCollections();

    // Find this visitor's saved state for the movie displayed on this card.
    const entry = entries.find(item => item.movie.id === movie.id);
    const liked = Boolean(entry?.likedAt);
    const watched = Boolean(entry?.watchedAt);
    const watchlisted = Boolean(entry?.watchlistedAt);

    function toggleLike() {
        toggleMovie(movie, "like");
    }

    function toggleWatched() {
        toggleMovie(movie, "watched");
    }

    function toggleWatchlist() {
        toggleMovie(movie, "watchlist");
    }


    return (
        <div className={inDialog ? "grid grid-cols-3 gap-2" : "grid grid-cols-1 gap-2"}>
            <button
                type="button"
                aria-label={'Like ' + movie.title}
                aria-pressed={liked}
                disabled={!canChangeMovie(movie.id)}
                data-movie-action="like"
                onClick={toggleLike}
                className="min-h-9 rounded-md border px-1 py-1 text-sm"
            >
                {liked ? "♥ Liked" : "♡ Like"}
            </button>
            <button
                type="button"
                aria-label={'Mark ' + movie.title + ' as watched'}
                aria-pressed={watched}
                disabled={!canChangeMovie(movie.id)}
                data-movie-action="watched"
                onClick={toggleWatched}
                className="min-h-9 rounded-md border px-1 py-1 text-sm"
            >
                {watched ? "✓ Watched" : "Mark watched"}
            </button>
            <button
                type="button"
                aria-label={`${watchlisted ? "Remove" : "Add"} ${movie.title} ${watchlisted ? "from" : "to"} watchlist`}
                disabled={!canChangeMovie(movie.id)}
                data-movie-action="watchlist"
                onClick={toggleWatchlist}
                className={inDialog ? "min-h-9 rounded-md border px-1 py-1 text-sm" : "min-h-14 rounded-md border px-1 py-1 text-sm"}
            >
                {watchlisted ? "Remove from watchlist" : "Add to watchlist"}
            </button>
        </div>
    );
}
