"use client";
import Image from "next/image";
import {useRef, useState} from "react";
import {useCollections} from "./CollectionProvider";



export type Movie = {
  id: number;
  title: string;
  // TMDB release date in YYYY-MM-DD format, or null if unknown.
  release_date: string | null;
  // Relative TMDB image path, including the leading slash, or null for no poster.
  poster_path: string | null;
  overview?: string | null;
};

type MovieCardProps = {
    movie: Movie;
    featured?: boolean;
};

export default function MovieCard({movie, featured = false}: MovieCardProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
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


    //Remember the failed poster path so you can try a different poster
    const [failedPosterPath, setFailedPosterPath] = useState<string | null>(null);
    const posterPath = movie.poster_path;
    const year = movie.release_date?.slice(0,4);

    // Reserve the poster space before loading so a missing or failed image cannot move the controls.
    const poster = (
        <span className="block aspect-[2/3] w-full overflow-hidden rounded-lg">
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

    const collectionButtons = (
        <div className="grid grid-cols-1 gap-2">
            <button
                type="button"
                aria-label={'Like ' + movie.title}
                aria-pressed={liked}
                disabled={!canChangeMovie(movie.id)}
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
                onClick={toggleWatched}
                className="min-h-9 rounded-md border px-1 py-1 text-sm"
            >
                {watched ? "✓ Watched" : "Mark watched"}
            </button>
            <button
                type="button"
                aria-label={`${watchlisted ? "Remove" : "Add"} ${movie.title} ${watchlisted ? "from" : "to"} watchlist`}
                disabled={!canChangeMovie(movie.id)}
                onClick={toggleWatchlist}
                className="min-h-14 rounded-md border px-1 py-1 text-sm"
            >
                {watchlisted ? "Remove from watchlist" : "Add to watchlist"}
            </button>
        </div>
    );

    return (
        <article className={`max-w-full shrink-0 rounded-lg border p-3 text-base font-normal ${
            featured
                ? "w-64"
                : "w-[min(10.5rem,calc((100vw_-_3.5rem)/2))] sm:w-48"
            }`}
        >
            {/* the card is a button that opens the dialog */}
            <button type = "button" aria-label = {`View details for ${movie.title}`} onClick={() => dialogRef.current?.showModal()} className = "block w-full rounded-lg text-left">
                {poster}
                <span className="mt-2 line-clamp-2 h-10 break-words font-semibold leading-5">{movie.title}</span>
            </button>
            <p className="min-h-5 text-sm text-gray-500">{year}</p>
            <div className = "mt-3">{collectionButtons}</div>


            <dialog 
                ref={dialogRef}
                aria-label = {`${movie.title} details`}  
                className="m-auto max-h-[85vh] w-[min(92vw,36rem)] overflow-y-auto rounded-xl border-0 bg-zinc-900 p-0 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"
                onClick = {event => {
                    // the panel fills the dialog. and a backdrop click targets the dialog
                    if(event.target === dialogRef.current){
                        event.currentTarget.close();
                    }
                }}
            >
                {/* the panel is a flex column with the poster and details. it fills the dialog. */}
                <div className="space-y-4 p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <h2 className = "text-2xl font-semibold">{movie.title}</h2>
                            {year && <p className="text-sm text-gray-500">{year}</p>}
                        </div>
                            <button type = "button" onClick = {() => dialogRef.current?.close()} className = "rounded-md border px-3 py-1.5 text-sm">
                                Close
                            </button>
                        </div>

                        <div className = "w-32">{poster}</div>
                        <p>{movie.overview || "Synopsis unavailable."}</p>
                        {collectionButtons}
                </div>
            </dialog>
        </article>
    );
}
