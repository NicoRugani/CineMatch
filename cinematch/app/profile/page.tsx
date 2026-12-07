"use client";

import { useState } from "react";

import { CollectionPage, getCollectionRow, useCollections, type SortOrder } from "../CollectionProvider";
import RestartSession from "./RestartSession";
import MovieShelf from "../MovieShelf";
import LikeLabel from "../LikeLabel";
import PressButton from "../PressButton";




type SortControlProps = {
    section: string;
    value: SortOrder;
    onChange: (order: SortOrder) => void;
};

function SortControl({section, value, onChange}: SortControlProps) {
    return (
        <span className="select-control">
            <select aria-label={`Sort ${section}`} value={value}
                onChange={event => onChange(event.target.value === "oldest" ? "oldest" : "recent")}>
                <option value="recent">Recently added</option>
                <option value="oldest">Oldest</option>
            </select>
        </span>
    );
}

/** Profile (/profile) displays Watched and Watchlist. Each row sorts by its own collection date. */
export default function ProfilePage() {
  return <CollectionPage><Profile /></CollectionPage>;
}

function Profile() {
    // Profile reads the same collection that the movie cards update.
    const { entries } = useCollections();
    const [likedOnly, setLikedOnly] = useState(false);
    const [watchedOrder, setWatchedOrder] = useState<SortOrder>("recent");
    const [watchlistOrder, setWatchlistOrder] = useState<SortOrder>("recent");


    // Liked filters the Watched row only. A saved movie remains visible in Watchlist.
    const watched = getCollectionRow(entries, "watchedAt", watchedOrder).filter(entry => !likedOnly || entry.likedAt !== null);

    const watchlist = getCollectionRow(entries, "watchlistedAt", watchlistOrder);

    return (
        <main className="mx-auto w-full max-w-6xl space-y-8 px-5 py-8">
            <h1 className = "text-3xl font-semibold">My Profile</h1>

            

            <section aria-labelledby="watched-heading" className = "space-y-4">
                <h2 id="watched-heading" className = "text-2xl font-semibold">
                    Watched
                </h2>

                <div className = "flex flex-wrap items-center justify-bewteen gap-3">
                    <PressButton className="control-button" aria-pressed={likedOnly}
                        onClick={() => setLikedOnly(previous => !previous)}>
                        <LikeLabel liked={likedOnly} label="Liked" />
                    </PressButton>

                    <SortControl section = "watched movies" value = {watchedOrder} onChange = {setWatchedOrder} />
                </div>

                {watched.length > 0 ? (
                    <MovieShelf movies={watched.map(entry => entry.movie)} label={likedOnly ? "Liked movies" : "Watched movies"} />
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
                    <MovieShelf movies={watchlist.map(entry => entry.movie)} label="Watchlist" />
                ) : (
                    <p>Save a movie to your watchlist to find it here later.</p>
                )}
            </section>

            <RestartSession />
        </main>
    );
}

