"use client";

import type { ButtonHTMLAttributes } from "react";
import { useMovieDialog } from "./MovieDialog";
import { MovieActions, MoviePoster, type Movie } from "./MovieCardContent";

export type { Movie } from "./MovieCardContent";

export default function MovieCard({ movie, featured = false }: { movie: Movie; featured?: boolean }) {
  const openDetails = useMovieDialog();
  const title = <span data-movie-title className="movie-title mt-2 line-clamp-2 break-words">{movie.title}</span>;
  const year = <p className="min-h-5 text-sm movie-year">{movie.release_date?.slice(0, 4)}</p>;
  const trigger: ButtonHTMLAttributes<HTMLButtonElement> = {
    type: "button",
    "aria-label": `View details for ${movie.title}`,
    "aria-haspopup": "dialog",
    onClick: event => openDetails(movie, event.currentTarget),
  };

  if (featured) {
    return (
      <article className="daily-card">
        <button {...trigger} className="daily-poster"><MoviePoster movie={movie} /></button>
        <div className="daily-card-info">
          {title}
          {year}
          <div className="daily-actions"><MovieActions movie={movie} /></div>
        </div>
      </article>
    );
  }

  return (
    <article className="max-w-full shrink-0 rounded-lg border p-3 text-base w-[min(11.25rem,calc((100vw_-_2.75rem)/2))] sm:w-52">
      <button {...trigger} className="block w-full rounded-lg text-left">
        <MoviePoster movie={movie} />
        {title}
      </button>
      {year}
      <div className="mt-3"><MovieActions movie={movie} /></div>
    </article>
  );
}
