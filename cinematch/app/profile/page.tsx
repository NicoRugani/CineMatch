"use client";

import { useState } from "react";
import MovieCard, { type Movie } from "../MovieCard";

type CollectionEntry = {
  movie: Movie;
  watchedAt: string | null;
  likedAt: string | null;
  watchlistedAt: string | null;
};

//sample dates for testing visitors actions

const sampleCollection: CollectionEntry[] = [
  {
    movie: {
      id: 27205,
      title: "Inception",
      release_date: "2010-07-15",
      overview:
        "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'inception', the implantation of another person's idea into a target's subconscious.",
      poster_path: null,
    },
    watchedAt: "2026-11-29",
    likedAt: "2026-11-29",
    watchlistedAt: "2026-11-29",
  },
  {
    movie: {
      id: 343611,
      title: "Jack Reacher: Never Go Back",
      release_date: "2016-10-19",
      overview:
        "Jack Reacher, a former military police officer, is called upon to investigate a murder that occurred in a small town.",
      poster_path: "/cOg3UT2NYWHZxp41vpxAnVCOC4M.jpg",
    },
    watchedAt: null,
    likedAt: null,
    watchlistedAt: "2026-10-03",
  },
  {
    movie: {
      id: 12345,
      title: "The Dark Knight",
      release_date: "2008-07-18",
      overview:
        "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      poster_path: "/qJ2tW6WMUDvZuZwK7WcI3a654V9.jpg",
    },
    watchedAt: "2026-11-29",
    likedAt: null,
    watchlistedAt: null,
  },
];


type SortOrder = "recent" | "oldest";

type SortControlProps = {
    section: string;
    value: SortOrder;
    onChange: (order: SortOrder) => void;
};

function SortControl({section, value, onChange}: SortControlProps) {
    return (
        <select aria-label = {`Sort ${section}`} value={value} onChange = {event => onChange(event.target.value === "oldest" ? "oldest" : "recent")} className = "rounded-full border bg-transparent px-3 py-1.5 text-sm">

            <option value="recent">Recently added</option>
            <option value="oldest">Oldest</option>
        </select>
    );
}

function getRow(entries: CollectionEntry[],dateField: "watchedAt" | "watchlistedAt", order: SortOrder,) {
  return entries
    .filter(entry => entry[dateField] !== null)
    .sort((a, b) => {
      const first = a[dateField] ?? "";
      const second = b[dateField] ?? "";
      return order === "oldest"
        ? first.localeCompare(second)
        : second.localeCompare(first);
    });
}

export default function ProfilePage() {
    const [entries, setEntries] = useState(sampleCollection);
    const [likedOnly, setLikedOnly] = useState(false);
    const [watchedOrder, setWatchedOrder] = useState<SortOrder>("recent");
    const [watchlistOrder, setWatchlistOrder] = useState<SortOrder>("recent");


    // only watch row responds to all watched and liked switch
    const watched = getRow(entries, "watchedAt", watchedOrder).filter(entry => !likedOnly || entry.likedAt !== null);

    const watchlist = getRow(entries, "watchlistedAt", watchlistOrder);

    function toggleLike(movieId: number) {
    const now = new Date().toISOString();

    setEntries(previous => previous.map(entry => {
        if (entry.movie.id !== movieId) return entry;

      // Unlike keeps the movie watched. A first Like also marks it watched.
        if (entry.likedAt !== null) {
            return { ...entry, likedAt: null };
        }
            return { ...entry, likedAt: now, watchedAt: entry.watchedAt ?? now };
        }));
    } 

    function toggleWatched(movieId: number) {
        const now = new Date().toISOString();
        setEntries(previous => previous.map(entry => {
            if (entry.movie.id !== movieId) return entry;

            // Liked is a subset of Watched. Watchlist membership is independent.
            if (entry.watchedAt !== null) {
                return { ...entry, watchedAt: null, likedAt: null };
            }
            return { ...entry, watchedAt: now };
        }));
    }

    function renderCard(entry: CollectionEntry) {
        return(
            <MovieCard 
                key={entry.movie.id}
                movie={entry.movie}
                collectionControl={{
                    liked: entry.likedAt !== null,
                    watched: entry.watchedAt !== null,
                    onToggleLike: () => toggleLike(entry.movie.id),
                    onToggleWatched: () => toggleWatched(entry.movie.id),
                }}
            />
        );
    }

    return (
        <main className="mx-auto w-full max-w-6xl space-y-8 px-5 py-8">
            <h1 className = "text-3xl font-semibold">My Profile</h1>

            <section aria-labelledby="watched-heading" className = "space-y-4">
                <h2 id="watched-heading" className = "text-2xl font-semibold">
                    Watched
                </h2>

                <div className = "flex flex-wrap items-center justify-bewteen gap-3">
                    <div className = "flex items-center gap-2">
                        <button type="button" aria-pressed={likedOnly} onClick={() => setLikedOnly(previous => !previous)} className = "rounded-full barder px-3 py-1.5 aria-pressed:ring-2 aria-pressed:border-blue-500">
                            Liked 
                        </button>
                    </div>

                    <SortControl section = "watched movies" value = {watchedOrder} onChange = {setWatchedOrder} />
                </div>

                {watched.length > 0 ? (
                    <div className = "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {watched.map(renderCard)}
                    </div>
                ) : (
                    <p>{likedOnly ? "Movies you like will appear here." : "Movies you mark as watched will appear here."}</p>
            )}
            </section>

            <section aria-labelledby="watchlist-heading" className="space-y-4 border-t pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 id="watchlist-heading" className="text-2xl font-semibold">
                        Watchlist
                    </h2>
                    <SortControl section="watchlist" value={watchlistOrder} onChange={setWatchlistOrder} />
                </div>

                
                {watchlist.length > 0 ? ( 
                    <div className = "flex gap-4 overflow-x-auto pb-2">
                        {watchlist.map(entry => (
                            <div key = {entry.movie.id} className = "w=36 shrink-0 sm:w-44">
                                {renderCard(entry)}
                            </div>
                        ))}
                    </div>
                ) : (
                    <p>Save a movie to your watchlist to find it here later.</p>
                )}
            </section>
        </main>
    );
}
