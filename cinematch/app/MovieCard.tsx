"use client";

import { useMovieDialog } from "./MovieDialog";
import { MovieActions, MoviePoster, type Movie } from "./MovieCardContent";

export type { Movie } from "./MovieCardContent";

export default function MovieCard({ movie, featured = false }: { movie: Movie; featured?: boolean }) {
  const openDetails = useMovieDialog();
  return (
    <article className={`max-w-full shrink-0 rounded-lg border p-3 text-base font-normal ${
      featured ? "w-64" : "w-[min(10.5rem,calc((100vw_-_3.5rem)/2))] sm:w-48"
    }`}>
      <button type="button" aria-label={`View details for ${movie.title}`} aria-haspopup="dialog"
        onClick={event => openDetails(movie, event.currentTarget)} className="block w-full rounded-lg text-left">
        <MoviePoster movie={movie} />
        <span data-movie-title className="mt-2 line-clamp-2 h-10 break-words font-semibold leading-5">{movie.title}</span>
      </button>
      <p className="min-h-5 text-sm text-gray-500">{movie.release_date?.slice(0, 4)}</p>
      <div className="mt-3"><MovieActions movie={movie} /></div>
    </article>
  );
}
