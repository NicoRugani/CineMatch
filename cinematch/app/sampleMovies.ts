import type { Movie } from "./MovieCard";

export const inception: Movie = {
  id: 27205,
  title: "Inception",
  release_date: "2010-07-15",
  overview:
    "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'inception', the implantation of another person's idea into a target's subconscious.",
  poster_path: null,
};

export const jackReacher: Movie = {
  id: 343611,
  title: "Jack Reacher: Never Go Back",
  release_date: "2016-10-19",
  overview:
    "Jack Reacher, a former military police officer, is called upon to investigate a murder that occurred in a small town.",
  poster_path: "/cOg3UT2NYWHZxp41vpxAnVCOC4M.jpg",
};

export const darkKnight: Movie = {
  id: 12345,
  title: "The Dark Knight",
  release_date: "2008-07-18",
  overview:
    "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
  poster_path: "/qJ2tW6WMUDvZuZwK7WcI3a654V9.jpg",
};

// Sample recommendation order until the backend supplies ranked movies.
export const discoverMovies: Movie[] = [inception, jackReacher];
