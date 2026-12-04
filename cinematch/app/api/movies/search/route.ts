
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const query = request.nextUrl.searchParams.get("query");

    if (!query) {
        return NextResponse.json(
            { error: "A movie title is required." },
            { status: 400 }
        );
    }

    const response = await fetch(
        `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}`,
        {
            headers: {
                Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
                accept: "application/json",
            },
        }
    );

    if (!response.ok) {
        const errorDetails = await response.text();

        console.error("TMDB Status:", response.status);
        console.error("TMDB Error:", errorDetails);

        return NextResponse.json(
            {
                error: "TMDB search failed.",
                details: errorDetails
            },
            { status: response.status }
        );
    }

    const data = await response.json();

    return NextResponse.json(data.results);
}
