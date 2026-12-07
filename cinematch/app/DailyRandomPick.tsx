"use client";

import {useEffect, useState} from "react";
import MovieCard, {type Movie } from "./MovieCard";
import { sitePickDate } from "./DailyPicks";

type RandomPickResult =
  | { status: "ready"; movie: Movie }
  | { status: "error" };

export default function DailyRandomPick({ onPick }: { onPick: (id: number) => void }) {
  const [result, setResult] = useState<RandomPickResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [day, setDay] = useState<string | null>(null);

  // Check the date if Discover stays open overnight or the visitor returns to the tab.
  useEffect(() => {
    function checkDate() {
      setDay(sitePickDate());
    }

    checkDate();
    const timer = window.setInterval(checkDate, 60_000);
    window.addEventListener("focus", checkDate);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkDate);
    };
  }, []);

  useEffect(() => {
    if (day === null) return;
    const controller = new AbortController();

    async function loadPick() {
      try {
        const response = await fetch("/api/movies/random", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Random movie request failed");

        const movie: Movie = await response.json();
        if (controller.signal.aborted) return;

        const today = sitePickDate();
        if (today !== day) {
          setDay(today);
          return;
        }

        onPick(movie.id);
        setResult({ status: "ready", movie });
      } catch {
        if (!controller.signal.aborted) setResult({ status: "error" });
      }
    }

    void loadPick();
    return () => controller.abort();
  }, [day, attempt, onPick]);

  if (!result) return <p role="status">Finding today’s random movie…</p>;

  if (result.status === "error") {
    return (
      <p role="status">
        Couldn’t find a random pick.{" "}
        <button
          type="button"
          className="underline"
          onClick={() => setAttempt(current => current + 1)}
        >
          Try again
        </button>
      </p>
    );
  }

  return <MovieCard movie={result.movie} featured />;
}
