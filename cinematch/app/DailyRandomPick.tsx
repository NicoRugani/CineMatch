"use client";

import {useEffect, useState} from "react";
import MovieCard, {type Movie } from "./MovieCard";
import { personalizedKey, randomKey, readDailyPick } from "./DailyPicks";

type RandomPickResult =
  | { status: "ready"; movie: Movie }
  | { status: "error" };

export default function DailyRandomPick({ excludedIds }: { excludedIds: Set<number> }) {
  const [result, setResult] = useState<RandomPickResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [day, setDay] = useState(() => new Date().toDateString());

  // Check the date if Discover stays open overnight or the visitor returns to the tab.
  useEffect(() => {
    function checkDate() {
      setDay(new Date().toDateString());
    }

    const timer = window.setInterval(checkDate, 60_000);
    window.addEventListener("focus", checkDate);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkDate);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPick() {
      try {
        const saved = readDailyPick(randomKey, day);
        if (saved) {
          setResult({ status: "ready", movie: saved.movie });
          return;
        }

        setResult(null);

        // A draw can land on a movie this visitor has already saved.
        for (let draw = 0; draw < 4; draw++) {
          const response = await fetch("/api/movies/random", {
            cache: "no-store",
            signal: controller.signal,
          });

          if (!response.ok) throw new Error("Random movie request failed");

          const movie: Movie = await response.json();
          if (controller.signal.aborted) return;

          const today = new Date().toDateString();
          if (today !== day) {
            setDay(today);
            return;
          }

          // Another tab may have saved today's pick while the request was running.
          const existing = readDailyPick(randomKey, day);
          if (existing) {
            setResult({ status: "ready", movie: existing.movie });
            return;
          }

          const personalized = readDailyPick(personalizedKey, day);
          if (excludedIds.has(movie.id) || movie.id === personalized?.movie.id) {
            continue;
          }

          localStorage.setItem(randomKey, JSON.stringify({ day, movie }));
          setResult({ status: "ready", movie });
          return;
        }

        setResult({ status: "error" });
      } catch {
        if (!controller.signal.aborted) setResult({ status: "error" });
      }
    }

    void loadPick();
    return () => controller.abort();
  }, [day, attempt, excludedIds]);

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