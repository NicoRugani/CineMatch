"use client";
import {useState} from "react";


type MovieCardProps = {
    movie:{
        id: number;
        title: string;
        release_date: string | null;
        poster_path: string | null;
    }
}

export default function MovieCard({ movie }: MovieCardProps) {
    const [liked, setLiked] = useState(false);
    return ( 
        <article className="w-48 rounded-lg border p-4">
            {movie.poster_path ? (
                <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={""}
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