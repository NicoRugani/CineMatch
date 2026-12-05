"use client";

import {useEffect, useRef, useState} from "react";
import MovieCard, {type Movie} from "./MovieCard";

type MovieShelfProps = {
    movies: Movie[];
    label: string;
}

// a sigle movie row with scroling and arrow controls

export default function MovieShelf({movies, label}: MovieShelfProps) {
    const rowRef= useRef<HTMLDivElement>(null);
    const [canGoBack, setCanGoBack] = useState(false);
    const [canGoForward, setCanGoForward] = useState(false);

    useEffect(() => {
        const row = rowRef.current;
        if (!row) return;

        //remeasure after scrolling resizing, or adding/removing movies

        const updateButtons = () => {
            const remaining = row.scrollWidth - row.clientWidth - row.scrollLeft;
            setCanGoBack(row.scrollLeft > 1);
            setCanGoForward(remaining > 1);
        }

        const observer = new ResizeObserver(updateButtons);
        observer.observe(row);
        row.addEventListener("scroll", updateButtons);
        
        return () => {
            observer.disconnect();
            row.removeEventListener("scroll", updateButtons);
        };
    }, [movies.length]);

    function move(direction: -1 | 1){
        const row = rowRef.current;
        if(row) row.scrollBy({left: direction * row.clientWidth, behavior: "smooth"});
    }

   const buttonStyle = "rounded-full border px-3 py-1.5 enabled:hover:bg-current/10 " + "focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-35";

    return (
        <div className="space-y-2">
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    aria-label={`Previous movies in ${label}`}
                    disabled={!canGoBack}
                    onClick={() => move(-1)}
                    className={buttonStyle}
                >
                    &lt;
                </button>
                <button
                    type="button"
                    aria-label={`Next movies in ${label}`}
                    disabled={!canGoForward}
                    onClick={() => move(1)}
                    className={buttonStyle}
                >
                    &gt;
                </button>
            </div>

            <div 
            ref={rowRef}
            className="flex flex-nowrap gap-4 overflow-x-auto px-1 py-2 motion-safe:scroll-smooth"
            >
                {movies.map(movie => (
                    <MovieCard key={movie.id} movie={movie} />
                ))}
            </div>
        </div>
    );
}