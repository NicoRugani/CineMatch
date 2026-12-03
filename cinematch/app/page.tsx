import MovieCard from "./MovieCard";

// Use sample TMDB data to test the card while the movie lookup is being built.
const sampleMovie = {
  id: 343611,
  title: "Jack reacher: Never Go Back",
  release_date: "2016-10-19",
  poster_path: "/4ynQYtSEuU5hyipcGkfD6ncwtwz.jpg",
};

export default function Home() {
  return (
    <main>
      <h1>CineMatch</h1>
      <p>Welcome to CineMatch!</p>
      <p>Find your next favorite movie!</p>
      <MovieCard movie={sampleMovie} />
    </main>
  );
}
