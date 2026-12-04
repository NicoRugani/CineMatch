import MovieCard from "./MovieCard";

import { discoverMovies } from "./sampleMovies";

/** Discover (/) presents movie suggestions in the order supplied by the data source. */
export default function Home() {
  return (
    <main>
      <h1>CineMatch</h1>
      <p>Welcome to CineMatch!</p>
      <p>Find your next favorite movie!</p>

      <section className="mb-3 text-lg font-semibold">
        <h2>You might like</h2>
        <div className="flex flex-wrap gap-4">
          {discoverMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>      
        
      
    </main>
  );
}
