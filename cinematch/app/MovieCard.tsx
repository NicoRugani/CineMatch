"use client";
import {useRef, useState} from "react";



type MovieCardProps = {
    movie:{
        id: number;
        title: string;
        release_date: string | null;
        poster_path: string | null;
        overview?: string | null;
    }
}

export default function MovieCard({ movie }: MovieCardProps) {
    const [liked, setLiked] = useState(false);
    // Remember which poster failed so a new path can still be tried.
    const [failedPosterPath, setFailedPosterPath] = useState<string | null>(null);
    const posterPath = movie.poster_path;

    return ( 
        <article className="w-48 rounded-lg border p-4">
            {posterPath && posterPath !== failedPosterPath ? (
                <img
                    className = "mv-4 aspect-[2/3] w-full object-cover"
                    ref = {(img) => {
                        // catch an image that already failed before react attached onError
                        if(img && img.complete && img.naturalWidth === 0){
                            setFailedPosterPath(posterPath);
                        }
                    }}
                    src={`https://image.tmdb.org/t/p/w500${posterPath}`}
                    alt={""}
                    onError={() => setFailedPosterPath(posterPath)}
                    
                />
            ) : (
                <p className="mb-4 flex aspect-[2/3] w-full items-center justify-center rounded border">No poster available</p>
            )}

            <h2 className = "font-semibold">{movie.title}</h2>

            {movie.release_date && <p>{movie.release_date.slice(0, 4)} </p>}
            
            {/*For now, each card remembers its own Like until the page refreshes.*/}

            <button type = "button" aria-label={'Liked ' + movie.title} onClick={() => setLiked(previous => !previous)} className="mt-3 rounded border px-3 py-1">
                {liked ? '❤️ Liked' : '🤍 Like'}
            </button>


            
        </article>
    )
}