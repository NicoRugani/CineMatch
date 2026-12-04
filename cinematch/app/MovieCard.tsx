"use client";
import {useRef, useState} from "react";



export type Movie = {
  id: number;
  title: string;
  release_date: string | null;
  poster_path: string | null;
  overview?: string | null;
};

type MovieCardProps = {
  movie: Movie;

  // Profile supplies this so every copy of the movie shares one Like.
  likeControl?: {
    liked: boolean;
    onToggle: () => void;
  };
};

export default function MovieCard({ movie, likeControl }: MovieCardProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    // the card and its dialog share one like until persistence is ready
    const [localLiked, setLocalLiked] = useState(false);
    const liked = likeControl?.liked ?? localLiked;

    function toggleLike() {
        if (likeControl) {
            likeControl.onToggle();
        } else {
      setLocalLiked(previous => !previous);
    }
  }

    //Remember the failed poster path so you can try a different poster
    const [failedPosterPath, setFailedPosterPath] = useState<string | null>(null);
    const posterPath = movie.poster_path;
    const year = movie.release_date?.slice(0,4);

    //both views use the same art
    const poster = posterPath && posterPath !== failedPosterPath ?(
        <img 
            key={posterPath}
            src={`https://image.tmdb.org/t/p/w500${posterPath}`}
            alt={`${movie.title} poster`}
            className="block aspect-[2/3] w-full rounded-lg object-cover"
            ref = {(image) => {
                if(image && image.complete && image.naturalWidth === 0){
                    setFailedPosterPath(posterPath);
                }
            }}
            onError = {() => setFailedPosterPath(posterPath)}
        />
    ) :(
        <span className="flex aspect-[2/3] items-center justify-center rounded-lg">
            No poster available
        </span>
    );

    const likeButton = (
        <button
            type="button"
            aria-label = {'Like ' + movie.title}
            aria-pressed={liked}
            onClick={() => toggleLike()}
            className="rounded-md border px-3 py-1.5 text-sm"
        >
            {liked ? "♡ Unlike" : "♥ Like"}
        </button>
    );

    return (
        <article className="w-full max-w-48 rounded-lg border p-3">
            {/* the card is a button that opens the dialog */}
            <button type = "button" aria-label = {`View details for ${movie.title}`} onClick={() => dialogRef.current?.showModal()} className = "block w-full rounded-lg text-left">
                {poster}
                <span className="mt-2 block font-semibold">{movie.title}</span>
            </button>
            {year && <p className="text-sm text-gray-500">{year}</p>}
            <div className = "mt-3">{likeButton}</div>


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
                        {likeButton}
                </div>
            </dialog>
        </article>
    );
}
    