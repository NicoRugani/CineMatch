
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const token = process.env.TMDB_API_TOKEN;

    if (!token) {
        return NextResponse.json(
            { error: "TMDB token not configured." },
            { status: 500 }
        );
    }

    //random page from first 500
    try {
        const randomPage = Math.floor(Math.random() * 500) + 1;

        const response = await fetch(
            `https://api.themoviedb.org/3/discover/movie?page=${randomPage}&sort_by=popularity.desc`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    accept: "application/json",
                },
            }
        );

        if (!response.ok) {
            return NextResponse.json(
                { error: "TMDB failed to retrieve movies." },
                { status: response.status }
            );
        }

        const data = await response.json();

        // Random movie from the random page.
        const movies = data.results.filter(
            (movie: any) => movie.poster_path && movie.overview
        );

        if (movies.length === 0) {
            return NextResponse.json(
                { error: "No movies found." },
                { status: 404 }
            );
        }

        const randomIndex = Math.floor(Math.random() * movies.length);
        const randomMovie = movies[randomIndex];

        return NextResponse.json(randomMovie);

    } catch {
        return NextResponse.json(
            { error: "Unable to retrieve random movie." },
            { status: 500 }
        );
    }
}
