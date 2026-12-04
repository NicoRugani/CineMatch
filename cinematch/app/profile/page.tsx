"use client";

import { useState } from "react";
import MovieCard from "../MovieCard";
import { useCollections, type CollectionEntry } from "../CollectionProvider";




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

/** Profile (/profile) displays Watched and Watchlist. Each row sorts by its own collection date. */
export default function ProfilePage() {
    // Profile reads the same collection that the movie cards update.
    const { entries } = useCollections();
    const [likedOnly, setLikedOnly] = useState(false);
    const [watchedOrder, setWatchedOrder] = useState<SortOrder>("recent");
    const [watchlistOrder, setWatchlistOrder] = useState<SortOrder>("recent");


    // Liked filters the Watched row only. A saved movie remains visible in Watchlist.
    const watched = getRow(entries, "watchedAt", watchedOrder).filter(entry => !likedOnly || entry.likedAt !== null);

    const watchlist = getRow(entries, "watchlistedAt", watchlistOrder);

    function renderCard(entry: CollectionEntry) {
        return <MovieCard key={entry.movie.id} movie={entry.movie} />;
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
                    <div className = "flex flex-wrap gap-4">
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
                        {watchlist.map(renderCard)}
                    </div>
                ) : (
                    <p>Save a movie to your watchlist to find it here later.</p>
                )}
            </section>
        </main>
    );
}

