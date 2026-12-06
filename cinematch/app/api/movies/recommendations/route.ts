import { NextRequest, NextResponse } from "next/server";
import type { Movie } from "@/app/MovieCard";

type RecommendedMovie = Movie & { vote_average: number };

export async function GET(request: NextRequest) {
    const ids = request.nextUrl.searchParams
    .get("ids")
    ?.split(",")
    .filter(id => /^\d+$/.test(id))
    .slice(0, 5);

    if(!ids || ids.length ===0){
        return NextResponse.json(
            {error: "Movie IDs are required."},
            {status: 400}
        );
    }

    const token = process.env.TMDB_API_TOKEN;
    if(!token){
        return NextResponse.json(
            {error: "TMDB token not configured."},
            {status: 500}
        );
    }

    try{
        const responses = await Promise.all(
            ids.map(
                id => fetch(`https://api.themoviedb.org/3/movie/${id}/recommendations`,
                    {
                        headers:{
                            Authorization: `Bearer ${token}`,
                            accept: "application/json",
                    },
                }
            )
        )
    );

    if(responses.some(response => !response.ok)){
        return NextResponse.json(
            {error: "Failed to retrieve movie recommendations."},
            {status: 502}
        );
    }

    const results: { results: RecommendedMovie[] }[] = await Promise.all(
        responses.map(response =>response.json())
    );

    const movieMap = new Map<number, RecommendedMovie & { matchCount: number }>();

    results.forEach(result =>{
        result.results.forEach(movie =>{
            if(ids.includes(String(movie.id))) return;
            const existing = movieMap.get(movie.id);
            if(existing){
                existing.matchCount++;
            }
            else{
                movieMap.set(movie.id,{...movie, matchCount:1,});
            }
        });
    });
    const recommendations = Array.from(movieMap.values()).sort((a,b)=>{
        if(b.matchCount!== a.matchCount){
            return b.matchCount-a.matchCount;
        }
        return b.vote_average - a.vote_average;
    }).slice(0,20);
    return NextResponse.json(recommendations);
}
    catch{
        return NextResponse.json(
            {error:"Unable to retrieve recommednations."},
            {status:500}
        );
    }
}
