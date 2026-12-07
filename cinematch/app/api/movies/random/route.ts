import { connection, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import { sitePickDate } from "@/app/DailyPicks";
import type { Movie } from "@/app/MovieCard";

async function readPick(day: string): Promise<Movie | null> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT CAST(movie_json AS CHAR CHARACTER SET utf8mb4) AS movie_json FROM daily_random_pick WHERE pick_date = ?",
    [day],
  );
  return rows.length ? JSON.parse(rows[0].movie_json) : null;
}

export async function GET() {
  await connection();
  const day = sitePickDate();
  const headers = { "Cache-Control": "no-store" };

  try {
    const saved = await readPick(day);
    if (saved) return NextResponse.json(saved, { headers });

    const token = process.env.TMDB_API_TOKEN;
    if (!token) {
      return NextResponse.json({ error: "TMDB token not configured." }, { status: 500 });
    }

    const page = Math.floor(Math.random() * 500) + 1;
    const response = await fetch(
      `https://api.themoviedb.org/3/discover/movie?page=${page}&sort_by=popularity.desc`,
      { headers: { Authorization: `Bearer ${token}`, accept: "application/json" }, cache: "no-store" },
    );
    if (!response.ok) {
      return NextResponse.json({ error: "TMDB failed to retrieve movies." }, { status: response.status });
    }

    const data = await response.json();
    const movies: Movie[] = data.results.filter((movie: Movie) => movie.poster_path && movie.overview);
    if (!movies.length) {
      return NextResponse.json({ error: "No movies found." }, { status: 404 });
    }

    const movie = movies[Math.floor(Math.random() * movies.length)];
    // If another visitor saved the day's movie first, keep and return their choice.
    await pool.execute(
      `INSERT INTO daily_random_pick (pick_date, movie_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE pick_date = VALUES(pick_date)`,
      [day, JSON.stringify(movie)],
    );
    return NextResponse.json(await readPick(day), { headers });
  } catch (error) {
    console.error("Loading the daily random movie failed", error);
    return NextResponse.json({ error: "Unable to retrieve random movie." }, { status: 500 });
  }
}
