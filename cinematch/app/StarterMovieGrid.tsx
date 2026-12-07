"use client";

import LikeLabel from "./LikeLabel";
import PressButton from "./PressButton";
import Image from "next/image";
import { useCollections } from "./CollectionProvider";
import type { Movie } from "./MovieCard";

export default function StarterMovieGrid({ movies }: { movies: Movie[] }) {
  const { entries, canChangeMovie, toggleMovie } = useCollections();
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
      {movies.map(movie => {
        const liked = entries.some(entry => entry.movie.id === movie.id && entry.likedAt);
        return (
          <PressButton key={movie.id} type="button" aria-label={`Like ${movie.title}`}
            aria-pressed={liked} aria-disabled={!canChangeMovie(movie.id)}
            onClick={() => toggleMovie(movie, "like")}
            className="starter-pick text-left">
            <span className="block aspect-[2/3] overflow-hidden rounded-lg">
              {movie.poster_path && <Image unoptimized width={342} height={513} src={`https://image.tmdb.org/t/p/w342${movie.poster_path}`}
                alt="" loading="lazy" className="h-full w-full object-cover" />}
            </span>
            <span className="mt-2 block font-semibold">{movie.title}</span>
            <span className="block text-sm">{movie.release_date?.slice(0, 4)}</span>
            <span className="block text-sm"><LikeLabel liked={liked} /></span>
          </PressButton>
        );
      })}
    </div>
  );
}
