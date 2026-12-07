import { NextRequest, NextResponse } from "next/server";
import type { Movie } from "@/app/MovieCard";

type Genre = { id: number; name: string };
type MoviePage = { results: (Movie & { genre_ids: number[] })[]; total_pages: number };

async function tmdb<T>(path: string): Promise<T> {
  const response = await fetch(`https://api.themoviedb.org/3/${path}`, {
    headers: { Authorization: `Bearer ${process.env.TMDB_API_TOKEN}` },
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`TMDB returned ${response.status}`);
  return response.json();
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const requested = query.get("genre") ?? "all";
  const page = Number(query.get("page") ?? 1);
  if (!Number.isInteger(page) || page < 1 || page > 500) {
    return NextResponse.json({ error: "Invalid page" }, { status: 400 });
  }

  try {
    const [{ genres }, popular] = await Promise.all([
      tmdb<{ genres: Genre[] }>("genre/movie/list"),
      tmdb<MoviePage>("movie/popular?page=1"),
    ]);

    const counts = new Map<number, number>();
    for (const movie of popular.results) {
      for (const id of movie.genre_ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    genres.sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)
      || a.name.localeCompare(b.name));

    const genre = requested === "top" ? String(genres[0]?.id) : requested;
    if (genre !== "all" && !genres.some(item => String(item.id) === genre)) {
      return NextResponse.json({ error: "Unknown genre" }, { status: 400 });
    }

    const params = new URLSearchParams({ page: String(page), sort_by: "popularity.desc" });
    if (genre !== "all") params.set("with_genres", genre);
    const list = genre === "all" && page === 1
      ? popular
      : await tmdb<MoviePage>(`discover/movie?${params}`);
    return NextResponse.json({
      genres, genre, movies: list.results, pages: Math.min(list.total_pages, 500),
    });
  } catch {
    return NextResponse.json({ error: "Couldn’t load movies from TMDB" }, { status: 502 });
  }
}
