import MovieCard from "./MovieCard";

// Use sample TMDB data to test the card while the movie lookup is being built.
const sampleMovies = [
  {
    id: 27205,
    title: "Inception",
    release_date: "2010-07-15",
    overview: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'inception', the implantation of another person's idea into a target's subconscious.",
    poster_path: null,
    
  },
  {
    id: 343611,
    title: "Jack Reacher: Never Go Back",
    release_date: "2016-10-19",
    overview: "Jack Reacher, a former military police officer, is called upon to investigate a murder that occurred in a small town.",
    poster_path: "/cOg3UT2NYWHZxp41vpxAnVCOC4M.jpg",
  },

];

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
          {sampleMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>      
        
      
    </main>
  );
}
